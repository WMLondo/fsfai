import type { PackageManager } from "../types.js";

/** Comando de la raíz que ejecuta el script `script` solo en el paquete `packageName`. */
export function workspaceScript(pm: PackageManager, packageName: string, script: string): [cmd: string, ...args: string[]] {
  switch (pm) {
    case "pnpm":
      return ["pnpm", "--filter", packageName, "run", script];
    case "npm":
      return ["npm", "-w", packageName, "run", script];
    case "bun":
      return ["bun", "run", "--filter", packageName, script];
  }
}
