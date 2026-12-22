import { cloneElement, isValidElement, type ReactElement } from 'react';
import { mergeProps } from './merge-props';

/** Any prop: which ones make sense depends on the child. */
export type SlotProps = Record<string, unknown>;

/** Renders its only child with these props merged in: what `asChild` uses to avoid an extra wrapper. */
export const Slot = ({ children, ...slotProps }: SlotProps): ReactElement => {
  if (!isValidElement<Record<string, unknown>>(children)) {
    throw new Error('`asChild` needs exactly one React element as its child.');
  }
  return cloneElement(children, mergeProps(slotProps, children.props));
};
