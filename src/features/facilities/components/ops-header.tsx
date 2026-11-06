import { Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Palette } from '@/constants/theme';
import { HeatAlertPill } from '@/features/facilities/components/heat-alert-pill';
import { useFacilitiesStore } from '@/features/facilities/store/facilities-store';
import { acWorking } from '@/features/facilities/utils/facility-derive';

/** Snowflake + count of buildings with working AC, and the heat alert pill. */
export function OpsHeader() {
  const facilities = useFacilitiesStore((s) => s.facilities);
  const working = facilities.filter(acWorking).length;
  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-row items-center gap-2 flex-1">
        <Icon sf="snowflake" ion="snow" size={32} color={Palette.accent} />
        <Text className="text-[34px] font-bold text-foreground" accessibilityLabel={`${working} buildings with AC working today`}>
          {working}
        </Text>
        <Text className="text-[11px] font-medium text-foreground leading-tight" numberOfLines={2}>
          {'BUILDINGS WITH\nAC WORKING TODAY'}
        </Text>
      </View>
      <HeatAlertPill />
    </View>
  );
}
