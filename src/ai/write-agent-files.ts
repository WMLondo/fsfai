import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { log } from "@clack/prompts";
import { BACKEND_FRAMEWORKS, FRAMEWORKS, FRONTEND_FRAMEWORKS } from "../apps/frameworks.js";
import { ORM_LABELS, ORMS } from "../apps/nestjs.js";
import { appDir, projectRoot } from "../apps/shared.js";
import { copyTemplateDir, renderTemplate } from "../templates.js";
import { hasApiClient } from "../packages/api-client.js";
import { SHARED_PACKAGE } from "../packages/shared-package.js";
import { TOOL_LABELS } from "../tooling/tool-labels.js";
import type {
  AppSelection,
  ExpoAppSelection,
  Framework,
  NextAppSelection,
  ProjectOptions,
} from "../types.js";
import { AGENT_TARGETS } from "./agents.js";
import { EXTERNAL_SKILLS, externalSkillCommand, formatCommand } from "./external-skills.js";

function appsOf(options: ProjectOptions, frameworks: ReadonlyArray<Framework>): AppSelection[] {
  return options.apps.filter((app) => frameworks.includes(app.framework));
}

function appPaths(apps: ReadonlyArray<AppSelection>): string {
  return apps.map((app) => `\`apps/${app.name}\``).join(", ");
}

function buildAppsList(options: ProjectOptions): string {
  if (options.kind === "ui-library") {
    return [
      `- \`packages/theme\` — \`${options.scope}/theme\`: design tokens and themes for both platforms`,
      `- \`packages/shared\` — \`${options.scope}/shared\`: types and helpers used by both libraries`,
      `- \`packages/react\` — \`${options.scope}/react\`: Base UI + Tailwind CSS`,
      `- \`packages/react-native\` — \`${options.scope}/react-native\`: unstyled primitives + Uniwind`,
      "- `apps/storybook-web`, `apps/storybook-native` — Storybook for each platform",
      "- `apps/docs` — Starlight documentation",
    ].join("\n");
  }
  return options.apps
    .map((app) => `- \`apps/${app.name}\` — ${FRAMEWORKS[app.framework].label}`)
    .join("\n");
}

/** Regla global: lo que usan dos o más proyectos va en `packages/shared`, sin copias. */
function buildSharedRule(options: ProjectOptions): string {
  const isLibrary = options.kind === "ui-library";
  const name = isLibrary ? `${options.scope}/shared` : SHARED_PACKAGE;
  const content = isLibrary ? "types, constants, helpers" : "types, constants, validation schemas, pure functions";
  const platform = isLibrary
    ? "It has no DOM, React Native or Base UI code."
    : "It runs on the server, in the browser and on mobile: no React, NestJS, Node or DOM APIs, and no secrets.";
  const apiTypes = hasApiClient(options)
    ? " The types of API requests and responses come from `@repo/api-client`: do not write them by hand."
    : "";
  return `- Everything that two or more apps or packages use (${content}) lives in \`packages/shared\` and is imported from \`${name}\`. Look there before writing one, never copy it from one project to another, and move it there as soon as a second one needs it. What only one uses stays in it. ${platform}${apiTypes}`;
}

function buildRules(options: ProjectOptions): string {
  if (options.kind === "ui-library") {
    return [
      buildSharedRule(options),
      "- Whenever you touch code in `packages/` or `apps/`, always use the `ui-library` and `typescript-frontend` skills.",
      "- A component is done when it has its story in both Storybooks (if it exists on both platforms), its docs page and its export.",
      "- Colors and radii live only in `packages/theme/tokens.json`. Never hard-code them in a component.",
    ].join("\n");
  }
  const rules: string[] = [buildSharedRule(options)];
  const backend = appsOf(options, BACKEND_FRAMEWORKS);
  const frontend = appsOf(options, FRONTEND_FRAMEWORKS);

  if (backend.length > 0) {
    rules.push(
      `- Whenever you touch code in ${appPaths(backend)} or any backend code, always use the \`nestjs-backend\` skill.`,
    );
  }
  if (frontend.length > 0) {
    rules.push(
      `- Whenever you touch code in ${appPaths(frontend)} or any frontend/mobile code, always use the \`typescript-frontend\` skill.`,
    );
  }
  if (backend.length > 0) {
    rules.push(
      `- Never run the API e2e tests (\`${options.packageManager} run test:e2e\`, or any \`*.e2e-spec.ts\` file): they take too long. Write or update them, then tell the user which e2e files to run themselves. Unit tests (\`${options.packageManager} run test\`) are fine.`,
    );
  }
  return rules.join("\n");
}

