import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { log } from "@clack/prompts";
import { AGENT_TARGETS, SCRIPT_LANGUAGE_LABELS } from "./ai/agents.js";
import { EXTERNAL_SKILL_IDS, EXTERNAL_SKILLS } from "./ai/external-skills.js";
import { EXPO_PACKAGE_ORDER, EXPO_PACKAGES } from "./apps/expo-packages.js";
import { FRAMEWORK_ORDER } from "./apps/frameworks.js";
import { NEXT_PACKAGE_ORDER, NEXT_PACKAGES } from "./apps/next-packages.js";
import { type PackageJson, readPackageJson } from "./tooling/package-json.js";
import type { AppSelection, AppsProjectOptions, PackageManager, PixyUiMode, ProjectOptions } from "./types.js";

/** Configuración del proyecto: lo que se eligió al crearlo y lo que añade `fsfai add`. Se versiona con el repositorio. */
export const PROJECT_CONFIG = "fsfai.json";

const TURBO_CONFIG = "turbo.json";
const PACKAGE_MANAGERS: ReadonlyArray<PackageManager> = ["pnpm", "npm", "bun"];
const LOCKFILES: Record<PackageManager, ReadonlyArray<string>> = {
  pnpm: ["pnpm-lock.yaml"],
  npm: ["package-lock.json"],
  bun: ["bun.lock", "bun.lockb"],
};

export async function writeProjectConfig({ root, apps, ...rest }: ProjectOptions): Promise<void> {
  const { kind, name, packageManager, aiAgent, scriptLanguage, externalSkills, ...other } = rest;
  // Orden fijo: que `fsfai add` no mueva las claves. Una librería UI tiene además su `scope`.
  const config = { kind, name, packageManager, aiAgent, scriptLanguage, externalSkills, ...other, apps };
  await writeFile(path.join(root, PROJECT_CONFIG), `${JSON.stringify(config, null, 2)}\n`);
}

function fail(message: string): never {
  log.error(message);
  process.exit(1);
}

async function readJson(file: string): Promise<Record<string, unknown>> {
  try {
    const value: unknown = JSON.parse(await readFile(file, "utf8"));
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
  } catch {
    // Se trata igual que un JSON que no es un objeto.
  }
  return fail(`${file} no es un objeto JSON válido (sin comentarios). Corrígelo y vuelve a intentarlo.`);
}

/**
 * Raíz del monorepo desde `from` o una de sus subcarpetas: la que tiene `fsfai.json` o, si no hay ninguna, la más alta
 * con `turbo.json` (los paquetes también pueden tener el suyo).
 */
function findRoot(from: string): string | undefined {
  let turboRoot: string | undefined;
  for (let dir = from; ; dir = path.dirname(dir)) {
    if (existsSync(path.join(dir, PROJECT_CONFIG))) {
      return dir;
    }
    if (existsSync(path.join(dir, TURBO_CONFIG)) && existsSync(path.join(dir, "package.json"))) {
      turboRoot = dir;
    }
    if (dir === path.dirname(dir)) {
      return turboRoot;
    }
  }
}

/** Carga el proyecto de la carpeta actual para añadirle apps. Sale con un mensaje si no se puede. */
export async function loadAppsProject(cwd: string): Promise<AppsProjectOptions> {
  const root = findRoot(cwd);
  if (!root) {
    return fail("No hay ningún monorepo aquí. Ejecuta `fsfai add` dentro de un proyecto creado con fsfai.");
  }
  // Los modifica `fsfai add`: mejor fallar ahora que a mitad.
  await readJson(path.join(root, "package.json"));
  if (existsSync(path.join(root, TURBO_CONFIG))) {
    await readJson(path.join(root, TURBO_CONFIG));
  }
  const configFile = path.join(root, PROJECT_CONFIG);
  if (existsSync(configFile)) {
    return parseConfig(root, await readJson(configFile));
  }
  log.info(`Sin ${PROJECT_CONFIG}: se deduce del repositorio y se crea al terminar.`);
  return inferProject(root);
}

const UI_LIBRARY_MESSAGE = "`fsfai add` solo funciona en proyectos de apps, no en una librería UI.";

const isString = (value: unknown): value is string => typeof value === "string" && value.length > 0;

function isApp(value: unknown): value is AppSelection {
  const app = value as AppSelection | null;
  if (!app || !isString(app.name)) {
    return false;
  }
  switch (app.framework) {
    case "nestjs":
      return app.orm === "drizzle" || app.orm === "typeorm";
    case "expo":
      return Array.isArray(app.packages) && app.packages.every((pkg) => pkg in EXPO_PACKAGES);
    case "nextjs":
      return Array.isArray(app.packages) && app.packages.every((pkg) => pkg in NEXT_PACKAGES);
    case "swiftui":
      return isString(app.productName) && isString(app.bundleId);
    default:
      return false;
  }
}

