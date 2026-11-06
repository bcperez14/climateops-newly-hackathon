import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Chevron } from '@/components/chevron';
import { Icon } from '@/components/icon';
import { OpsCard } from '@/components/ops-card';
import { PenguinBanner } from '@/components/penguin-banner';
import { Pill } from '@/components/pill';
import { Pressable } from '@/components/pressable';
import { Palette } from '@/constants/theme';
import { OpsHeader } from '@/features/facilities/components/ops-header';
import { SectionHeader } from '@/features/facilities/components/section-header';
import { HEAT_DRILL } from '@/features/facilities/utils/heat-drill';
import type { RecentAlert } from '@/features/alerts/hooks/use-recent-alerts';
import { useRecentAlerts } from '@/features/alerts/hooks/use-recent-alerts';
import { enterStaggered } from '@/lib/motion';

const MIN_INDEX = 75;
const MAX_INDEX = 106;

function barColor(index: number) {
  if (index >= 100) return 'bg-danger';
  if (index >= 90) return 'bg-warning';
  return 'bg-heat';
}

const ALERT_ICON: Record<RecentAlert['kind'], Pick<React.ComponentProps<typeof Icon>, 'sf' | 'ion' | 'color'>> = {
  'ac-down': { sf: 'snowflake.slash', ion: 'snow-outline', color: Palette.danger },
  stale: { sf: 'clock.badge.exclamationmark', ion: 'time', color: Palette.warning },
  advisory: { sf: 'sun.max.fill', ion: 'sunny', color: Palette.warning },
  'all-clear': { sf: 'checkmark.seal.fill', ion: 'checkmark-circle', color: Palette.success },
};

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <View className="flex-1 flex-row items-center gap-1.5">
      {icon}
      <View>
        <Text className="text-[15px] font-bold text-danger">{value}</Text>
        <Text className="text-[9px] text-muted">{label}</Text>
      </View>
    </View>
  );
}

export default function AlertsScreen() {
  const alerts = useRecentAlerts();

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="px-4 pt-safe-offset-2 pb-safe-offset-22 gap-4">
      <OpsHeader />
      <View className="gap-0.5">
        <Text className="text-[26px] font-bold text-foreground">Alerts</Text>
        <Text className="text-[12px] text-muted">Stay informed. Keep our community safe.</Text>
      </View>

      <PenguinBanner art={require('@/assets/images/art/penguin.png')} title="Extreme heat can be dangerous." subtitle="AC failures and missed check-ins show up here." />

      <OpsCard tone="advisory">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Icon sf="sun.max.fill" ion="sunny" size={18} color={Palette.warning} />
            <Text className="text-[13px] font-bold text-danger">HEAT ADVISORY · DRILL</Text>
          </View>
          <View className="rounded-full bg-danger px-2.5 py-1">
            <Text className="text-[11px] font-bold text-danger-foreground">ACTIVE</Text>
          </View>
        </View>
        <Text className="text-[20px] font-bold text-foreground">Extreme Heat Today</Text>
        <Text className="text-[12px] text-muted">A practice heat scenario to prepare your buildings against. It is not a live weather feed.</Text>
        <View className="flex-row gap-1">
          <Stat icon={<Icon sf="thermometer.high" ion="thermometer" size={18} color={Palette.danger} />} value={`${HEAT_DRILL.high}°`} label="High today" />
          <Stat icon={<Icon sf="water.waves" ion="water" size={18} color={Palette.danger} />} value={`${HEAT_DRILL.feelsLike}°`} label="Feels like" />
          <View className="flex-1 flex-row items-center gap-1.5">
            <Icon sf="clock" ion="time-outline" size={18} color={Palette.muted} />
            <View>
              <Text className="text-[13px] font-bold text-foreground">{HEAT_DRILL.until}</Text>
              <Text className="text-[9px] text-muted">Until</Text>
            </View>
          </View>
          <View className="flex-1 flex-row items-center gap-1.5">
            <Icon sf="exclamationmark.triangle.fill" ion="warning" size={18} color={Palette.danger} />
            <View>
              <Text className="text-[13px] font-bold text-foreground">Elevated</Text>
              <Text className="text-[9px] text-muted">Risk level</Text>
            </View>
          </View>
        </View>
        <View className="flex-row gap-2 rounded-xl bg-surface/70 p-3">
          <Icon sf="info.circle.fill" ion="information-circle" size={18} color={Palette.muted} />
          <View className="flex-1 gap-0.5">
            <Text className="text-[13px] font-semibold text-foreground">What this means</Text>
            <Text className="text-[11px] text-muted">
              Prolonged heat may cause heat illness, especially for older adults, young children, and people with chronic conditions. Keep AC
              running where they gather.
            </Text>
          </View>
        </View>
      </OpsCard>

      <OpsCard>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Icon sf="chart.bar.fill" ion="bar-chart" size={16} color={Palette.accent} />
            <Text className="text-[16px] font-bold text-foreground">Heat Index Forecast</Text>
          </View>
          <Text className="text-[11px] text-muted">Drill · next 12 hours</Text>
        </View>
        <View className="flex-row items-end h-24">
          {HEAT_DRILL.forecast.map((p) => {
            const pct = (p.index - MIN_INDEX) / (MAX_INDEX - MIN_INDEX);
            return (
              <View key={p.hour} className="flex-1 items-center justify-end gap-1 h-full">
                <Text className="text-[12px] font-semibold text-foreground">{p.index}°</Text>
                <View className={`w-8 rounded-md ${barColor(p.index)}`} style={{ height: Math.max(8, pct * 56) }} />
                <Text className="text-[10px] text-muted">{p.hour}</Text>
              </View>
            );
          })}
        </View>
      </OpsCard>

      <PenguinBanner
        art={require('@/assets/images/art/penguin-hydrate.png')}
        title="Hydrate. Check on others."
        subtitle="Walk the floor at buildings serving older adults."
        onPress={() => router.push('/facilities')}
      />

      <SectionHeader title="Recent Alerts" trailing={<Pill label={`${alerts.length}`} tone="accent" />} />
      <OpsCard padded={false}>
        {alerts.map((a, i) => {
          const icon = ALERT_ICON[a.kind];
          const facilityID = a.facilityID;
          return (
            <Animated.View key={a.key} entering={enterStaggered(i)}>
              {i > 0 ? (<View className="px-4"><View className="h-px bg-separator" /></View>) : null}
              <Pressable
                onPress={facilityID ? () => router.push({ pathname: '/facility/[id]', params: { id: facilityID } }) : undefined}
                isDisabled={!facilityID}
                accessibilityRole={facilityID ? 'button' : 'text'}
                className="flex-row items-center gap-3 px-4 py-3"
              >
                <Icon sf={icon.sf} ion={icon.ion} size={22} color={icon.color} />
                <View className="flex-1 gap-0.5">
                  <Text className="text-[14px] font-semibold text-foreground">{a.title}</Text>
                  <Text className="text-[11px] text-muted">{a.body}</Text>
                  <Text className="text-[10px] text-muted">{a.when}</Text>
                </View>
                {facilityID ? <Chevron /> : null}
              </Pressable>
            </Animated.View>
          );
        })}
      </OpsCard>
    </ScrollView>
  );
}