/** Sección "External skills"; vacía si no se eligió ningún repo. */
function buildExternalSkills(options: ProjectOptions): string {
  if (options.externalSkills.length === 0) {
    return "";
  }
  const lines = options.externalSkills.map((id) => {
    const skill = EXTERNAL_SKILLS[id];
    const skillList = skill.skills.map((name) => `\`/${name}\``).join(", ");
    return skill.source === "bundled"
      ? `- ${skillList} — ${skill.label}. Included in this repository.`
      : `- \`${skill.repo}\` — ${skillList}. Reinstall: \`${formatCommand(externalSkillCommand(options, skill.repo))}\``;
  });
  return ["", "## External skills", "", ...lines].join("\n");
}

/** Genera el archivo de instrucciones del agente y sus skills en la raíz del monorepo. */
export async function writeAgentFiles(options: ProjectOptions): Promise<void> {
  const root = projectRoot(options);
  const target = AGENT_TARGETS[options.aiAgent];

  const instructions = await renderTemplate("agent/instructions.md", {
    projectName: options.name,
    packageManager: options.packageManager,
    devCommand:
      options.kind === "ui-library"
        ? `- \`${options.packageManager} run storybook\` — Storybook for React (\`storybook:ios\` / \`storybook:android\` for native).\n- \`${options.packageManager} run docs\` — documentation site.`
        : `- \`${options.packageManager} run dev\` — starts every app in development mode.`,
    appsList: buildAppsList(options),
    packagesLine: options.kind === "apps" ? `- \`packages/shared\` — \`${SHARED_PACKAGE}\`: types, constants and functions used by more than one app.\n${hasApiClient(options) ? "- `packages/api-client` — `@repo/api-client`: typed client generated from the API.\n" : ""}` : "",
    rules: buildRules(options),
    bunToolchain: options.packageManager === "bun" ? (await renderTemplate("agent/bun.md")).trimEnd() : "",
    ...TOOL_LABELS[options.packageManager],
    externalSkills: buildExternalSkills(options),
  });
  await writeFile(path.join(root, target.instructionsFile), instructions);
  log.step(`Creado ${target.instructionsFile}`);

  const skillsDir = path.join(root, target.skillsDir);
  await writeBackendSkill(options, skillsDir);
  await writeFrontendSkill(options, skillsDir);
  await writeUiLibrarySkills(options, skillsDir);
  await writeExpoAgentSettings(options);
}

async function writeUiLibrarySkills(options: ProjectOptions, skillsDir: string): Promise<void> {
  if (options.kind !== "ui-library") {
    return;
  }
  await copyTemplateDir("skills/ui-library", path.join(skillsDir, "ui-library"), {
    scope: options.scope,
    packageManager: options.packageManager,
    ...TOOL_LABELS[options.packageManager],
  });
  // Mismo nombre que en los proyectos de apps, con la guía adaptada a una librería (sin páginas, datos ni rutas).
  await copyTemplateDir("skills/ui-library-frontend", path.join(skillsDir, "typescript-frontend"), {
    scope: options.scope,
    packageManager: options.packageManager,
    ...TOOL_LABELS[options.packageManager],
  });
  log.step(`Creadas las skills ui-library y typescript-frontend en ${path.relative(projectRoot(options), skillsDir)}`);
}

// Plugin oficial de Expo para Claude Code, activado solo dentro de la app Expo.
const EXPO_CLAUDE_SETTINGS = { enabledPlugins: { "expo@claude-plugins-official": true } };

/** Con Claude Code, `apps/<expo>/.claude/settings.json` activa el plugin de Expo. */
async function writeExpoAgentSettings(options: ProjectOptions): Promise<void> {
  const expo = options.apps.find((app): app is ExpoAppSelection => app.framework === "expo");
  if (!expo || options.aiAgent !== "claude") {
    return;
  }
  const dir = path.join(appDir(options, expo), ".claude");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, "settings.json"), `${JSON.stringify(EXPO_CLAUDE_SETTINGS, null, 2)}\n`);
  log.step(`Activado el plugin de Expo para Claude Code en apps/${expo.name}/.claude/settings.json`);
}

async function writeBackendSkill(options: ProjectOptions, skillsDir: string): Promise<void> {
  const nest = options.apps.find((app) => app.framework === "nestjs");
  if (!nest) {
    return;
  }
  const skillDir = path.join(skillsDir, "nestjs-backend");
  await copyTemplateDir("skills/nestjs-backend", skillDir, {
    nestAppPath: `apps/${nest.name}`,
    packageManager: options.packageManager,
    ...TOOL_LABELS[options.packageManager],
    orm: nest.orm,
    ormLabel: ORM_LABELS[nest.orm],
  });
  // Solo queda la referencia del ORM elegido.
  for (const orm of ORMS.filter((orm) => orm !== nest.orm)) {
    await rm(path.join(skillDir, "references", `${orm}.md`), { force: true });
  }
  log.step(`Creada la skill nestjs-backend en ${path.relative(projectRoot(options), skillsDir)}`);
}

