import { Hono } from 'hono'
import type { HonoEnv } from '../env'
import { createDb, schema } from '../db/client'
import type { FacilityRow } from '../db/schema'
import { fetchHeatAlerts } from './heat-alerts'

export const prioritiesRoutes = new Hono<HonoEnv>()

export const SAMPLE_EVENT = 'Heat Advisory'
const DAY_MS = 24 * 60 * 60 * 1000

type FactorKey = 'heat' | 'vulnerable' | 'no_ac' | 'people' | 'staffing'

const WEIGHTS: Record<FactorKey, number> = { heat: 0.3, vulnerable: 0.25, no_ac: 0.2, people: 0.15, staffing: 0.1 }

const VULNERABLE: Record<string, number> = {
  'older adults': 5,
  'young children': 5,
  children: 4,
  'youth and families': 3,
  'general public': 2,
}

export function heatScore(event: string): number {
  if (/warning/i.test(event)) return 5
  if (/advisory/i.test(event)) return 4
  return 3 // Heat Watch and any other heat event
}

function peopleScore(n: number): number {
  if (n <= 0) return 1
  if (n <= 50) return 2
  if (n <= 100) return 3
  if (n <= 300) return 4
  return 5
}

/** People per staff member; null when nobody is on shift but people are inside. */
function ratioOf(f: FacilityRow): number | null {
  if (f.occupancy_today <= 0) return 0
  if (f.staff_on_shift <= 0) return null
  return f.occupancy_today / f.staff_on_shift
}

function staffingScore(ratio: number | null): number {
  if (ratio === null) return 5
  if (ratio <= 10) return 1
  if (ratio <= 15) return 2
  if (ratio <= 20) return 3
  if (ratio <= 30) return 4
  return 5
}

function parseTimestamp(value: string): number {
  return new Date(value.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')).getTime()
}

export function scoreFacility(f: FacilityRow, event: string, now: number) {
  const population = f.population_served.trim().toLowerCase()
  const ratio = ratioOf(f)
  const scores: Record<FactorKey, number> = {
    heat: heatScore(event),
    vulnerable: VULNERABLE[population] ?? 2,
    no_ac: f.ac_working_today === 'N' ? 5 : 1,
    people: peopleScore(f.occupancy_today),
    staffing: staffingScore(ratio),
  }
  const weighted = (Object.keys(WEIGHTS) as FactorKey[]).reduce((sum, k) => sum + WEIGHTS[k] * scores[k], 0)
  const score = Math.round(weighted * 20 * 10) / 10

  const ratioLabel = ratio === null ? 'no staff on shift' : `${Math.round(ratio)} people per staff`
  const phrases: Record<Exclude<FactorKey, 'heat'>, string> = {
    vulnerable: `Serves ${population || 'general public'}`,
    no_ac: 'no working AC',
    people: `${f.occupancy_today} people on site`,
    staffing: ratioLabel,
  }
  const noOne = f.occupancy_today <= 0
  // Reason: the strongest non-heat factors (heat is the same for every building).
  const ranked = (Object.keys(phrases) as (keyof typeof phrases)[])
    .map((k) => ({ k, weight: WEIGHTS[k] * scores[k], score: scores[k] }))
    .sort((a, b) => b.weight - a.weight)
  const strong = ranked.filter((r) => r.score >= 4)
  const picked = (strong.length > 0 ? strong : ranked.slice(0, 1)).slice(0, 3)
  const reason = noOne ? 'No one on site today' : picked.map((r) => phrases[r.k]).join(' · ').replace(/^./, (ch) => ch.toUpperCase())

  const updatedMs = parseTimestamp(f.status_updated_at)
  const unconfirmed = Number.isNaN(updatedMs) || now - updatedMs > DAY_MS

  return {
    facility_id: f.facility_id,
    name: f.name,
    record_type: f.record_type,
    facility_type: f.facility_type,
    score,
    reason,
    no_one_on_site: noOne,
    unconfirmed,
    status_updated_at: f.status_updated_at,
    people_per_staff: ratio === null ? null : Math.round(ratio * 10) / 10,
    factors: [
      { key: 'heat', label: 'Heat', weight: WEIGHTS.heat, score: scores.heat, detail: event },
      { key: 'vulnerable', label: 'Vulnerable users', weight: WEIGHTS.vulnerable, score: scores.vulnerable, detail: f.population_served },
      { key: 'no_ac', label: 'No working AC', weight: WEIGHTS.no_ac, score: scores.no_ac, detail: f.ac_working_today === 'N' ? 'AC not working' : 'AC working' },
      { key: 'people', label: 'People on site', weight: WEIGHTS.people, score: scores.people, detail: `${f.occupancy_today} people` },
      {
        key: 'staffing',
        label: 'Low staffing',
        weight: WEIGHTS.staffing,
        score: scores.staffing,
        detail: noOne ? 'No one on site' : `${f.occupancy_today} people / ${f.staff_on_shift} staff${ratio === null ? '' : ` ≈ ${Math.round(ratio)} per staff`}`,
      },
    ],
  }
}

type Scored = ReturnType<typeof scoreFacility>

export function compare(a: Scored, b: Scored): number {
  if (a.no_one_on_site !== b.no_one_on_site) return a.no_one_on_site ? 1 : -1
  if (b.score !== a.score) return b.score - a.score
  // Ties: real buildings before demo ones, then the higher people-per-staff ratio.
  const realA = isReal(a) ? 0 : 1
  const realB = isReal(b) ? 0 : 1
  if (realA !== realB) return realA - realB
  const ra = a.people_per_staff ?? Number.POSITIVE_INFINITY
  const rb = b.people_per_staff ?? Number.POSITIVE_INFINITY
  return rb - ra
}

function isReal(p: Scored): boolean {
  return p.record_type === 'REAL' && !p.facility_id.startsWith('NYC-Demo')
}

// GET /priorities?sample=1 ranks against the sample Heat Advisory; otherwise against the live NWS heat alert.
prioritiesRoutes.get('/priorities', async (c) => {
  const useSample = c.req.query('sample') === '1'
  let event: string | null = SAMPLE_EVENT
  if (!useSample) {
    try {
      const alerts = await fetchHeatAlerts()
      event = alerts.map((a) => a.event).sort((x, y) => heatScore(y) - heatScore(x))[0] ?? null
    } catch {
      return c.json({ error: 'weather_service_unreachable' }, 502)
    }
  }
  const computed_at = new Date().toISOString()
  if (!event) return c.json({ active: false, event: null, sample: false, computed_at, priorities: [] })

  const db = createDb(c.env.DATABASE_URL)
  const rows = await db.select().from(schema.facilities)
  const now = Date.now()
  const activeEvent = event
  const priorities = rows
    .map((f) => scoreFacility(f, activeEvent, now))
    .sort(compare)
    .map((p, i) => ({ rank: i + 1, ...p }))
  return c.json({ active: true, event, sample: useSample, computed_at, priorities })
})
