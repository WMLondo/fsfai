import { cancel, confirm, isCancel, multiselect, select, text } from "@clack/prompts";
import { AI_AGENT_LABELS, SCRIPT_LANGUAGE_LABELS } from "./ai/agents.js";
import { describeExternalSkill, EXTERNAL_SKILL_IDS, EXTERNAL_SKILLS } from "./ai/external-skills.js";
import { FRAMEWORK_ORDER, FRAMEWORKS } from "./apps/frameworks.js";
import type { AiAgent, ExternalSkillId, Framework, PackageManager, ProjectKind, ScriptLanguage } from "./types.js";
import { validateProjectName, validateScope } from "./validate.js";

export function exitOnCancel<T>(value: T): Exclude<T, symbol> {
  if (isCancel(value)) {
    cancel("Operación cancelada");
    process.exit(0);
  }
  return value as Exclude<T, symbol>;
}

export async function askConfirmCreate(): Promise<void> {
  const answer = exitOnCancel(
    await confirm({ message: "¿Quieres crear un nuevo proyecto?" }),
  );
  if (!answer) {
    cancel("Operación cancelada");
    process.exit(0);
  }
}

export async function askProjectName(): Promise<string> {
  const name = exitOnCancel(
    await text({
      message: "Nombre del proyecto",
      placeholder: "mi-proyecto",
      validate: validateProjectName,
    }),
  );
  return name.trim();
}

export async function askPackageManager(): Promise<PackageManager> {
  return exitOnCancel(
    await select<PackageManager>({
      message: "Gestor de paquetes",
      initialValue: "pnpm",
      options: [
        { value: "pnpm", label: "pnpm" },
        { value: "npm", label: "npm" },
        { value: "bun", label: "Bun", hint: "con su linter, formateador, tests y compilador; 1.5 o posterior" },
      ],
    }),
  );
}

export async function askProjectKind(): Promise<ProjectKind> {
  return exitOnCancel(
    await select<ProjectKind>({
      message: "¿Qué tipo de proyecto?",
      initialValue: "apps",
      options: [
        { value: "apps", label: "Apps", hint: "NestJS, Expo, Next.js y/o SwiftUI" },
        {
          value: "ui-library",
          label: "Librería UI",
          hint: "React + React Native, theming, Storybook y docs con Starlight",
        },
      ],
    }),
  );
}

/** Scope npm de los paquetes de la librería UI, con `@`. Por defecto, el nombre del proyecto. */
export async function askScope(projectName: string): Promise<string> {
  const scope = exitOnCancel(
    await text({
      message: "Scope npm de los paquetes",
      initialValue: `@${projectName}`,
      validate: validateScope,
    }),
  );
  return scope.trim();
}

/** Multiselect de frameworks. Devuelve los elegidos en el orden de `FRAMEWORK_ORDER`. */
export async function askFrameworks(): Promise<Framework[]> {
  const selected = exitOnCancel(
    await multiselect<Framework>({
      message: "¿Qué apps quieres crear?",
      required: true,
      options: FRAMEWORK_ORDER.map((framework) => ({
        value: framework,
        label: FRAMEWORKS[framework].label,
      })),
    }),
  );
  return FRAMEWORK_ORDER.filter((framework) => selected.includes(framework));
}

/** Un solo framework, para `fsfai add`. */
export async function askFramework(available: ReadonlyArray<Framework>): Promise<Framework> {
  return exitOnCancel(
    await select<Framework>({
      message: "¿Qué proyecto quieres añadir?",
      options: available.map((framework) => ({ value: framework, label: FRAMEWORKS[framework].label })),
    }),
  );
}

export async function askAppName(
  framework: Framework,
  validate: (value: string | undefined) => string | undefined,
): Promise<string> {
  const { label, defaultAppName } = FRAMEWORKS[framework];
  const name = exitOnCancel(
    await text({
      message: `Nombre de la app ${label}`,
      initialValue: defaultAppName,
      validate,
    }),
  );
  return name.trim();
}

export async function askAiAgent(): Promise<AiAgent> {
  return exitOnCancel(
    await select<AiAgent>({
      message: "¿Qué agente de IA usas?",
      initialValue: "claude",
      options: [
        { value: "claude", label: AI_AGENT_LABELS.claude },
        { value: "other", label: AI_AGENT_LABELS.other },
      ],
    }),
  );
}

export async function askScriptLanguage(): Promise<ScriptLanguage> {
  return exitOnCancel(
    await select<ScriptLanguage>({
      message: "¿Qué lenguaje debe usar la IA para crear scripts?",
      initialValue: "rust",
      options: [
        { value: "rust", label: SCRIPT_LANGUAGE_LABELS.rust },
        { value: "python", label: SCRIPT_LANGUAGE_LABELS.python },
      ],
    }),
  );
}

/** Multiselect de skills externas: las opcionales van sin marcar y se puede no elegir ninguna. */
export async function askExternalSkills(): Promise<ExternalSkillId[]> {
  const selected = exitOnCancel(
    await multiselect<ExternalSkillId>({
      message: "Skills externas para el agente",
      required: false,
      initialValues: EXTERNAL_SKILL_IDS.filter((id) => EXTERNAL_SKILLS[id].selectedByDefault),
      options: EXTERNAL_SKILL_IDS.map((id) => ({
        value: id,
        label: EXTERNAL_SKILLS[id].label,
        hint: describeExternalSkill(id),
      })),
    }),
  );
  return EXTERNAL_SKILL_IDS.filter((id) => selected.includes(id));
}
