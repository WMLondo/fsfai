'use client';

import { useEffect } from 'react';

// Without the types of Node: they would leak into code that runs in a browser.
declare const process: { env: { NODE_ENV?: string } };

export const isDevelopment = () => process.env.NODE_ENV !== 'production';

/** Writes the message in the console when there is one, and again only if it changes. */
export const useDevWarning = (message: string | false | undefined) => {
  useEffect(() => {
    if (message && isDevelopment()) {
      console.warn(message);
    }
  }, [message]);
};
