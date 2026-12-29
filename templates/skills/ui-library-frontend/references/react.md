# React (web and native)

React 19. What is only for React Native is in `react-native.md`.

## Components

- Arrow function, named export, props typed with `type <Component>Props`.
- Destructure what the component uses and pass the rest with `...props`. Never drop a prop in silence: if it is not
  supported, take it out of the type.
- Think about the order of `{...props}`. What goes **before** it is a default that the consumer can change; what goes
  **after** always wins. Use after for what would break the component (state, `role`, the `className` already joined).
- `ref` is a normal prop, included in `ComponentProps`. No `forwardRef`.
- No component inside another: React mounts it again on every render.

```tsx
export const DialogDescription = ({ className, ...props }: DialogDescriptionProps) => (
  <BaseDialog.Description
    className={withClassName((value) => styles.description({ className: value }), className)}
    {...props}
  />
);
```

## Designing the props

- Few and required when they have no good default. Each optional prop is one more state to test, on two platforms.
- Exclusive props are a union (see `discriminated-unions.md`).
- `children` for free content; parts when the consumer has to place them; data (`options`) only if the component needs to know
  all of them, for searching or virtualizing.
- Before adding a prop, check if `className`, `render` / `asChild` or composition already solves it.
- **No text written in the library**, not even in an `aria-label`: it does not know the language of the app. Ask for it
  with a prop.

## Controlled and uncontrolled

A component with a value accepts `value` + `onValueChange` and also `defaultValue`. On the web, Base UI does it: pass the
props. On native, `useControllableState`. Never copy `value` to a state with an effect.

## State

- What can be computed from props or state is computed while rendering. It is not another state.
- To start again when something changes, use a `key`, not an effect.
- Use the function form when the next state depends on the current one: `setTags((current) => [...current, tag])`.
- On the web, visual states (hover, focus, open, checked) are not React state: style the data attributes of Base UI.

## Context

- For the parts of a compound component, or for a group that gives something to its items.
- Read it with `use(Context)`.
- **Required parent**: the default is `null`, and a hook throws an error that says what is missing.

```ts
export const useTagGroup = (): TagGroupContextValue => {
  const value = use(TagGroupContext);
  if (value === null) {
    throw new Error('Tag must be rendered inside <TagGroup>.');
  }
  return value;
};
```

- **Optional parent** (a Button that can be in a ButtonGroup): `use(ButtonGroupContext)` and handle the `null`.
- An object as a value goes in a `useMemo`: otherwise all its readers render each time.
- Render `<TagGroupContext value={…}>`, without `.Provider`.

## Effects

An effect is to synchronize with something outside of React: the DOM, a timer, a subscription, measuring.

- Not to compute a value, nor to react to an event: that goes in the handler.
- Always clean up what it starts: listeners, timers, observers.
- `useLayoutEffect` only to measure or move the focus before painting.
- No `document`, `window` or measures while rendering: `packages/react` also renders on a server.
- Do not leave dependencies out. If one changes too much, fix where it comes from.

## `useMemo` and `useCallback`

The project does not use React Compiler, so they are written by hand, and only where the identity matters:

- The value of a context, a merged ref (`useMemo(() => mergeRefs(ownRef, ref), [ref])`), or a dependency of an effect.
- A calculation that is expensive for real, such as filtering a long list.

Not for a cheap calculation or for a handler that goes to a plain element.

## Conditional render

Use `condition ? <X /> : null`. `count && <X />` draws a `0`, which on native throws if it is outside of a `Text`. For
conditional props, `{...(isLoading && { 'aria-busy': true })}` is fine.

## Warnings in development

For a misuse that the types cannot see (a repeated `value`, a name that is missing), write a `console.warn` that says which
component, what is wrong and how to fix it. Only in development, and in an effect: `useDevWarning`, on both
platforms. Throw an error only if it cannot work at all.

## `'use client'` (web)

In the first line of each file with hooks, context or Base UI. Never in `index.ts` or in `*.styles.ts`: they have to
work from a server component.
