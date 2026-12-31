import { CLASS_NAMES } from "./classNames";

/** La marca que lleva todo elemento dibujado por Vaho; el CSS integrado solo actúa donde está. */
export const VAHO_MARK = "vaho";
/** El prefijo de cada clase: `p-4` sale como `vh-p-4` y ninguna hoja ajena la pisa. */
export const CLASS_PREFIX = "vh-";

const cache = new Map<string, string>();

/**
 * Pone el prefijo a las clases que Vaho define y deja las demás como vienen: una clase propia de la app
 * anfitriona (`<Button className="btn-inline">`) sigue siendo suya. Aplicarlo dos veces da lo mismo.
 */
export function scopeClasses(classes: string): string {
  const known = cache.get(classes);
  if (known !== undefined) return known;
  const scoped = classes
    .split(/\s+/)
    .map((name) => (CLASS_NAMES.has(name) ? CLASS_PREFIX + name : name))
    .join(" ");
  cache.set(classes, scoped);
  return scoped;
}

/** Quita el prefijo, para que `tailwind-merge` reconozca las clases que ya lo traen. */
export function unscopeClasses(classes: string): string {
  if (!classes.includes(CLASS_PREFIX)) return classes;
  return classes
    .split(/\s+/)
    .map((name) => (name.startsWith(CLASS_PREFIX) ? name.slice(CLASS_PREFIX.length) : name))
    .join(" ");
}

/** Las clases con prefijo y la marca una sola vez. */
export function markClasses(classes: string | undefined): string {
  if (!classes) return VAHO_MARK;
  const scoped = scopeClasses(classes);
  return scoped.split(" ").includes(VAHO_MARK) ? scoped : `${VAHO_MARK} ${scoped}`;
}
