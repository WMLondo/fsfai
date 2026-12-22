'use client';

import { Field } from '@base-ui/react/field';
import type { ComponentProps } from 'react';
import { withClassName } from '../../lib/with-class-name';
import { textFieldStyles } from './text-field.styles';

const styles = textFieldStyles();

export type TextFieldRootProps = ComponentProps<typeof Field.Root>;
export type TextFieldLabelProps = ComponentProps<typeof Field.Label>;
export type TextFieldInputProps = ComponentProps<typeof Field.Control>;
export type TextFieldDescriptionProps = ComponentProps<typeof Field.Description>;
export type TextFieldErrorProps = ComponentProps<typeof Field.Error>;

/** Links label, description and error to the input. `invalid` and `disabled` go here. */
export const TextFieldRoot = ({ className, ...props }: TextFieldRootProps) => (
  <Field.Root className={withClassName((value) => styles.root({ className: value }), className)} {...props} />
);

export const TextFieldLabel = ({ className, ...props }: TextFieldLabelProps) => (
  <Field.Label className={withClassName((value) => styles.label({ className: value }), className)} {...props} />
);

export const TextFieldInput = ({ className, ...props }: TextFieldInputProps) => (
  <Field.Control className={withClassName((value) => styles.input({ className: value }), className)} {...props} />
);

export const TextFieldDescription = ({ className, ...props }: TextFieldDescriptionProps) => (
  <Field.Description
    className={withClassName((value) => styles.description({ className: value }), className)}
    {...props}
  />
);

/** Shows native validation messages; with `match` it is always visible (server or form library errors). */
export const TextFieldError = ({ className, ...props }: TextFieldErrorProps) => (
  <Field.Error className={withClassName((value) => styles.error({ className: value }), className)} {...props} />
);
