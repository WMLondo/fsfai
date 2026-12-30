import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, rmdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { log, multiselect, select } from "@clack/prompts";
import { exitOnCancel } from "../prompts.js";
import { run } from "../run.js";
import { renderTemplate, type TemplateVars } from "../templates.js";
import { stripEslintPrettier } from "../tooling/strip-eslint.js";
import type { ExpoAppSelection, ExpoPackage, PackageManager, PixyUiMode, ProjectOptions } from "../types.js";
import {
  EXPO_PACKAGE_ORDER,
  EXPO_PACKAGES,
  expoInstallList,
  resolveExpoPackages,
} from "./expo-packages.js";
import { askPixyUiMode, describePixyUi, PIXY_UI_LABEL } from "./pixy-ui.js";
import { appDir, ensureGitignored, projectRoot, removeNestedGit, runFrameworkCli } from "./shared.js";

const RESET_SCRIPT = path.join("scripts", "reset-project.js");
const RESET_SCRIPT_NAME = "reset-project";
// Respuesta a "¿mover los ejemplos a /app-example?": "n" los borra.
const RESET_ANSWER = "n\n";

const TEMPLATES = "expo";
const SRC_DIR = "src";
// Carpetas vacías de `src/common/`; `.gitkeep` para que git las versione.
const COMMON_EMPTY_DIRS = ["consts", "lib", "types"];
const GLOBAL_CSS = path.join(SRC_DIR, "global.css");
const HEROUI_STYLES_IMPORT = '@import "heroui-native/styles";';
const HEROUI_PACKAGE = "heroui-native";
const COMMON_COMPONENTS_INDEX = path.join(SRC_DIR, "common", "components", "index.tsx");
const ENV_FILE = ".env";
const ENV_CONTENT = "EXPO_PUBLIC_API_URL=http://localhost:3001\n";
const PATH_ALIASES: Readonly<Record<string, ReadonlyArray<string>>> = {
  "@common/*": ["./src/common/*"],
  "@modules/*": ["./src/modules/*"],
};

// `expo install` con el binario local de la app (`<runner-local>`).
const LOCAL_RUNNERS: Record<PackageManager, { cmd: string; args: ReadonlyArray<string> }> = {
  pnpm: { cmd: "pnpm", args: ["exec"] },
  npm: { cmd: "npx", args: [] },
  bun: { cmd: "bunx", args: [] },
};

type ExpoUi = "heroui-native" | "pixy-ui" | "none";

/** Librería de UI y multiselect de paquetes base, justo después del nombre de la app. */
export async function askExpoPackages(
  appName: string,
): Promise<Pick<ExpoAppSelection, "packages" | "pixyUi">> {
  const ui = exitOnCancel(
    await select<ExpoUi>({
      message: `Librería de UI para ${appName}`,
      initialValue: "heroui-native",
      options: [
        { value: "heroui-native", label: EXPO_PACKAGES["heroui-native"].label },
        { value: "pixy-ui", label: PIXY_UI_LABEL, hint: "privada: necesita una cuenta y una development build" },
        { value: "none", label: "Ninguna" },
      ],
    }),
  );
  const pixyUi = ui === "pixy-ui" ? await askPixyUiMode(appName) : undefined;
  const choices = EXPO_PACKAGE_ORDER.filter((pkg) => pkg !== "heroui-native");
  const selected = exitOnCancel(
    await multiselect<ExpoPackage>({
      message: `Paquetes para ${appName}`,
      required: false,
      initialValues: choices,
      options: choices.map((pkg) => ({ value: pkg, label: EXPO_PACKAGES[pkg].label })),
    }),
  );
  const { packages, added } = resolveExpoPackages(
    ui === "heroui-native" ? [ui, ...selected] : selected,
    pixyUi !== undefined,
  );
  if (added.includes("uniwind")) {
    const label = pixyUi ? PIXY_UI_LABEL : EXPO_PACKAGES["heroui-native"].label;
    log.info(`${label} necesita Uniwind para los estilos: se añade Uniwind.`);
  }
  return { packages, pixyUi };
}

export function describeExpoPackages(packages: ReadonlyArray<ExpoPackage>, pixyUi?: PixyUiMode): string {
  const labels = [...(pixyUi ? [describePixyUi(pixyUi)] : []), ...packages.map((pkg) => EXPO_PACKAGES[pkg].label)];
  return labels.length === 0 ? "sin paquetes base" : labels.join(", ");
}

export async function createExpoApp(options: ProjectOptions, app: ExpoAppSelection): Promise<void> {
  await runFrameworkCli(options, app, [
    "create-expo-app@latest",
    `apps/${app.name}`,
    "--template",
    "default",
    "--no-install",
  ]);
  await removeNestedGit(options, app);
  await resetExpoProject(appDir(options, app));
  await configureExpoApp(options, app);
}

