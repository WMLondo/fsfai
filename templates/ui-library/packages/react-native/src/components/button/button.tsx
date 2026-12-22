import type { ComponentProps, ReactNode } from 'react';
import { type GestureResponderEvent, Pressable, Text } from 'react-native';
import { createAnimatedComponent, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { createStrictContext } from '../../lib/create-strict-context';
import { Spinner } from '../spinner';
import { buttonStyles, type ButtonVariants } from './button.styles';

const AnimatedPressable = createAnimatedComponent(Pressable);
const PRESSED_SCALE = 0.97;
const PRESS_DURATION = 120;

const [ButtonContext, useButton] = createStrictContext<ButtonVariants>('Button');

export type ButtonLabelProps = ComponentProps<typeof Text>;

/** Label for a button with several children (icon + text). A string child gets one automatically. */
export const ButtonLabel = ({ className, ...props }: ButtonLabelProps) => (
  <Text className={buttonStyles(useButton()).label({ className })} {...props} />
);

export type ButtonProps = Omit<ComponentProps<typeof Pressable>, 'children' | 'style' | 'disabled'> &
  ButtonVariants & {
    children?: ReactNode;
    disabled?: boolean;
    /** Shows a spinner and ignores presses. */
    loading?: boolean;
  };

export const Button = ({
  variant,
  size,
  className,
  children,
  disabled = false,
  loading = false,
  onPressIn,
  onPressOut,
  ...props
}: ButtonProps) => {
  const pressed = useSharedValue(0);
  const styles = buttonStyles({ variant, size });
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.get() * (1 - PRESSED_SCALE) }],
  }));

  const handlePressIn = (event: GestureResponderEvent) => {
    pressed.set(withTiming(1, { duration: PRESS_DURATION }));
    onPressIn?.(event);
  };
  const handlePressOut = (event: GestureResponderEvent) => {
    pressed.set(withTiming(0, { duration: PRESS_DURATION }));
    onPressOut?.(event);
  };

  return (
    <ButtonContext value={{ variant, size }}>
      <AnimatedPressable
        role="button"
        aria-busy={loading}
        aria-disabled={disabled || loading}
        disabled={disabled || loading}
        className={styles.root({ className })}
        style={animatedStyle}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        {...props}
      >
        {loading ? <Spinner size={18} colorClassName={styles.spinner()} /> : null}
        {typeof children === 'string' ? <ButtonLabel>{children}</ButtonLabel> : children}
      </AnimatedPressable>
    </ButtonContext>
  );
};
