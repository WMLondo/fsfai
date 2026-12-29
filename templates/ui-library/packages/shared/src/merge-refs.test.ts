import type { RefObject } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { mergeRefs } from './merge-refs';

describe('mergeRefs', () => {
  it('gives the element to every ref, and clears them on cleanup', () => {
    const element = { id: 'element' };
    const objectRef: RefObject<typeof element | null> = { current: null };
    const functionRef = vi.fn();
    const detach = mergeRefs<typeof element>(objectRef, functionRef, undefined)(element);

    expect(objectRef.current).toBe(element);
    expect(functionRef).toHaveBeenLastCalledWith(element);

    if (typeof detach === 'function') detach();
    expect(objectRef.current).toBeNull();
    expect(functionRef).toHaveBeenLastCalledWith(null);
  });

  it('runs the cleanup of a ref that returns one', () => {
    const cleanup = vi.fn();
    const detach = mergeRefs<string>(() => cleanup)('element');

    if (typeof detach === 'function') detach();
    expect(cleanup).toHaveBeenCalledOnce();
  });
});
