import path from "node:path";
import { log } from "@clack/prompts";
import { jsApps } from "../apps/frameworks.js";
import { appDir, projectRoot, WORKSPACE_VERSION } from "../apps/shared.js";
import { run } from "../run.js";
import { copyTemplateDir } from "../templates.js";
import { readPackageJson, writePackageJson } from "../tooling/package-json.js";
import { allowPnpmBuilds } from "../tooling/pnpm-workspace.js";
import { setTurboTasks } from "../tooling/turbo.js";
import type { AppsProjectOptions, PackageManager } from "../types.js";
import { workspaceScript } from "./workspace-script.js";

export const SHARED_PACKAGE = "@repo/shared";
const TEMPLATE = "shared";
export const SHARED_DIR = path.join("packages", "shared");

/** Vitest (Vite) puede traer esbuild, que instala su binario con un build script. */
const PNPM_ALLOW_BUILDS: Readonly<Record<string, boolean>> = { esbuild: true };

export function sharedBuildCommand(pm: PackageManager): string {
  return workspaceScript(pm, SHARED_PACKAGE, "build").join(" ");
}

/**
 * `packages/shared`: tipos, constantes y funciones puras de todo el monorepo. Se crea siempre y todas las apps lo llevan
 * como dependencia. Se compila a `dist/` porque la api lo ejecuta con Node, que no resuelve el TypeScript sin compilar.
 */
export async function createSharedPackage(options: AppsProjectOptions): Promise<void> {
  const root = projectRoot(options);
  const pm = options.packageManager;
  await copyTemplateDir(TEMPLATE, path.join(root, SHARED_DIR), {
    workspaceVersion: WORKSPACE_VERSION[pm],
    packageManager: pm,
    buildCommand: sharedBuildCommand(pm),
  });
  // Los tipos que ven las apps salen de `dist/`.
  await setTurboTasks(root, { "check-types": { dependsOn: ["^build"] } });
  if (pm === "pnpm") {
    await allowPnpmBuilds(root, PNPM_ALLOW_BUILDS);
  }
  log.step(`Creado ${SHARED_PACKAGE} en ${SHARED_DIR}`);
}

/** Añade `@repo/shared` a las apps. Un proyecto de Xcode no puede usarlo. */
export async function linkSharedPackage(options: AppsProjectOptions): Promise<void> {
  for (const app of jsApps(options.apps)) {
    const file = path.join(appDir(options, app), "package.json");
    const pkg = await readPackageJson(file);
    pkg.dependencies = { ...pkg.dependencies, [SHARED_PACKAGE]: WORKSPACE_VERSION[options.packageManager] };
    await writePackageJson(file, pkg);
  }
}

/** Primera compilación, para que el editor resuelva los tipos desde el inicio. Si falla, solo avisa. */
export async function buildSharedPackage(options: AppsProjectOptions): Promise<void> {
  const [cmd, ...args] = workspaceScript(options.packageManager, SHARED_PACKAGE, "build");
  const code = await run(cmd, args, { cwd: projectRoot(options), stdio: "inherit" });
  if (code !== 0) {
    log.warn(`No se pudo compilar ${SHARED_PACKAGE}. Reinténtalo desde la raíz con: ${sharedBuildCommand(options.packageManager)}`);
  }
}
