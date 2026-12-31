/**
 * Abrir la búsqueda general desde fuera de su botón: en pantalla chica no está en la cabecera, sino en la hoja de la
 * cuenta. La búsqueda montada se apunta aquí y quien la necesita la llama.
 */
const openers = new Set<() => void>();

export function onOpenGlobalSearch(open: () => void): () => void {
  openers.add(open);
  return () => {
    openers.delete(open);
  };
}

/** Los campos de búsqueda que están en la propia página: mientras haya uno, se va a él y no se abre la ventana. */
const claims: (() => void)[] = [];

export function claimGlobalSearch(focus: () => void): () => void {
  claims.push(focus);
  return () => {
    claims.splice(claims.indexOf(focus), 1);
  };
}

export const isGlobalSearchClaimed = (): boolean => claims.length > 0;

export function openGlobalSearch(): void {
  const claim = claims.at(-1);
  if (claim) return claim();
  openers.forEach((open) => open());
}
