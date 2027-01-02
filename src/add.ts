import { existsSync } from "node:fs";
import path from "node:path";
import { cancel, confirm, intro, log, outro } from "@clack/prompts";
import { AGENT_TARGETS } from "./ai/agents.js";
import { appendScriptsSection, writeAgentFiles } from "./ai/write-agent-files.js";
import { askAppSelection, describeApp } from "./apps/app-selection.js";
import { FRAMEWORK_ORDER, FRAMEWORKS, FRONTEND_FRAMEWORKS } from "./apps/frameworks.js";
import { trustExpoApp } from "./apps/nestjs.js";
import { ensurePixyUiSession, installPixyUi, pendingPixyUiCommands } from "./apps/pixy-ui.js";
import { createApp, installAppPackages, installDependencies } from "./create-project.js";
import { ensurePackageManagerInstalled } from "./create-turbo.js";
import { mergeGenerated } from "./merge-generated.js";
import { API_CLIENT_DIR, createApiClientPackage, generateApiClient, linkToFrontApps } from "./packages/api-client.js";
import { buildSharedPackage, createSharedPackage, linkSharedPackage, SHARED_DIR } from "./packages/shared-package.js";
import { loadAppsProject, PROJECT_CONFIG, sortApps, writeProjectConfig } from "./project-config.js";
import { askAppName, askFramework, askScriptLanguage, exitOnCancel } from "./prompts.js";
import { setupBunWorkspaces } from "./tooling/bun.js";
import { formatPaths, updateOxcConfigs } from "./tooling/oxc.js";
import { writeRootReadme } from "./tooling/readme.js";
import { addAppTaskScripts } from "./tooling/turbo.js";
import type { AppSelection, AppsProjectOptions, Framework } from "./types.js";
import { validateNewAppName } from "./validate.js";

function fail(message: string): never {
  log.error(message);
  process.exit(1);
}

/** Una app por framework, igual que en el asistente: las skills, el cliente de la API y la infraestructura cuentan con ello. */
async function chooseFramework(project: AppsProjectOptions, requested: string | undefined): Promise<Framework> {
  const used = new Map(project.apps.map((app) => [app.framework, app.name]));
  const available = FRAMEWORK_ORDER.filter((framework) => !used.has(framework));
  if (available.length === 0) {
    return fail("El proyecto ya tiene una app de cada tipo.");
  }
  if (requested === undefined) {
    return askFramework(available);
  }
  const framework = FRAMEWORK_ORDER.find((id) => id === requested.toLowerCase());
  if (!framework) {
    return fail(`Tipo de proyecto desconocido: "${requested}". Usa uno de estos: ${FRAMEWORK_ORDER.join(", ")}.`);
  }
  if (!available.includes(framework)) {
    return fail(`El proyecto ya tiene una app ${FRAMEWORKS[framework].label}: apps/${used.get(framework)}.`);
  }
  return framework;
}

async function chooseName(project: AppsProjectOptions, framework: Framework, requested: string | undefined): Promise<string> {
  const otherNames = project.apps.map((app) => app.name);
  const validate = (value: string | undefined) => validateNewAppName(value, project.root, otherNames);
  if (requested === undefined) {
    return askAppName(framework, validate);
  }
  const error = validate(requested);
  return error ? fail(error) : requested.trim();
}

/** Archivos de las otras apps que cambia `linkToFrontApps` al añadir la API. */
function linkedFiles({ root, apps }: AppsProjectOptions, added: AppSelection): string[] {
  if (added.framework !== "nestjs") {
    return [];
  }
  return apps
    .filter((app) => FRONTEND_FRAMEWORKS.includes(app.framework))
    .flatMap((app) => ["package.json", "next.config.ts"].map((file) => path.join("apps", app.name, file)))
    .filter((file) => existsSync(path.join(root, file)));
}

/**
 * Crea la app, la conecta con el monorepo y devuelve las rutas que hay que formatear. `only` es el proyecto con la app nueva como única app: así los pasos
 * compartidos con el asistente no vuelven a configurar las que ya existen.
 */
