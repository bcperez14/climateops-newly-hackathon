import { Hono } from 'hono'
import type { HonoEnv } from '../env'

export const heatAlertsRoutes = new Hono<HonoEnv>()

// Mott Haven / Melrose, South Bronx.
const POINT = '40.8155,-73.9171'
const NWS_URL = `https://api.weather.gov/alerts/active?point=${POINT}`

interface NwsFeature {
  id?: string
  properties?: {
    id?: string
    event?: string
    headline?: string
    areaDesc?: string
    onset?: string | null
    effective?: string | null
    ends?: string | null
    expires?: string | null
    senderName?: string
    severity?: string
  }
}

heatAlertsRoutes.get('/heat-alerts', async (c) => {
  let response: Response
  try {
    response = await fetch(NWS_URL, {
      headers: {
        'User-Agent': 'ClimateOps demo app (climateops-demo@newly.app)',
        Accept: 'application/geo+json',
      },
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    return c.json({ error: 'weather_service_unreachable' }, 502)
  }
  if (!response.ok) return c.json({ error: 'weather_service_error', status: response.status }, 502)

  const data = (await response.json()) as { features?: NwsFeature[] }
  const alerts = (data.features ?? [])
    .map((f) => f.properties ?? {})
    .filter((p) => typeof p.event === 'string' && p.event.includes('Heat'))
    .map((p) => ({
      id: p.id ?? '',
      event: p.event ?? '',
      headline: p.headline ?? p.event ?? '',
      area: p.areaDesc ?? '',
      onset: p.onset ?? p.effective ?? null,
      ends: p.ends ?? p.expires ?? null,
      severity: p.severity ?? '',
      source: p.senderName ? `National Weather Service · ${p.senderName.replace(/^NWS\s*/, '')}` : 'National Weather Service',
    }))

  return c.json({ alerts, checked_at: new Date().toISOString(), point: POINT })
})
