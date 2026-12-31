import type { Sheet } from "./importSheet";

/**
 * El archivo de cada importación, aparte de la base de la demo: así se puede retomar tras recargar. Uno grande no
 * cabe en `sessionStorage` y vive solo en memoria; si se recarga, hay que volver a subirlo.
 */

const PREFIX = "vaho-mock-import:";
/** Lo que se le deja a cada archivo sin quitarle el sitio a la base (que comparte los 5 MB). */
const MAX_STORED_CHARS = 600_000;
const memory = new Map<string, Sheet>();

export function saveSheet(id: string, sheet: Sheet): void {
  memory.set(id, sheet);
  try {
    const text = JSON.stringify(sheet);
    if (text.length <= MAX_STORED_CHARS) window.sessionStorage.setItem(PREFIX + id, text);
  } catch {
    /* sin almacenamiento: queda en memoria */
  }
}

export function sheetOf(id: string): Sheet | null {
  const kept = memory.get(id);
  if (kept) return kept;
  try {
    const text = window.sessionStorage.getItem(PREFIX + id);
    if (!text) return null;
    const sheet = JSON.parse(text) as Sheet;
    memory.set(id, sheet);
    return sheet;
  } catch {
    return null;
  }
}

export function dropSheet(id: string): void {
  memory.delete(id);
  try {
    window.sessionStorage.removeItem(PREFIX + id);
  } catch {
    /* nada que quitar */
  }
}
