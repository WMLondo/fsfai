import type { PackageManager } from "../types.js";

/** Nombres de las herramientas en las instrucciones, las skills y el README. Van como texto en Markdown. */
export type ToolLabels = { linter: string; formatter: string; testRunner: string };

const NODE_TOOLS: ToolLabels = { linter: "Oxlint", formatter: "Oxfmt", testRunner: "Vitest" };

export const TOOL_LABELS: Record<PackageManager, ToolLabels> = {
  pnpm: NODE_TOOLS,
  npm: NODE_TOOLS,
  bun: { linter: "`bun lint`", formatter: "`bun fmt`", testRunner: "`bun test`" },
};
