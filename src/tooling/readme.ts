import { writeFile } from "node:fs/promises";
import path from "node:path";
import { FRAMEWORKS } from "../apps/frameworks.js";
import { projectRoot } from "../apps/shared.js";
import { TOOL_LABELS, type ToolLabels } from "./tool-labels.js";
import { swiftUiScripts } from "../apps/swiftui.js";
import { hasApiClient } from "../packages/api-client.js";
import { SHARED_PACKAGE, sharedBuildCommand } from "../packages/shared-package.js";
import type { AppsProjectOptions, ProjectOptions, UiLibraryProjectOptions } from "../types.js";

type ReadmeContent = { structure: string[]; start: string[]; commands: Array<[command: string, use: string]> };

const commonCommands = ({ linter, formatter }: ToolLabels): ReadmeContent["commands"] => [
  ["build", "Builds every app and package."],
  ["test", "Runs the unit tests."],
  ["check-types", "Type-checks every app and package."],
  ["lint", `Runs ${linter}.`],
  ["format", `Formats with ${formatter}.`],
];

function appsContent(options: AppsProjectOptions): ReadmeContent {
  const pm = options.packageManager;
  const nest = options.apps.find((app) => app.framework === "nestjs");
  const structure = options.apps.map((app) => `- \`apps/${app.name}\`: ${FRAMEWORKS[app.framework].label}`);
  const commands: ReadmeContent["commands"] = [["dev", "Starts every app in development mode."]];
  structure.push(`- \`packages/shared\` (\`${SHARED_PACKAGE}\`): types, constants and functions used by more than one app`);
  const start = [`${pm} install`, sharedBuildCommand(pm)];
  if (nest) {
    commands.push(
      ["infra:up", "Starts the local Postgres (Docker)."],
      ["infra:down", "Stops it and keeps the data."],
    );
    start.push(
      `cp -n apps/${nest.name}/.env.sample apps/${nest.name}/.env # then set BETTER_AUTH_SECRET`,
      `${pm} run infra:up`,
      ...(nest.orm === "typeorm" ? [`(cd apps/${nest.name} && ${pm} run build)`] : []),
      `(cd apps/${nest.name} && ${pm} run entity:sync)`,
    );
  }
  if (nest && pm === "bun") {
    commands.push(["compile", `Compiles the API to one executable in \`apps/${nest.name}/bin/\`.`]);
  }
  if (hasApiClient(options)) {
    structure.push("- `packages/api-client`: typed client generated from the API");
    commands.push(["api:generate", "Regenerates the typed API client."]);
  }
  for (const app of options.apps) {
    if (app.framework === "swiftui") {
      const [open, build] = Object.keys(swiftUiScripts(app));
      commands.push([open, "Opens the SwiftUI app in Xcode."], [build, "Builds the SwiftUI app for the simulator (needs Xcode)."]);
    }
  }
  start.push(`${pm} run dev`);
  return { structure, start, commands };
}

function uiLibraryContent({ scope, packageManager: pm }: UiLibraryProjectOptions): ReadmeContent {
  return {
    structure: [
      `- \`packages/theme\` (\`${scope}/theme\`): design tokens and themes, shared by both platforms`,
      `- \`packages/shared\` (\`${scope}/shared\`): types and helpers used by both libraries`,
      `- \`packages/react\` (\`${scope}/react\`): React components on Base UI and Tailwind CSS`,
      `- \`packages/react-native\` (\`${scope}/react-native\`): React Native components on unstyled primitives and Uniwind`,
      "- `apps/storybook-web`: Storybook for React",
      "- `apps/storybook-native`: on-device Storybook (Expo development build)",
      "- `apps/docs`: documentation site (Starlight)",
    ],
    start: [`${pm} install`, `${pm} run build`, `${pm} run storybook`],
    commands: [
      ["storybook", "Storybook for React at http://localhost:6006."],
      ["storybook:ios", "Builds and opens the native Storybook on iOS (needs Xcode)."],
      ["storybook:android", "Builds and opens the native Storybook on Android (needs Android Studio)."],
      ["docs", "Documentation site at http://localhost:4321."],
    ],
  };
}

/** Sustituye el README de create-turbo, que describe las apps de ejemplo ya borradas. */
export async function writeRootReadme(options: ProjectOptions): Promise<void> {
  const pm = options.packageManager;
  const { structure, start, commands } =
    options.kind === "ui-library" ? uiLibraryContent(options) : appsContent(options);
  const rows = [...commands, ...commonCommands(TOOL_LABELS[pm])].map(([command, use]) => `| \`${pm} run ${command}\` | ${use} |`);
  const file = path.join(projectRoot(options), "README.md");
  const lines = [
    `# ${options.name}`,
    "",
    `Turborepo monorepo managed with ${pm}.`,
    "",
    "## Structure",
    "",
    ...structure,
    "",
    "## Getting started",
    "",
    "```sh",
    ...start,
    "```",
    "",
    "## Commands",
    "",
    "| Command | Use |",
    "| --- | --- |",
    ...rows,
    "",
  ];
  await writeFile(file, lines.join("\n"));
}
