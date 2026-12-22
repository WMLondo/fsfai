import { tv } from 'tailwind-variants';

export const dialogStyles = tv({
  slots: {
    backdrop: [
      'fixed inset-0 z-50 bg-backdrop transition-opacity duration-200 motion-reduce:transition-none',
      'data-ending-style:opacity-0 data-starting-style:opacity-0',
    ],
    popup: [
      'fixed top-1/2 left-1/2 z-50 flex max-h-[85dvh] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4',
      'overflow-y-auto rounded-xl border border-border bg-overlay p-6 text-overlay-foreground shadow-xl outline-none',
      'transition-[opacity,scale] duration-200 motion-reduce:transition-none',
      'data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0',
    ],
    header: 'flex flex-col gap-1',
    title: 'text-lg font-semibold',
    description: 'text-sm text-muted',
    footer: 'flex justify-end gap-2',
  },
});
