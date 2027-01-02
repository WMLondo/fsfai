import { askExpoPackages, describeExpoPackages } from "./expo.js";
import { FRAMEWORKS } from "./frameworks.js";
import { askNestOptions, ORM_LABELS } from "./nestjs.js";
import { describeNextPackages } from "./next-packages.js";
import { askNextPackages } from "./nextjs.js";
import { askSwiftUiOptions } from "./swiftui.js";
import type { AppSelection, Framework } from "../types.js";

/** Preguntas propias de cada framework. */
export async function askAppSelection(framework: Framework, name: string, projectName: string): Promise<AppSelection> {
  switch (framework) {
    case "nestjs":
      return { framework, name, ...(await askNestOptions()) };
    case "expo":
      return { framework, name, ...(await askExpoPackages(name)) };
    case "nextjs":
      return { framework, name, ...(await askNextPackages(name)) };
    case "swiftui":
      return { framework, name, ...(await askSwiftUiOptions(projectName)) };
  }
}

export function describeApp(app: AppSelection): string {
  const base = `${FRAMEWORKS[app.framework].label}: apps/${app.name}`;
  switch (app.framework) {
    case "nestjs":
      return `${base} (PostgreSQL + ${ORM_LABELS[app.orm]})`;
    case "expo":
      return `${base} (${describeExpoPackages(app.packages, app.pixyUi)})`;
    case "nextjs":
      return `${base} (${describeNextPackages(app.packages, app.pixyUi)})`;
    case "swiftui":
      return `${base} (${app.productName}, ${app.bundleId})`;
  }
}
