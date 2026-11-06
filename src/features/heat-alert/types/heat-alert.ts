export interface HeatAlert {
  id: string;
  event: string;
  headline: string;
  area: string;
  onset: string | null;
  ends: string | null;
  source: string;
}

export interface HeatAlertResponse {
  alerts: HeatAlert[];
  checked_at: string;
}
