import { TrueSheetOverlay } from '@lodev09/react-native-true-sheet';
import { Fragment, type ReactNode, useEffect, useId, useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import { portalStore } from './portal-store';

/** On iOS, native modals and sheets cover the React root: overlays need their own window. */
const Window = Platform.OS === 'ios' ? FullWindowOverlay : Fragment;

/** Renders the content of every `Portal`. `UIProvider` already includes one. */
export const PortalHost = (): ReactNode => {
  const portals = useSyncExternalStore(portalStore.subscribe, portalStore.getSnapshot, portalStore.getSnapshot);
  const { width, height } = useWindowDimensions();

  if (portals.size === 0) {
    return null;
  }
  return (
    <Window>
      <TrueSheetOverlay style={{ width, height }}>
        {[...portals].map(([id, children]) => (
          <Fragment key={id}>{children}</Fragment>
        ))}
      </TrueSheetOverlay>
    </Window>
  );
};

export type PortalProps = { children: ReactNode };

/** Moves its children to the `PortalHost`. React context does not cross it: provide it again inside. */
export const Portal = ({ children }: PortalProps): null => {
  const id = useId();

  useEffect(() => {
    portalStore.set(id, children);
  }, [id, children]);

  useEffect(() => () => portalStore.remove(id), [id]);

  return null;
};
