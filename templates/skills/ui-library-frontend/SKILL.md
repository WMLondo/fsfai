---
name: typescript-frontend
description: Use ALWAYS when reading, writing or reviewing TypeScript or React code in this UI library (packages/*, apps/storybook-*, apps/docs), such as components, props, hooks, contexts, types, pure functions, stories or tests. It covers how the code is written; ui-library covers how a component is structured and styled.
---

# TypeScript for a UI library — style guide

How to write the TypeScript and React of a **component library** for web (`packages/react`) and Expo
(`packages/react-native`). There are no pages, data fetching, routes or global state here: those belong to the apps.

Adapted from mkosir's [TypeScript Style Guide](https://mkosir.github.io/typescript-style-guide/).

**`ui-library` goes with this skill.** It decides the anatomy of a component, Base UI, Uniwind, tokens, icons and the
checklist. If the two disagree, `ui-library` wins.

## TLDR

- The props are the product. A wrong use must not compile: use discriminated unions with `never`.
- `type` instead of `interface`, `Array<T>` instead of `T[]`, `import type` for types. No `any`, no `!`, no `enum`.
- Avoid `as`. When a library forces it, keep it in one place, as narrow as possible.
- Derive types: from `tv` with `VariantProps`, from the wrapped part with `ComponentProps<typeof Part>`.
- Immutable data: `ReadonlyArray` in what comes in, `as const` in constants.
- Arrow functions and named exports only. `export default` only where a tool requires it (stories, config files).
- Logic without React goes in its own file as a pure function, with its own test.
- `ref` is a normal prop, and context is read with `use()`. No `forwardRef`, no `React.FC`.
- The library never writes text for the user: labels are props, in the language of the app.
- Public props and values keep the platform's names (`disabled`, `onValueChange`); internal booleans use `is` / `has`.
- JSDoc says what the types cannot. Comments say why.

## Which reference to load

Read only the reference the task needs:

| Task                                                                                       | Reference                            |
| ------------------------------------------------------------------------------------------ | ------------------------------------ |
| Defining or reviewing types, deriving props, `unknown`, assertions, arrays, type imports   | `references/types.md`                |
| Mutually exclusive props, required accessible names, selection modes, states, events       | `references/discriminated-unions.md` |
| Writing functions: arguments, return types, purity, extracting logic                       | `references/functions.md`            |
| Constants, `as const`, `Record` maps, `null` / `undefined`                                 | `references/variables.md`            |
| Naming components, parts, props, hooks, contexts, types, generics; comments and JSDoc      | `references/naming.md`               |
| Where to put a file, when to split one, imports, exports, `lib/`                           | `references/source-organization.md`  |
| Components, props, refs, context, hooks, effects, controlled state (both platforms)        | `references/react.md`                |
| Anything in `packages/react-native`: primitives, `style`, animations, accessibility props  | `references/react-native.md`         |
| Writing or reviewing tests, including tests of types                                       | `references/tests.md`                |

A new component usually needs `react`, `discriminated-unions` and `tests`. The examples use components, such as `TagGroup`,
that may not exist in this library: take the pattern, not the import.

## Checks

From the root: `{{packageManager}} run lint` ({{linter}}), `{{packageManager}} run format` ({{formatter}}), `{{packageManager}} run check-types` and
`{{packageManager}} run test`.
Do not add ESLint or Prettier. Do not silence a rule in a file: fix the code, or propose the change in `.oxlintrc.json`.

## Existing code

Some older code differs from this guide. Follow the guide in new code, and do not rename or rewrite what the task does not
touch. Changing a public name or type is a breaking change: ask first.
