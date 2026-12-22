'use client';

import { Switch as BaseSwitch } from '@base-ui/react/switch';
import type { ComponentProps } from 'react';
import { withClassName } from '../../lib/with-class-name';
import { switchStyles } from './switch.styles';

const styles = switchStyles();

export type SwitchProps = Omit<ComponentProps<typeof BaseSwitch.Root>, 'children'>;

/** Needs an accessible name: wrap it in a `<label>` or pass `aria-label`. */
export const Switch = ({ className, ...props }: SwitchProps) => (
  <BaseSwitch.Root className={withClassName((value) => styles.root({ className: value }), className)} {...props}>
    <BaseSwitch.Thumb className={styles.thumb()} />
  </BaseSwitch.Root>
);
