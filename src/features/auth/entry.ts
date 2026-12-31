/**
 * Lo que se muestra solo al entrar, no al recargar: elegir la sucursal, la bienvenida de una cuenta nueva y ofrecer
 * traer los clientes. Vive en la pestaña y se borra cuando se atiende.
 */

export interface EntryMark {
  kind: "login" | "signup";
  /** De una cuenta nueva: la barbería y lo que quedó listo, ya escrito. */
  company?: string;
  summary?: string;
}

const KEY = "thema.entry";

export function markEntry(mark: EntryMark = { kind: "login" }): void {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(mark));
  } catch {
    // Sin almacenamiento se entra directo.
  }
}

export function readEntry(): EntryMark | null {
  try {
    const saved: unknown = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null");
    if (typeof saved !== "object" || saved === null || !("kind" in saved) || (saved.kind !== "login" && saved.kind !== "signup")) return null;
    return saved as EntryMark;
  } catch {
    return null;
  }
}

export function clearEntry(): void {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Sin almacenamiento no había nada.
  }
}
