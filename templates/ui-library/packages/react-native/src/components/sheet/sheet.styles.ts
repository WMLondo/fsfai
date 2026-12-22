import { tv } from 'tailwind-variants';

export const sheetStyles = tv({
  slots: {
    content: 'gap-5 p-5 pb-safe-offset-5',
    title: 'text-lg font-semibold text-overlay-foreground',
    description: 'text-base text-muted',
  },
});