/** Estructura y configuración de la app Expo según los paquetes elegidos (SPEC 05). */
export async function configureExpoApp(options: ProjectOptions, app: ExpoAppSelection): Promise<void> {
  const dir = appDir(options, app);
  const has = (pkg: ExpoPackage) => app.packages.includes(pkg);

  await configureBase(dir, app);
  if (has("uniwind")) {
    await configureUniwind(dir, app);
  }
  if (has("heroui-native")) {
    await writeTemplate(
      dir,
      "hero-ui-config.constants.ts",
      path.join(SRC_DIR, "common", "consts", "hero-ui-config.constants.ts"),
    );
  }
  if (has("keyboard-controller")) {
    await configureKeyboardController(dir, has("uniwind"));
  }
  await writeRootLayout(dir, app);
  if (has("tanstack-query")) {
    await writeTemplate(dir, "query-client.ts", path.join(SRC_DIR, "common", "lib", "query-client.ts"));
  }
  if (has("better-auth")) {
    await configureBetterAuth(options, app, dir);
  }

  await writeTypeReferences(dir, has("uniwind"));

  log.step(`Configurada la app Expo en apps/${app.name} (${describeExpoPackages(app.packages, app.pixyUi)})`);
}

/**
 * `<runner-local> expo install` desde `apps/<expo>`: elige las versiones compatibles con el
 * SDK. Se ejecuta después del `install` de la raíz. Si falla, sale con código 1.
 */
export async function installExpoPackages(options: ProjectOptions, app: ExpoAppSelection): Promise<void> {
  const packages = expoInstallList(app.packages);
  if (packages.length === 0) {
    return;
  }
  const runner = LOCAL_RUNNERS[options.packageManager];
  const args = [...runner.args, "expo", "install", ...packages];
  log.step(`Instalando paquetes en apps/${app.name}: ${runner.cmd} ${args.join(" ")}`);
  const code = await run(runner.cmd, args, { cwd: appDir(options, app), stdio: "inherit" });
  if (code !== 0) {
    log.error(`expo install falló en apps/${app.name} (código de salida ${code}).`);
    process.exit(1);
  }
  if (app.packages.includes("heroui-native")) {
    await writeHeroUiSource(options, app);
  }
}

/**
 * Añade a `global.css` el `@source` de HeroUI Native, relativo al propio `global.css`, hacia
 * `node_modules/heroui-native/lib`. Necesita la instalación hecha: con pnpm el paquete queda en
 * `apps/<expo>/node_modules` y con npm se eleva al `node_modules` de la raíz.
 * Desde heroui-native 1.0.8 la librería registra su propio `@source`; se deja explícito igualmente.
 */
async function writeHeroUiSource(options: ProjectOptions, app: ExpoAppSelection): Promise<void> {
  const dir = appDir(options, app);
  const cssFile = path.join(dir, GLOBAL_CSS);
  const libDir = findInstalledPackage(dir, projectRoot(options), HEROUI_PACKAGE);
  if (!libDir || !existsSync(cssFile)) {
    log.warn(`No se encontró ${HEROUI_PACKAGE} en node_modules: global.css queda sin @source.`);
    return;
  }
  const relative = path.relative(path.dirname(cssFile), path.join(libDir, "lib")).split(path.sep).join("/");
  const source = [
    "",
    "/* heroui-native lib inside node_modules, relative to this file (built-in from heroui-native 1.0.8). */",
    `@source "${relative.startsWith(".") ? relative : `./${relative}`}";`,
  ].join("\n");
  const css = await readFile(cssFile, "utf8");
  await writeFile(cssFile, css.replace(HEROUI_STYLES_IMPORT, `${HEROUI_STYLES_IMPORT}\n${source}`));
}

/** Primer `node_modules/<pkg>` subiendo desde `from` hasta `root` (incluido), o `undefined`. */
function findInstalledPackage(from: string, root: string, pkg: string): string | undefined {
  for (let current = from; ; current = path.dirname(current)) {
    const candidate = path.join(current, "node_modules", pkg);
    if (existsSync(candidate)) {
      return candidate;
    }
    if (current === root || current === path.dirname(current)) {
      return undefined;
    }
  }
}

// --- Reset del template -------------------------------------------------------

