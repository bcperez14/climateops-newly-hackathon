import type { Facility, StatusUpdate } from '@/features/facilities/types/facility';

// Public Newly Backend api-service URL (dev). No secrets live in the app.
export const API_URL = 'https://api-c86ce9cb-6515-421d-bc39-c68fa71ae00e-dev.api.newlyapp.com';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return (await response.json()) as T;
}

/** Postgres sends "2026-11-06 13:00:00+00", which Hermes can't parse. Turn it into ISO 8601. */
export function toISO(value: string): string {
  const d = new Date(value.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00'));
  return Number.isNaN(d.getTime()) ? value : d.toISOString();
}

function normalize(f: Facility): Facility {
  return { ...f, status_updated_at: toISO(f.status_updated_at) };
}

export async function fetchFacilities(): Promise<Facility[]> {
  const data = await request<{ facilities: Facility[] }>('/facilities');
  return data.facilities.map(normalize);
}

export async function patchFacilityStatus(id: string, update: StatusUpdate): Promise<Facility> {
  const data = await request<{ facility: Facility }>(`/facilities/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify(update),
  });
  return normalize(data.facility);
}
