'use client';

import { type SyntheticEvent, useRef, useState } from 'react';

type Task<T> = () => T | Promise<T>;

/**
 * Candado síncrono contra el doble envío. `isPending`/`isSubmitting` llegan después del re-render, así que dos
 * clics seguidos alcanzan a enviar dos veces; el `ref` se cierra en el mismo tick del primer clic.
 *
 * - `run(task)`: corre `task` si no hay otro en curso; si lo hay, no hace nada y devuelve `undefined`.
 * - `lock(handler)`: envuelve un `onSubmit`/`onClick`; con el candado cerrado hace `preventDefault` y lo ignora.
 * - `isLocked`: para deshabilitar el botón mientras dura el envío.
 *
 * El candado se libera en `finally`: tras un error se puede volver a enviar.
 */
export const useSubmitLock = () => {
  const lockedRef = useRef(false);
  const [isLocked, setIsLocked] = useState(false);

  const run = async <T>(task: Task<T>): Promise<T | undefined> => {
    if (lockedRef.current) {
      return undefined;
    }
    lockedRef.current = true;
    setIsLocked(true);
    try {
      return await task();
    } finally {
      lockedRef.current = false;
      setIsLocked(false);
    }
  };

  const lock =
    <E extends SyntheticEvent>(handler: (event: E) => unknown) =>
    (event: E): void => {
      if (lockedRef.current) {
        event.preventDefault();
        return;
      }
      void run(() => handler(event));
    };

  return { run, lock, isLocked };
};
