# Types

## Inference

Let TypeScript infer when the type is obvious. Annotate when it narrows the type or documents intent.

```ts
// ❌ the default already says it
const [isOpen, setIsOpen] = useState<boolean>(false);
// ❌ Map<any, any>
const sizes = new Map();

// ✅
const [isOpen, setIsOpen] = useState(false);
const [tags, setTags] = useState<ReadonlyArray<TagEntry> | null>(null);
```

## Derive, do not repeat

A type that already exists somewhere is derived from there. Then it cannot get out of date.

**Variants come from `tv`:**

```ts
// button.styles.ts
export type ButtonVariants = VariantProps<typeof buttonStyles>;
export type ButtonVariant = NonNullable<ButtonVariants['variant']>;
export type ButtonSize = NonNullable<ButtonVariants['size']>;
```

**Props come from the part that is wrapped.** The own props replace the ones with the same name:

```ts
type ButtonOwnProps = {
  /** `primary` is the main action: use one per view. */
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, keyof ButtonOwnProps> & ButtonOwnProps;
```

- Use `ComponentProps`, which includes `ref`. Do not list by hand the props that are only passed along.
- `Omit` what the component decides by itself, so that a prop without effect does not compile.
- `Omit` breaks a union. Use `DistributiveOmit` from `{{scope}}/shared`.

## Immutability

Data that comes in is `ReadonlyArray` or `Readonly`: the consumer can then pass an `as const` array. What a callback gives to
the consumer is a normal `Array`, because it is a new one and belongs to them.

```ts
value?: ReadonlyArray<Value>;
onValueChange?: (value: Array<Value>) => void;
```

Never mutate a prop or an argument.

## Required and optional

- Inside the library (contexts, arguments, helpers), make properties required. If one can be missing, write
  `maxSelected: number | undefined`: whoever calls it cannot forget it.
- In public props, a prop is optional only if it has a good default. Say the default in the JSDoc when it is not obvious.
- If two props depend on each other, use a union (see `discriminated-unions.md`).

## `satisfies`

It checks the shape and keeps the literal types. Use it for maps over a variant: a new size does not compile until it is
in the map.

```ts
const LINE_HEIGHT = { sm: 20, md: 24, lg: 28 } as const satisfies Record<InputSize, number>;
```

## Generics for values

If the consumer gives values and gets them back, keep their literal type with a generic, and give it a default in the
exported props.

```tsx
export type TagGroupProps<Value extends string = string> = {
  value?: ReadonlyArray<Value>;
  onValueChange?: (value: Array<Value>) => void;
};
```

Do not add a generic that appears only once: it does not relate anything.

## `any` and `unknown`

`any` is forbidden (`typescript/no-explicit-any`). For something of unknown shape use `unknown` and narrow it.

## Assertions

- `!` is forbidden (`typescript/no-non-null-assertion`), also in tests. `noUncheckedIndexedAccess` is on, so `list[0]` can be
  `undefined`: check it, or use `?.` and `??`.
- Avoid `as`. First try to type the source better, narrow with a condition, or use `satisfies`.
- It is accepted where TypeScript or a library cannot express it. Put it on the smallest expression, once:

| Accepted                                                     | Example                                          |
| ------------------------------------------------------------ | ------------------------------------------------ |
| `as const`                                                   | `['sm', 'md'] as const`                          |
| CSS variables in `style` (web)                               | `{ '--fade-offset': '8px' } as CSSProperties`    |
| Base UI loses the generic of a value that we passed          | `next as Value`                                  |
| Props of a union that no longer narrow after destructuring   | `<Button {...(props as ButtonProps)} />`         |

`as unknown as X` turns off every check. It is only for a third-party type that cannot be expressed otherwise, such as the generic that
`withUniwind(FlashList)` loses, once and outside of the render.

## Type errors

`// @ts-expect-error` is only for tests that check that a wrong use does not compile (see `tests.md`). Never in `src` code
that is published, and never `// @ts-ignore`.

## Syntax

- `type`, not `interface` (`typescript/consistent-type-definitions`). The exception is `*.d.ts`, to extend a library.
- `Array<T>` and `ReadonlyArray<T>`, not `T[]` (`typescript/array-type`).
- `import type { X }` for only types, and `import { type X, y }` when mixed (`typescript/consistent-type-imports`).

## Generated files

`packages/theme` generates `web.css`, `native.css` and `themes.json` from `tokens.json`. Uniwind and Storybook generate
`uniwind-types.d.ts` and `storybook.requires.ts`. Never edit them by hand.
