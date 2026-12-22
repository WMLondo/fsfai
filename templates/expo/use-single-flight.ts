import { useCallback, useRef, useState } from 'react';

type SingleFlight<TArgs extends ReadonlyArray<unknown>> = {
  run: (...args: TArgs) => Promise<void>;
  isPending: boolean;
};

/**
 * Envuelve una acción async para que no corra dos veces a la vez: el candado es un ref (síncrono), así un doble toque
 * antes del re-render no la dispara de nuevo. `isPending` sirve para el spinner / `isDisabled`.
 */
export const useSingleFlight = <TArgs extends ReadonlyArray<unknown>>(
  action: (...args: TArgs) => Promise<void>,
): SingleFlight<TArgs> => {
  const inFlight = useRef(false);
  const [isPending, setIsPending] = useState(false);

  const run = useCallback(
    async (...args: TArgs): Promise<void> => {
      if (inFlight.current) {
        return;
      }
      inFlight.current = true;
      setIsPending(true);
      try {
        await action(...args);
      } finally {
        inFlight.current = false;
        setIsPending(false);
      }
    },
    [action],
  );

  return { run, isPending };
};
