import { existsSync } from "node:fs";
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { log } from "@clack/prompts";
import { appDir, ensureGitignored, projectRoot } from "../apps/shared.js";
import type { NestAppSelection, ProjectOptions } from "../types.js";
import { type PackageJson, readPackageJson, writePackageJson } from "./package-json.js";
import { setTurboTasks } from "./turbo.js";

/** `bun lint` y `bun fmt` leen `.oxlintrc.json` y `.oxfmtrc.json`: las reglas son las mismas que con Oxc. */
const ROOT_SCRIPTS: Readonly<Record<string, string>> = {
  lint: "bun lint",
  format: "bun fmt",
  "format:check": "bun fmt --check",
};

/** Comandos de los scripts de las plantillas y su equivalente. `--isolate`: cada archivo de test por separado, como en Vitest. */
const COMMANDS: ReadonlyArray<readonly [from: RegExp, to: string]> = [
  [/\btsc --noEmit\b/g, "bun check"],
  [/\bvitest run\b/g, "bun test --isolate"],
  [/\bnode --test\b/g, "bun test"],
  [/\bnode (?=\S+\.m?js\b)/g, "bun "],
];

const WORKSPACE_DIRS = ["apps", "packages"];
const BUN_CONFIG = "bunfig.toml";
const VITEST_CONFIGS = ["vitest.config.ts", "vitest.e2e.config.ts"];
/** Sustituidos por `bun test`, que también compila TypeScript y los decoradores de Nest. */
const VITEST_DEPENDENCIES = ["vitest", "@vitest/coverage-v8", "unplugin-swc", "@swc/core", "vite"];

/** Carpeta del ejecutable de la api: fuera de `dist/`, que `nest build` vacía. */
const BINARY_DIR = "bin";

/**
 * Astro empaqueta `satteri` (su Markdown) en `apps/docs/dist` y desde ahí carga su binario nativo. Bun enlaza cada
 * dependencia solo donde se declara: sin esto no lo encuentra y falla el build de la documentación.
 */
const LIBRARY_INSTALL_CONFIG = '[install]\n# Astro carga este binario nativo desde apps/docs/dist.\npublicHoistPattern = ["@bruits/*"]\n';

type BunTestSetup = { config?: string; types: ReadonlyArray<string> };

const NEST_TESTS: BunTestSetup = {
  config: '[test]\n# describe, it, expect y vi globales, con el comportamiento de Vitest.\nglobals = "vitest"\n',
  types: ["bun-types/vitest-globals", "node"],
};
/** Solo el módulo `vitest`: los globales de Bun no deben colarse en código que corre en navegadores y móviles. */
const LIBRARY_TYPES = ["bun-types/vitest"];
const SHARED_TESTS: BunTestSetup = { types: LIBRARY_TYPES };
const LIBRARY_TESTS: Readonly<Record<string, BunTestSetup>> = {
  react: { config: '[test]\nenvironment = "happy-dom"\n', types: LIBRARY_TYPES },
  "react-native": { types: LIBRARY_TYPES },
};

/**
 * Pasa el proyecto a las herramientas de Bun (`bun lint`, `fmt`, `check` y `test`) y añade `compile` a la api.
 * Va antes del `install`: cambia dependencias. Los `oxlint` y `oxfmt` instalados quedan para la extensión de VS Code.
 */
export async function setupBun(options: ProjectOptions): Promise<void> {
  if (options.packageManager !== "bun") {
    return;
  }
  const root = projectRoot(options);
  await updatePackageJson(root, (pkg) => {
    pkg.scripts = { ...pkg.scripts, ...ROOT_SCRIPTS };
  });
  await setupBunWorkspaces(options, await workspaces(root));
  log.step("Configurada la suite de Bun: bun lint, bun fmt, bun check y bun test");
}

