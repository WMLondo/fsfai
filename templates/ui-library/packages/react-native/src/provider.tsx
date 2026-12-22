import type { ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PortalHost } from './primitives/portal';

export type UIProviderProps = { children: ReactNode };

/** Everything the components need. Goes once, at the root of the app. */
export const UIProvider = ({ children }: UIProviderProps) => (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <KeyboardProvider>
        {children}
        <PortalHost />
      </KeyboardProvider>
    </SafeAreaProvider>
  </GestureHandlerRootView>
);