/** Ejecuta el reset del template `default` y elimina el script de reset. */
async function resetExpoProject(dir: string): Promise<void> {
  const scriptPath = path.join(dir, RESET_SCRIPT);
  if (!existsSync(scriptPath)) {
    log.warn(`No se encontró ${RESET_SCRIPT} en la app Expo; se omite el reset del proyecto.`);
    return;
  }

  log.step("Limpiando el proyecto de ejemplo de Expo (reset-project)");
  const code = await run("node", [RESET_SCRIPT], {
    cwd: dir,
    stdio: "inherit",
    input: RESET_ANSWER,
  });
  if (code !== 0) {
    log.error(`El reset del proyecto de Expo falló (código de salida ${code}).`);
    process.exit(1);
  }

  await rm(scriptPath, { force: true });
  const scriptsDir = path.dirname(scriptPath);
  if (existsSync(scriptsDir) && (await readdir(scriptsDir)).length === 0) {
    await rmdir(scriptsDir);
  }

  await removeResetScriptEntry(path.join(dir, "package.json"));
}

async function removeResetScriptEntry(packageJsonPath: string): Promise<void> {
  const pkg = JSON.parse(await readFile(packageJsonPath, "utf8"));
  if (pkg.scripts && RESET_SCRIPT_NAME in pkg.scripts) {
    delete pkg.scripts[RESET_SCRIPT_NAME];
    await writeFile(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`);
  }
}

// --- Helpers -----------------------------------------------------------------

/**
 * Tipos de los `.css` y de `className`. Los archivos que genera Metro (`expo-env.d.ts`, `uniwind-types.d.ts`) no
 * existen hasta el primer arranque: sin este, `check-types` falla en un clon limpio o en CI.
 */
async function writeTypeReferences(dir: string, uniwind: boolean): Promise<void> {
  const types = ["expo/types", ...(uniwind ? ["uniwind/types"] : [])];
  const lines = types.map((name) => `/// <reference types="${name}" />\n`);
  await writeFile(path.join(dir, "types.d.ts"), lines.join(""));
}

/** Renderiza `templates/expo/<template>` en `<dir>/<target>`. */
async function writeTemplate(
  dir: string,
  template: string,
  target: string,
  vars: TemplateVars = {},
): Promise<void> {
  const file = path.join(dir, target);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, await renderTemplate(path.join(TEMPLATES, template), vars));
}

async function updateJson<T>(file: string, update: (json: T) => void): Promise<void> {
  const json = JSON.parse(await readFile(file, "utf8")) as T;
  update(json);
  await writeFile(file, `${JSON.stringify(json, null, 2)}\n`);
}

/**
 * Carpeta de rutas de expo-router, relativa a la app. El template actual usa `src/app/`;
 * si una versión la deja en `app/`, se respeta.
 */
function routesDir(dir: string): string {
  return existsSync(path.join(dir, "app")) && !existsSync(path.join(dir, SRC_DIR, "app"))
    ? "app"
    : path.join(SRC_DIR, "app");
}

// --- Base: estructura, ruta index y alias ------------------------------------

async function configureBase(dir: string, app: ExpoAppSelection): Promise<void> {
  await stripEslintPrettier(dir);

  const common = path.join(dir, SRC_DIR, "common");
  await mkdir(path.join(common, "components"), { recursive: true });
  await writeFile(path.join(common, "components", "index.tsx"), "export {};\n");
  for (const emptyDir of COMMON_EMPTY_DIRS) {
    await mkdir(path.join(common, emptyDir), { recursive: true });
    await writeFile(path.join(common, emptyDir, ".gitkeep"), "");
  }

  await writeTemplate(dir, "use-single-flight.ts", path.join(SRC_DIR, "common", "hooks", "use-single-flight.ts"));
  await writeFile(path.join(common, "hooks", "index.ts"), 'export { useSingleFlight } from "./use-single-flight";\n');

  // Con Uniwind, sin `StyleSheet`: solo `className` (skill typescript-frontend).
  const homePage = app.packages.includes("uniwind") ? "HomePage.uniwind.tsx" : "HomePage.tsx";
  await writeTemplate(dir, homePage, path.join(SRC_DIR, "modules", "HomePage", "index.tsx"), {
    appName: app.name,
  });
  await writeTemplate(dir, "index.tsx", path.join(routesDir(dir), "index.tsx"));

  type Tsconfig = { compilerOptions?: { paths?: Record<string, ReadonlyArray<string>> } };
  await updateJson<Tsconfig>(path.join(dir, "tsconfig.json"), (tsconfig) => {
    tsconfig.compilerOptions ??= {};
    tsconfig.compilerOptions.paths = { ...tsconfig.compilerOptions.paths, ...PATH_ALIASES };
  });
}

// --- Uniwind -----------------------------------------------------------------

async function configureUniwind(dir: string, app: ExpoAppSelection): Promise<void> {
  // Con pixy-ui lo escribe `pixy-ui init`, que registra también sus temas; uno con Uniwind ya puesto no lo toca.
  if (!app.pixyUi) {
    await writeTemplate(dir, "metro.config.js", "metro.config.js");
  }
  await writeTemplate(dir, "global.css", GLOBAL_CSS, {
    heroUiStyles: app.packages.includes("heroui-native") ? '\n@import "heroui-native/styles";' : "",
  });
}

// --- Keyboard Controller -----------------------------------------------------

/** `KeyboardAwareScrollView` compartido en `@common/components` (con `className` si hay Uniwind). */
async function configureKeyboardController(dir: string, withUniwind: boolean): Promise<void> {
  const template = withUniwind ? "keyboard-aware-scroll-view.tsx" : "keyboard-aware-scroll-view.plain.tsx";
  await writeTemplate(
    dir,
    template,
    path.join(SRC_DIR, "common", "components", "keyboard-aware-scroll-view.tsx"),
  );
  await writeFile(
    path.join(dir, COMMON_COMPONENTS_INDEX),
    'export { KeyboardAwareScrollView } from "./keyboard-aware-scroll-view";\n',
  );
}

// --- Layout raíz -------------------------------------------------------------

type Wrapper = { open: string; close: string };

/** Anida `inner` dentro de los wrappers (de fuera hacia dentro), indentando cada nivel. */
function wrapJsx(wrappers: ReadonlyArray<Wrapper>, inner: string, depth: number): string {
  const indent = "  ".repeat(depth);
  const [outer, ...rest] = wrappers;
  if (!outer) {
    return `${indent}${inner}`;
  }
  return [`${indent}${outer.open}`, wrapJsx(rest, inner, depth + 1), `${indent}${outer.close}`].join("\n");
}

/** `_layout.tsx` con los providers de los paquetes elegidos. */
async function writeRootLayout(dir: string, { packages, pixyUi }: ExpoAppSelection): Promise<void> {
  const routes = routesDir(dir);
  const imports: Array<string> = [];
  const wrappers: Array<Wrapper> = [];

  if (packages.includes("uniwind")) {
    const cssPath = path.relative(path.join(dir, routes), path.join(dir, GLOBAL_CSS));
    imports.push(`import "${cssPath.split(path.sep).join("/")}";`);
  }
  // GestureHandlerRootView es el wrapper más externo (`flex: 1`) y HeroUINativeProvider su hijo directo.
  if (packages.includes("heroui-native")) {
    imports.push(
      'import { HERO_UI_CONFIG } from "@common/consts/hero-ui-config.constants";',
      'import { HeroUINativeProvider } from "heroui-native";',
      'import { GestureHandlerRootView } from "react-native-gesture-handler";',
    );
    wrappers.push(
      { open: "<GestureHandlerRootView style={{ flex: 1 }}>", close: "</GestureHandlerRootView>" },
      { open: "<HeroUINativeProvider config={HERO_UI_CONFIG}>", close: "</HeroUINativeProvider>" },
    );
  }
  // El `UIProvider` que añade `pixy-ui init` ya incluye `KeyboardProvider`.
  if (packages.includes("keyboard-controller") && !pixyUi) {
    imports.push('import { KeyboardProvider } from "react-native-keyboard-controller";');
    wrappers.push({ open: "<KeyboardProvider>", close: "</KeyboardProvider>" });
  }
  if (packages.includes("tanstack-query")) {
    imports.push(
      'import { queryClient } from "@common/lib/query-client";',
      'import { QueryClientProvider } from "@tanstack/react-query";',
    );
    wrappers.push({
      open: "<QueryClientProvider client={queryClient}>",
      close: "</QueryClientProvider>",
    });
  }

  await writeTemplate(dir, "_layout.tsx", path.join(routes, "_layout.tsx"), {
    imports: imports.map((line) => `${line}\n`).join(""),
    content: wrapJsx(wrappers, "<Stack />", 2),
  });
}

// --- Better Auth -------------------------------------------------------------

async function configureBetterAuth(
  options: ProjectOptions,
  app: ExpoAppSelection,
  dir: string,
): Promise<void> {
  // El scheme es el nombre de la app; SPEC 04 lo añade a TRUSTED_ORIGINS como `<scheme>://`.
  const scheme = app.name;
  await writeTemplate(dir, "auth-client.ts", path.join(SRC_DIR, "common", "lib", "auth-client.ts"), {
    scheme,
  });

  type AppJson = { expo?: Record<string, unknown> };
  await updateJson<AppJson>(path.join(dir, "app.json"), (appJson) => {
    appJson.expo = { ...appJson.expo, scheme };
  });

  await writeFile(path.join(dir, ENV_FILE), ENV_CONTENT);
  await ensureGitignored(projectRoot(options), ENV_FILE);
}
