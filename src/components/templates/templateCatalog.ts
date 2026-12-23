/** Buscar, destacar y sugerir en un catálogo de plantillas. Lo usan la web y la app. */
export interface TemplateLike {
  id: string;
  label: string;
  name: string;
  description: string;
  items: readonly { label: string; weight: number }[];
  featured?: boolean;
}

export interface TemplateShelf<T extends TemplateLike> {
  templates: readonly T[];
}

/** El peso mínimo que dibuja la miniatura, para que una línea liviana siga
 *  viéndose en vez de desaparecer contra el fondo. */
const MIN_BAR = 0.25;

/**
 * Los pesos de las primeras `lines` líneas, normalizados entre 0 y 1 contra el
 * mayor de ellas — la barra más larga de la miniatura es siempre la línea que
 * más pesa, sin que el componente tenga que saber la escala.
 */
export function templateThumbWeights(
  items: readonly { label?: string; weight: number }[],
  lines: number
): readonly number[] {
  const visible = items.slice(0, lines);
  const max = Math.max(...visible.map((item) => item.weight), 0);
  if (max <= 0) return visible.map(() => MIN_BAR);
  return visible.map((item) => Math.max(item.weight / max, MIN_BAR));
}

/** Sin tildes, sin mayúsculas y sin espacios de sobra. */
function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Coincidencia sobre el nombre, para qué sirve y los nombres de sus líneas.
 *
 * Las tildes importan: quien escribe «retencion» está buscando «Subir la
 * retención de clientes», y una búsqueda que exija el acento le devuelve un
 * vacío que el catálogo no tiene.
 */
export function matchesTemplateQuery(template: TemplateLike, query: string): boolean {
  const term = normalize(query);
  if (term.length === 0) return true;
  const haystack = [
    template.name,
    template.label,
    template.description,
    ...template.items.map((item) => item.label),
  ].join(" ");
  return normalize(haystack).includes(term);
}

/** La primera marcada como destacada, o la primera del catálogo. */
export function featuredTemplate<T extends TemplateLike>(
  groups: readonly TemplateShelf<T>[]
): T | undefined {
  const all = groups.flatMap((group) => group.templates);
  return all.find((template) => template.featured) ?? all[0];
}

/** Busca una plantilla por id en todo el catálogo. */
export function findTemplate<T extends TemplateLike>(
  groups: readonly TemplateShelf<T>[],
  id: string | null | undefined
): T | undefined {
  if (!id) return undefined;
  for (const group of groups) {
    const found = group.templates.find((template) => template.id === id);
    if (found) return found;
  }
  return undefined;
}

/**
 * Qué enseñar junto a una plantilla que alguien ya está leyendo: primero las
 * de su propio estante —las alternativas de verdad—, después las demás.
 */
export function suggestTemplates<T extends TemplateLike>(
  groups: readonly TemplateShelf<T>[],
  current: T,
  limit: number
): readonly T[] {
  const ownGroup = groups.find((group) =>
    group.templates.some((template) => template.id === current.id)
  );
  const siblings = (ownGroup?.templates ?? []).filter((item) => item.id !== current.id);
  const others = groups
    .filter((group) => group !== ownGroup)
    .flatMap((group) => group.templates);
  return [...siblings, ...others].slice(0, limit);
}
