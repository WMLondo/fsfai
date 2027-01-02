import { run } from "../run.js";
import type { SwiftUiAppSelection } from "../types.js";

// `xcrun xcodeproj`, la CLI de Apple para archivos de proyecto. Centralizada aquí: si cambian sus comandos, solo cambia este archivo.
const PROJECT_SETTINGS: Readonly<Record<string, string>> = {
  ALWAYS_SEARCH_USER_PATHS: "NO",
  CLANG_ENABLE_MODULES: "YES",
  ENABLE_USER_SCRIPT_SANDBOXING: "YES",
  IPHONEOS_DEPLOYMENT_TARGET: "18.0",
  SDKROOT: "iphoneos",
};
const CONFIG_SETTINGS: Readonly<Record<"Debug" | "Release", Readonly<Record<string, string>>>> = {
  Debug: {
    DEBUG_INFORMATION_FORMAT: "dwarf",
    ENABLE_TESTABILITY: "YES",
    ONLY_ACTIVE_ARCH: "YES",
    SWIFT_ACTIVE_COMPILATION_CONDITIONS: "DEBUG $(inherited)",
    SWIFT_OPTIMIZATION_LEVEL: "-Onone",
  },
  Release: {
    DEBUG_INFORMATION_FORMAT: "dwarf-with-dsym",
    ENABLE_NS_ASSERTIONS: "NO",
    SWIFT_COMPILATION_MODE: "wholemodule",
    VALIDATE_PRODUCT: "YES",
  },
};
const LANDSCAPE = "UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight";
const TARGET_SETTINGS: Readonly<Record<string, string>> = {
  ASSETCATALOG_COMPILER_APPICON_NAME: "AppIcon",
  ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME: "AccentColor",
  CODE_SIGN_STYLE: "Automatic",
  CURRENT_PROJECT_VERSION: "1",
  ENABLE_PREVIEWS: "YES",
  INFOPLIST_KEY_UIApplicationSceneManifest_Generation: "YES",
  INFOPLIST_KEY_UILaunchScreen_Generation: "YES",
  INFOPLIST_KEY_UISupportedInterfaceOrientations_iPad: `UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown ${LANDSCAPE}`,
  INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone: `UIInterfaceOrientationPortrait ${LANDSCAPE}`,
  MARKETING_VERSION: "1.0",
  SWIFT_DEFAULT_ACTOR_ISOLATION: "MainActor",
  SWIFT_EMIT_LOC_STRINGS: "YES",
  SWIFT_VERSION: "6.0",
  TARGETED_DEVICE_FAMILY: "1,2",
};

/** `--`: los valores que empiezan por guion, como `-Onone`, no son opciones. */
function setSettings(settings: Readonly<Record<string, string>>, ...scope: string[]): string[][] {
  return Object.entries(settings).map(([key, value]) => ["setting", "set", ...scope, "--", key, value]);
}

function projectCommands({ productName, bundleId }: SwiftUiAppSelection): string[][] {
  const target = ["--target", productName];
  return [
    ["target", "add", productName, "--product-type", "application"],
    // Las fases van antes que la carpeta: al añadirlas después, sus archivos quedan excluidos y la app compila vacía.
    ...["sources", "frameworks", "resources"].map((phase) => ["target", "phase", "add", ...target, phase]),
    ["group", "add", productName, "--filesystem-path", productName],
    ["group", "include", "--group", productName, ...target],
    ...setSettings(PROJECT_SETTINGS),
    ...setSettings(CONFIG_SETTINGS.Debug, "--config", "Debug"),
    ...setSettings(CONFIG_SETTINGS.Release, "--config", "Release"),
    ...setSettings({ ...TARGET_SETTINGS, PRODUCT_BUNDLE_IDENTIFIER: bundleId }, ...target),
    ["setting", "set-multi", "LD_RUNPATH_SEARCH_PATHS", "$(inherited)", "@executable_path/Frameworks", ...target],
  ];
}

/** Solo está en macOS y en las versiones recientes de Xcode. */
export async function hasXcodeprojCli(): Promise<boolean> {
  return process.platform === "darwin" && (await run("xcrun", ["xcodeproj", "help", "init"], { stdio: "ignore" })) === 0;
}

/**
 * Crea `<dir>/<productName>.xcodeproj` con la CLI de Apple. La carpeta `<dir>/<productName>` ya tiene que existir.
 * Devuelve el comando que falló, o `undefined` si todo fue bien.
 */
export async function createXcodeProject(dir: string, app: SwiftUiAppSelection): Promise<string | undefined> {
  const project = `${app.productName}.xcodeproj`;
  const commands = [
    ["init", project],
    // Es el único proyecto de la carpeta: la CLI lo encuentra sin `--project`.
    ...projectCommands(app),
  ];
  for (const args of commands) {
    if ((await run("xcrun", ["xcodeproj", ...args], { cwd: dir, stdio: "ignore" })) !== 0) {
      return `xcrun xcodeproj ${args.join(" ")}`;
    }
  }
  return undefined;
}
