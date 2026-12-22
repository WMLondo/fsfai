import type { ComponentProps } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import * as DialogPrimitive from '../../primitives/dialog';
import { dialogStyles } from './dialog.styles';

const styles = dialogStyles();
const ENTER_DURATION = 160;
const ENTER_SCALE = 0.95;

export const DialogRoot = DialogPrimitive.DialogRoot;
export const DialogTrigger = DialogPrimitive.DialogTrigger;
export const DialogClose = DialogPrimitive.DialogClose;

export type DialogContentProps = DialogPrimitive.DialogContentProps & {
  /** Close the dialog when the backdrop is pressed. */
  closeOnOverlayPress?: boolean;
};

/** Portal, backdrop and panel. */
export const DialogContent = ({ className, closeOnOverlayPress, ...props }: DialogContentProps) => (
  <DialogPrimitive.DialogPortal>
    <Animated.View entering={FadeIn.duration(ENTER_DURATION)} className={styles.container()}>
      <DialogPrimitive.DialogOverlay className={styles.overlay()} closeOnPress={closeOnOverlayPress} />
      <Animated.View
        entering={ZoomIn.duration(ENTER_DURATION).withInitialValues({ transform: [{ scale: ENTER_SCALE }] })}
        pointerEvents="box-none"
      >
        <DialogPrimitive.DialogContent className={styles.content({ className })} {...props} />
      </Animated.View>
    </Animated.View>
  </DialogPrimitive.DialogPortal>
);

export type DialogSectionProps = ComponentProps<typeof View>;

export const DialogHeader = ({ className, ...props }: DialogSectionProps) => (
  <View className={styles.header({ className })} {...props} />
);

export const DialogTitle = ({ className, ...props }: DialogPrimitive.DialogTitleProps) => (
  <DialogPrimitive.DialogTitle className={styles.title({ className })} {...props} />
);

export const DialogDescription = ({ className, ...props }: DialogPrimitive.DialogDescriptionProps) => (
  <DialogPrimitive.DialogDescription className={styles.description({ className })} {...props} />
);

export const DialogFooter = ({ className, ...props }: DialogSectionProps) => (
  <View className={styles.footer({ className })} {...props} />
);
