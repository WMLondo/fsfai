# fsfai

Interactive CLI that generates a ready-to-use [Turborepo](https://turborepo.com) monorepo already configured, with Oxc tooling and AI agent instructions. It creates two kinds of project:

- **Apps:** NestJS, Expo and/or Next.js, with a typed API client.
- **UI library:** React and React Native components with shared theming, Storybook and a documentation site.

Every dependency is installed at its latest version when you create the project.

## Usage & install

Create a project without installing anything globally:

```sh
npm create @alejandrohn/fsfai
# or
pnpm create @alejandrohn/fsfai
# or
bun create @alejandrohn/fsfai
```

Or install the CLI globally and run `fsfai`:

```sh
npm i -g @alejandrohn/fsfai
fsfai
```

Options:

| Flag | Description |
| --- | --- |
| `-h`, `--help` | Show usage and exit. |
| `-v`, `--version` | Show the installed version and exit. |

Requirements:

- Node.js >= 20.
- `pnpm`, `npm` or [Bun](https://bun.com) >= 1.5 installed (you pick one during the wizard).
- An internet connection: the CLI runs `create-turbo`, the official app CLIs and installs packages from npm.

> The wizard prompts are in Spanish.

## What it generates

### Prompt flow

All questions are asked before anything is created:

1. Confirm you want to create a new project.
2. Kind of project: apps or UI library.
3. Project name (must be a valid npm package name and a folder that does not exist yet).
4. Package manager: `pnpm` (default), `npm` or `bun`.
5. Apps: which ones to create (any combination) and, for each, its folder name under `apps/` and its options (see below).
   UI library: the npm scope of its packages (`@acme`).
6. Which AI agent you use: Claude Code (`CLAUDE.md`) or other (`AGENTS.md`).
7. External skills to install for the agent.

A summary is shown, then the project is created.

### Apps

| App | Default folder | What gets configured |
| --- | --- | --- |
| **NestJS** | `apps/api` | ESM backend on PostgreSQL with **Drizzle** or **TypeORM** (you choose), Better Auth, nestjs-pino, class-validator, Scalar API docs at `/reference` (off in production by default), Vitest, and tables split by schema. |
| **Expo** | `apps/mobile` | A UI library: HeroUI Native (with its mandatory and optional peers), [pixy-ui](#pixy-ui) or none. Packages installed with `expo install` (SDK-compatible versions): Uniwind, Keyboard Controller, Better Auth client, Expo Vector Icons, React Hook Form, TanStack Query, Zod, FlashList. With HeroUI Native, providers are wired up: `GestureHandlerRootView` (outermost) → `HeroUINativeProvider` → `KeyboardProvider` → `QueryClientProvider`, and `global.css` gets the HeroUI Native `@source` resolved to wherever `node_modules/heroui-native` was installed. |
| **Next.js** | `apps/web` | A UI library: shadcn/ui, [pixy-ui](#pixy-ui) or none. Better Auth, React Hook Form, Zod, Lucide React, nuqs, Sonner and a `cn` helper (clsx + tailwind-merge), already connected. |

You pick the UI library and the packages of each front-end app. shadcn/ui, HeroUI Native and every package are the defaults.

NestJS also gets environment variables validated at startup, `/health` and `/health/ready`, pagination and column helpers, and a `docker-compose.yml` with Postgres (`<pm> run infra:up`).

### pixy-ui

[pixy-ui](https://www.npmjs.com/package/pixy-ui) is a private library: it needs an account and Node.js >= 22. If you choose it, the wizard asks how to use it in each app:

| Pattern | Mode of `pixy-ui` | What the app gets |
| --- | --- | --- |
| Components | `copy` | The source of each component in `src/components/pixy`, which you can change. Add them with `pixy-ui add <name>`. |
| Library | `package` | The compiled packages (`@pixy-ui/react` or `@pixy-ui/react-native`), saved in `.pixy-ui/`. Commit that folder. |

If you are not signed in, `pixy-ui login` opens the browser before anything is created; in CI, set `PIXY_UI_TOKEN`. Then `pixy-ui init` sets up the styles, and the font (Next.js) or Metro and `UIProvider` (Expo). If it fails, the project is still created and the CLI prints the commands to finish. In Expo, pixy-ui needs a development build: Expo Go does not work.

### UI library

| Folder | What it is |
| --- | --- |
| `packages/theme` | `tokens.json` with the light, dark and ocean themes. It generates the CSS for both platforms. |
| `packages/shared` | Types and helpers that both libraries use (`cn`, `mergeRefs`). |
| `packages/react` | Components on **Base UI**, Tailwind CSS, tailwind-variants and `cn`. |
| `packages/react-native` | Unstyled primitives (`/primitives`) and components styled with **Uniwind**, on Reanimated, Worklets, Gesture Handler, Safe Area Context, SVG, Screens, FlashList, True Sheet and Keyboard Controller. |
| `apps/storybook-web` | Storybook for React, with a theme switcher (`<pm> run storybook`). |
| `apps/storybook-native` | On-device Storybook in an Expo development build (`<pm> run storybook:ios` / `storybook:android`). Expo Go does not work: some modules have native code. |
| `apps/docs` | **Starlight** site with live examples (`<pm> run docs`). |

Both libraries use compound components with the same names (`Dialog.Root`, `Dialog.Trigger`…). Starter components: Button, Card, Dialog, Switch and TextField on both; Sheet, List, Screen, Spinner and KeyboardAwareScrollView on React Native.

### Shared packages and tooling

- **`packages/shared`** (always created): types, constants and functions that more than one project uses. In apps projects it is `@repo/shared`, a private dependency of every app. In UI libraries it is `@acme/shared`, published with the other packages because both libraries depend on it. The agent instructions make it a mandatory rule: nothing is copied between projects.
- **`packages/api-client`** (created whenever NestJS is selected): types and resources generated from the NestJS OpenAPI document, used as `api.user.find({ name: 'user' })`. Regenerate with `<pm> run api:generate`. Front-end apps get it as a workspace dependency.
- **Oxc:** ESLint and Prettier are replaced by Oxlint and Oxfmt across the monorepo (`lint`, `format`, `format:check` scripts).
- **Bun** (when you pick it): the whole suite replaces the other tools. `bun lint` and `bun fmt` use the same Oxc config files, `bun check` replaces `tsc --noEmit`, `bun test` replaces Vitest, and the API runs on Bun in development. `bun run compile` turns the API into one executable with `bun compile` (experimental). The agent instructions recommend `bun compile` for programs and `bun build --library` for new packages.
- **VS Code:** `.vscode/` uses the TypeScript of the workspace and recommends the Oxc extension, plus the Bun one if you pick Bun.
- **AI agent files:** `CLAUDE.md` or `AGENTS.md` with project instructions, plus convention skills for the selected apps (`nestjs-backend`, `typescript-frontend`) or for the library (`ui-library` and a `typescript-frontend` adapted to component libraries) in `.claude/skills/` or `.agents/skills/`. The frontend skill only ships the references of the apps you picked (such as `web.md`, `web-styling.md` or `web-pixy-ui.md`). With Claude Code and Expo, `apps/<expo>/.claude/settings.json` enables the official Expo plugin.
- **External skills:** optional skills. `Klerith/fernando-skills` (`/spec` and `/spec-impl`) and `dickwu/apple-design-skill` (Apple Human Interface Guidelines, unofficial) are installed with `skills add`; `project-charter-ia` ships with the CLI. If the network fails, the CLI prints the command to retry and keeps going.

### Example result

With all three apps and Claude Code:

```
my-app/
├── apps/
│   ├── api/                 # NestJS
│   ├── mobile/              # Expo
│   └── web/                 # Next.js
├── packages/
│   ├── api-client/          # @repo/api-client
│   ├── shared/              # @repo/shared
│   └── typescript-config/
├── .claude/skills/
│   ├── nestjs-backend/
│   ├── typescript-frontend/
│   ├── spec/
│   └── spec-impl/
├── CLAUDE.md
├── .oxlintrc.json
├── .oxfmtrc.json
├── turbo.json
└── package.json
```

Then:

```sh
cd my-app
pnpm run dev
```

## License

[MIT](./LICENSE)