/** Pasa a Bun solo las carpetas `dirs` (rutas absolutas) y la api de `options.apps`, sin tocar el resto del repositorio. */
export async function setupBunWorkspaces(options: ProjectOptions, dirs: ReadonlyArray<string>): Promise<void> {
  if (options.packageManager !== "bun") {
    return;
  }
  const root = projectRoot(options);
  for (const dir of dirs) {
    await updatePackageJson(dir, adaptScripts);
  }
  const sharedDir = path.join(root, "packages", "shared");
  if (dirs.includes(sharedDir)) {
    await replaceVitest(sharedDir, SHARED_TESTS);
  }

  if (options.kind === "ui-library") {
    await writeFile(path.join(root, BUN_CONFIG), LIBRARY_INSTALL_CONFIG);
    for (const [name, setup] of Object.entries(LIBRARY_TESTS)) {
      await replaceVitest(path.join(root, "packages", name), setup);
    }
  }
  const nest = options.apps.find((app) => app.framework === "nestjs");
  if (nest) {
    await configureNest(options, root, nest);
  }
}

async function updatePackageJson(dir: string, update: (pkg: PackageJson) => void): Promise<void> {
  const file = path.join(dir, "package.json");
  const pkg = await readPackageJson(file);
  update(pkg);
  await writePackageJson(file, pkg);
}

async function workspaces(root: string): Promise<string[]> {
  const dirs: string[] = [];
  for (const parent of WORKSPACE_DIRS) {
    for (const entry of await readdir(path.join(root, parent), { withFileTypes: true })) {
      const dir = path.join(root, parent, entry.name);
      // Un proyecto de Xcode no tiene `package.json`.
      if (entry.isDirectory() && existsSync(path.join(dir, "package.json"))) {
        dirs.push(dir);
      }
    }
  }
  return dirs;
}

function adaptScripts(pkg: PackageJson): void {
  if (!pkg.scripts) {
    return;
  }
  pkg.scripts = Object.fromEntries(
    Object.entries(pkg.scripts).map(([name, script]) => [
      name,
      COMMANDS.reduce((command, [from, to]) => command.replace(from, to), script),
    ]),
  );
}

/** `bun test` ejecuta los tests escritos para Vitest sin instalarlo; `bun-types` pone los tipos. */
async function replaceVitest(dir: string, { config, types }: BunTestSetup): Promise<void> {
  for (const file of VITEST_CONFIGS) {
    await rm(path.join(dir, file), { force: true });
  }
  if (config) {
    await writeFile(path.join(dir, BUN_CONFIG), config);
  }
  await updatePackageJson(dir, (pkg) => {
    for (const name of VITEST_DEPENDENCIES) {
      delete pkg.devDependencies?.[name];
    }
    pkg.devDependencies = { ...pkg.devDependencies, "bun-types": "latest" };
  });
  const file = path.join(dir, "tsconfig.json");
  const tsconfig = JSON.parse(await readFile(file, "utf8")) as { compilerOptions?: Record<string, unknown> };
  tsconfig.compilerOptions = { ...tsconfig.compilerOptions, types };
  await writeFile(file, `${JSON.stringify(tsconfig, null, 2)}\n`);
}

/** Bun ejecuta TypeScript sin compilar. `build` sigue con `nest build`: la CLI de TypeORM usa `dist/`. */
async function configureNest(options: ProjectOptions, root: string, app: NestAppSelection): Promise<void> {
  const dir = appDir(options, app);
  const binary = `${BINARY_DIR}/${app.name}`;
  await replaceVitest(dir, NEST_TESTS);
  await updatePackageJson(dir, (pkg) => {
    pkg.scripts = {
      ...pkg.scripts,
      dev: "bun --watch src/main.ts",
      "start:repl": "bun src/repl.ts",
      "openapi:export": "bun src/openapi-export.ts",
      // Ejecutable único para producción, sin Bun ni `node_modules` en el servidor.
      compile: `bun compile src/main.ts --outfile ${binary}`,
      "start:compiled": `NODE_ENV=production ./${binary}`,
      test: "bun test --isolate src",
      "test:cov": "bun test --isolate --coverage src",
      // `bun test` no busca `*.e2e-spec.ts` por su cuenta: hay que pasarle las rutas.
      "test:e2e": "bun test --isolate --timeout 15000 ./test/*.e2e-spec.ts",
    };
  });
  await updatePackageJson(root, (pkg) => {
    pkg.scripts = { ...pkg.scripts, compile: "turbo run compile" };
  });
  await setTurboTasks(root, {
    compile: {
      dependsOn: ["^build"],
      outputs: [`${BINARY_DIR}/**`],
    },
  });
  await ensureGitignored(root, `apps/*/${BINARY_DIR}/`);
}
