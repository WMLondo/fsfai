import { tv, type VariantProps } from 'tailwind-variants';

export const buttonStyles = tv({
  slots: {
    root: 'flex-row items-center justify-center gap-2 disabled:opacity-50',
    label: 'font-medium',
    spinner: '',
  },
  variants: {
    variant: {
      primary: { root: 'bg-accent', label: 'text-accent-foreground', spinner: 'accent-accent-foreground' },
      secondary: { root: 'bg-default', label: 'text-default-foreground', spinner: 'accent-default-foreground' },
      outline: { root: 'border border-border', label: 'text-foreground', spinner: 'accent-foreground' },
      ghost: { root: 'active:bg-default', label: 'text-foreground', spinner: 'accent-foreground' },
      danger: { root: 'bg-danger', label: 'text-danger-foreground', spinner: 'accent-danger-foreground' },
    },
    size: {
      sm: { root: 'min-h-9 rounded-sm px-3', label: 'text-sm' },
      md: { root: 'min-h-11 rounded-md px-4', label: 'text-base' },
      lg: { root: 'min-h-13 rounded-md px-6', label: 'text-lg' },
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

export type ButtonVariants = VariantProps<typeof buttonStyles>;
