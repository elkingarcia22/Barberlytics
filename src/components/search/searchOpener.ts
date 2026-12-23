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

export function openGlobalSearch(): void {
  openers.forEach((open) => open());
}
