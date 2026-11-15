# ClimateOps v1 — Newly Hackathon Version

> **Snapshot from the WiT × Mentor Me Collective × Newly Hackathon (November 6, 2026).**
> This repository is an archived backup of our first prototype. The current
> capstone version lives in the team branch of the
> [Google Cloud Launchpad Showcase](https://github.com/Mentor-Me-Collective/google-cloud-launchpad-showcase).

**Team ClimateOps · UN SDG 13: Climate Action**

ClimateOps helps a South Bronx facility manager prepare for extreme heat with
limited staff. When a heat alert comes in, the app ranks community buildings by
heat risk, shows *why* each one ranks where it does, and uses AI to draft a
cited readiness brief the manager can act on.

## The problem

Heat is New York City's deadliest weather hazard, and the South Bronx is among
the city's most heat-vulnerable areas. A manager responsible for several
buildings has to piece together forecasts, building conditions and who is on
site, often with too few staff to prepare every site at once.

## Features

| Screen | What it does |
| --- | --- |
| **Home** | Current heat alert, today's tasks, buildings at risk |
| **Facilities** | 10 sites with daily status: AC working, occupancy, staff on shift |
| **Facility detail** | Edit today's status; see the site's heat-risk score and breakdown |
| **Map** | Building locations with AC on/down status (heat zones are illustrative) |
| **Priorities** | All sites ranked by heat risk, with the reasons and a 5-factor breakdown |
| **Alerts** | Flags buildings with AC down or no check-in today |
| **Readiness brief** | AI-generated, cited action plan for the top-priority sites |

## How the risk score works

Each factor is scored 1–5, weighted, and scaled to 100:

| Factor | Weight |
| --- | --- |
| Heat (alert level) | 30% |
| Vulnerable users (older adults, children) | 25% |
| No working AC | 20% |
| People on site | 15% |
| Low staffing (people per staff member) | 10% |

- Buildings with no one on site are ranked last.
- Status older than 24 hours is flagged **Unconfirmed**.
- Ties go to real buildings first, then the higher people-per-staff ratio.

## Tech

- **App:** Expo (React Native), for iOS, Android and web, built with Newly
- **Backend:** Newly Backend (Cloudflare Workers + Postgres)
- **Weather:** National Weather Service alerts API (with a labeled sample Heat Advisory for testing)
- **AI:** NVIDIA API catalog, `mistralai/mistral-large-4-1t-a52b`, for the readiness brief

Code lives on the **`dev`** branch.

## Data

- **Real:** 8 publicly listed facilities in Mott Haven and Melrose (names, addresses, coordinates and sources)
- **Synthetic:** 2 clearly labeled demo buildings
- **Simulated:** daily status (AC working, occupancy, staffing) for all sites
- **Unverified:** whether each real building has AC

## Run it

```bash
bun install
bun run ios        # or: bun run android / bun run web
```

The readiness brief needs an NVIDIA API key stored as a backend secret named
`NVIDIA_API_KEY`. Never commit keys to this repository.

## Known limitations

- Backend runs on Newly/Cloudflare, not Google Cloud (addressed in the capstone version)
- Daily status is simulated; no real facility data is collected
- The map's heat-vulnerability zones are illustrative, not real data
- Manager approval and task assignment were not completed during the hackathon

## Team

| Name | GCLP track | Role |
| --- | --- | --- |
| Blanca Perez | Google DeepMind: AI Research Foundations | Team Lead; risk score and AI brief |
| Justin Mafie | AI Cloud Leader | Workflow and requirements |
| Kseniya Naumovich | Cloud Data Analytics | Facility data and ranking checks |
| Shiksha Kandel | Cloud Cybersecurity | Security and API keys |
