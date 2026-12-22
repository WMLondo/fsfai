import { tv } from 'tailwind-variants';

export const cardStyles = tv({
  slots: {
    root: 'flex flex-col gap-4 rounded-lg border border-border bg-surface p-6 text-surface-foreground',
    header: 'flex flex-col gap-1',
    title: 'text-lg font-semibold',
    description: 'text-sm text-muted',
    content: 'flex flex-col gap-3',
    footer: 'flex items-center gap-2',
  },
});
