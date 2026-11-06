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

export async function fetchFacilities(): Promise<Facility[]> {
  const data = await request<{ facilities: Facility[] }>('/facilities');
  return data.facilities;
}

export async function patchFacilityStatus(id: string, update: StatusUpdate): Promise<Facility> {
  const data = await request<{ facility: Facility }>(`/facilities/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify(update),
  });
  return data.facility;
}
