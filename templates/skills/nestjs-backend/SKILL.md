---
name: nestjs-backend
description: Use ALWAYS when reading, writing or reviewing NestJS backend code ({{nestAppPath}}): modules, controllers, services, DTOs, auth, database, schemas or tests.
---

# NestJS backend — structure and conventions

App: `{{nestAppPath}}`. Package manager: **{{packageManager}}**.

## Tooling

- **ESM**, not CommonJS (`"type": "module"`, `import`/`export` syntax).
- **{{linter}}** instead of ESLint and **{{formatter}}** instead of Prettier. Run them from the monorepo root:
  `{{packageManager}} run lint` and `{{packageManager}} run format`. Do not add ESLint or Prettier.
- Always use **{{packageManager}}** to install dependencies (`{{packageManager}} add` / `{{packageManager}} install`), never another package manager.

## Configuration

- Configuration lives in `src/config/envs/`, one file per environment:
  - `default.ts` — shared values.
  - `development.ts`, `production.ts`, `test.ts` — override `default` based on `NODE_ENV`.
- Environment variables are documented in `.env.sample`. For development, copy it to `.env` (which is not committed).
- `src/config/env.ts` validates and types every variable with Zod at startup. To add one: declare it there, map it in
  `envs/default.ts` and document it in `.env.sample`. Rules across several variables go in `validate-config.ts`.
- Never read `process.env` outside `src/config/`. The rest of the code uses the injected configuration.

## Folder structure

```
{{nestAppPath}}/
├── bin/                  # executable scripts (CLI, tasks, seeds)
├── public/               # static files
├── src/
│   ├── config/           # configuration and src/config/envs/
│   ├── auth/             # authentication and authorization
│   ├── common/           # cross-cutting pieces, no business logic
│   │   ├── constants/
│   │   ├── controllers/
│   │   ├── decorators/
│   │   ├── dto/
│   │   ├── filters/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   ├── middleware/
│   │   ├── pipes/
│   │   └── providers/
│   ├── shared/           # shared across features of this app only
│   ├── database/
│   │   └── schemas/      # one subdirectory per PostgreSQL schema
│   └── <feature>/        # one module per feature
├── test/                 # e2e tests
└── typings/              # global type declarations (*.d.ts)
```

## Module structure

Each feature module (`src/<name>/`) contains:

```
src/<name>/
├── constants/
│   ├── <constant-name>.constants.ts   # one constant per file
│   └── index.ts
├── dto/
├── types/
│   ├── <type-name>.type.ts            # one type per file
│   └── index.ts
├── utils/
│   ├── <what-it-does>.ts              # one function per file (+ its <what-it-does>.spec.ts)
│   └── index.ts
├── <name>.controller.ts
├── <name>.service.ts
├── <name>.module.ts
└── index.ts
```

- **Constants**: one per file in `constants/`, named after it (`MAX_UPLOAD_BYTES` →
  `constants/max-upload-bytes.constants.ts`). A type derived from a constant lives in the same file, so
  they never import each other:
  ```ts
  export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
  export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];
  ```
- **Types**: one per file in `types/` (`UserContext` → `types/user-context.type.ts`).
- **Functions**: no loose functions inside services, controllers, guards or DTO files. Each goes to
  `utils/<what-it-does>.ts`, one per file. Generic helpers go to `src/shared/utils/`, or to
  `packages/shared` if another app uses them too.
- Inside a `constants/`, `types/` or `utils/` folder, siblings import each other by file
  (`./unsupported-filter.js`); from outside, always through the folder's `index.ts`.

## Shared package (`@repo/shared`)

- Types, constants and pure functions that this app and another one use live in `packages/shared`, never copied in both.
  Import them from `@repo/shared`. `src/shared/` is only for what several features of this app use.
- No NestJS, database or Node code there: the front-end apps load it too.
- After changing it without `dev` running, build it: the app reads its `dist/`.

## External clients

Every client of an external service (storage, payments, email…) lives in `src/clients/<client>/` and is
registered by `ClientsModule` (`src/clients/clients.module.ts`; create it with the first client):

- `<client>-sdk.provider.ts` — `FactoryProvider` that builds the SDK from `ConfigService` (the client's
  configuration), under a token in `constants/`.
- `<client>.client.ts` — the injectable wrapper feature modules use. It injects the SDK token.
- Feature modules add `ClientsModule` to their `imports` and inject the wrapper (`PaymentsClient`).

## File names

- A `PascalCaseSuffix` class goes in `pascal-case.suffix.ts`.
  - `UserController` → `user.controller.ts`
  - `JwtAuthGuard` → `jwt-auth.guard.ts`
  - `CreateUserDto` → `create-user.dto.ts`

## Imports

- Every folder has an `index.ts` that re-exports its public content.
- Always import from the folder, not from the internal file: `import { UserService } from '../user';`.
- **Never** import from a path ending in `.` or `..` (`from '.'`, `from '..'`). Name the folder.

## Database

- Segmented by **PostgreSQL schema**.
- Folder: `src/database/schemas/<schema>/<table>.ts`. **One file per table.**
- Table name in the database: `<schema>.<schema>_<table>`.
  - Example: `src/database/schemas/usr/user.ts` → table `usr.usr_user`.
- ORM: **{{ormLabel}}** on PostgreSQL. How to add tables, query and migrate: [references/{{orm}}.md](references/{{orm}}.md).

## Health and local infrastructure

- `GET /health` answers 200 while the process is alive. `GET /health/ready` checks the dependencies and answers 503 if one
  is down: add each new one (Redis, storage…) to `HealthService` and `ReadinessChecksDto`.
- Local dependencies run with the root `docker-compose.yml` (`{{packageManager}} run infra:up`).

## Lists

- Offset pagination: the query DTO extends `PaginationQueryDto` (`page`, `limit`, `q`), the service returns
  `PaginatedDto<T>` and the endpoint is documented with `@ApiPaginatedResponse(ItemDto)` (all in `src/common/`).
- `total` uses the **same** filter as the page. The order ends with `id` as a tie-breaker, so pages never overlap.
- Small lists that hang from a parent (the contacts of a client) are plain arrays.

## Dates

- The api returns ISO 8601 in UTC; it does not format dates. Every date column is `timestamptz`.
- Time zones are IANA names (`America/Mexico_City`), only used to display dates and to compute local boundaries.

## Validation, logging and documentation

- Input validation with **class-validator** and **class-transformer** (DTOs + `ValidationPipe`).
- Logging with **nestjs-pino**. Do not use `console.log`.
- OpenAPI documentation with **Scalar**, served at `/reference`. No guard protects it: in production it is off unless
  `API_DOCS_ENABLED=true`.

## Typed client (`@repo/api-client`)

- `packages/api-client` is generated from this app's OpenAPI. After changing a controller, run `api:generate` from
  the monorepo root and commit `openapi.json` and `src/generated/`.
- Resource = controller name without `Controller`, in camelCase; function = method name
  (`UserController.find` → `api.user.find(params)`). Keep the default `operationId` of `@nestjs/swagger`.
- `params` is one object: keys matching a route param go to the route, the rest to the query (`GET`, `DELETE`) or the
  JSON body (`POST`, `PUT`, `PATCH`). **Do not give a body DTO a key with the same name as a route param**: it goes
  to the route, not to the body.

## Tests

- **{{testRunner}}**.
- Unit tests `*.spec.ts` next to the code they test.
- e2e tests in `test/`.
