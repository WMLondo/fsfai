import { useCallback, useState } from 'react';

type ControllableState<TValue> = {
  value: TValue | undefined;
  defaultValue: TValue;
  onChange?: (value: TValue) => void;
};

/** State that the parent controls when it passes `value`, and that is internal otherwise. */
export const useControllableState = <TValue>({ value, defaultValue, onChange }: ControllableState<TValue>) => {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;

  const setValue = useCallback(
    (next: TValue) => {
      if (!isControlled) {
        setInternal(next);
      }
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  return [isControlled ? value : internal, setValue] as const;
};
