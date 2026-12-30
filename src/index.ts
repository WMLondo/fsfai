import { intro, log, outro } from "@clack/prompts";
import { AI_AGENT_LABELS } from "./ai/agents.js";
import { EXTERNAL_SKILLS } from "./ai/external-skills.js";
import { askExpoPackages, describeExpoPackages } from "./apps/expo.js";
import { FRAMEWORKS } from "./apps/frameworks.js";
import { askNestOptions, ORM_LABELS } from "./apps/nestjs.js";
import { describeNextPackages } from "./apps/next-packages.js";
import { askNextPackages } from "./apps/nextjs.js";
import { ensurePixyUiSession, pendingPixyUiCommands } from "./apps/pixy-ui.js";
import { handleCliArgs } from "./cli-args.js";
import { createProject } from "./create-project.js";
import {
  askAiAgent,
  askAppName,
  askConfirmCreate,
  askExternalSkills,
  askFrameworks,
  askPackageManager,
  askProjectKind,
  askProjectName,
  askScope,
} from "./prompts.js";
import type { AppSelection, Framework, ProjectOptions } from "./types.js";
import { describeUiLibrary } from "./ui-library/ui-library.js";

async function askAppSelection(framework: Framework, name: string): Promise<AppSelection> {
  switch (framework) {
    case "nestjs":
      return { framework, name, ...(await askNestOptions()) };
    case "expo":
      return { framework, name, ...(await askExpoPackages(name)) };
    case "nextjs":
      return { framework, name, ...(await askNextPackages(name)) };
  }
}

function describeApp(app: AppSelection): string {
  const base = `${FRAMEWORKS[app.framework].label}: apps/${app.name}`;
  switch (app.framework) {
    case "nestjs":
      return `${base} (PostgreSQL + ${ORM_LABELS[app.orm]})`;
    case "expo":
      return `${base} (${describeExpoPackages(app.packages, app.pixyUi)})`;
    case "nextjs":
      return `${base} (${describeNextPackages(app.packages, app.pixyUi)})`;
  }
}

async function askApps(): Promise<AppSelection[]> {
  const frameworks = await askFrameworks();
  const apps: AppSelection[] = [];
  for (const framework of frameworks) {
    const name = await askAppName(
      framework,
      apps.map((app) => app.name),
    );
    apps.push(await askAppSelection(framework, name));
  }
  return apps;
}

/** Líneas con lo que contiene el proyecto, para el resumen y el mensaje final. */
function describeContents(options: ProjectOptions): string[] {
  return options.kind === "ui-library" ? describeUiLibrary(options) : [...options.apps.map(describeApp), "packages/shared (@repo/shared): tipos y utilidades comunes"];
}

async function askProjectOptions(): Promise<ProjectOptions> {
  const kind = await askProjectKind();
  const name = await askProjectName();
  const packageManager = await askPackageManager();
  if (kind === "ui-library") {
    const scope = await askScope(name);
    const aiAgent = await askAiAgent();
    const externalSkills = await askExternalSkills();
    return { kind, name, packageManager, scope, apps: [], aiAgent, externalSkills };
  }
  const apps = await askApps();
  const aiAgent = await askAiAgent();
  const externalSkills = await askExternalSkills();
  return { kind, name, packageManager, apps, aiAgent, externalSkills };
}

async function main(): Promise<void> {
  handleCliArgs(process.argv.slice(2));
  intro("fsfai");

  // Todas las preguntas antes de ejecutar nada.
  await askConfirmCreate();
  const options = await askProjectOptions();
  const contents = describeContents(options).map((line) => `  - ${line}`);
  log.info(
    [
      `Proyecto: ${options.name}`,
      `Gestor:   ${options.packageManager}`,
      `Agente:   ${AI_AGENT_LABELS[options.aiAgent]}`,
      `Skills:   ${
        options.externalSkills.length > 0
          ? options.externalSkills.map((id) => EXTERNAL_SKILLS[id].label).join(", ")
          : "ninguna externa"
      }`,
      "Contenido:",
      ...contents,
    ].join("\n"),
  );

  await ensurePixyUiSession(options);
  await createProject(options);

  const pm = options.packageManager;
  const next = options.kind === "ui-library" ? [`${pm} run storybook`, `${pm} run docs`] : [`${pm} run dev`];
  outro(
    `Proyecto creado:\n\n${contents.join("\n")}\n\nPróximos pasos:\n\n${[`cd ${options.name}`, ...pendingPixyUiCommands(options), ...next].map((line) => `   ${line}`).join("\n")}`,
  );
}

main();
