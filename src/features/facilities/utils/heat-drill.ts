/** The heat scenario the app runs on. There is no live weather feed yet, so the
 *  advisory is a labelled drill the manager prepares buildings against. */
export const HEAT_DRILL = {
  high: 94,
  feelsLike: 102,
  until: '8:00 PM',
  issuedAt: '7:30 AM',
  forecast: [
    { hour: '10 AM', index: 84 },
    { hour: '12 PM', index: 92 },
    { hour: '2 PM', index: 100 },
    { hour: '4 PM', index: 104 },
    { hour: '6 PM', index: 98 },
    { hour: '8 PM', index: 90 },
    { hour: '10 PM', index: 82 },
  ],
} as const;
