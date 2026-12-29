import { describe, expect, it } from 'vitest';
import { assertNever } from './assert-never.js';

describe('assertNever', () => {
  it('throws with the value that no case handled', () => {
    expect(() => assertNever('archived' as never)).toThrow('Unexpected value: "archived"');
  });
});