// Comandos para ejecutar un binario local (p. ej. la CLI de shadcn) por gestor.
const EXEC_COMMANDS: Record<ProjectOptions["packageManager"], string> = { pnpm: "pnpm exec", npm: "npx", bun: "bunx" };

type StackReference = {
  file: string;
  task: string;
  /** Línea del TLDR que se añade con esta referencia. */
  rule?: string;
};

const KEYBOARD_RULE = `- **Every screen with inputs scrolls in \`KeyboardAwareScrollView\`** from \`@common/components\`
  (react-native-keyboard-controller, under the \`KeyboardProvider\` in \`src/app/_layout.tsx\`), never a plain
  \`ScrollView\` or \`KeyboardAvoidingView\`. Add \`keyboardShouldPersistTaps="handled"\` so a tap on a button doesn't
  only close the keyboard. An action pinned to the bottom goes in the library's \`KeyboardStickyView\`.
  Exception: a chat (inverted list + fixed composer) wraps both in one \`KeyboardAvoidingView\`, so the messages rise
  together with the input.`;

const LIST_RULE = `- **Every data list renders with \`FlashList\`** (\`@shopify/flash-list\` v2), never \`FlatList\` or \`.map()\` inside a
  \`ScrollView\`. Flatten grouped lists into a discriminated union (\`{ kind: 'section' } | { kind: 'row' }\`, built by a
  pure, tested function) with \`getItemType\`; the screen's header goes in \`ListHeaderComponent\`. v2 positions items
  absolutely, so \`gap\` in the content container does not space them: pad each item instead. Pull to refresh uses
  \`refreshing\` / \`onRefresh\`; the empty state and a failed load go in \`ListEmptyComponent\`. Small fixed menus stay plain
  views.`;

/** Referencias por app (web, mobile y su estilo) según las apps y paquetes elegidos. */
function stackReferences(web: NextAppSelection | undefined, mobile: ExpoAppSelection | undefined): StackReference[] {
  const references: StackReference[] = [];
  if (web) {
    references.push({ file: "web.md", task: `Folder structure and aliases of \`apps/${web.name}\` (Next.js)` });
    if (web.packages.includes("shadcn")) {
      references.push({
        file: "web-styling.md",
        task: `Styling, shadcn components and theme in \`apps/${web.name}\``,
        rule: "- Web: build UI with shadcn + shared `Typography`; module `className`s are for layout only.",
      });
    }
  }
  if (mobile) {
    references.push({
      file: "mobile.md",
      task: `Folder structure, aliases and screens of \`apps/${mobile.name}\` (Expo)`,
    });
    if (mobile.packages.includes("heroui-native")) {
      references.push({
        file: "mobile-styling.md",
        task: `Styling, HeroUI Native components, providers and theme in \`apps/${mobile.name}\``,
        rule: "- Mobile: HeroUI Native + Uniwind `className` only. Never `StyleSheet`, `style={…}` or hex colors.",
      });
    }
  }
  return references;
}

const STACK_REFERENCE_FILES = ["web.md", "web-styling.md", "mobile.md", "mobile-styling.md"];

async function writeFrontendSkill(options: ProjectOptions, skillsDir: string): Promise<void> {
  const frontend = appsOf(options, FRONTEND_FRAMEWORKS);
  if (frontend.length === 0) {
    return;
  }
  const web = options.apps.find((app): app is NextAppSelection => app.framework === "nextjs");
  const mobile = options.apps.find((app): app is ExpoAppSelection => app.framework === "expo");
  const references = stackReferences(web, mobile);

  const skillDir = path.join(skillsDir, "typescript-frontend");
  await copyTemplateDir("skills/typescript-frontend", skillDir, {
    frontendAppPaths: appPaths(frontend),
    packageManager: options.packageManager,
    ...TOOL_LABELS[options.packageManager],
    execCommand: EXEC_COMMANDS[options.packageManager],
    webAppPath: web ? `apps/${web.name}` : "",
    mobileAppPath: mobile ? `apps/${mobile.name}` : "",
    keyboardRule: mobile?.packages.includes("keyboard-controller") ? KEYBOARD_RULE : "",
    listRule: mobile?.packages.includes("flash-list") ? LIST_RULE : "",
    stackRules: references.flatMap((ref) => (ref.rule ? [`${ref.rule}\n`] : [])).join(""),
    stackReferences: references.map((ref) => `| ${ref.task} | \`references/${ref.file}\` |\n`).join(""),
  });
  // Solo quedan las referencias de las apps y paquetes elegidos.
  const kept = new Set(references.map((ref) => ref.file));
  for (const file of STACK_REFERENCE_FILES.filter((file) => !kept.has(file))) {
    await rm(path.join(skillDir, "references", file), { force: true });
  }
  log.step(`Creada la skill typescript-frontend en ${path.relative(projectRoot(options), skillsDir)}`);
}
