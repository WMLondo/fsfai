import { log } from "@clack/prompts";
import { installExternalSkills } from "./ai/external-skills.js";
import { writeAgentFiles } from "./ai/write-agent-files.js";
import { createExpoApp, installExpoPackages } from "./apps/expo.js";
import { createNestApp } from "./apps/nestjs.js";
import { createNextApp, installNextPackages } from "./apps/nextjs.js";
import { createSwiftUiApp } from "./apps/swiftui.js";
import { installPixyUi } from "./apps/pixy-ui.js";
import { projectRoot } from "./apps/shared.js";
import { cleanTurboTemplate, createTurbo } from "./create-turbo.js";
import {
  createApiClientPackage,
  generateApiClient,
  hasApiClient,
  linkToFrontApps,
} from "./packages/api-client.js";
import { buildSharedPackage, createSharedPackage, linkSharedPackage } from "./packages/shared-package.js";
import { run } from "./run.js";
import { writeProjectConfig } from "./project-config.js";
import { setupBun } from "./tooling/bun.js";
import { formatMonorepo, setupOxc } from "./tooling/oxc.js";
import { writeRootReadme } from "./tooling/readme.js";
import { addAppTaskScripts, setupTurboTasks } from "./tooling/turbo.js";
import { setupVscode } from "./tooling/vscode.js";
import type { AppSelection, AppsProjectOptions, ProjectOptions } from "./types.js";
import { createUiLibrary, finishUiLibrary } from "./ui-library/ui-library.js";

export async function createApp(options: ProjectOptions, app: AppSelection): Promise<void> {
  switch (app.framework) {
    case "nestjs":
      return createNestApp(options, app);
    case "expo":
      return createExpoApp(options, app);
    case "nextjs":
      return createNextApp(options, app);
    case "swiftui":
      return createSwiftUiApp(options, app);
  }
}

export async function installDependencies(options: ProjectOptions): Promise<void> {
  log.step(`Instalando dependencias: ${options.packageManager} install`);
  const code = await run(options.packageManager, ["install"], {
    cwd: projectRoot(options),
    stdio: "inherit",
  });
  if (code !== 0) {
    log.error(`${options.packageManager} install falló (código de salida ${code}).`);
    process.exit(1);
  }
}

/** Paquetes de cada app front, con las CLI que los instalan. */
export async function installAppPackages(options: AppsProjectOptions): Promise<void> {
  for (const app of options.apps) {
    if (app.framework === "expo") {
      await installExpoPackages(options, app);
    } else if (app.framework === "nextjs") {
      await installNextPackages(options, app);
    }
  }
}

async function createApps(options: AppsProjectOptions): Promise<void> {
  for (const app of options.apps) {
    await createApp(options, app);
  }
  await addAppTaskScripts(projectRoot(options), options);
  await createSharedPackage(options);
  await linkSharedPackage(options);
  if (hasApiClient(options)) {
    await createApiClientPackage(options);
    await linkToFrontApps(options);
  }
  await setupBun(options);

  await installDependencies(options);
  await buildSharedPackage(options);
  // `expo install` necesita el `expo` local que instala el paso anterior.
  await installAppPackages(options);
  await installPixyUi(options);
  // Una sola vez, con todo instalado; un fallo solo avisa (SPEC 07).
  if (hasApiClient(options)) {
    await generateApiClient(options);
  }
}

/** Crea el proyecto con las respuestas ya recogidas: sin prompts, en el directorio actual. */
export async function createProject(options: ProjectOptions): Promise<void> {
  const root = projectRoot(options);
  await createTurbo(options);
  await cleanTurboTemplate(root);
  await setupOxc(root, options);
  await setupVscode(root, options.packageManager);
  await setupTurboTasks(root);

  switch (options.kind) {
    case "apps":
      await createApps(options);
      break;
    case "ui-library":
      await createUiLibrary(options);
      await setupBun(options);
      await installDependencies(options);
      await finishUiLibrary(options);
      break;
  }

  await writeRootReadme(options);
  await writeAgentFiles(options);
  // Los repos dependen de la red; un fallo solo avisa (SPEC 08).
  await installExternalSkills(options);
  await writeProjectConfig(options);
  await formatMonorepo(root, options.packageManager);
}
