import { useEffect } from 'react';
import { ActivityIndicator, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Palette } from '@/constants/theme';
import { cn } from '@/lib/cn';
import { timing } from '@/lib/motion';

type SaveStatusButtonProps = { onPress: () => void; saving: boolean; saveCount: number; enabled: boolean };

/** "Save status": the snowflake turns a half-turn each time a save lands. */
export function SaveStatusButton({ onPress, saving, saveCount, enabled }: SaveStatusButtonProps) {
  const turn = useSharedValue(0);
  useEffect(() => {
    if (saveCount === 0) return;
    turn.set(withTiming(saveCount * 180, timing.draw));
  }, [saveCount, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));

  return (
    <Pressable
      onPress={onPress}
      isDisabled={saving}
      accessibilityRole="button"
      accessibilityLabel="Save status"
      className={cn('flex-row items-center justify-center gap-2 h-12 rounded-xl', enabled ? 'bg-accent' : 'bg-accent/70')}
    >
      {saving ? (
        <ActivityIndicator color={Palette.white} />
      ) : (
        <Animated.View style={style}>
          <Icon sf="snowflake" ion="snow" size={18} color={Palette.white} />
        </Animated.View>
      )}
      <Text className="text-[16px] font-semibold text-accent-foreground">{saving ? 'Saving…' : 'Save status'}</Text>
    </Pressable>
  );
}
