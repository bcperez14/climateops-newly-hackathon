---
name: climateops-scope
description: Who ClimateOps is for, its data source, and the confirmed design choices
metadata:
  type: project
---
ClimateOps is for one South Bronx facility manager preparing buildings for extreme heat. No sign-in for now.
Data lives on Newly Backend in the api `facilities` table (10 seeded rows, every CSV column kept; status edits PATCH ac_working_today / occupancy_today / staff_on_shift and the server sets status_updated_at).
**Why:** the user asked for server-side data and a single user explicitly.
**How to apply:** don't add accounts unless asked; the status write route is public, so add auth before sharing the app widely. Look follows the user's four picked designs (ice-blue, cobalt, hard-hat penguin). Weather/heat advisory is a labelled drill, not a live feed. Building photos are representative per facility type.
