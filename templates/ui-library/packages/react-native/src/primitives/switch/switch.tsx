import type { ComponentProps, ReactNode } from 'react';
import { type GestureResponderEvent, Pressable } from 'react-native';

export type SwitchRootProps = Omit<ComponentProps<typeof Pressable>, 'children' | 'disabled'> & {
  children?: ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
};

/** Role, state and press of a switch, without any look. */
export const SwitchRoot = ({ checked, onCheckedChange, disabled = false, onPress, ...props }: SwitchRootProps) => (
  <Pressable
    role="switch"
    aria-checked={checked}
    aria-disabled={disabled}
    disabled={disabled}
    {...props}
    onPress={(event: GestureResponderEvent) => {
      onPress?.(event);
      onCheckedChange(!checked);
    }}
  />
);
