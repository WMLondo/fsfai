import { TrueSheet, type TrueSheetProps } from '@lodev09/react-native-true-sheet';
import { type ComponentProps, type ReactNode, type RefObject, useMemo, useRef } from 'react';
import { type GestureResponderEvent, Pressable, Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';
import { createStrictContext } from '../../lib/create-strict-context';
import { Slot } from '../../primitives/slot';
import { sheetStyles } from './sheet.styles';

type SheetContextValue = {
  sheetRef: RefObject<TrueSheet | null>;
  present: () => void;
  dismiss: () => void;
};

const styles = sheetStyles();
const [SheetContext, useSheet] = createStrictContext<SheetContextValue>('Sheet.Root');

/** `present()` and `dismiss()` of the closest `Sheet.Root`. */
export { useSheet };

export type SheetRootProps = { children: ReactNode };

export const SheetRoot = ({ children }: SheetRootProps) => {
  const sheetRef = useRef<TrueSheet>(null);
  const value = useMemo(
    () => ({
      sheetRef,
      present: () => void sheetRef.current?.present(),
      dismiss: () => void sheetRef.current?.dismiss(),
    }),
    [],
  );
  return <SheetContext value={value}>{children}</SheetContext>;
};

export type SheetActionProps = ComponentProps<typeof Pressable> & { asChild?: boolean };

export const SheetTrigger = ({ asChild = false, onPress, ...props }: SheetActionProps) => {
  const { present } = useSheet();
  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event);
    present();
  };
  return asChild ? (
    <Slot {...props} onPress={handlePress} />
  ) : (
    <Pressable role="button" {...props} onPress={handlePress} />
  );
};

export const SheetClose = ({ asChild = false, onPress, ...props }: SheetActionProps) => {
  const { dismiss } = useSheet();
  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event);
    dismiss();
  };
  return asChild ? (
    <Slot {...props} onPress={handlePress} />
  ) : (
    <Pressable role="button" {...props} onPress={handlePress} />
  );
};

export type SheetContentProps = Omit<TrueSheetProps, 'ref' | 'style'> & { className?: string };

/** Native sheet (UISheetPresentationController / Material). `detents` sets its heights: `'auto'` or 0 to 1. */
export const SheetContent = ({ className, children, detents = ['auto'], ...props }: SheetContentProps) => {
  const { sheetRef } = useSheet();
  const backgroundColor = useCSSVariable('--color-overlay');
  return (
    <TrueSheet
      ref={sheetRef}
      detents={detents}
      backgroundColor={typeof backgroundColor === 'string' ? backgroundColor : undefined}
      {...props}
    >
      <View className={styles.content({ className })}>{children}</View>
    </TrueSheet>
  );
};

export type SheetTextProps = ComponentProps<typeof Text>;

export const SheetTitle = ({ className, ...props }: SheetTextProps) => (
  <Text role="heading" className={styles.title({ className })} {...props} />
);

export const SheetDescription = ({ className, ...props }: SheetTextProps) => (
  <Text className={styles.description({ className })} {...props} />
);
