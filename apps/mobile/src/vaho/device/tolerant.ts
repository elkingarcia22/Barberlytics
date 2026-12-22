/**
 * Un módulo con código nativo que puede no estar: en Expo Go y en la vista previa web faltan Face ID, los
 * atajos o los widgets. Se carga la primera vez que hace falta y, si no existe, la pieza se apaga en vez
 * de tumbar la app. `load` lleva el `require` dentro.
 */
export function tolerant<T>(load: () => T): () => T | null {
  let loaded: T | null | undefined;
  return () => {
    if (loaded === undefined) {
      try {
        loaded = load();
      } catch {
        loaded = null;
      }
    }
    return loaded;
  };
}
