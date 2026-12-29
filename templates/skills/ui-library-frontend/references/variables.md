# Variables

## `const` by default

Use `const`. `let` only when the value really changes. Never `var`.

## Constants

- A fixed value with a meaning has a name, in SCREAMING_SNAKE_CASE, and is declared **in the file that uses it**, outside the
  component. If several files use it, it goes in the one that owns the concept (`*.styles.ts`, `*.context.ts`).
- Say where the number comes from if the name does not.
- Colors and radii are never constants: they come from the tokens (see `ui-library`).

```ts
/** Edge of the list that is still considered visible, in px. */
const EDGE = 32;
```

- An empty default array or object is a constant outside of the component. Written inside, it is a new one on each render, and
  effects and `useMemo` run again.

```ts
const NONE: ReadonlyArray<never> = [];
```

## `as const`

Use it on constant objects and arrays: values become literal and `readonly`. With `satisfies`, the shape is also checked
(see `types.md`).

```ts
const MIN_WIDTH = { sm: '40rem', md: '48rem', lg: '64rem' } as const;
type MinWidth = keyof typeof MIN_WIDTH;
```

## Maps instead of chains of conditions

A value that depends on a variant is a `Record`, not nested ternaries:

```ts
const SPINNER_SIZES: Record<ButtonSize, number> = { sm: 16, md: 20, lg: 20 };
```

If it is a class, it is not a map: it is a variant in `*.styles.ts`.

## No `enum`

Use a union of literals. If the values are needed at runtime, an `as const` array or object with its derived type.

```ts
const EDGES = ['both', 'start', 'end'] as const;
type Edge = (typeof EDGES)[number];
```

## `null` and `undefined`

- `undefined`: it was not given. In a public prop, the component uses its default, or is uncontrolled.
- `null`: explicitly nothing. A Select without a selection has `value={null}` and is still controlled, and a context
  without its provider is `null`.
- Do not use both for the same thing.
- `??` and `?.` instead of `||`, which also discards `0` and `''`. Use `||` only when you want that, such as
  `inputGroup?.disabled || disabled`.
