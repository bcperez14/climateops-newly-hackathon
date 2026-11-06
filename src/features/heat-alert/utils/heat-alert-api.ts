import type { HeatAlert, HeatAlertResponse } from '@/features/heat-alert/types/heat-alert';
import { API_URL } from '@/features/facilities/utils/api';

export async function fetchHeatAlerts(): Promise<HeatAlertResponse> {
  const response = await fetch(`${API_URL}/heat-alerts`);
  if (!response.ok) throw new Error(`Weather service unavailable (${response.status})`);
  return (await response.json()) as HeatAlertResponse;
}

function atLocal(daysAhead: number, hour: number, now: Date): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead, hour, 0, 0);
  return d.toISOString();
}

/** The sample alert: tomorrow 11:00 AM to the day after tomorrow 8:00 PM, phone time. */
export function sampleHeatAlert(now = new Date()): HeatAlert {
  return {
    id: 'sample-heat-advisory',
    event: 'Heat Advisory',
    headline: 'Heat Advisory: heat index values up to 105°F expected',
    area: 'Bronx County, NY',
    onset: atLocal(1, 11, now),
    ends: atLocal(2, 20, now),
    source: 'National Weather Service (sample)',
    summary: 'Heat index up to 105°F',
  };
}

export function formatAlertTime(iso: string | null): string {
  if (!iso) return 'Not given';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${day} · ${time}`;
}
