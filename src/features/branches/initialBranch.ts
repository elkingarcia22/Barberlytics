/**
 * La sucursal con la que entra la pestaña: el registro deja la que acaba de crear para que la cuenta nueva
 * aterrice en ella y no en la primera de la lista. Vive en `sessionStorage` (muere al cerrar la pestaña);
 * si falla el almacenamiento, se entra a la de siempre.
 */

const KEY = "thema.branch.initial";

export function rememberInitialBranch(branchId: string): void {
  try {
    window.sessionStorage.setItem(KEY, branchId);
  } catch {
    // Sin almacenamiento: entra a la sucursal por defecto.
  }
}

export function readInitialBranch(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function forgetInitialBranch(): void {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Sin almacenamiento no había nada guardado.
  }
}

/** La sucursal en la que se trabajaba, para volver a ella en la próxima visita (y si se miraban todas). */
const ACTIVE_KEY = "thema.branch.active";

export function rememberActiveBranch(active: { branchId: string; isAll: boolean }): void {
  try {
    window.localStorage.setItem(ACTIVE_KEY, JSON.stringify(active));
  } catch {
    // Sin almacenamiento: la próxima vez entra a la sucursal por defecto.
  }
}

export function readActiveBranch(): { branchId: string; isAll: boolean } | null {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(ACTIVE_KEY) ?? "null");
    if (typeof saved !== "object" || saved === null || !("branchId" in saved) || typeof saved.branchId !== "string") return null;
    return { branchId: saved.branchId, isAll: "isAll" in saved && saved.isAll === true };
  } catch {
    return null;
  }
}
