import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { jsApps } from "../apps/frameworks.js";
import type { AppsProjectOptions, JsAppSelection } from "../types.js";
import { readPackageJson, writePackageJson } from "./package-json.js";

export type TurboTask = {
  dependsOn?: ReadonlyArray<string>;
  inputs?: ReadonlyArray<string>;
  outputs?: ReadonlyArray<string>;
  cache?: boolean;
  persistent?: boolean;
};

/** Añade o sustituye tareas en el `turbo.json` de la raíz. */
export async function setTurboTasks(root: string, tasks: Readonly<Record<string, TurboTask>>): Promise<void> {
  const file = path.join(root, "turbo.json");
  if (!existsSync(file)) {
    return;
  }
  const turbo = JSON.parse(await readFile(file, "utf8")) as { tasks?: Record<string, unknown> };
  turbo.tasks = { ...turbo.tasks, ...tasks };
  await writeFile(file, `${JSON.stringify(turbo, null, 2)}\n`);
}

/**
 * Tareas comunes. `build` incluye `dist/` y `lib/` en sus salidas: sin ellas, un acierto de caché no restaura lo
 * compilado. `dev` y `test` esperan al build de los paquetes. Añade el script `test` a la raíz.
 */
export async function setupTurboTasks(root: string): Promise<void> {
  await setTurboTasks(root, {
    build: {
      dependsOn: ["^build"],
      inputs: ["$TURBO_DEFAULT$", ".env*"],
      outputs: ["dist/**", "lib/**", "storybook-static/**", ".next/**", "!.next/cache/**", "!.next/dev/**"],
    },
    dev: { dependsOn: ["^build"], cache: false, persistent: true },
    test: { dependsOn: ["^build"] },
  });
  const file = path.join(root, "package.json");
  const pkg = await readPackageJson(file);
  pkg.scripts = { ...pkg.scripts, test: "turbo run test" };
  await writePackageJson(file, pkg);
}

/** Scripts que las tareas de la raíz esperan en cada app. Los que la app ya trae se respetan. */
const APP_TASK_SCRIPTS: Record<JsAppSelection["framework"], Readonly<Record<string, string>>> = {
  nestjs: { "check-types": "tsc --noEmit" },
  expo: { dev: "expo start", "check-types": "tsc --noEmit" },
  // Los tipos de las rutas se generan: sin `typegen` fallaría antes del primer `next dev`.
  nextjs: { "check-types": "next typegen && tsc --noEmit" },
};

export async function addAppTaskScripts(root: string, options: AppsProjectOptions): Promise<void> {
  for (const app of jsApps(options.apps)) {
    const file = path.join(root, "apps", app.name, "package.json");
    const pkg = await readPackageJson(file);
    pkg.scripts = { ...APP_TASK_SCRIPTS[app.framework], ...pkg.scripts };
    await writePackageJson(file, pkg);
  }
}
