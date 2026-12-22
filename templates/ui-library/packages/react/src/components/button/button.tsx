'use client';

import { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps } from 'react';
import { withClassName } from '../../lib/with-class-name';
import { buttonStyles, type ButtonVariants } from './button.styles';

export type ButtonProps = ComponentProps<typeof BaseButton> & ButtonVariants;

/** Use `render` to change the element: `<Button nativeButton={false} render={<a href="/docs" />}>`. */
export const Button = ({ variant, size, className, ...props }: ButtonProps) => (
  <BaseButton
    className={withClassName((value) => buttonStyles({ variant, size, className: value }), className)}
    {...props}
  />
);
