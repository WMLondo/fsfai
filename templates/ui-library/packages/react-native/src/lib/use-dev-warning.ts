import { useEffect } from 'react';

/** Tells the developer of the app about a wrong use, once for each message. */
export const useDevWarning = (message: string | false | undefined) => {
  useEffect(() => {
    if (message && __DEV__) console.warn(message);
  }, [message]);
};
