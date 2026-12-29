# Discriminated unions

A union of types that share a literal property (the _discriminant_), so TypeScript narrows each branch. In this library
they are the main tool to design props: **what makes no sense must not compile**.

## Exclusive props

Each branch says what it has, and forbids the rest with `?: never`. Without the `never`, TypeScript accepts a mix.

```ts
// ❌ accepts `loadingLabel` with `asChild`, where it does nothing
type ButtonElementProps = { asChild?: boolean; loading?: boolean; loadingLabel?: string };

// ✅
type ButtonElementProps =
  | { asChild: true; loading?: never; loadingLabel?: never }
  | { asChild?: false; loading?: boolean; loadingLabel?: string };
```

The default branch has the discriminant optional (`asChild?: false`), so the simple use needs nothing.

## An accessible name is required

If a component can end up without a name, the types ask for it.

```ts
/** An icon-only button does not compile without a name. */
type ButtonContentProps = { iconOnly: true; 'aria-label': string } | { iconOnly?: false; 'aria-label'?: string };

/** A group does not compile without a name. */
type GroupNameProps =
  | { label: string; 'aria-label'?: never; 'aria-labelledby'?: never }
  | { label?: never; 'aria-label': string; 'aria-labelledby'?: never }
  | { label?: never; 'aria-label'?: never; 'aria-labelledby': string };
```

The same goes for the text of an action that the library adds: `onRemove` requires `removeLabel`.

## Modes

A prop that changes the type of others, such as a single or multiple selection:

```ts
type SelectionProps<Value extends string> =
  | { selection: 'single'; maxSelected?: never }
  | { selection: 'multiple'; maxSelected?: number };
```

Small unions with a name, joined with `&`, read better than one big union:

```ts
export type TagGroupProps<Value extends string = string> = TagGroupOwnProps &
  TagGroupSelectionProps<Value> &
  TagGroupRemoveProps<Value> &
  TagGroupTextProps;
```

## Narrowing after destructuring

Checking a destructured discriminant narrows its siblings, but not the ones with a default value, nor what is left in `...props`. If a
branch does not narrow, check the discriminant on the whole `props` object before reaching for `as`.

## States and events

For internal state, a union removes the impossible combinations of several booleans. With events, use a pure reducer:

```ts
export type MenuEvent = { type: 'open' } | { type: 'back' } | { type: 'select'; kind: MenuItemKind };

export const menuReducer = (level: MenuLevel, event: MenuEvent): MenuLevel => {
  switch (event.type) {
    case 'open':
      return 'menu';
    case 'back':
      return level === 'submenu' ? 'menu' : 'closed';
    case 'select':
      return CLOSES[event.kind] ? 'closed' : level;
  }
};
```

## Exhaustiveness

Declare the return type and do not write a `default`: a new member without its `case` does not compile. For a simple
relation use a `Record<Union, X>`, which also has to be complete.

```ts
const CLOSES: Record<MenuItemKind, boolean> = { item: true, checkbox: false, radio: true };
```

## When not to

Do not use a union for props that are independent, or if the message of the error would confuse more than it helps. For what the
types cannot see (two items with the same `value`), warn in development: see `react.md`.
