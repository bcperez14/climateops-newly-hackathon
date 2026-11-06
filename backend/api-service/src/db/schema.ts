import { pgSchema, text, integer, timestamp, jsonb, index, doublePrecision } from 'drizzle-orm/pg-core';

// api-service tables live in their own Postgres schema so the auth-service
// (which shares the tenant Neon DB) can migrate without touching api
// tables / sequences, and vice versa. The Worker connects
// with the default search_path; queries against these tables use the
// schema-qualified names emitted by drizzle.
export const apiSchema = pgSchema('api');

export const newlyMeta = apiSchema.table(
  '_newly_meta',
  {
    id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
    project_id: text('project_id').notNull(),
    env: text('env').notNull(),
    template_version: text('template_version').notNull(),
  },
  (table) => ({
    projectIdIdx: index('_newly_meta_project_id_idx').on(table.project_id),
  }),
);

export type NewlyMetaRow = typeof newlyMeta.$inferSelect;
export type NewlyMetaInsert = typeof newlyMeta.$inferInsert;

export const kvEntries = apiSchema.table(
  'kv_entries',
  {
    key: text('key').primaryKey(),
    value: jsonb('value'),
    expires_at: timestamp('expires_at', { withTimezone: true }),
  },
  (table) => ({
    expiresAtIdx: index('kv_entries_expires_at_idx').on(table.expires_at),
  }),
);

export type KvEntriesRow = typeof kvEntries.$inferSelect;
export type KvEntriesInsert = typeof kvEntries.$inferInsert;

// One row per building the facility manager watches during extreme heat.
// Text Y/N/UNVERIFIED flags are kept exactly as the source CSV records them.
export const facilities = apiSchema.table('facilities', {
  facility_id: text('facility_id').primaryKey(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  neighborhood: text('neighborhood').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  record_type: text('record_type').notNull(),
  source_url: text('source_url'),
  retrieved_at: text('retrieved_at'),
  verified_by: text('verified_by').notNull(),
  facility_type: text('facility_type').notNull(),
  population_served: text('population_served').notNull(),
  serves_vulnerable: text('serves_vulnerable').notNull(),
  has_ac_profile: text('has_ac_profile').notNull(),
  ac_working_today: text('ac_working_today').notNull(),
  occupancy_today: integer('occupancy_today').notNull(),
  staff_on_shift: integer('staff_on_shift').notNull(),
  status_updated_at: timestamp('status_updated_at', { withTimezone: true, mode: 'string' }).notNull(),
  status_source: text('status_source').notNull(),
});

export type FacilityRow = typeof facilities.$inferSelect;
