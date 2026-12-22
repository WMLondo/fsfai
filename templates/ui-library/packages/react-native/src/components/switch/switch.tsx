import { useEffect } from 'react';
import { I18nManager } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useControllableState } from '../../lib/use-controllable-state';
import { SwitchRoot, type SwitchRootProps } from '../../primitives/switch';
import { switchStyles } from './switch.styles';

const styles = switchStyles();
/** Points between both ends: width (52) - thumb (28) - padding (4). */
const THUMB_TRAVEL = 20;
const DURATION = 160;
const DRAG_OFFSET: [number, number] = [-6, 6];
const DIRECTION = I18nManager.isRTL ? -1 : 1;

export type SwitchProps = Omit<SwitchRootProps, 'checked' | 'onCheckedChange' | 'children' | 'style'> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

/** Toggles with a press or by dragging the thumb. Needs an accessible name: `aria-label` or `aria-labelledby`. */
export const Switch = ({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  className,
  ...props
}: SwitchProps) => {
  const [checked, setChecked] = useControllableState({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const progress = useSharedValue(checked ? 1 : 0);
  const dragStart = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(checked ? 1 : 0, { duration: DURATION }));
  }, [checked, progress]);

  const handleDragEnd = (next: boolean) => {
    // Back to the current value: the effect moves the thumb if it changes, and a parent may ignore the change.
    progress.set(withTiming(checked ? 1 : 0, { duration: DURATION }));
    if (next !== checked) {
      setChecked(next);
    }
  };

  const pan = usePanGesture({
    enabled: !disabled,
    activeOffsetX: DRAG_OFFSET,
    onActivate: () => {
      'worklet';
      dragStart.set(progress.get());
    },
    onUpdate: (event) => {
      'worklet';
      const next = dragStart.get() + (event.translationX * DIRECTION) / THUMB_TRAVEL;
      progress.set(Math.min(1, Math.max(0, next)));
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(handleDragEnd, progress.get() > 0.5);
    },
  });

  const trackStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.get() * THUMB_TRAVEL * DIRECTION }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <SwitchRoot
        checked={checked}
        onCheckedChange={setChecked}
        disabled={disabled}
        className={styles.root({ className })}
        {...props}
      >
        <Animated.View className={styles.track()} style={trackStyle} />
        <Animated.View className={styles.thumb()} style={thumbStyle} />
      </SwitchRoot>
    </GestureDetector>
  );
};
