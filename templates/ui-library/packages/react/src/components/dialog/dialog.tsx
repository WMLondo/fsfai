'use client';

import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ComponentProps } from 'react';
import { withClassName } from '../../lib/with-class-name';
import { dialogStyles } from './dialog.styles';

const styles = dialogStyles();

export type DialogRootProps = ComponentProps<typeof BaseDialog.Root>;
export type DialogTriggerProps = ComponentProps<typeof BaseDialog.Trigger>;
export type DialogContentProps = ComponentProps<typeof BaseDialog.Popup>;
export type DialogTitleProps = ComponentProps<typeof BaseDialog.Title>;
export type DialogDescriptionProps = ComponentProps<typeof BaseDialog.Description>;
export type DialogCloseProps = ComponentProps<typeof BaseDialog.Close>;
export type DialogSectionProps = ComponentProps<'div'>;

export const DialogRoot = (props: DialogRootProps) => <BaseDialog.Root {...props} />;

/** Unstyled: pass the look with `render={<Button />}`. */
export const DialogTrigger = (props: DialogTriggerProps) => <BaseDialog.Trigger {...props} />;

/** Unstyled: pass the look with `render={<Button />}`. */
export const DialogClose = (props: DialogCloseProps) => <BaseDialog.Close {...props} />;

/** Portal, backdrop and popup. */
export const DialogContent = ({ className, ...props }: DialogContentProps) => (
  <BaseDialog.Portal>
    <BaseDialog.Backdrop className={styles.backdrop()} />
    <BaseDialog.Popup className={withClassName((value) => styles.popup({ className: value }), className)} {...props} />
  </BaseDialog.Portal>
);

export const DialogHeader = ({ className, ...props }: DialogSectionProps) => (
  <div className={styles.header({ className })} {...props} />
);

export const DialogTitle = ({ className, ...props }: DialogTitleProps) => (
  <BaseDialog.Title className={withClassName((value) => styles.title({ className: value }), className)} {...props} />
);

export const DialogDescription = ({ className, ...props }: DialogDescriptionProps) => (
  <BaseDialog.Description
    className={withClassName((value) => styles.description({ className: value }), className)}
    {...props}
  />
);

export const DialogFooter = ({ className, ...props }: DialogSectionProps) => (
  <div className={styles.footer({ className })} {...props} />
);
