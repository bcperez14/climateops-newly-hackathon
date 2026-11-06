import { useEffect, useState } from 'react';

import { useFacilitiesStore } from '@/features/facilities/store/facilities-store';
import { useHeatAlertStore } from '@/features/heat-alert/store/heat-alert-store';
import { usePrioritiesStore } from '@/features/priorities/store/priorities-store';

/** Loads the server ranking and re-asks whenever the alert source or any building's status changes. */
export function usePriorities() {
  const useSample = useHeatAlertStore((s) => s.useSample);
  const statusKey = useFacilitiesStore((s) => s.facilities.map((f) => `${f.facility_id}:${f.status_updated_at}`).join('|'));
  const { result, loading, error, load } = usePrioritiesStore();
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    load(useSample);
  }, [load, useSample, statusKey]);

  // A cached ranking from the other alert source would be misleading, so hide it until the new one lands.
  const current = result && result.sample === useSample ? result : null;

  return {
    result: current,
    loading,
    error,
    refresh: () => load(useSample),
    expanded,
    toggle: (id: string) => setExpanded((open) => (open === id ? null : id)),
  };
}
