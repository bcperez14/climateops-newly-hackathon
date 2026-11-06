import { router } from 'expo-router';
import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Chevron } from '@/components/chevron';
import { Icon } from '@/components/icon';
import { OpsCard } from '@/components/ops-card';
import { Pill } from '@/components/pill';
import { Pressable } from '@/components/pressable';
import { Palette } from '@/constants/theme';
import type { FacilityPriority } from '@/features/priorities/types/priority';
import { cn } from '@/lib/cn';
import { fadeIn, fadeOut } from '@/lib/motion';

type PriorityRowProps = {
  item: FacilityPriority;
  open: boolean;
  onToggle: () => void;
};

function scoreTone(item: FacilityPriority) {
  if (item.no_one_on_site) return 'text-muted';
  if (item.score >= 80) return 'text-danger';
  if (item.score >= 60) return 'text-warning';
  return 'text-accent';
}

/** One ranked building: rank, name, score out of 100 and why; tap for all five factor scores. */
export function PriorityRow({ item, open, onToggle }: PriorityRowProps) {
  const isDemo = item.record_type !== 'REAL' || item.facility_id.startsWith('NYC-Demo');
  const weighted = item.factors.reduce((sum, f) => sum + f.weight * f.score, 0);

  return (
    <OpsCard padded={false}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`Rank ${item.rank}, ${item.name}, score ${item.score} out of 100. ${item.reason}`}
        className="flex-row items-center gap-3 p-4"
      >
        <View className={cn('size-9 items-center justify-center rounded-full', item.rank <= 3 && !item.no_one_on_site ? 'bg-danger' : 'bg-frost')}>
          <Text className={cn('text-[15px] font-bold', item.rank <= 3 && !item.no_one_on_site ? 'text-danger-foreground' : 'text-accent')}>
            {item.rank}
          </Text>
        </View>
        <View className="flex-1 gap-1">
          <Text className="text-[15px] font-semibold text-foreground" numberOfLines={2}>
            {item.name}
          </Text>
          <Text className="text-[12px] text-muted" numberOfLines={2}>
            {item.reason}
          </Text>
          {item.unconfirmed || isDemo ? (
            <View className="flex-row flex-wrap gap-1.5">
              {item.unconfirmed ? (
                <View className="flex-row items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5">
                  <Icon sf="exclamationmark.triangle.fill" ion="warning" size={11} color={Palette.warning} />
                  <Text className="text-[11px] font-semibold text-warning">Unconfirmed status</Text>
                </View>
              ) : null}
              {isDemo ? <Pill label="DEMO" tone="demo" size="sm" /> : null}
            </View>
          ) : null}
        </View>
        <View className="items-end">
          <Text className={cn('text-[24px] font-bold', scoreTone(item))}>{item.score}</Text>
          <Text className="text-[10px] text-muted">of 100</Text>
        </View>
        <Icon sf={open ? 'chevron.up' : 'chevron.down'} ion={open ? 'chevron-up' : 'chevron-down'} size={13} color={Palette.muted} />
      </Pressable>

      {open ? (
        <Animated.View entering={fadeIn} exiting={fadeOut} className="gap-3 border-t border-border px-4 pt-3 pb-4">
          {item.factors.map((f) => (
            <View key={f.key} className="gap-1.5">
              <View className="flex-row items-center justify-between gap-2">
                <Text className="text-[13px] font-semibold text-foreground">
                  {f.label} <Text className="font-normal text-muted">· {Math.round(f.weight * 100)}%</Text>
                </Text>
                <Text className="text-[13px] font-bold text-foreground">{f.score}/5</Text>
              </View>
              <View className="flex-row gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <View key={n} className={cn('h-1.5 flex-1 rounded-full', n <= f.score ? (f.score >= 4 ? 'bg-danger' : 'bg-warning') : 'bg-surface-tertiary')} />
                ))}
              </View>
              <Text className="text-[11px] text-muted" numberOfLines={1}>
                {f.detail}
              </Text>
            </View>
          ))}
          <Text className="text-[11px] text-muted">
            Weighted average {weighted.toFixed(2)} × 20 = {item.score}
          </Text>
          <Pressable
            onPress={() => router.push({ pathname: '/facility/[id]', params: { id: item.facility_id } })}
            accessibilityRole="button"
            className="flex-row items-center justify-between rounded-xl bg-frost px-3 py-2.5"
          >
            <Text className="text-[13px] font-semibold text-accent">Open facility</Text>
            <Chevron color={Palette.accent} />
          </Pressable>
        </Animated.View>
      ) : null}
    </OpsCard>
  );
}
