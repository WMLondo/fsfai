import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { log, text } from "@clack/prompts";
import { exitOnCancel } from "../prompts.js";
import { copyTemplateDir, renderTemplate } from "../templates.js";
import { readPackageJson, writePackageJson } from "../tooling/package-json.js";
import type { ProjectOptions, SwiftUiAppSelection } from "../types.js";
import { validateBundleId, validateProductName } from "../validate.js";
import { appDir, ensureGitignored, projectRoot } from "./shared.js";
import { createXcodeProject, hasXcodeprojCli } from "./xcodeproj.js";

const TEMPLATES = "swiftui";
// Estado local de Xcode y de Swift Package Manager.
const GITIGNORE_ENTRIES = ["xcuserdata/", "DerivedData/", ".build/"];

/** Nombre en PascalCase, como las apps y los tipos de Swift: `mi app` → `MiApp`. Un nombre que empieza por número lleva `App` delante: un módulo de Swift no puede. */
function toProductName(value: string): string {
  const name = value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
  return /^[A-Z]/.test(name) ? name : `App${name}`;
}

export async function askSwiftUiOptions(
  projectName: string,
): Promise<Pick<SwiftUiAppSelection, "productName" | "bundleId">> {
  const answer = exitOnCancel(
    await text({
      message: "Nombre del proyecto de Xcode (en PascalCase)",
      initialValue: toProductName(projectName),
      validate: (value) => (value?.trim() ? validateProductName(toProductName(value)) : "El nombre es obligatorio."),
    }),
  );
  const productName = toProductName(answer);
  const bundleId = exitOnCancel(
    await text({
      message: "Bundle identifier",
      initialValue: `com.example.${productName}`,
      validate: validateBundleId,
    }),
  ).trim();
  return { productName, bundleId };
}

/** Scripts de la raíz. Solo funcionan en macOS con Xcode, por eso no entran en `build` ni en `dev`. */
export function swiftUiScripts({ name, productName }: SwiftUiAppSelection): Record<string, string> {
  const project = `apps/${name}/${productName}.xcodeproj`;
  return {
    [`${name}:open`]: `open ${project}`,
    [`${name}:build`]: `xcodebuild -project ${project} -scheme ${productName} -destination 'generic/platform=iOS Simulator' -derivedDataPath apps/${name}/DerivedData CODE_SIGNING_ALLOWED=NO build`,
  };
}

/** Con la CLI de Apple si está; si no, desde la plantilla (Xcode 16 o posterior), que se puede generar sin macOS. */
async function writeXcodeProject(dir: string, app: SwiftUiAppSelection): Promise<void> {
  const { productName, bundleId } = app;
  const xcodeproj = path.join(dir, `${productName}.xcodeproj`);
  if (await hasXcodeprojCli()) {
    log.step(`Creando ${productName}.xcodeproj con xcrun xcodeproj`);
    const failed = await createXcodeProject(dir, app);
    if (!failed) {
      return;
    }
    log.warn(`Falló "${failed}": se usa la plantilla del proyecto.`);
    await rm(xcodeproj, { recursive: true, force: true });
  } else {
    log.info("Sin la CLI xcodeproj de Xcode: se usa la plantilla del proyecto.");
  }
  await mkdir(xcodeproj, { recursive: true });
  await writeFile(
    path.join(xcodeproj, "project.pbxproj"),
    await renderTemplate(path.join(TEMPLATES, "project.pbxproj"), { productName, bundleId }),
  );
}

/**
 * Código desde plantilla y proyecto de Xcode con la CLI de Apple. La carpeta está sincronizada: los archivos nuevos no
 * tocan el proyecto.
 */
export async function createSwiftUiApp(options: ProjectOptions, app: SwiftUiAppSelection): Promise<void> {
  const root = projectRoot(options);
  const dir = appDir(options, app);
  const { productName, bundleId } = app;
  const vars = { productName, bundleId };
  const sources = path.join(dir, productName);

  await copyTemplateDir(path.join(TEMPLATES, "sources"), sources, vars);
  await writeFile(
    path.join(sources, "App", `${productName}App.swift`),
    await renderTemplate(path.join(TEMPLATES, "App.swift"), vars),
  );
  await writeXcodeProject(dir, app);

  for (const entry of GITIGNORE_ENTRIES) {
    await ensureGitignored(root, entry);
  }
  const file = path.join(root, "package.json");
  const pkg = await readPackageJson(file);
  pkg.scripts = { ...pkg.scripts, ...swiftUiScripts(app) };
  await writePackageJson(file, pkg);
  log.step(`Creada la app SwiftUI en apps/${app.name} (${productName}.xcodeproj)`);
}
