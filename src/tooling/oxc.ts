import { existsSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { log } from "@clack/prompts";
import { run } from "../run.js";
import { BACKEND_FRAMEWORKS, FRONTEND_FRAMEWORKS } from "../apps/frameworks.js";
import { pixyUiIgnorePatterns } from "../apps/pixy-ui.js";
import { renderTemplate } from "../templates.js";
import type { Framework, PackageManager, ProjectOptions } from "../types.js";
import { readPackageJson, writePackageJson } from "./package-json.js";

const OXLINT_CONFIG = ".oxlintrc.json";
const OXFMT_CONFIG = ".oxfmtrc.json";
const ESLINT_CONFIG_PACKAGE = path.join("packages", "eslint-config");
const OXC_DEV_DEPENDENCIES: Readonly<Record<string, string>> = { oxlint: "latest", oxfmt: "latest" };
const OXC_SCRIPTS: Readonly<Record<string, string>> = {
  lint: "oxlint",
  format: "oxfmt",
  "format:check": "oxfmt --check",
};

type OxlintOverride = { files: ReadonlyArray<string>; rules: Record<string, unknown> };
type OxfmtConfig = { ignorePatterns?: Array<string>; [key: string]: unknown };
type OxlintConfig = { overrides?: Array<OxlintOverride>; ignorePatterns?: Array<string>; [key: string]: unknown };

function appGlobs(options: ProjectOptions, frameworks: ReadonlyArray<Framework>): string[] {
  return options.apps
    .filter((app) => frameworks.includes(app.framework))
    .map((app) => `apps/${app.name}/**`);
}

async function buildOxlintConfig(options: ProjectOptions): Promise<OxlintConfig> {
  // Una librería UI es toda front: apps y paquetes.
  const frontendFiles =
    options.kind === "ui-library" ? ["apps/**", "packages/**"] : appGlobs(options, FRONTEND_FRAMEWORKS);
  const rendered = await renderTemplate("oxc/.oxlintrc.json", {
    frontendFiles: JSON.stringify(frontendFiles),
    frontendDtsFiles: JSON.stringify(frontendFiles.map((glob) => `${glob}/*.d.ts`)),
    // Nest necesita las clases inyectadas en runtime (`emitDecoratorMetadata`): `import type` rompe la inyección.
    backendFiles: JSON.stringify(appGlobs(options, BACKEND_FRAMEWORKS)),
  });
  const config = JSON.parse(rendered) as OxlintConfig;
  // Sin apps front (o back), sus overrides quedarían con `files: []`: se quitan.
  config.overrides = config.overrides?.filter((override) => override.files.length > 0);
  config.ignorePatterns = [...(config.ignorePatterns ?? []), ...pixyUiIgnorePatterns(options)];
  return config;
}

async function buildOxfmtConfig(options: ProjectOptions): Promise<OxfmtConfig> {
  const config = JSON.parse(await renderTemplate("oxc/.oxfmtrc.json")) as OxfmtConfig;
  // Xcode escribe esos JSON con su propio formato.
  const xcode = options.apps.some((app) => app.framework === "swiftui") ? ["**/*.xcassets/**", "**/DerivedData/**"] : [];
  config.ignorePatterns = [...(config.ignorePatterns ?? []), ...pixyUiIgnorePatterns(options), ...xcode];
  return config;
}

async function writeConfig(file: string, config: OxlintConfig | OxfmtConfig): Promise<void> {
  await writeFile(file, `${JSON.stringify(config, null, 2)}\n`);
}

/** Elementos de `after` que no están ni en `before` ni en `current`. */
function missingItems<T>(current: ReadonlyArray<T>, before: ReadonlyArray<T>, after: ReadonlyArray<T>): T[] {
  return after.filter((item) => ![...before, ...current].some((other) => isDeepStrictEqual(other, item)));
}

function mergeIgnorePatterns(current: OxfmtConfig, before: OxfmtConfig, after: OxfmtConfig): void {
  const added = missingItems(current.ignorePatterns ?? [], before.ignorePatterns ?? [], after.ignorePatterns ?? []);
  if (added.length > 0) {
    current.ignorePatterns = [...(current.ignorePatterns ?? []), ...added];
  }
}

/** Los overrides se reconocen por sus reglas: si ya existe uno igual, solo se le añaden los archivos que le faltan. */
function mergeOverrides(current: OxlintConfig, before: OxlintConfig, after: OxlintConfig): void {
  const overrides = [...(current.overrides ?? [])];
  const added: OxlintOverride[] = [];
  for (const override of missingItems(overrides, before.overrides ?? [], after.overrides ?? [])) {
    const index = overrides.findIndex((other) => isDeepStrictEqual(other.rules, override.rules));
    if (index === -1) {
      added.push(override);
    } else {
      const files = [...new Set([...overrides[index].files, ...override.files])];
      overrides[index] = { ...overrides[index], files };
    }
  }
  // Los nuevos van primero: las excepciones, como la de los archivos de configuración, tienen que seguir después.
  if (added.length > 0 || overrides.length > 0) {
    current.overrides = [...added, ...overrides];
  }
}

/** Añade a las configs existentes solo lo que trae la app nueva. Devuelve los archivos que cambian. */
export async function updateOxcConfigs(before: ProjectOptions, after: ProjectOptions): Promise<string[]> {
  const merges = [
    {
      name: OXLINT_CONFIG,
      merge: async (current: OxlintConfig) => {
        const [old, next] = [await buildOxlintConfig(before), await buildOxlintConfig(after)];
        mergeOverrides(current, old, next);
        mergeIgnorePatterns(current, old, next);
      },
    },
    {
      name: OXFMT_CONFIG,
      merge: async (current: OxfmtConfig) =>
        mergeIgnorePatterns(current, await buildOxfmtConfig(before), await buildOxfmtConfig(after)),
    },
  ];
  const changed: string[] = [];
  for (const { name, merge } of merges) {
    const file = path.join(after.root, name);
    if (!existsSync(file)) {
      continue;
    }
    try {
      const current = JSON.parse(await readFile(file, "utf8")) as OxlintConfig;
      const original = structuredClone(current);
      await merge(current);
      if (!isDeepStrictEqual(original, current)) {
        await writeConfig(file, current);
        changed.push(name);
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
      log.warn(`${name} no es JSON sin comentarios y no se toca: añade ahí las reglas de la app nueva.`);
    }
  }
  return changed;
}

async function updateRootPackageJson(root: string): Promise<void> {
  const file = path.join(root, "package.json");
  const pkg = await readPackageJson(file);
  delete pkg.devDependencies?.prettier;
  delete pkg.dependencies?.prettier;
  pkg.devDependencies = { ...pkg.devDependencies, ...OXC_DEV_DEPENDENCIES };
  pkg.scripts = { ...pkg.scripts, ...OXC_SCRIPTS };
  await writePackageJson(file, pkg);
}

async function removeTurboLintTask(root: string): Promise<void> {
  const file = path.join(root, "turbo.json");
  if (!existsSync(file)) {
    return;
  }
  const turbo = JSON.parse(await readFile(file, "utf8")) as { tasks?: Record<string, unknown> };
  delete turbo.tasks?.lint;
  await writeFile(file, `${JSON.stringify(turbo, null, 2)}\n`);
}

/**
 * Reemplaza ESLint/Prettier por Oxlint/Oxfmt en la raíz del monorepo: borra
 * `packages/eslint-config`, actualiza dependencias y scripts, escribe las configs
 * y quita la tarea `lint` de `turbo.json`.
 */
export async function setupOxc(root: string, options: ProjectOptions): Promise<void> {
  await rm(path.join(root, ESLINT_CONFIG_PACKAGE), { recursive: true, force: true });
  await updateRootPackageJson(root);
  await writeConfig(path.join(root, OXLINT_CONFIG), await buildOxlintConfig(options));
  await writeConfig(path.join(root, OXFMT_CONFIG), await buildOxfmtConfig(options));
  await removeTurboLintTask(root);
  log.step("Configurado Oxlint + Oxfmt en la raíz (eliminados ESLint y Prettier)");
}

/**
 * Formatea todo el monorepo con Oxfmt (`<pm> run format`). Se ejecuta al final, cuando
 * ya existen todas las apps y archivos generados, para que `format:check` pase de inicio.
 */
export async function formatMonorepo(root: string, packageManager: PackageManager): Promise<void> {
  log.step(`Formateando el monorepo: ${packageManager} run format`);
  const code = await run(packageManager, ["run", "format"], { cwd: root, stdio: "ignore" });
  if (code !== 0) {
    log.error(`${packageManager} run format falló (código de salida ${code}).`);
    process.exit(1);
  }
}

const FORMAT_COMMANDS: Record<PackageManager, [cmd: string, ...args: string[]]> = {
  pnpm: ["pnpm", "exec", "oxfmt"],
  npm: ["npx", "--no-install", "oxfmt"],
  bun: ["bun", "fmt"],
};

/** Formatea solo `paths` (relativas a la raíz): el resto del repositorio no se toca. Un fallo solo avisa. */
export async function formatPaths(root: string, packageManager: PackageManager, paths: ReadonlyArray<string>): Promise<void> {
  const [cmd, ...args] = FORMAT_COMMANDS[packageManager];
  const code = await run(cmd, [...args, ...paths], { cwd: root, stdio: "ignore" });
  if (code !== 0) {
    log.warn(`No se pudo formatear lo añadido. Hazlo desde la raíz con: ${packageManager} run format`);
  }
}
