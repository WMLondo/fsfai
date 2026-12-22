import { tv, type VariantProps } from 'tailwind-variants';

export const buttonStyles = tv({
  base: [
    'inline-flex cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap font-medium',
    'transition-[background-color,scale] duration-150 active:scale-[0.98] motion-reduce:transition-none',
    'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'data-disabled:pointer-events-none data-disabled:opacity-50',
  ],
  variants: {
    variant: {
      primary: 'bg-accent text-accent-foreground hover:bg-accent/90',
      secondary: 'bg-default text-default-foreground hover:bg-default/80',
      outline: 'border border-border bg-transparent text-foreground hover:bg-default/60',
      ghost: 'bg-transparent text-foreground hover:bg-default/60',
      danger: 'bg-danger text-danger-foreground hover:bg-danger/90',
    },
    size: {
      sm: 'h-8 rounded-sm px-3 text-sm',
      md: 'h-10 rounded-md px-4 text-sm',
      lg: 'h-12 rounded-md px-6 text-base',
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

export type ButtonVariants = VariantProps<typeof buttonStyles>;
