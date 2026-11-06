import { API_URL } from '@/features/facilities/utils/api';
import type { HeatAlert } from '@/features/heat-alert/types/heat-alert';
import type { ReadinessBrief } from '@/features/readiness/types/brief';

/** Asks the server to draft a readiness brief. The AI call and its key stay on the server. */
export async function requestBrief(sample: HeatAlert | null): Promise<ReadinessBrief> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/readiness-brief`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(sample ? { sample: true, sample_alert: sample } : { sample: false }),
    });
  } catch {
    throw new Error('Couldn’t reach the ClimateOps server. Check your connection and try again.');
  }
  const data = (await response.json().catch(() => null)) as (Partial<ReadinessBrief> & { message?: string }) | null;
  if (!response.ok || !data?.brief) {
    throw new Error(data?.message ?? `The brief couldn’t be generated (error ${response.status}).`);
  }
  return data as ReadinessBrief;
}
