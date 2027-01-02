import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { log } from "@clack/prompts";
import type { ProjectOptions } from "./types.js";

const HEADING = /^#{1,6} /;

/** Para comparar: el formateador alinea las tablas con espacios y guiones. */
const normalize = (line: string): string => line.trim().replace(/\s+/g, " ").replace(/-{3,}/g, "---");

/** Índice de la única línea igual a `line`, o -1 si no está o hay varias. */
function findUnique(lines: ReadonlyArray<string>, line: string): number {
  const target = normalize(line);
  const matches = lines.flatMap((other, index) => (normalize(other) === target ? [index] : []));
  return matches.length === 1 ? matches[0] : -1;
}

/** Línea de `current` tras la que va `after[position]`: la anterior más cercana que siga ahí, sin salir de su sección. */
function findAnchor(current: ReadonlyArray<string>, after: ReadonlyArray<string>, position: number): number {
  for (let i = position - 1; i >= 0; i--) {
    const index = after[i].trim() === "" ? -1 : findUnique(current, after[i]);
    if (index !== -1 || HEADING.test(after[i])) {
      return index;
    }
  }
  return -1;
}

/**
 * Aplica a `content` las líneas que cambian entre `before` y `after`, sin tocar lo que haya editado el usuario.
 * `unplaced`: las líneas nuevas que no tienen sitio porque su sección ya no existe.
 */
export function patchLines(content: string, before: string, after: string): { content: string; unplaced: string[] } {
  const current = content.split(/\r?\n/);
  const beforeLines = before.split("\n");
  const afterLines = after.split("\n");
  const known = new Set(beforeLines.map(normalize));
  const kept = new Set(afterLines.map(normalize));
  const unplaced: string[] = [];

  afterLines.forEach((line, i) => {
    const key = normalize(line);
    if (known.has(key) || current.some((other) => normalize(other) === key)) {
      return;
    }
    const anchor = findAnchor(current, afterLines, i);
    if (anchor === -1) {
      unplaced.push(line);
      return;
    }
    const isBlank = (text: string | undefined) => text === undefined || text.trim() === "";
    const startsBlock = i > 0 && isBlank(afterLines[i - 1]);
    // Con una línea en blanco ya puesta tras el ancla, la nueva va después de ella.
    const position = startsBlock && anchor + 1 < current.length && isBlank(current[anchor + 1]) ? anchor + 2 : anchor + 1;
    const following = current[position];
    const replacesFollowing = following !== undefined && known.has(normalize(following)) && !kept.has(normalize(following));
    const endsBlock = isBlank(afterLines[i + 1]) && !isBlank(following) && !replacesFollowing;
    current.splice(position, 0, ...(startsBlock && position === anchor + 1 ? [""] : []), line, ...(endsBlock ? [""] : []));
  });

  for (const line of beforeLines) {
    const index = kept.has(normalize(line)) ? -1 : findUnique(current, line);
    if (index !== -1) {
      current.splice(index, 1);
    }
  }
  return { content: current.join("\n"), unplaced };
}

/**
 * Genera los archivos de `render` para el proyecto de antes y el de después, cada uno en una carpeta temporal, y lleva al
 * repositorio solo la diferencia. Devuelve los archivos que cambian, relativos a la raíz.
 */
export async function mergeGenerated(
  before: ProjectOptions,
  after: ProjectOptions,
  render: (options: ProjectOptions) => Promise<void>,
): Promise<string[]> {
  const temp = await mkdtemp(path.join(tmpdir(), "fsfai-"));
  try {
    const beforeRoot = path.join(temp, "before");
    const afterRoot = path.join(temp, "after");
    await mkdir(beforeRoot);
    await mkdir(afterRoot);
    await render({ ...before, root: beforeRoot });
    await render({ ...after, root: afterRoot });

    const changed: string[] = [];
    for (const entry of await readdir(afterRoot, { recursive: true, withFileTypes: true })) {
      if (entry.isFile()) {
        const file = path.relative(afterRoot, path.join(entry.parentPath, entry.name));
        if (await mergeFile(file, beforeRoot, afterRoot, after.root)) {
          changed.push(file);
        }
      }
    }
    return changed;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

async function mergeFile(file: string, beforeRoot: string, afterRoot: string, root: string): Promise<boolean> {
  const target = path.join(root, file);
  const beforeFile = path.join(beforeRoot, file);
  const next = await readFile(path.join(afterRoot, file), "utf8");
  const previous = existsSync(beforeFile) ? await readFile(beforeFile, "utf8") : undefined;
  if (previous === next) {
    return false;
  }
  if (!existsSync(target)) {
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, next);
    return true;
  }
  const current = await readFile(target, "utf8");
  if (previous === undefined) {
    if (current !== next) {
      log.warn(`${file} ya existe y no se toca.`);
    }
    return false;
  }
  const { content, unplaced } = patchLines(current, previous, next);
  if (unplaced.length > 0) {
    log.warn(`${file} ha cambiado y estas líneas no tienen sitio. Añádelas a mano si las necesitas:\n${unplaced.join("\n")}`);
  }
  if (content === current) {
    return false;
  }
  await writeFile(target, content);
  return true;
}
