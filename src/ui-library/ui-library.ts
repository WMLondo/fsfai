import { rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { log } from "@clack/prompts";
import { ensureGitignored, projectRoot, WORKSPACE_VERSION } from "../apps/shared.js";
import { RUNNERS } from "../create-turbo.js";
import { run } from "../run.js";
import { copyTemplateDir, renderTemplate, type TemplateVars } from "../templates.js";
import { type PackageJson, readPackageJson, writePackageJson } from "../tooling/package-json.js";
import { allowPnpmBuilds } from "../tooling/pnpm-workspace.js";
import { setTurboTasks } from "../tooling/turbo.js";
import type { PackageManager, UiLibraryProjectOptions } from "../types.js";

const TEMPLATE = "ui-library";
const NATIVE_STORYBOOK = "storybook-native";
const NATIVE_STORYBOOK_DIR = path.join("apps", NATIVE_STORYBOOK);
const NATIVE_PACKAGE_DIR = path.join("packages", "react-native");

/** Archivos de la plantilla de Expo sin uso: las instrucciones del agente van en la raíz. */
const EXPO_LEFTOVERS = [".git", ".claude", "AGENTS.md", "CLAUDE.md", "LICENSE"];

/** Dependencias nativas de los componentes. `expo install` elige las versiones del SDK. */
const NATIVE_PEERS: ReadonlyArray<string> = [
  "@lodev09/react-native-true-sheet",
  "@shopify/flash-list",
  "react-native-gesture-handler",
  "react-native-keyboard-controller",
  "react-native-reanimated",
  "react-native-safe-area-context",
  "react-native-screens",
  "react-native-svg",
  "react-native-worklets",
  "tailwindcss",
  "uniwind",
];

/** Lo que necesitan Storybook on-device y la development build. */
const NATIVE_STORYBOOK_PACKAGES: ReadonlyArray<string> = [
  "@gorhom/bottom-sheet",
  "@react-native-async-storage/async-storage",
  "@react-native-community/datetimepicker",
  "@react-native-community/slider",
  "@storybook/react-native",
  "expo-dev-client",
  "react-dom",
  "storybook",
];

/** De la app Expo pasan a `packages/react-native`: con otra versión habría dos copias y los tipos no encajarían. */
const SYNCED_DEV_DEPENDENCIES: ReadonlyArray<string> = [
  ...NATIVE_PEERS,
  "@types/react",
  "react",
  "react-dom", // peer opcional de True Sheet: con otra versión, pnpm instala dos copias del módulo nativo
  "react-native",
  "typescript",
];

/** Usan React en la web: llevan la misma versión que React Native, que exige una exacta. */
const WEB_REACT_DIRS = ["packages/react", "apps/storybook-web", "apps/docs"];

/** `pnpm` ejecuta el binario local con `exec`; npm, con `npx`; Bun, con `bunx`. */
const LOCAL_RUNNERS: Record<PackageManager, { cmd: string; args: ReadonlyArray<string> }> = {
  pnpm: { cmd: "pnpm", args: ["exec"] },
  npm: { cmd: "npx", args: [] },
  bun: { cmd: "bunx", args: [] },
};

/** Build scripts de las dependencias (solo pnpm): binarios de esbuild (Vite) y sharp (imágenes de Astro). */
const PNPM_ALLOW_BUILDS: Readonly<Record<string, boolean>> = { esbuild: true, sharp: true };

const ROOT_SCRIPTS: Readonly<Record<string, string>> = {
  // Con `...` también corre el `dev` de los paquetes de los que depende: recompila la librería al editarla.
  storybook: "turbo run storybook dev --filter=storybook-web...",
  "storybook:ios": "turbo run ios --filter=storybook-native",
  "storybook:android": "turbo run android --filter=storybook-native",
  docs: "turbo run docs dev --filter=docs...",
};
const GITIGNORED = ["packages/*/lib/", "storybook-static/", ".astro/"];
const ROOT_SCRIPTS_REMOVED = ["dev"];

export function describeUiLibrary({ scope }: UiLibraryProjectOptions): string[] {
  return [
    `packages/theme (${scope}/theme): tokens y temas compartidos`,
    `packages/shared (${scope}/shared): tipos y utilidades comunes`,
    `packages/react (${scope}/react): Base UI + Tailwind CSS`,
    `packages/react-native (${scope}/react-native): primitivas sin estilo + Uniwind`,
    "apps/docs: Starlight",
    "apps/storybook-web: Storybook para React",
    "apps/storybook-native: Storybook on-device (Expo)",
  ];
}

/** Paquetes, docs y storybooks de la librería UI. Se ejecuta antes del `install` de la raíz. */
export async function createUiLibrary(options: UiLibraryProjectOptions): Promise<void> {
  const root = projectRoot(options);
  await createExpoStorybook(options);
  await copyTemplateDir(TEMPLATE, root, templateVars(options));
  await configureNativeStorybook(options);
  await alignReactVersion(root);
  await setNativePeers(root, undefined);
  await configureRoot(root);
  for (const entry of GITIGNORED) {
    await ensureGitignored(root, entry);
  }
  if (options.packageManager === "pnpm") {
    await allowPnpmBuilds(root, PNPM_ALLOW_BUILDS);
  }
  log.step(`Creada la librería UI: ${options.scope}/theme, ${options.scope}/shared, ${options.scope}/react y ${options.scope}/react-native`);
}

/**
 * `peerDependencies` de `packages/react-native`. Se quitan hasta conocer las versiones del SDK: npm instala los peers por
 * su cuenta, con la última versión, y el primer `install` fallaría por conflicto.
 */
async function setNativePeers(root: string, peers: PackageJson["peerDependencies"]): Promise<void> {
  const file = path.join(root, NATIVE_PACKAGE_DIR, "package.json");
  const pkg = await readPackageJson(file);
  pkg.peerDependencies = peers;
  await writePackageJson(file, pkg);
}

async function readTemplatePeers(options: UiLibraryProjectOptions): Promise<PackageJson["peerDependencies"]> {
  const template = await renderTemplate(
    path.join(TEMPLATE, NATIVE_PACKAGE_DIR, "package.json"),
    templateVars(options),
  );
  return (JSON.parse(template) as PackageJson).peerDependencies;
}

function templateVars(options: UiLibraryProjectOptions): TemplateVars {
  return {
    projectName: options.name,
    scope: options.scope,
    workspaceVersion: WORKSPACE_VERSION[options.packageManager],
  };
}

/** App Expo mínima (`blank-typescript`): fija las versiones de React Native del SDK actual. */
async function createExpoStorybook(options: UiLibraryProjectOptions): Promise<void> {
  const root = projectRoot(options);
  const runner = RUNNERS[options.packageManager];
  const args = [
    ...runner.args,
    "create-expo-app@latest",
    NATIVE_STORYBOOK_DIR,
    "--template",
    "blank-typescript",
    "--no-install",
  ];
  log.step(`Creando ${NATIVE_STORYBOOK_DIR}: ${runner.cmd} ${args.join(" ")}`);
  const code = await run(runner.cmd, args, { cwd: root, stdio: "inherit" });
  if (code !== 0) {
    log.error(`create-expo-app falló (código de salida ${code}).`);
    process.exit(1);
  }
  for (const file of EXPO_LEFTOVERS) {
    await rm(path.join(root, NATIVE_STORYBOOK_DIR, file), { recursive: true, force: true });
  }
}

async function alignReactVersion(root: string): Promise<void> {
  const app = await readPackageJson(path.join(root, NATIVE_STORYBOOK_DIR, "package.json"));
  const version = app.dependencies?.react;
  if (!version) {
    return;
  }
  for (const dir of WEB_REACT_DIRS) {
    const file = path.join(root, dir, "package.json");
    const pkg = await readPackageJson(file);
    for (const field of ["dependencies", "devDependencies"] as const) {
      const dependencies = pkg[field];
      if (dependencies?.react) {
        pkg[field] = { ...dependencies, react: version, "react-dom": version };
      }
    }
    await writePackageJson(file, pkg);
  }
}

type AppJson = {
  expo: { ios?: Record<string, unknown>; android?: Record<string, unknown>; [key: string]: unknown };
  [key: string]: unknown;
};

async function configureNativeStorybook(options: UiLibraryProjectOptions): Promise<void> {
  const dir = path.join(projectRoot(options), NATIVE_STORYBOOK_DIR);

  const packageFile = path.join(dir, "package.json");
  const pkg = await readPackageJson(packageFile);
  pkg.name = NATIVE_STORYBOOK;
  pkg.scripts = {
    // True Sheet y Keyboard Controller llevan código nativo: development build, no Expo Go.
    start: "expo start --dev-client",
    ios: "expo run:ios",
    android: "expo run:android",
    "storybook:generate": "sb-rn-get-stories",
    "check-types": "sb-rn-get-stories && tsc --noEmit",
  };
  pkg.dependencies = {
    ...pkg.dependencies,
    [`${options.scope}/react-native`]: WORKSPACE_VERSION[options.packageManager],
    [`${options.scope}/theme`]: WORKSPACE_VERSION[options.packageManager],
  };
  await writePackageJson(packageFile, pkg);

  const appJsonFile = path.join(dir, "app.json");
  const appJson = (await readPackageJson(appJsonFile)) as unknown as AppJson;
  const appId = nativeAppId(options.name);
  appJson.expo = {
    ...appJson.expo,
    name: `${options.name} Storybook`,
    // `light` ignoraría el tema oscuro del dispositivo.
    userInterfaceStyle: "automatic",
    ios: { ...appJson.expo.ios, bundleIdentifier: appId },
    android: { ...appJson.expo.android, package: appId },
  };
  await writeFile(appJsonFile, `${JSON.stringify(appJson, null, 2)}\n`);
}

/** `com.<nombre>.storybook`. Cada segmento, solo letras y números y empezando por letra (reglas de Android). */
function nativeAppId(name: string): string {
  const segment = name.replace(/[^a-z0-9]/g, "").replace(/^[0-9]+/, "");
  return `com.${segment || "uilibrary"}.storybook`;
}

async function configureRoot(root: string): Promise<void> {
  const file = path.join(root, "package.json");
  const pkg = await readPackageJson(file);
  for (const script of ROOT_SCRIPTS_REMOVED) {
    delete pkg.scripts?.[script];
  }
  pkg.scripts = { ...pkg.scripts, ...ROOT_SCRIPTS };
  await writePackageJson(file, pkg);

  const devServer = { dependsOn: ["^build"], cache: false, persistent: true };
  await setTurboTasks(root, {
    // Los tipos de la librería salen de su build.
    "check-types": { dependsOn: ["^build"] },
    storybook: devServer,
    docs: devServer,
    ios: devServer,
    android: devServer,
  });
}

/**
 * Tras el primer `install`: `expo install` añade a la app las dependencias nativas con las versiones del SDK, esas
 * versiones pasan a `packages/react-native` y se compila todo. Un fallo de compilación solo avisa.
 */
export async function finishUiLibrary(options: UiLibraryProjectOptions): Promise<void> {
  const root = projectRoot(options);
  const pm = options.packageManager;
  const runner = LOCAL_RUNNERS[pm];
  const args = [...runner.args, "expo", "install", ...NATIVE_PEERS, ...NATIVE_STORYBOOK_PACKAGES];
  await runOrExit(runner.cmd, args, path.join(root, NATIVE_STORYBOOK_DIR));

  await syncNativeVersions(root);
  await setNativePeers(root, await readTemplatePeers(options));
  await runOrExit(pm, ["install"], root);

  const command = `${pm} run build`;
  log.step(`Compilando la librería: ${command}`);
  if ((await run(pm, ["run", "build"], { cwd: root, stdio: "inherit" })) !== 0) {
    log.warn(`La compilación falló. Reinténtala desde la raíz con: ${command}`);
  }
}

async function syncNativeVersions(root: string): Promise<void> {
  const app = await readPackageJson(path.join(root, NATIVE_STORYBOOK_DIR, "package.json"));
  const installed = { ...app.devDependencies, ...app.dependencies };
  const file = path.join(root, NATIVE_PACKAGE_DIR, "package.json");
  const pkg = await readPackageJson(file);
  const synced = SYNCED_DEV_DEPENDENCIES.flatMap((name) =>
    installed[name] ? [[name, installed[name]] as const] : [],
  );
  pkg.devDependencies = { ...pkg.devDependencies, ...Object.fromEntries(synced) };
  await writePackageJson(file, pkg);
}

async function runOrExit(cmd: string, args: string[], cwd: string): Promise<void> {
  const command = [cmd, ...args].join(" ");
  log.step(`Ejecutando: ${command}`);
  const code = await run(cmd, args, { cwd, stdio: "inherit" });
  if (code !== 0) {
    log.error(`Falló (código de salida ${code}): ${command}`);
    process.exit(1);
  }
}
