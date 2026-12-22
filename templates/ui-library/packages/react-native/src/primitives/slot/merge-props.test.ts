import { describe, expect, it, vi } from 'vitest';
import { mergeProps } from './merge-props';

describe('mergeProps', () => {
  it('runs both handlers, the child first', () => {
    const calls: Array<string> = [];
    const { onPress } = mergeProps({ onPress: () => calls.push('slot') }, { onPress: () => calls.push('child') });
    (onPress as () => void)();
    expect(calls).toEqual(['child', 'slot']);
  });

  it('keeps the slot handler when the child has none or passes undefined', () => {
    const onPress = vi.fn();
    expect(mergeProps({ onPress }, {}).onPress).toBe(onPress);
    expect(mergeProps({ onPress }, { onPress: undefined }).onPress).toBe(onPress);
  });

  it('merges className with the child winning conflicts', () => {
    expect(mergeProps({ className: 'p-2 flex-1' }, { className: 'p-4' }).className).toBe('flex-1 p-4');
  });
});
