import { tv } from 'tailwind-variants';

export const dialogStyles = tv({
  slots: {
    container: 'absolute inset-0 justify-center p-5',
    overlay: 'absolute inset-0 bg-backdrop',
    content: 'w-full max-w-md gap-5 self-center rounded-xl border border-border bg-overlay p-5',
    header: 'gap-1',
    title: 'text-lg font-semibold text-overlay-foreground',
    description: 'text-base text-muted',
    footer: 'flex-row justify-end gap-2',
  },
});
