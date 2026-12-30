import { existsSync } from "node:fs";
import path from "node:path";
import { log, select } from "@clack/prompts";
import { RUNNERS } from "../create-turbo.js";
import { exitOnCancel } from "../prompts.js";
import { run } from "../run.js";
import type { ExpoAppSelection, NextAppSelection, PixyUiMode, ProjectOptions } from "../types.js";
import { appDir } from "./shared.js";

// CLI de pixy-ui centralizada aquí: si cambian sus comandos, solo cambia este archivo.
const PIXY_UI = "pixy-ui@latest";
/** Lo escribe `pixy-ui init` al terminar: si falta, la app está sin configurar. */
const CONFIG_FILE = "pixy-ui.json";

export const PIXY_UI_LABEL = "pixy-ui";

/** Carpeta del código copiado (modo `copy`) en una app con `src/`. */
export const PIXY_UI_COPY_DIR = "src/components/pixy";

const MODE_LABELS: Record<PixyUiMode, string> = {
  copy: "patrón de componentes",
  package: "patrón de librería",
};

type PixyUiApp = (ExpoAppSelection | NextAppSelection) & { pixyUi: PixyUiMode };

export async function askPixyUiMode(appName: string): Promise<PixyUiMode> {
  return exitOnCancel(
    await select<PixyUiMode>({
      message: `¿Cómo quieres usar pixy-ui en ${appName}?`,
      initialValue: "copy",
      options: [
        { value: "copy", label: "Patrón de componentes", hint: `el código se copia en ${PIXY_UI_COPY_DIR} y puedes cambiarlo` },
        { value: "package", label: "Patrón de librería", hint: "paquetes compilados @pixy-ui/*, sin tocar su código" },
      ],
    }),
  );
}

export function describePixyUi(mode: PixyUiMode): string {
  return `${PIXY_UI_LABEL} (${MODE_LABELS[mode]})`;
}

export function pixyUiApps(options: ProjectOptions): PixyUiApp[] {
  return options.apps.filter((app): app is PixyUiApp => app.framework !== "nestjs" && app.pixyUi !== undefined);
}

function pixyUiCommand(options: ProjectOptions, args: ReadonlyArray<string>): { cmd: string; args: string[] } {
  const runner = RUNNERS[options.packageManager];
  return { cmd: runner.cmd, args: [...runner.args, PIXY_UI, ...args] };
}

export function formatPixyUi(options: ProjectOptions, args: ReadonlyArray<string>): string {
  const command = pixyUiCommand(options, args);
  return [command.cmd, ...command.args].join(" ");
}

const initArgs = (app: PixyUiApp): string[] => ["init", "--mode", app.pixyUi];

/**
 * pixy-ui es privada: se descarga con una cuenta. Si no hay sesión válida, abre `pixy-ui login`. Va antes de crear
 * nada, porque espera a que se apruebe en el navegador. Un fallo solo avisa.
 */
export async function ensurePixyUiSession(options: ProjectOptions): Promise<void> {
  if (pixyUiApps(options).length === 0) {
    return;
  }
  const status = pixyUiCommand(options, ["status"]);
  if ((await run(status.cmd, status.args, { stdio: "ignore" })) === 0) {
    return;
  }
  log.step("pixy-ui necesita una cuenta: inicia sesión para descargarla");
  const login = pixyUiCommand(options, ["login"]);
  if ((await run(login.cmd, login.args, { stdio: "inherit" })) !== 0) {
    log.warn("No se pudo iniciar sesión en pixy-ui: el proyecto se crea igualmente y al final verás cómo configurarla.");
  }
}

/**
 * `pixy-ui init` desde la app, con todo instalado: añade estilos, fuente (Next.js) o Metro y `UIProvider` (Expo).
 * Un fallo solo avisa: la CLI de pixy-ui deja la app como estaba y se puede repetir.
 */
export async function installPixyUi(options: ProjectOptions): Promise<void> {
  for (const app of pixyUiApps(options)) {
    const { cmd, args } = pixyUiCommand(options, initArgs(app));
    log.step(`Configurando pixy-ui en apps/${app.name}: ${cmd} ${args.join(" ")}`);
    if ((await run(cmd, args, { cwd: appDir(options, app), stdio: "inherit" })) !== 0) {
      log.warn(`pixy-ui init falló en apps/${app.name}: se continúa sin pixy-ui.`);
    }
  }
}

/** Comandos, desde la raíz del proyecto, para las apps en las que falló `pixy-ui init`. */
export function pendingPixyUiCommands(options: ProjectOptions): string[] {
  const pending = pixyUiApps(options).filter((app) => !existsSync(path.join(appDir(options, app), CONFIG_FILE)));
  if (pending.length === 0) {
    return [];
  }
  return [
    formatPixyUi(options, ["login"]),
    ...pending.map((app) => `(cd apps/${app.name} && ${formatPixyUi(options, initArgs(app))})`),
  ];
}

/** Código copiado de pixy-ui. Formatearlo cambiaría su hash y `pixy-ui update` lo daría por modificado. */
export function pixyUiIgnorePatterns(options: ProjectOptions): string[] {
  return pixyUiApps(options)
    .filter((app) => app.pixyUi === "copy")
    .map((app) => `apps/${app.name}/${PIXY_UI_COPY_DIR}/**`);
}
