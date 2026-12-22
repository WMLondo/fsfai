import path from "node:path";
import { log } from "@clack/prompts";
import { projectRoot } from "../apps/shared.js";
import { RUNNERS } from "../create-turbo.js";
import { run } from "../run.js";
import { copyTemplateDir } from "../templates.js";
import type { ExternalSkillId, ProjectOptions } from "../types.js";
import { AGENT_TARGETS } from "./agents.js";

const SKILLS_CLI_PACKAGE = "skills@latest";

type ExternalSkillBase = {
  label: string;
  skills: ReadonlyArray<string>;
  /** Texto del prompt cuando no basta con los nombres de las skills. */
  hint?: string;
  /** Marcada de inicio en el multiselect. Las opcionales van sin marcar. */
  selectedByDefault: boolean;
};

/** Repo de GitHub que se instala con `skills add` (SPEC 08). */
type RepoSkill = ExternalSkillBase & { source: "repo"; repo: string };
/** Skill incluida en la CLI (`templates/optional-skills/<skill>`): se copia, sin red. */
type BundledSkill = ExternalSkillBase & { source: "bundled" };

const BUNDLED_SKILLS_DIR = "optional-skills";

/** Catálogo de skills opcionales. */
export const EXTERNAL_SKILLS: Record<ExternalSkillId, RepoSkill | BundledSkill> = {
  "fernando-skills": {
    source: "repo",
    label: "Spec-driven (Fernando Herrera)",
    repo: "Klerith/fernando-skills",
    skills: ["spec", "spec-impl"],
    selectedByDefault: true,
  },
  "project-charter-ia": {
    source: "bundled",
    label: "Project Charter para IA (PMI + PMBOK 8)",
    skills: ["project-charter-ia"],
    hint: "define qué, por qué y alcance antes de programar",
    selectedByDefault: false,
  },
  "apple-design": {
    source: "repo",
    label: "Apple Human Interface Guidelines",
    repo: "dickwu/apple-design-skill",
    skills: ["apple-design"],
    hint: "revisión de UI/UX; no oficial de Apple",
    selectedByDefault: false,
  },
};

export const EXTERNAL_SKILL_IDS = Object.keys(EXTERNAL_SKILLS) as ExternalSkillId[];

export function describeExternalSkill(id: ExternalSkillId): string {
  const { hint, skills } = EXTERNAL_SKILLS[id];
  const commands = skills.map((skill) => `/${skill}`).join(", ");
  return hint ? `${commands}: ${hint}` : commands;
}

/** `<runner> skills@latest add <repo> -a <agente> -y`, a nivel de proyecto y sin prompts. */
export function externalSkillCommand(
  options: ProjectOptions,
  repo: string,
): { cmd: string; args: string[] } {
  const runner = RUNNERS[options.packageManager];
  return {
    cmd: runner.cmd,
    args: [
      ...runner.args,
      SKILLS_CLI_PACKAGE,
      "add",
      repo,
      "-a",
      AGENT_TARGETS[options.aiAgent].skillsCliAgent,
      "-y",
    ],
  };
}

export function formatCommand(command: { cmd: string; args: string[] }): string {
  return [command.cmd, ...command.args].join(" ");
}

/** Instala cada skill elegida en la raíz del proyecto. Un fallo solo avisa. */
export async function installExternalSkills(options: ProjectOptions): Promise<void> {
  for (const id of options.externalSkills) {
    const skill = EXTERNAL_SKILLS[id];
    if (skill.source === "bundled") {
      await copyBundledSkills(options, skill);
    } else {
      await addRepoSkills(options, skill.repo);
    }
  }
}

async function copyBundledSkills(options: ProjectOptions, { skills }: BundledSkill): Promise<void> {
  const { skillsDir } = AGENT_TARGETS[options.aiAgent];
  for (const skill of skills) {
    await copyTemplateDir(
      path.join(BUNDLED_SKILLS_DIR, skill),
      path.join(projectRoot(options), skillsDir, skill),
    );
    log.step(`Creada la skill ${skill} en ${skillsDir}`);
  }
}

async function addRepoSkills(options: ProjectOptions, repo: string): Promise<void> {
  const command = externalSkillCommand(options, repo);
  log.step(`Instalando skills externas: ${formatCommand(command)}`);
  const code = await run(command.cmd, command.args, {
    cwd: projectRoot(options),
    stdio: "inherit",
  });
  if (code !== 0) {
    log.warn(
      `No se pudieron instalar las skills de ${repo} (código de salida ${code}).\n` +
        `Reinténtalo desde la raíz del proyecto con:\n  ${formatCommand(command)}`,
    );
  }
}
