import { tv } from 'tailwind-variants';

export const switchStyles = tv({
  slots: {
    root: [
      'inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-field-border p-0.5',
      'transition-colors duration-150 data-checked:bg-accent motion-reduce:transition-none',
      'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      'data-disabled:pointer-events-none data-disabled:opacity-50',
    ],
    thumb: [
      'size-5 rounded-full bg-white shadow-sm transition-transform duration-150 data-checked:translate-x-5',
      'motion-reduce:transition-none',
    ],
  },
});
