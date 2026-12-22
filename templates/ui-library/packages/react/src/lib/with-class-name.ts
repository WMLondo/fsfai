type StatefulClassName<TState> = string | ((state: TState) => string | undefined) | undefined;

/**
 * Base UI accepts `className` as a string or as a function of the component state. Returns the same shape after passing
 * the consumer's value through `styles` (a tailwind-variants function), so both forms can override the defaults.
 */
export const withClassName = <TState>(
  styles: (className: string | undefined) => string,
  className: StatefulClassName<TState>,
): string | ((state: TState) => string) =>
  typeof className === 'function' ? (state: TState) => styles(className(state)) : styles(className);
