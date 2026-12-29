import type { ComponentProps } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { withUniwind } from 'uniwind';
import { cn } from '{{scope}}/shared';

const StyledSafeAreaView = withUniwind(SafeAreaView);

export type ScreenProps = ComponentProps<typeof StyledSafeAreaView>;

/** Themed background and safe area. `edges` picks the insets it applies. */
export const Screen = ({ className, ...props }: ScreenProps) => (
  <StyledSafeAreaView className={cn('flex-1 bg-background', className)} {...props} />
);
