import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { withUniwind } from 'uniwind';

const ThemedCircle = withUniwind(Circle, {
  stroke: { fromClassName: 'strokeClassName', styleProperty: 'accentColor' },
});

const TURN_DURATION = 800;
const VIEW_BOX = 24;
const RADIUS = 9;
/** A quarter of the circle is drawn; the rest is the gap. */
const ARC = (2 * Math.PI * RADIUS) / 4;

export type SpinnerProps = {
  size?: number;
  /** Color as an `accent-*` class: `accent-accent`, `accent-muted`… */
  colorClassName?: string;
  label?: string;
};

export const Spinner = ({ size = 24, colorClassName = 'accent-accent', label = 'Loading' }: SpinnerProps) => {
  const turn = useSharedValue(0);

  useEffect(() => {
    turn.set(withRepeat(withTiming(1, { duration: TURN_DURATION, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [turn]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));

  return (
    <Animated.View role="progressbar" aria-label={label} style={[{ width: size, height: size }, animatedStyle]}>
      <Svg width={size} height={size} viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}>
        <ThemedCircle
          cx={VIEW_BOX / 2}
          cy={VIEW_BOX / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={[ARC, 3 * ARC]}
          strokeClassName={colorClassName}
        />
      </Svg>
    </Animated.View>
  );
};
