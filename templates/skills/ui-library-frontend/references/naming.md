# Naming

## Exports

Named exports only (`import/no-default-export`). The exceptions are the files whose tool requires a default: `*.stories.tsx`,
`*.config.*`, `.storybook/`, `.rnstorybook/` and `App.tsx`.

## Conventions

| What                       | Format                                              | Example                                      |
| -------------------------- | --------------------------------------------------- | -------------------------------------------- |
| Files and folders          | kebab-case                                          | `tag-group.tsx`, `use-list-overflow.ts`      |
| Component                  | PascalCase                                          | `TagGroup`                                   |
| Part of a compound         | `<Component><Part>`, exposed as `Component.Part`    | `DialogTrigger` → `Dialog.Trigger`           |
| Props                      | `<Component>Props`, exported                        | `DialogTriggerProps`                         |
| Pieces of the props        | `<Component><What>Props`, not exported              | `ButtonOwnProps`, `TagGroupRemoveProps`      |
| Variants                   | `<Component><Variant>`                              | `ButtonSize`, `ChipVariant`                  |
| Styles                     | `<component>Styles`                                 | `buttonStyles`                               |
| Context, its value         | `<Component>Context`, `<Component>ContextValue`     | `TabsContext`                                |
| Hook                       | `use` + what it gives or does                       | `useTagGroup`, `useFocusAfterRemove`         |
| Function                   | camelCase: a verb, or what it returns               | `mergeRefs`, `nextTagValue`                  |
| Constant                   | SCREAMING_SNAKE_CASE                                | `TAG_HIT_SLOPS`                              |
| Base UI part               | Imported with the `Base` prefix                     | `Dialog as BaseDialog`                       |
| Native primitive           | Same name as the part, from `primitives/`           | `TagGroupRoot`                               |

## Public props

The name of a prop is an API. In this order, use:

1. The name that the same prop already has in another component of the library.
2. The name of Base UI, on both platforms: `value`, `defaultValue`, `onValueChange`, `open`, `defaultOpen`, `onOpenChange`.
3. The name of HTML or React Native: `disabled`, `required`, `readOnly`, `aria-label`.

- Boolean props have **no** prefix: `disabled`, `loading`, `invalid`, `fullWidth`. They are `false` by default, so name them for
  what they turn on.
- Callbacks start with `on`. The ones that change a value end with `Change` and get the new value first.
- A text prop ends with `Label` or says its role: `closeLabel`, `loadingLabel`, `description`, `error`.
- `className` is for the outer element. For another one: `<part>ClassName`, such as `contentClassName`.
- Same names on web and native (see `ui-library`).

## Internal names

- Booleans that the component computes use `is`, `has`, `can` or `should`: `isDisabled`, `hasEntered`. It also separates
  them from the prop: `const isDisabled = disabled || loading`.
- When a prop is combined with that of a group, rename it to `own*`: `disabled: ownDisabled`.
- Handlers with a body of their own: `handle*`. A single short call goes inline.
- Refs end with `Ref`: `groupRef`.

## Abbreviations

Treat them as words: `isRtl`, `userId`, `faqList`. Names of a dependency stay as they are (`I18nManager.isRTL`), and so do
public names that exist already (`InputOTP`).

## Generics

`T` plus a descriptive name in helpers and hooks: `TValue`, `TElement`. In public components, a word that reads well in the
editor's hint: `Value`. Follow the style that the file already has. Never a single letter with several generics.

## Comments and JSDoc

- JSDoc on each public prop and type that has something to say: when to use it, what it needs, its default, what it does not
  do. It is the help that the consumer sees in their editor.
- Do not repeat the type or the name. `/** The size. */ size` is noise.
- Comments in the code explain the **why**: a decision, a limit of the platform or of a library.
- Short sentences, in English. No ticket numbers or history: that is for git.

```tsx
// ❌ disables the button
// ✅ Mixed sizes or widths would break the group, so its own always win.
```
