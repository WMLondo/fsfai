import path from "node:path";
import { intro, log, outro } from "@clack/prompts";
import { AI_AGENT_LABELS, SCRIPT_LANGUAGE_LABELS } from "./ai/agents.js";
import { EXTERNAL_SKILLS } from "./ai/external-skills.js";
import { runAdd } from "./add.js";
import { askAppSelection, describeApp } from "./apps/app-selection.js";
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
  askScriptLanguage,
} from "./prompts.js";
import type { AppSelection, ProjectOptions } from "./types.js";
import { describeUiLibrary } from "./ui-library/ui-library.js";
import { validateAppName } from "./validate.js";

async function askApps(projectName: string): Promise<AppSelection[]> {
  const frameworks = await askFrameworks();
  const apps: AppSelection[] = [];
  for (const framework of frameworks) {
    const otherNames = apps.map((app) => app.name);
    const name = await askAppName(framework, (value) => validateAppName(value, otherNames));
    apps.push(await askAppSelection(framework, name, projectName));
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
  const root = path.resolve(process.cwd(), name);
  const packageManager = await askPackageManager();
  if (kind === "ui-library") {
    const scope = await askScope(name);
    const aiAgent = await askAiAgent();
    const scriptLanguage = await askScriptLanguage();
    const externalSkills = await askExternalSkills();
    return { kind, name, root, packageManager, scope, apps: [], aiAgent, scriptLanguage, externalSkills };
  }
  const apps = await askApps(name);
  const aiAgent = await askAiAgent();
  const scriptLanguage = await askScriptLanguage();
  const externalSkills = await askExternalSkills();
  return { kind, name, root, packageManager, apps, aiAgent, scriptLanguage, externalSkills };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  handleCliArgs(args);
  if (args[0] === "add") {
    await runAdd(args.slice(1));
    return;
  }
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
      ...(options.scriptLanguage ? [`Scripts:  ${SCRIPT_LANGUAGE_LABELS[options.scriptLanguage]}`] : []),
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
