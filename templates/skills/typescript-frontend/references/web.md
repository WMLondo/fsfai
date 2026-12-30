# Web ({{webAppPath}}) — Next.js

Same rules as `source-organization.md`. Alias: `@/*` → `src/*`.

```
src/
├── app/                                  # routing only
│   ├── layout.tsx                        # root layout and providers
│   └── auth/sign-in/page.tsx             # export { SignInPage as default } from '@/modules/SignInPage';
├── modules/
│   └── SignInPage/                       # index.tsx + components/ + constants/ + hooks/ + schemas/ + types/
{{webComponentsTree}}└── common/
    ├── components/                       # typography/, form/, icons/, layouts/ (layouts have a module shape)
    ├── consts/
    ├── hooks/
    ├── lib/                              # auth-client, cn, API helpers
    └── types/
```

- Imports: `@/modules/*`, `@/common/*`{{webComponentsImport}} across folders, relative inside a module.
- Route files are thin: `export { HomePage as default } from '@/modules/HomePage';`.
- **Submits run once**: wrap `onSubmit` in `useSubmitLock().lock` from `@/common/hooks`, or the mutation of a button in
  `run`. The handler returns its promise. `isPending`/`isSubmitting` arrive after the re-render, so on their own a double
  click sends twice.
- A form renders only once its data exists, with `defaultValues` from it: starting with `undefined` turns the inputs from
  uncontrolled to controlled.
- A `useMemo`/`useQuery` result passed to a table as `data` must be referentially stable, or its row models rebuild on
  every render.
