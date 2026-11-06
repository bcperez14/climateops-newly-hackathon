import type { ImageSourcePropType } from 'react-native';

import { Palette } from '@/constants/theme';
import type { Facility, FacilityFilter, FacilitySort, RiskLevel } from '@/features/facilities/types/facility';

const DAY_MS = 24 * 60 * 60 * 1000;

export function isDemo(f: Facility): boolean {
  return f.record_type !== 'REAL';
}

export function acWorking(f: Facility): boolean {
  return f.ac_working_today === 'Y';
}

export function updatedToday(f: Facility, now = new Date()): boolean {
  return dayKey(new Date(f.status_updated_at)) === dayKey(now);
}

/** Transparent heat-risk score, 0-100. Each part is shown on the detail screen. */
export function riskParts(f: Facility, now = new Date()) {
  const ageMs = now.getTime() - new Date(f.status_updated_at).getTime();
  return [
    { label: 'Serves vulnerable people', points: 40, on: f.serves_vulnerable === 'Y' },
    { label: 'AC not working today', points: 40, on: !acWorking(f) },
    { label: 'AC profile not verified', points: 10, on: f.has_ac_profile !== 'Y' },
    { label: 'Status older than 24 hours', points: 10, on: ageMs > DAY_MS },
  ];
}

export function heatRisk(f: Facility, now = new Date()): number {
  return riskParts(f, now).reduce((sum, p) => sum + (p.on ? p.points : 0), 0);
}

export function riskLevel(score: number): RiskLevel {
  if (score >= 80) return 'very high';
  if (score >= 50) return 'high';
  if (score >= 25) return 'moderate';
  return 'low';
}

export function riskColor(score: number): string {
  const level = riskLevel(score);
  if (level === 'very high') return Palette.danger;
  if (level === 'high') return Palette.warning;
  if (level === 'moderate') return Palette.heat;
  return Palette.success;
}

const PHOTOS: Record<string, ImageSourcePropType> = {
  library: require('@/assets/images/buildings/library.jpg'),
  'community center': require('@/assets/images/buildings/community-center.jpg'),
  'recreation center': require('@/assets/images/buildings/recreation-center.jpg'),
  'older adult center': require('@/assets/images/buildings/older-adult-center.jpg'),
  'public school': require('@/assets/images/buildings/school.jpg'),
  'child care center': require('@/assets/images/buildings/child-care.jpg'),
  'older adult residence': require('@/assets/images/buildings/residence.jpg'),
};

export function facilityPhoto(f: Facility): ImageSourcePropType {
  return PHOTOS[f.facility_type] ?? PHOTOS['community center'];
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function formatUpdated(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (dayKey(d) === dayKey(now)) return `Today, ${formatTime(iso)}`;
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${date}, ${formatTime(iso)}`;
}

export function matchesFilter(f: Facility, filter: FacilityFilter): boolean {
  if (filter === 'ac-on') return acWorking(f);
  if (filter === 'ac-down') return !acWorking(f);
  if (filter === 'real') return !isDemo(f);
  if (filter === 'demo') return isDemo(f);
  return true;
}

export function sortFacilities(list: Facility[], sort: FacilitySort): Facility[] {
  const copy = [...list];
  if (sort === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'occupancy') return copy.sort((a, b) => b.occupancy_today - a.occupancy_today);
  return copy.sort((a, b) => heatRisk(b) - heatRisk(a) || b.occupancy_today - a.occupancy_today);
}
