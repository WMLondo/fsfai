# Functions

## Principles

- Pure whenever possible: the same input gives the same output, without side effects.
- One responsibility. If you need a comment to separate parts, split the function.
- Do not mutate arguments.
- Return early instead of nesting.

## Take the logic out of the component

What can be decided without React goes in its own file, next to the component, with its own test: the next value of a
selection, the pages that are drawn, the step of a slider. This matters most on native, where only pure logic has
automated tests.

```ts
// next-tag-value.ts
/** Selection after pressing a tag, or `null` if it does not change. */
export const nextTagValue = <Value extends string>({ value, item, … }: NextTagValue<Value>): Array<Value> | null => {
  // …
};
```

The component only connects it to the state and the events.

When both platforms need the same logic, use the same file name, signature and tests in both packages. They do not import from
each other. If you fix one, check the other.

## Arguments

- One argument, or two or three with an obvious order: positional. `snapValue(value, scale)`, `getPlaces(page, pageCount)`.
- More than that, several of the same type, or any boolean: an object. A loose `true` says nothing at the call.

```ts
// ❌
nextTagValue(['ux'], 'qa', tags, true, false, undefined);

// ✅
nextTagValue({ value: ['ux'], item: 'qa', tags, multiple: true, required: false, maxSelected: undefined });
```

- Defaults go in the destructuring.
- If optional arguments depend on each other, use a discriminated union.

## Return types

- Declare it in exported functions and hooks when it is a union, can be `null` or `undefined`, or is not obvious. The error
  then shows up in the function, and not in whoever calls it.
- A component does not declare its return type.
- A hook that returns a pair ends with `as const`; with three or more things, it returns an object.

## Arrow functions

Always `const fn = () => {}`; the packages have no `function`. In a `.tsx` file, a generic that does not extend
anything needs a comma: `<TState,>(…) => …`.
