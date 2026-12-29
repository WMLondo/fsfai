import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDevWarning } from './use-dev-warning';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('useDevWarning', () => {
  it('writes the message once while it does not change', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { rerender } = renderHook(() => useDevWarning('Missing name'));
    rerender();
    expect(warn).toHaveBeenCalledExactlyOnceWith('Missing name');
  });

  it('writes nothing in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderHook(() => useDevWarning('Missing name'));
    expect(warn).not.toHaveBeenCalled();
  });
});