async function addJsApp(after: AppsProjectOptions, only: AppsProjectOptions, app: AppSelection): Promise<string[]> {
  const { root } = after;
  const appPath = path.join("apps", app.name);
  const created = [appPath];

  await createApp(after, app);
  await addAppTaskScripts(root, only);
  if (!existsSync(path.join(root, SHARED_DIR))) {
    await createSharedPackage(after);
    created.push(SHARED_DIR);
  }
  await linkSharedPackage(only);

  if (app.framework === "nestjs") {
    if (!existsSync(path.join(root, API_CLIENT_DIR))) {
      await createApiClientPackage(after);
      created.push(API_CLIENT_DIR);
    }
    await linkToFrontApps(after);
  } else if (FRONTEND_FRAMEWORKS.includes(app.framework) && existsSync(path.join(root, API_CLIENT_DIR))) {
    await linkToFrontApps(only);
  }
  if (app.framework === "expo") {
    await trustExpoApp(after, app.name);
  }
  await setupBunWorkspaces(
    only,
    created.map((dir) => path.join(root, dir)),
  );

  await installDependencies(after);
  await buildSharedPackage(after);
  await installAppPackages(only);
  await installPixyUi(only);
  if (app.framework === "nestjs") {
    await generateApiClient(after);
  }
  return [...created, ...linkedFiles(after, app)];
}

/** `fsfai add [tipo] [nombre]`: añade una app al monorepo de la carpeta actual y actualiza su configuración. */
export async function runAdd(args: ReadonlyArray<string>): Promise<void> {
  intro("fsfai add");
  const loaded = await loadAppsProject(process.cwd());
  const framework = await chooseFramework(loaded, args[0]);
  const name = await chooseName(loaded, framework, args[1]);
  const app = await askAppSelection(framework, name, loaded.name);
  // Los proyectos anteriores a esta opción no la tienen: se pregunta una vez y queda en `fsfai.json`.
  const scriptLanguage = loaded.scriptLanguage ?? (await askScriptLanguage());
  const before: AppsProjectOptions = { ...loaded, scriptLanguage };
  const after: AppsProjectOptions = { ...before, apps: sortApps([...before.apps, app]) };
  const only: AppsProjectOptions = { ...before, apps: [app] };

  log.info(`Proyecto: ${before.name} (${before.root})\nSe añade: ${describeApp(app)}`);
  if (!exitOnCancel(await confirm({ message: "¿Añadirlo al repositorio?" }))) {
    cancel("Operación cancelada");
    process.exit(0);
  }

  const onExit = (code: number) => {
    if (code !== 0) {
      log.warn(`La app quedó a medias. Revisa los cambios con git status y borra apps/${name} antes de repetir.`);
    }
  };
  process.once("exit", onExit);

  let touched: string[] = [];
  if (app.framework === "swiftui") {
    await createApp(after, app);
  } else {
    await ensurePackageManagerInstalled(before.packageManager);
    await ensurePixyUiSession(only);
    touched = await addJsApp(after, only, app);
  }

  const generated = await mergeGenerated(before, after, async (options) => {
    await writeRootReadme(options);
    await writeAgentFiles(options, () => {});
  });
  if (!loaded.scriptLanguage) {
    const file = await appendScriptsSection(before, scriptLanguage);
    if (file && !generated.includes(file)) {
      generated.push(file);
    }
  }
  const oxcFiles = await updateOxcConfigs(before, after);
  await writeProjectConfig(after);
  log.step(`Actualizados: ${[...generated, ...oxcFiles, PROJECT_CONFIG].join(", ")}`);

  // Las skills están fuera del formateador.
  const { skillsDir } = AGENT_TARGETS[before.aiAgent];
  await formatPaths(before.root, before.packageManager, [
    ...touched,
    ...generated.filter((file) => !file.split(path.sep).join("/").startsWith(`${skillsDir}/`)),
    ...oxcFiles,
    PROJECT_CONFIG,
    "package.json",
    ...(existsSync(path.join(before.root, "turbo.json")) ? ["turbo.json"] : []),
  ]);
  process.off("exit", onExit);

  const pm = before.packageManager;
  const next = app.framework === "swiftui" ? [`${pm} run ${name}:open`] : [`${pm} run dev`];
  outro(
    `Añadido ${describeApp(app)}\n\nPróximos pasos, desde la raíz:\n\n${[...pendingPixyUiCommands(only), ...next].map((line) => `   ${line}`).join("\n")}`,
  );
}
