import { Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Palette } from '@/constants/theme';
import { HEAT_DRILL } from '@/features/facilities/utils/heat-drill';

export function HeatAlertPill() {
  return (
    <View className="flex-row items-center gap-2 rounded-full bg-surface px-4 py-2">
      <Icon sf="sun.max.fill" ion="sunny" size={18} color={Palette.warning} />
      <View>
        <Text className="text-[13px] font-semibold text-foreground">HEAT ALERT</Text>
        <Text className="text-[10px] text-muted">
          High {HEAT_DRILL.high}° · Feels like {HEAT_DRILL.feelsLike}°
        </Text>
      </View>
    </View>
  );
}
