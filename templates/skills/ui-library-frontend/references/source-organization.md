# Source organization

The base anatomy of a component (`<name>.tsx`, `<name>.styles.ts`, `<name>.test.tsx`, `index.ts`) is in `ui-library`. This
file says how to grow from there.

## Colocation

What changes together stays together. Everything that only one component uses is in its folder, flat and without
subfolders:

```
src/components/tag-group/
├── tag-group.tsx            # the parts
├── tag.tsx                  # another component of the family
├── tag-group.context.ts     # context, its type and the hook that reads it
├── tag-group.styles.ts      # tv
├── tag-group.types.ts       # only if several files share the types
├── next-tag-value.ts        # pure logic, named after what it returns
├── next-tag-value.test.ts
├── use-focus-after-remove.ts
├── tag-group.test.tsx
└── index.ts
```

## When to split a file

- **Context** → `<name>.context.ts` as soon as another file reads it. If only one file uses it, it stays there.
- **Pure logic** → its own file when it deserves a test.
- **Hook** → `use-<what>.ts` when it is long, or when another file uses it. A short one stays above its component.
- **Types** → next to the component that uses them. `<name>.types.ts` only if two or more files need them.
- **Parts** → the small parts of a compound live together in `<name>.tsx`. One with its own state or logic gets its own file.
- **Constants** → where they are used. There are no `constants/` folders.

Do not split to have shorter files if they have to be read together.

## `packages/shared` and `lib/`

- **Both libraries use it** → `packages/shared/src/<name>.ts`, exported by name from its `src/index.ts` and imported from
  the package (`{{scope}}/shared`). Never copy a helper from one library to the other: move it there. It has no DOM, React
  Native or Base UI code.
- **Only one library uses it** → `lib/` of that library.

`lib/` has what two or more components share, and is not a component of the library: `lib/use-delay.ts`. A
family of files gets a folder with a name that says what it is: `lib/options/`, `lib/progress/`. No `utils/`, `helpers/`
or `misc/`.

**Look in both before writing a helper.** The usual ones (`cn`, `mergeRefs` and `DistributiveOmit` are in `packages/shared`):

| Need                                                | Web                          | Native                                |
| --------------------------------------------------- | ---------------------------- | ------------------------------------- |
| Join classes                                        | `cn`                         | `cn`                                  |
| `className` as a string or a function (Base UI)     | `withClassName`              | —                                     |
| Use a `ref` and also give it to the consumer        | `mergeRefs`                  | `mergeRefs`                           |
| Context that throws outside of its provider         | `createContext` + a hook     | `createStrictContext`                 |
| Controlled and uncontrolled value                   | Base UI does it              | `useControllableState`                |
| Warning in development                              | `useDevWarning`              | `useDevWarning`                       |
| `Omit` on a union                                   | `DistributiveOmit`           | `DistributiveOmit`                    |

`lib/` is internal: it is not exported from `src/index.ts`. Neither is `packages/shared`, except `cn`.

## Imports

- Always relative inside a package. There are no aliases: they would stay in the published types, where the app cannot resolve them.
- To render another component, import from its folder: `../spinner`. For its context, styles or types, import the file:
  `../surface/surface.context`.
- Inside a folder, import the file and never its own `index.ts`. Tests can use `'.'`, as a consumer would.
- `packages/react` and `packages/react-native` never import from each other.
- Two components do not import each other in a circle. What both need goes down to a `.context.ts`, a `.styles.ts` or `lib/`.
- A new dependency reaches every app that uses the library: ask first.

## Exports

- Each folder has an `index.ts` that lists what is public, by name: the component, its props, its styles and the types of its
  variants. No `export *` there.
- `src/index.ts` only has one `export * from './components/<name>'` per component, in alphabetical order.
- What is not public is not in `index.ts`: contexts, internal hooks, helpers.
- Before exporting something, remember that removing it later is a breaking change.
