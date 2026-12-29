# React Native (`packages/react-native`)

`react.md` applies here too. The libraries for each thing (Uniwind, Reanimated, Sheet, List, Portal) and the 44 pt touch
area are in `ui-library`, "React Native".

## Primitive or component

- `src/primitives/<name>`: state, role, accessibility props and gestures. It has no `className` of its own, no tokens and
  no text. It can be used with any look.
- `src/components/<name>`: the primitive plus the look.
- If the component is only a look, it needs no primitive. Do not create an empty layer.
- A primitive never imports from `components/`.

## `className` and `style`

`className` by default. `style` only for what a class cannot know:

| Use of `style`                                                  | Example                                         |
| --------------------------------------------------------------- | ----------------------------------------------- |
| Reanimated styles                                               | `style={animatedStyle}`                         |
| Sizes and positions that are measured or computed at runtime    | `style={{ width: `${fraction * 100}%` }}`       |
| The writing direction                                           | `style={{ direction: 'ltr' }}`                  |
| Layout that a primitive needs in order to work                  | `StyleSheet.absoluteFill` in an overlay         |

Never a color, a radius, a font or a fixed space that has a class. Tailwind does not see classes built with a template
(`` `w-${size}` ``): use a variant, or `style` if the number is dynamic.

## Layout from left to right and right to left

Use the logical sides: `start` / `end`, `ps-*` / `pe-*`, `ms-*` / `me-*`. If something has to know the direction in JS, remember
that a part of the app can have its own: `I18nManager.isRTL` is only the default.

## Text

- Every string is inside a `Text`. If a component accepts a string or elements as `children`, wrap only the string.
- Text grows with the system setting. Use minimum heights, not fixed ones, and try it with a large font.

## Accessibility

- Prefer the `aria-*` props and `role`, as on the web. Use `accessibility*` when there is no other, or when VoiceOver or
  TalkBack do not follow the first one, and say it in a comment.
- State goes in the props (`aria-selected`, `aria-disabled`, `aria-busy`), not only in the look.
- An action that is only a gesture (swipe, long press) also has a button or an `accessibilityActions`.
- Differences between iOS and Android are written down in the JSDoc of the prop, so the consumer knows them.

## Animations and gestures

- The value that changes in each frame is a shared value, not React state.
- A function that runs on the UI thread has the `'worklet'` directive if the library does not add it, and only uses
  serializable values.
- Respect Reduce Motion: the state still changes, without the movement.

## Platform

`Platform.OS` in the smallest place, with the reason in a comment.

## Checking

{{testRunner}} only runs `*.test.ts` here. So take the logic out to pure functions and test them, and test the `*.styles.ts`. What the component does
on a device is checked in its story of `apps/storybook-native`, on iOS and on Android. If you could not run it, say so.
