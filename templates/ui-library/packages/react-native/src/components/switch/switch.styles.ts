import { tv } from 'tailwind-variants';

export const switchStyles = tv({
  slots: {
    root: 'h-8 w-13 justify-center overflow-hidden rounded-full bg-field-border p-0.5 disabled:opacity-50',
    track: 'absolute inset-0 bg-accent',
    thumb: 'size-7 rounded-full bg-white',
  },
});
