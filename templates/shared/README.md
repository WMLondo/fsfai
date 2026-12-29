# @repo/shared

Types, constants and pure functions used by two or more apps or packages of the monorepo.

```ts
import { assertNever } from '@repo/shared';
```

## Structure

- `src/types/<name>.type.ts`: one type per file.
- `src/constants/<name>.constants.ts`: one constant per file.
- `src/utils/<what-it-does>.ts`: one function per file, with its `<what-it-does>.test.ts`.

Create each folder with its first file. It exports its content from its `index.ts`, and `src/index.ts` exports the folder. Consumers always import from `@repo/shared`, never from an internal path.

## Rules

- It runs in every app (server, browser and mobile): no React, NestJS, Node or DOM APIs, no environment variables and no secrets.
- Relative imports end in `.js` (`./assert-never.js`): Node runs the compiled files.
- What only one app uses stays in that app.

`{{packageManager}} run dev` recompiles it when it changes. To build only this package:

```sh
{{buildCommand}}
```
