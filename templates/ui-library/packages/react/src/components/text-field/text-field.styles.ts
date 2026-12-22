import { tv } from 'tailwind-variants';

export const textFieldStyles = tv({
  slots: {
    root: 'flex flex-col gap-1.5',
    label: 'text-sm font-medium text-foreground',
    input: [
      'h-10 w-full rounded-md border border-field-border bg-field px-3 text-base text-foreground placeholder:text-muted sm:text-sm',
      'outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus/40',
      'data-disabled:opacity-50 data-invalid:border-danger',
    ],
    description: 'text-sm text-muted',
    error: 'text-sm text-danger-text',
  },
});
