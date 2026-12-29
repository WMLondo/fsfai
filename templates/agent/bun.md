
## Bun toolchain

Bun is the package manager, the linter, the formatter, the type checker and the test runner. Do not add ESLint, Prettier, Jest or
Vitest.

- `bun lint` reads `.oxlintrc.json` and `bun fmt` reads `.oxfmtrc.json`. The `oxlint` and `oxfmt` packages are only there for the Oxc
  extension of VS Code, which uses the same files: keep them.
- `bun check` type-checks and writes nothing.
- `bun test` runs the test files, which import from `vitest`: Bun provides that module, so it is not installed. Use the `test`
  script (`bun run test`): plain `bun test` in the root skips the configuration of each package.

### Building: prefer Bun's compiler

It is experimental: always run the result before you publish or deploy it.

- **A program** (an API, a CLI, a worker): `bun compile <entry> --outfile bin/<name>`. It writes one executable for the platform it
  runs on. Files read from disk need `--asset`.
- **A new TypeScript package to publish**: `bun build --library ./src/index.ts --packages external`. `bun compile` cannot build a
  package. This writes the JavaScript, the `.d.ts` files and an `"aot"` export that keeps the types, so that programs which use the
  package compile to faster code. Run `bun check` first.
- **An internal package** that is not published needs no build: export its `src/index.ts`, and Bun compiles it into the program.
  `packages/shared` is the exception: other tools read its `dist/`, so keep its `build` script.
- **Exception, a package of React components**: `bun build --library` joins every module in one file and drops `'use client'`. Use
  `tsdown` with `unbundle` on the web and `react-native-builder-bob` on React Native.
