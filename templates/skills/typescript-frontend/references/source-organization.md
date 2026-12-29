# Source organization

## Colocation

Keep together the files that change together. A component, its hook, its schema and its tests live in the same module.
Only move a module to a shared level when two or more modules use it.

| Who uses it | Where it lives |
| --- | --- |
| One module | That module |
| Two or more modules of one app | `src/common/` |
| Two or more apps or packages | `packages/shared`, imported from `@repo/shared` |

`packages/shared` has types, constants and pure functions, without React, DOM or React Native code. Its relative imports end
in `.js`, because Node runs it too.

## Module-based structure

Every app has the same shape. Each app's reference (`web.md`, `mobile.md`) shows its concrete tree.

```
src/
├── app/                                  # routing only: thin route files that re-export a module page
│   └── index.tsx                         # export { HomePage as default } from '<alias>/HomePage';
├── modules/                              # one folder per page (web) or screen (mobile)
│   └── SignInPage/                       # PascalCase folder for a page module
│       ├── index.tsx                     # the page: composes the module's components, layout only
│       ├── components/
│       │   ├── sign-in-form.tsx          # kebab-case file → SignInForm component
│       │   └── social-sign-in.tsx
│       ├── constants/
│       │   └── max-attempts.constants.ts # one constant per file
│       ├── hooks/
│       │   └── use-sign-in.ts
│       ├── schemas/
│       │   └── sign-in.schema.ts         # zod schema + inferred `SignInValues` type
│       └── types/
│           └── sign-in-provider.type.ts  # one exported type per file → `SignInProvider`
└── common/                               # shared by 2+ modules; each folder has an index.ts barrel
    ├── components/                       # shared components (no business logic), e.g. typography/, form/, layouts/
    ├── consts/                           # shared constants
    ├── hooks/                            # shared hooks
    ├── lib/                              # shared clients and pure functions
    └── types/                            # shared types
```

## File naming

- Files and non-module folders in **kebab-case**: `sign-in-form.tsx`, `form-input.tsx`, `auth-layout/`.
  The exported component stays PascalCase (`SignInForm`).
- Page modules in `modules/` use a PascalCase folder (`SignInPage/`) with the page in `index.tsx`.
- Zod schemas: `schemas/<name>.schema.ts`, exporting `<name>Schema` and the inferred `<Name>Values` type.
- Constants: `constants/<name>.constants.ts` (`PIN_PATTERN` → `constants/pin-pattern.constants.ts`), never declared
  at the top of a component or hook file.
- Types: `types/<name>.type.ts`, **one exported type per file**, named after the type in kebab-case
  (`OnboardingState` → `types/onboarding-state.type.ts`). No catch-all `types.ts`. A type built from another
  imports it from its own file (`import type { OnboardingState } from './onboarding-state.type'`); helper types
  shared by several files get their own file too. Consumers import the file directly (no barrel inside a module):
  `import type { OnboardingState } from '../types/onboarding-state.type'`. Zod-inferred types stay in their schema.
  Only a component's own `<Name>Props` type stays next to it.
- Each shared folder exposes its public API through an `index.ts` barrel.

## Rules

- A shared folder exposes its public API in `index.ts`. From the outside, import only from there.
- A module does not import another module's internal files.
- Route files in `app/` only re-export a module page; they contain no logic.
- No generic `misc/` or `helpers/` folders: give it a name that says what it contains.

## Imports

- Within the same module: relative imports (`./components/sign-in-form`, `../schemas/sign-in.schema`).
- Across modules or into shared code: absolute imports with the app's aliases (see `web.md` / `mobile.md`).

```ts
// ✅ inside modules/SignInPage
import { signInSchema } from '../schemas/sign-in.schema';

// ✅ from elsewhere (web alias)
import { FormInput } from '@/common/components';

// ❌ internal path of a shared folder
import { FormInput } from '@/common/components/form/form-input';
```

- Import types with `import type`.

## Forms

- `react-hook-form` + `zodResolver` with the module's schema from `schemas/`.
- Use shared controlled fields from `common/components/form` (`FormInput`, `SubmitButton`, `FormErrorAlert`); add
  new ones there instead of wiring `Controller` inside a module.
- Server errors that are not tied to a field go to `setError('root', …)` and render with `FormErrorAlert`.
