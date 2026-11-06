import { Hono } from 'hono'
import { asc, eq } from 'drizzle-orm'
import type { HonoEnv } from '../env'
import { createDb, schema } from '../db/client'

// Single-manager app with no sign-in yet: these routes are public by design.
export const facilitiesRoutes = new Hono<HonoEnv>()

facilitiesRoutes.get('/facilities', async (c) => {
  const db = createDb(c.env.DATABASE_URL)
  const rows = await db.select().from(schema.facilities).orderBy(asc(schema.facilities.facility_id))
  return c.json({ facilities: rows })
})

facilitiesRoutes.get('/facilities/:id', async (c) => {
  const db = createDb(c.env.DATABASE_URL)
  const rows = await db.select().from(schema.facilities).where(eq(schema.facilities.facility_id, c.req.param('id')))
  if (rows.length === 0) return c.json({ error: 'not_found' }, 404)
  return c.json({ facility: rows[0] })
})

facilitiesRoutes.patch('/facilities/:id/status', async (c) => {
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return c.json({ error: 'invalid_body' }, 400)
  const ac = body.ac_working_today
  const occupancy = Number(body.occupancy_today)
  const staff = Number(body.staff_on_shift)
  if (ac !== 'Y' && ac !== 'N') return c.json({ error: 'ac_working_today must be Y or N' }, 400)
  if (!Number.isInteger(occupancy) || occupancy < 0 || occupancy > 100000) return c.json({ error: 'occupancy_today must be a whole number' }, 400)
  if (!Number.isInteger(staff) || staff < 0 || staff > 10000) return c.json({ error: 'staff_on_shift must be a whole number' }, 400)

  const db = createDb(c.env.DATABASE_URL)
  const rows = await db
    .update(schema.facilities)
    .set({
      ac_working_today: ac,
      occupancy_today: occupancy,
      staff_on_shift: staff,
      status_updated_at: new Date().toISOString(),
    })
    .where(eq(schema.facilities.facility_id, c.req.param('id')))
    .returning()
  if (rows.length === 0) return c.json({ error: 'not_found' }, 404)
  return c.json({ facility: rows[0] })
})
