import { type ComponentProps, type ReactNode, useEffect, useMemo } from 'react';
import { BackHandler, type GestureResponderEvent, Pressable, Text, View } from 'react-native';
import { createStrictContext } from '../../lib/create-strict-context';
import { useControllableState } from '../../lib/use-controllable-state';
import { Portal } from '../portal';
import { Slot } from '../slot';

type DialogContextValue = { open: boolean; setOpen: (open: boolean) => void };

const [DialogContext, useDialog] = createStrictContext<DialogContextValue>('Dialog.Root');

export { useDialog };

export type DialogRootProps = {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export const DialogRoot = ({ children, open: openProp, defaultOpen = false, onOpenChange }: DialogRootProps) => {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange });
  const value = useMemo(() => ({ open, setOpen }), [open, setOpen]);
  return <DialogContext value={value}>{children}</DialogContext>;
};

type DialogActionProps = ComponentProps<typeof Pressable> & { asChild?: boolean };

const DialogAction = ({ asChild = false, nextOpen, onPress, ...props }: DialogActionProps & { nextOpen: boolean }) => {
  const { setOpen } = useDialog();
  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event);
    setOpen(nextOpen);
  };
  return asChild ? (
    <Slot {...props} onPress={handlePress} />
  ) : (
    <Pressable role="button" {...props} onPress={handlePress} />
  );
};

export type DialogTriggerProps = DialogActionProps;
export type DialogCloseProps = DialogActionProps;

export const DialogTrigger = (props: DialogTriggerProps) => <DialogAction {...props} nextOpen />;
export const DialogClose = (props: DialogCloseProps) => <DialogAction {...props} nextOpen={false} />;

export type DialogPortalProps = { children: ReactNode };

/** Mounts its children above the app only while the dialog is open. The Android back button closes it. */
export const DialogPortal = ({ children }: DialogPortalProps) => {
  const dialog = useDialog();
  const { open, setOpen } = dialog;

  useEffect(() => {
    if (!open) {
      return;
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setOpen(false);
      return true;
    });
    return () => subscription.remove();
  }, [open, setOpen]);

  return open ? (
    <Portal>
      <DialogContext value={dialog}>{children}</DialogContext>
    </Portal>
  ) : null;
};

export type DialogOverlayProps = ComponentProps<typeof Pressable> & {
  /** Close the dialog when the overlay is pressed. */
  closeOnPress?: boolean;
};

export const DialogOverlay = ({ closeOnPress = true, onPress, ...props }: DialogOverlayProps) => {
  const { setOpen } = useDialog();
  return (
    <Pressable
      accessible={false}
      importantForAccessibility="no"
      {...props}
      onPress={(event) => {
        onPress?.(event);
        if (closeOnPress) {
          setOpen(false);
        }
      }}
    />
  );
};

export type DialogContentProps = ComponentProps<typeof View>;

export const DialogContent = (props: DialogContentProps) => {
  const { setOpen } = useDialog();
  return (
    <View
      role="dialog"
      aria-modal
      accessibilityViewIsModal
      onAccessibilityEscape={() => setOpen(false)}
      {...props}
    />
  );
};

export type DialogTitleProps = ComponentProps<typeof Text>;
export type DialogDescriptionProps = ComponentProps<typeof Text>;

export const DialogTitle = (props: DialogTitleProps) => <Text role="heading" {...props} />;
export const DialogDescription = (props: DialogDescriptionProps) => <Text {...props} />;
