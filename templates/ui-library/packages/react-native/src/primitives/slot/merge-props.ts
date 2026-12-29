import { cn } from '{{scope}}/shared';

type Props = Record<string, unknown>;

const isHandler = (name: string, value: unknown): value is (...args: Array<unknown>) => unknown =>
  /^on[A-Z]/.test(name) && typeof value === 'function';

/** Props of a slotted child: its own win, except handlers (both run, child first), `className` and `style` (merged). */
export const mergeProps = (slotProps: Props, childProps: Props): Props => {
  const merged: Props = { ...slotProps, ...childProps };
  for (const [name, slotValue] of Object.entries(slotProps)) {
    const childValue = childProps[name];
    if (isHandler(name, slotValue) && isHandler(name, childValue)) {
      merged[name] = (...args: Array<unknown>) => {
        childValue(...args);
        slotValue(...args);
      };
    } else if (childValue === undefined) {
      merged[name] = slotValue;
    }
  }
  if (typeof slotProps.className === 'string' && typeof childProps.className === 'string') {
    merged.className = cn(slotProps.className, childProps.className);
  }
  if (slotProps.style && childProps.style) {
    merged.style = [slotProps.style, childProps.style];
  }
  return merged;
};
