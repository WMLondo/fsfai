/** `Omit` on each member of a union: with the one of TypeScript, the union is lost. */
export type DistributiveOmit<Props, Key extends PropertyKey> = Props extends unknown ? Omit<Props, Key> : never;
