import { createContext, use } from 'react';

/** Context without a default value: reading it outside its provider throws with the name of the missing parent. */
export const createStrictContext = <TValue>(parentName: string) => {
  const Context = createContext<TValue | null>(null);

  const useStrictContext = (): TValue => {
    const value = use(Context);
    if (value === null) {
      throw new Error(`This component must be rendered inside <${parentName}>.`);
    }
    return value;
  };

  return [Context, useStrictContext] as const;
};
