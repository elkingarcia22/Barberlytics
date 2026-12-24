import type { GlyphIcon } from "@/icons/glyphs";
import type { Tone } from "@/lib/tone";

/**
 * El contrato del catálogo de plantillas y las dos medidas que se calculan
 * sobre él.
 *
 * Una plantilla, aquí, es un punto de partida con nombre: un icono, un tono,
 * para qué sirve y **las líneas que trae escritas**. Qué sea cada línea lo
 * decide quien use el componente —un paso de campaña, una pregunta de encuesta, un
 * servicio de un paquete—; el sistema solo sabe que tiene un nombre y un peso, y
 * que ese peso es lo que dibuja la miniatura. Así la misma ficha sirve para
 * cualquier catálogo sin que el sistema aprenda el dominio de nadie.
 */

export interface TemplateItem {
  /** Lo que la línea dice — el nombre que se lee en la ficha del catálogo. */
  label: string;
  /**
   * Cuánto pesa dentro de la plantilla. La escala la elige quien la escribe
   * (porcentaje, puntos, horas): la miniatura dibuja las barras en proporción
   * al mayor peso de la lista, no sobre un total fijo.
   */
  weight: number;
  /** Una línea de detalle bajo el nombre, solo en la ficha. */
  hint?: string;
}

export interface TemplateDefinition {
  id: string;
  /** El nombre corto, para la ficha compacta de una estantería. */
  label: string;
  /** El nombre completo, para la galería y el detalle. */
  name: string;
  /** Para qué sirve, en una línea. */
  description: string;
  /** La medida ya escrita — «3 elementos · Trimestre». La compone quien tiene
   *  el dato: el sistema no sabe contar lo que no es suyo. */
  meta: string;
  icon: GlyphIcon;
  tone: Tone;
  /** Las líneas que la plantilla trae escritas. */
  items: readonly TemplateItem[];
  /**
   * La que el catálogo promueve arriba del todo.
   *
   * Existe para que una rejilla de fichas iguales no deje la primera decisión
   * entera en manos de quien mira. `pitch` es el argumento que solo se usa
   * ahí —por qué empezar por esta—, distinto de `description`.
   */
  featured?: boolean;
  pitch?: string;
}

export interface TemplateGroup {
  id: string;
  /** El título del estante. */
  label: string;
  /** Una línea sobre lo que guarda. */
  description?: string;
  /** El distintivo del estante; no es el icono de ninguna de sus plantillas. */
  icon?: GlyphIcon;
  templates: readonly TemplateDefinition[];
}

export { featuredTemplate, findTemplate, matchesTemplateQuery, suggestTemplates, templateThumbWeights } from "./templateCatalog";
