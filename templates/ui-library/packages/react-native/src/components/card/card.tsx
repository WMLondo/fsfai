import type { ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { cardStyles } from './card.styles';

const styles = cardStyles();

export type CardProps = ComponentProps<typeof View>;
export type CardTextProps = ComponentProps<typeof Text>;

export const CardRoot = ({ className, ...props }: CardProps) => (
  <View className={styles.root({ className })} {...props} />
);

export const CardHeader = ({ className, ...props }: CardProps) => (
  <View className={styles.header({ className })} {...props} />
);

export const CardTitle = ({ className, ...props }: CardTextProps) => (
  <Text role="heading" className={styles.title({ className })} {...props} />
);

export const CardDescription = ({ className, ...props }: CardTextProps) => (
  <Text className={styles.description({ className })} {...props} />
);

export const CardContent = ({ className, ...props }: CardProps) => (
  <View className={styles.content({ className })} {...props} />
);

export const CardFooter = ({ className, ...props }: CardProps) => (
  <View className={styles.footer({ className })} {...props} />
);
