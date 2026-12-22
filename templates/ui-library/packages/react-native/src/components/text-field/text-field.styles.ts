import { tv } from 'tailwind-variants';

export const textFieldStyles = tv({
  slots: {
    root: 'gap-1.5',
    label: 'text-sm font-medium text-foreground',
    input: 'min-h-11 rounded-md border border-field-border bg-field px-3 text-base text-foreground focus:border-focus',
    description: 'text-sm text-muted',
    error: 'text-sm text-danger-text',
  },
  variants: {
    invalid: { true: { input: 'border-danger focus:border-danger' } },
    disabled: { true: { root: 'opacity-50' } },
  },
});
