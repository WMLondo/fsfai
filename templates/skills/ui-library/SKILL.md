---
name: ui-library
description: Use ALWAYS when adding, changing or reviewing components, primitives, themes, stories or docs of this UI library (packages/theme, packages/react, packages/react-native, apps/storybook-*, apps/docs).
---

# UI library — structure and conventions

Two libraries with the same component names, parts and variants, on one set of tokens. Package manager:
**{{packageManager}}**.

| Path | What it is |
| --- | --- |
| `packages/theme` | `tokens.json` → generated `web.css`, `native.css`, `themes.json` |
| `packages/react` | Base UI (behavior) + Tailwind CSS + tailwind-variants |
| `packages/react-native/src/primitives` | Unstyled parts: behavior and accessibility, no `className` defaults |
| `packages/react-native/src/components` | Styled parts on the primitives, with Uniwind |
| `apps/storybook-web`, `apps/storybook-native` | Stories |
| `apps/docs` | Starlight |

## Anatomy of a component

```
src/components/<name>/
├── <name>.tsx          # parts: DialogRoot, DialogTrigger…
├── <name>.styles.ts    # tailwind-variants: slots and variants
├── <name>.test.tsx     # behavior (web)
└── index.ts            # export const Dialog = { Root: DialogRoot, … } and the types
```

- Several parts → compound component (`Dialog.Root`, `Dialog.Trigger`). A single part → plain component (`Button`).
- `index.ts` never has `'use client'`: the object with the parts has to work from a server component. The file with the
  parts does, if it uses Base UI, state or effects.
- Every part accepts `className` and it wins over the defaults (`tv` merges it with tailwind-merge). On the web, pass it
  through `withClassName`: Base UI also accepts a function.
- Same variant names on both platforms. Do not add a variant to only one without a platform reason.
- Export the `*Styles` function, so a consumer can apply the look to another element.
- No comments that repeat the code; JSDoc on what the consumer cannot guess from the types.

## Web

- Behavior comes from **Base UI** (`@base-ui/react/<part>`). Do not rebuild focus, keyboard or ARIA by hand.
- Style states with its data attributes (`data-disabled:`, `data-checked:`, `data-starting-style:`), not with React state.
- Change the rendered element with `render={<Button />}`.
- `cn` joins conditional classes outside a `tv`.

## React Native

- `className` only (Uniwind). `style` is for Reanimated styles and measured sizes; an animated style beats `className`.
- A third-party component gets `className` once, with `withUniwind(Component)`, outside render. Color props use
  `accent-*` classes (`strokeClassName="accent-muted"`). A color needed in JS: `useCSSVariable('--color-…')`.
- Animations and gestures run on the UI thread: Reanimated shared values (`.get()` / `.set()`), Gesture Handler 3 hooks
  (`usePanGesture`), and `scheduleOnRN` from `react-native-worklets` to call React.
- Sheets → `Sheet` (True Sheet). Lists → `List` (FlashList). Screens with inputs → `KeyboardAwareScrollView`. Overlays →
  `Portal`; React context does not cross it, so provide it again inside.
- `asChild` changes the rendered element.
- Every pressable has a `role`, an accessible name and at least 44 pt of touch area (`hitSlop` if it looks smaller).
- Native dependencies are peers. Their versions come from `apps/storybook-native`: add one there with `expo install`, copy
  the same version to `devDependencies` of `packages/react-native`, and add its range to `peerDependencies`. Two versions
  of a native module break the app.

## Theme

- Components only use tokens: `bg-accent`, `text-muted`, `border-border`, `rounded-md`. Never palette colors or hex.
- A background token has its `*-foreground` pair. Error text uses `danger-text`: `danger` is a background. Check a contrast of 4.5:1 in every theme.
- New token or theme: edit `tokens.json` (every theme defines every token) and build `{{scope}}/theme`.

## Checklist for a new component

1. Component in `packages/react` and/or `packages/react-native`, exported from `src/index.ts`.
2. Story per variant and state in the matching Storybook.
3. Page in `apps/docs/src/content/docs/components/`, with its example in `src/examples/`.
4. Behavior test on the web; pure logic of native in `*.test.ts`.
5. `{{packageManager}} run build`, `check-types`, `test` and `lint` pass, and it was seen in light and dark.
