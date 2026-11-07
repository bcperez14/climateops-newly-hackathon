import { Hono } from 'hono'
import type { HonoEnv } from '../env'
import { createDb, schema } from '../db/client'
import { logEvent } from '../observability'
import { fetchHeatAlerts, type HeatAlert } from './heat-alerts'
import { compare, heatScore, scoreFacility } from './priorities'

export const readinessBriefRoutes = new Hono<HonoEnv>()

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions'
const MODEL = 'mistralai/mistral-large-4-1t-a52b'

const SYSTEM_PROMPT =
  "You write heat readiness briefs for a facility manager in the South Bronx. Use ONLY the alert and facility data provided. Do not invent facts. Write: 1) a two-sentence summary of the alert and when it starts; 2) the top 3 facilities in ranked order, each with why it ranks there and 2–3 concrete prep actions with a suggested deadline before the heat starts; 3) a 'Check first' list of any facility with unconfirmed or simulated status. After every fact, cite its source in brackets, e.g. [NWS alert] or [CO-FAC-004]. Keep it under 250 words."

interface SampleAlertBody {
  event?: string
  headline?: string
  area?: string
  onset?: string | null
  ends?: string | null
  source?: string
}

interface BriefRequest {
  sample?: boolean
  sample_alert?: SampleAlertBody
}

interface ChatCompletion {
  choices?: { message?: { content?: string | null; reasoning_content?: string | null } }[]
}

function fail(c: { json: (body: unknown, status: 400 | 502 | 503) => Response }, status: 400 | 502 | 503, error: string, message: string) {
  return c.json({ error, message }, status)
}

// POST /readiness-brief: drafts a heat readiness brief from the active alert and the server-side ranking.
readinessBriefRoutes.post('/readiness-brief', async (c) => {
  const apiKey = c.env.NVIDIA_API_KEY
  if (!apiKey) return fail(c, 503, 'missing_key', 'The AI service key (NVIDIA_API_KEY) is not set on the server yet.')

  const body = (await c.req.json().catch(() => ({}))) as BriefRequest
  let alert: Omit<HeatAlert, 'id' | 'severity'> & { severity?: string } | null = null

  if (body.sample) {
    const s = body.sample_alert ?? {}
    alert = {
      event: s.event ?? 'Heat Advisory',
      headline: s.headline ?? 'Heat Advisory',
      area: s.area ?? 'Bronx County, NY',
      onset: s.onset ?? null,
      ends: s.ends ?? null,
      source: s.source ?? 'National Weather Service (sample)',
    }
  } else {
    try {
      const alerts = await fetchHeatAlerts()
      alert = alerts.sort((x, y) => heatScore(y.event) - heatScore(x.event))[0] ?? null
    } catch {
      return fail(c, 502, 'weather_service_unreachable', 'Couldn’t reach the National Weather Service to read the current alert.')
    }
  }
  if (!alert) return fail(c, 400, 'no_active_alert', 'There’s no active heat alert, so there’s nothing to brief on.')

  const db = createDb(c.env.DATABASE_URL)
  const rows = await db.select().from(schema.facilities)
  const byID = new Map(rows.map((r) => [r.facility_id, r]))
  const now = Date.now()
  const event = alert.event
  const ranked = rows
    .map((f) => scoreFacility(f, event, now))
    .sort(compare)
    .map((p, i) => {
      const row = byID.get(p.facility_id)
      return {
        rank: i + 1,
        facility_id: p.facility_id,
        name: p.name,
        record_type: p.record_type,
        facility_type: p.facility_type,
        score: p.no_one_on_site ? null : p.score,
        reason: p.reason,
        no_one_on_site: p.no_one_on_site,
        status_unconfirmed_over_24h: p.unconfirmed,
        source_url: row?.source_url ?? null,
        status_source: row?.status_source ?? null,
        status_updated_at: p.status_updated_at,
      }
    })

  const generated_at = new Date().toISOString()
  const userContent = JSON.stringify(
    {
      generated_at,
      alert: {
        source_tag: 'NWS alert',
        event: alert.event,
        headline: alert.headline,
        area: alert.area,
        starts: alert.onset,
        ends: alert.ends,
        source: alert.source,
        is_sample: Boolean(body.sample),
      },
      facilities_ranked_by_heat_risk: ranked,
    },
    null,
    1,
  )

  let response: Response
  try {
    response = await fetch(NVIDIA_URL, {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
        temperature: 0.2,
        max_tokens: 4000,
        reasoning_effort: 'low',
        stream: false,
      }),
      signal: AbortSignal.timeout(120_000),
    })
  } catch (err) {
    logEvent({ level: 'error', msg: 'readiness_brief.request_failed', meta: { error: String(err) } })
    return fail(c, 502, 'ai_unreachable', 'The AI service didn’t respond in time. Try again in a moment.')
  }

  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 300)
    logEvent({ level: 'error', msg: 'readiness_brief.ai_error', meta: { status: response.status, detail } })
    const message =
      response.status === 401 || response.status === 403
        ? 'The AI service rejected the server’s key. Check NVIDIA_API_KEY.'
        : response.status === 429
          ? 'The AI service is rate-limiting requests. Try again in a minute.'
          : `The AI service returned an error (${response.status}).`
    return fail(c, 502, 'ai_error', message)
  }

  const data = (await response.json().catch(() => ({}))) as ChatCompletion
  const message = data.choices?.[0]?.message
  const brief = (message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
  if (!brief) {
    logEvent({ level: 'error', msg: 'readiness_brief.empty', meta: { finish: (data.choices?.[0] as { finish_reason?: string } | undefined)?.finish_reason } })
    return fail(c, 502, 'ai_empty', 'The AI service returned an empty brief. Try again.')
  }

  return c.json({ brief, generated_at, model: MODEL, event: alert.event, sample: Boolean(body.sample) })
})