function parseConfig(root: string, json: Record<string, unknown>): AppsProjectOptions {
  if (json.kind === "ui-library") {
    return fail(UI_LIBRARY_MESSAGE);
  }
  const config = json as Partial<AppsProjectOptions>;
  const { name, packageManager, aiAgent, scriptLanguage, externalSkills = [], apps } = config;
  const valid =
    config.kind === "apps" &&
    isString(name) &&
    packageManager !== undefined &&
    PACKAGE_MANAGERS.includes(packageManager) &&
    aiAgent !== undefined &&
    Object.hasOwn(AGENT_TARGETS, aiAgent) &&
    (scriptLanguage === undefined || Object.hasOwn(SCRIPT_LANGUAGE_LABELS, scriptLanguage)) &&
    Array.isArray(externalSkills) &&
    externalSkills.every((id) => Object.hasOwn(EXTERNAL_SKILLS, id)) &&
    Array.isArray(apps) &&
    apps.every(isApp);
  if (!valid) {
    return fail(`${PROJECT_CONFIG} no es válido o lo escribió una versión más nueva de fsfai.`);
  }
  return {
    kind: "apps",
    name,
    root,
    packageManager,
    aiAgent,
    scriptLanguage,
    externalSkills,
    // Una app borrada a mano deja de contar.
    apps: apps.filter((app) => existsSync(path.join(root, "apps", app.name))),
  };
}

// --- Proyectos creados antes de que existiera `fsfai.json` ---------------------

async function inferProject(root: string): Promise<AppsProjectOptions> {
  if (existsSync(path.join(root, "packages", "theme", "tokens.json"))) {
    return fail(UI_LIBRARY_MESSAGE);
  }
  const pkg = await readPackageJson(path.join(root, "package.json"));
  const aiAgent = existsSync(path.join(root, "AGENTS.md")) && !existsSync(path.join(root, "CLAUDE.md")) ? "other" : "claude";
  const skillsDir = path.join(root, AGENT_TARGETS[aiAgent].skillsDir);
  return {
    kind: "apps",
    name: isString(pkg.name) ? pkg.name : path.basename(root),
    root,
    packageManager: inferPackageManager(root, pkg),
    aiAgent,
    externalSkills: EXTERNAL_SKILL_IDS.filter((id) =>
      EXTERNAL_SKILLS[id].skills.every((skill) => existsSync(path.join(skillsDir, skill))),
    ),
    apps: await inferApps(root),
  };
}

function inferPackageManager(root: string, pkg: PackageJson): PackageManager {
  const declared = isString(pkg.packageManager) ? pkg.packageManager.split("@")[0] : undefined;
  return (
    PACKAGE_MANAGERS.find((pm) => pm === declared) ??
    PACKAGE_MANAGERS.find((pm) => LOCKFILES[pm].some((file) => existsSync(path.join(root, file)))) ??
    fail("No se pudo saber qué gestor de paquetes usa el proyecto: añade `packageManager` a su package.json.")
  );
}

async function inferApps(root: string): Promise<AppSelection[]> {
  const appsDir = path.join(root, "apps");
  if (!existsSync(appsDir)) {
    return [];
  }
  const apps: AppSelection[] = [];
  for (const entry of await readdir(appsDir, { withFileTypes: true })) {
    const app = entry.isDirectory() ? await inferApp(path.join(appsDir, entry.name), entry.name) : undefined;
    if (app) {
      apps.push(app);
    }
  }
  return sortApps(apps);
}

async function inferApp(dir: string, name: string): Promise<AppSelection | undefined> {
  const packageFile = path.join(dir, "package.json");
  if (!existsSync(packageFile)) {
    return inferSwiftUiApp(dir, name);
  }
  const pkg = await readPackageJson(packageFile);
  const has = (dependency: string) => dependency in { ...pkg.dependencies, ...pkg.devDependencies };
  if (has("@nestjs/core")) {
    return { framework: "nestjs", name, orm: has("typeorm") ? "typeorm" : "drizzle" };
  }
  // El primer paquete de `install` es el que identifica cada opción.
  if (has("expo")) {
    const packages = EXPO_PACKAGE_ORDER.filter((id) => has(EXPO_PACKAGES[id].install[0]));
    return { framework: "expo", name, packages, ...(await inferPixyUi(dir)) };
  }
  if (has("next")) {
    const packages = NEXT_PACKAGE_ORDER.filter((id) =>
      id === "shadcn" ? existsSync(path.join(dir, "components.json")) : has(NEXT_PACKAGES[id].install[0]),
    );
    return { framework: "nextjs", name, packages, ...(await inferPixyUi(dir)) };
  }
  return undefined;
}

async function inferPixyUi(dir: string): Promise<{ pixyUi?: PixyUiMode }> {
  const file = path.join(dir, "pixy-ui.json");
  if (!existsSync(file)) {
    return {};
  }
  const { mode } = await readJson(file);
  return { pixyUi: mode === "package" ? "package" : "copy" };
}

async function inferSwiftUiApp(dir: string, name: string): Promise<AppSelection | undefined> {
  const project = (await readdir(dir)).find((entry) => entry.endsWith(".xcodeproj"));
  // `project.xcproj` es el formato JSON de las versiones recientes de Xcode.
  const file =
    project && ["project.xcproj", "project.pbxproj"].map((name) => path.join(dir, project, name)).find(existsSync);
  if (!file) {
    return undefined;
  }
  const bundleId = /PRODUCT_BUNDLE_IDENTIFIER"?\s*[=:]\s*"?([^";,\s]+)/.exec(await readFile(file, "utf8"))?.[1] ?? "";
  return { framework: "swiftui", name, productName: path.basename(project, ".xcodeproj"), bundleId: bundleId || "unknown" };
}

/** Mismo orden que al crear el proyecto. */
export function sortApps(apps: ReadonlyArray<AppSelection>): AppSelection[] {
  return [...apps].sort((a, b) => FRAMEWORK_ORDER.indexOf(a.framework) - FRAMEWORK_ORDER.indexOf(b.framework));
}
