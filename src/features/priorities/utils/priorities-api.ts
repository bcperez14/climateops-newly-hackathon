import { API_URL } from '@/features/facilities/utils/api';
import type { PrioritiesResponse } from '@/features/priorities/types/priority';

/** The heat-risk ranking, scored on the server against the sample or the live NWS heat alert. */
export async function fetchPriorities(useSample: boolean): Promise<PrioritiesResponse> {
  const response = await fetch(`${API_URL}/priorities?sample=${useSample ? '1' : '0'}`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return (await response.json()) as PrioritiesResponse;
}
