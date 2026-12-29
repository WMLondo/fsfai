import type { Ref, RefCallback } from 'react';

const attach = <T>(ref: Ref<T> | undefined, element: T): (() => void) => {
  if (typeof ref === 'function') {
    const cleanup = ref(element);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (ref) {
    ref.current = element;
  }
  return () => {
    if (ref) {
      ref.current = null;
    }
  };
};

/** For a component that needs the element whose `ref` it also gives to the app. Keep the result between renders. */
export const mergeRefs =
  <T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> =>
  (element: T) => {
    const cleanups = refs.map((ref) => attach(ref, element));
    return () => {
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  };
