import type { ComponentProps } from 'react';
import { cardStyles } from './card.styles';

const styles = cardStyles();

export type CardProps = ComponentProps<'div'>;
export type CardTitleProps = ComponentProps<'h3'>;
export type CardDescriptionProps = ComponentProps<'p'>;

export const CardRoot = ({ className, ...props }: CardProps) => <div className={styles.root({ className })} {...props} />;

export const CardHeader = ({ className, ...props }: CardProps) => (
  <div className={styles.header({ className })} {...props} />
);

export const CardTitle = ({ className, children, ...props }: CardTitleProps) => (
  <h3 className={styles.title({ className })} {...props}>
    {children}
  </h3>
);

export const CardDescription = ({ className, ...props }: CardDescriptionProps) => (
  <p className={styles.description({ className })} {...props} />
);

export const CardContent = ({ className, ...props }: CardProps) => (
  <div className={styles.content({ className })} {...props} />
);

export const CardFooter = ({ className, ...props }: CardProps) => (
  <div className={styles.footer({ className })} {...props} />
);
