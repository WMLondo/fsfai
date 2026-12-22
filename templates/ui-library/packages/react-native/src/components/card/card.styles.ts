import { tv } from 'tailwind-variants';

export const cardStyles = tv({
  slots: {
    root: 'gap-4 rounded-lg border border-border bg-surface p-5',
    header: 'gap-1',
    title: 'text-lg font-semibold text-surface-foreground',
    description: 'text-sm text-muted',
    content: 'gap-3',
    footer: 'flex-row items-center gap-2',
  },
});
