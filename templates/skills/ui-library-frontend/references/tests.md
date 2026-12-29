# Tests

{{testRunner}} in both packages; the test files import from `vitest`. `{{packageManager}} run test` from the root.

| Package                 | What is tested                                                        | Files                    |
| ----------------------- | --------------------------------------------------------------------- | ------------------------ |
| `packages/react`        | Behavior in happy-dom with Testing Library, pure logic, types         | `*.test.tsx`, `*.test.ts` |
| `packages/react-native` | Pure logic and the classes of `*.styles.ts`. No components            | `*.test.ts` only          |

The test goes next to what it tests, with its name.

## What to test

- What the user gets: roles, names, keyboard, focus, which callback is called and with what.
- What this library adds. Not Base UI, not Tailwind.
- That `className` wins over the defaults, and that `ref` and the other props reach the right element.
- The mistakes: the error outside of a provider, the warning in development, the uses that must not compile.
- Every bug that is fixed gets a test that failed before.

## Names

`describe` with the component or the function. `it` says the behavior in the present, **without "should"**:

```tsx
describe('nextTagValue', () => {
  it('keeps the order of the presses', () => {
    expect(next({ value: ['it', 'ux'], item: 'qa' })).toEqual(['it', 'ux', 'qa']);
  });
});
```

One behavior per test. Tests do not depend on their order.

## Tables

Several cases of the same rule go in an `it.each`, with a title that shows the data:

```ts
it.each([
  { required: false, value: ['ux'], item: 'ux', expected: [] },
  { required: true, value: ['ux'], item: 'ux', expected: null },
])('required $required: $item on $value gives $expected', ({ required, value, item, expected }) => {
  expect(next({ required, value, item })).toEqual(expected);
});
```

## Components (web)

- `afterEach(cleanup)` in each file: it is not automatic here.
- Look for elements as a user would: `getByRole` with `name`, then `getByText`. `getByTestId` is the last resort.
- `userEvent` to click, type and move with the keyboard. `fireEvent` only for what it cannot do, such as `scroll` or touch.
- There is no `jest-dom`. Use `getAttribute`, `document.activeElement`, `toBeTruthy()` and `toBeNull()`.
- happy-dom has no layout: sizes and positions are 0. Simulate them, or take the calculation out to a pure function.
- Look at a class only when the class is the behavior (a variant, `className` winning), and never the whole string.
- Restore spies and fake timers: `vi.restoreAllMocks()`, `vi.useRealTimers()`.

## Types

A union that forbids a use has a test. `check-types` fails if the use starts to compile. The comment says the reason:

```tsx
it('does not compile as icon-only without a name', () => {
  // @ts-expect-error `aria-label` is required with `iconOnly`.
  render(<Button iconOnly />);
  expect(screen.getByRole('button')).toBeTruthy();
});
```

Put the directive right above the line that fails, and only one mistake in each: with two, one could be fixed and nobody
would see it. For a type without JSX, use `expectTypeOf`.

## Snapshots

Do not use them: they get approved without being looked at.
