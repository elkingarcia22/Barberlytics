import type * as React from "react";
import type { Localized } from "@/i18n";

/**
 * Contrato del registro de documentación. Cada componente del sistema se
 * documenta con un `DocEntry`: qué es, cómo se importa, un playground con
 * controles para probar sus props, ejemplos con código y una tabla de props.
 *
 * Todo lo que es prosa —descripciones, títulos de ejemplo, guías— es
 * `Localized`: acepta la cadena de siempre (español) o un objeto por idioma.
 * Así una ficha se traduce cuando toca, sin migrar las 164 de golpe ni dejar
 * huecos mientras tanto.
 */

export type DocGroupId =
  | "ui"
  | "typography"
  | "forms"
  | "selection"
  | "navigation"
  | "overlays"
  | "feedback"
  | "feedback-loop"
  | "comments"
  | "data-display"
  | "date"
  | "scheduling"
  | "upload"
  | "charts"
  | "ai"
  | "action-rail"
  | "layout"
  | "media"
  | "utility"
  | "icons"
  | "atmosphere"
  | "blocks";

export interface DocGroup {
  id: DocGroupId;
  label: Localized;
  description: Localized;
}

export const DOC_GROUPS: readonly DocGroup[] = [
  {
    id: "ui",
    label: { es: "Primitivos", en: "Primitives" },
    description: { es: "Base shadcn/Radix afinada con los tokens Vaho.", en: "shadcn/Radix base tuned with Vaho tokens." },
  },
  {
    id: "typography",
    label: { es: "Tipografía", en: "Typography" },
    description: { es: "Heading y Text: la escala tipográfica como componentes, sin tamaños a mano.", en: "Heading and Text: the type scale as components, with no hand-set sizes." },
  },
  {
    id: "forms",
    label: { es: "Formularios", en: "Forms" },
    description: { es: "Campos, secciones y selects compuestos.", en: "Fields, sections and composed selects." },
  },
  {
    id: "selection",
    label: { es: "Selección", en: "Selection" },
    description: { es: "Tarjetas, tiles y controles segmentados para elegir.", en: "Cards, tiles and segmented controls for choosing." },
  },
  {
    id: "navigation",
    label: { es: "Navegación", en: "Navigation" },
    description: { es: "Tabs, sub-navegación, breadcrumbs y paginación.", en: "Tabs, sub-navigation, breadcrumbs and pagination." },
  },
  {
    id: "overlays",
    label: { es: "Overlays", en: "Overlays" },
    description: { es: "Drawers, modales y diálogos de confirmación.", en: "Drawers, modals and confirmation dialogs." },
  },
  {
    id: "feedback",
    label: { es: "Avisos", en: "Feedback" },
    description: { es: "Estados vacíos, avisos y toasts.", en: "Empty states, alerts and toasts." },
  },
  {
    id: "feedback-loop",
    label: { es: "Comentarios del equipo", en: "User feedback" },
    description: {
      es: "Pedir opinión masiva sobre algo recién lanzado: recorrido guiado, botón flotante y panel de comentarios.",
      en: "Collect feedback at scale on something just launched: guided tour, floating button and comment panel.",
    },
  },
  {
    id: "comments",
    label: { es: "Comentarios", en: "Comments" },
    description: {
      es: "Comentar sobre la pantalla al estilo Figma: pins en cualquier punto, hilos con respuestas y un panel lateral con filtros.",
      en: "Figma-style comments on the screen: pins anywhere, threads with replies and a side panel with filters.",
    },
  },
  {
    id: "data-display",
    label: { es: "Datos", en: "Data" },
    description: { es: "Tablas configurables y badges de estado.", en: "Configurable tables and status badges." },
  },
  {
    id: "date",
    label: { es: "Fechas y rangos", en: "Dates and ranges" },
    description: { es: "Pickers de fecha, rango, mes, trimestre, periodo y slider de rango.", en: "Date, range, month, quarter and period pickers, plus a range slider." },
  },
  {
    id: "scheduling",
    label: { es: "Agenda", en: "Scheduling" },
    description: { es: "La rejilla del día por barbero, la ocupación del mes y el selector de fecha y hora.", en: "The day grid by barber, month occupancy and the date-and-time picker." },
  },
  {
    id: "upload",
    label: { es: "Archivos", en: "Files" },
    description: { es: "Zonas de carga, previsualización y progreso.", en: "Upload zones, previews and progress." },
  },
  {
    id: "charts",
    label: { es: "Gráficos", en: "Charts" },
    description: { es: "ECharts con el tema Vaho resuelto en tiempo real.", en: "ECharts with the Vaho theme resolved in real time." },
  },
  {
    id: "ai",
    label: { es: "IA", en: "AI" },
    description: { es: "Botones, loaders, badges y paneles con la identidad de IA.", en: "Buttons, loaders, badges and panels with the AI identity." },
  },
  {
    id: "action-rail",
    label: { es: "Action rail", en: "Action rail" },
    description: { es: "La barra de acciones flotante y sus piezas.", en: "The floating action bar and its parts." },
  },
  {
    id: "layout",
    label: { es: "Layout y shell", en: "Layout and shell" },
    description: { es: "Sidebar, header, shell de administración y páginas.", en: "Sidebar, header, admin shell and pages." },
  },
  {
    id: "media",
    label: { es: "Media", en: "Media" },
    description: { es: "Carrusel, galerías y previsualizaciones.", en: "Carousel, galleries and previews." },
  },
  {
    id: "utility",
    label: { es: "Utilidades", en: "Utilities" },
    description: { es: "Encabezados de página y sección, tags.", en: "Page and section headers, tags." },
  },
  {
    id: "icons",
    label: { es: "Iconos", en: "Icons" },
    description: { es: "El registro semántico de iconos y su wrapper.", en: "The semantic icon registry and its wrapper." },
  },
  {
    id: "atmosphere",
    label: { es: "Atmósfera y marca", en: "Atmosphere and brand" },
    description: {
      es: "Fondos con material, la personalidad del oficio y la aparición al hacer scroll: cabello, poste, tijeras, grano, halo.",
      en: "Backdrops with material, the trade's personality and scroll reveals: hair, pole, scissors, grain, halo.",
    },
  },
  {
    id: "blocks",
    label: { es: "Bloques", en: "Blocks" },
    description: { es: "Composiciones completas listas para una pantalla: piezas del sistema ya cableadas entre sí.", en: "Complete compositions ready for a screen: system pieces already wired together." },
  },
];

export type ControlValue = string | number | boolean;

export type DocControl =
  | { type: "select"; label?: string; options: readonly string[]; default: string }
  | { type: "boolean"; label?: string; default: boolean }
  | { type: "text"; label?: string; default: string; placeholder?: string }
  | { type: "number"; label?: string; default: number; min?: number; max?: number; step?: number };

export type ControlValues<C extends Record<string, DocControl>> = {
  [K in keyof C]: C[K] extends { type: "boolean" }
    ? boolean
    : C[K] extends { type: "number" }
      ? number
      : string;
};

export interface DocPlayground<C extends Record<string, DocControl> = Record<string, DocControl>> {
  controls: C;
  render: (values: ControlValues<C>) => React.ReactNode;
  /** El snippet que corresponde a los valores actuales de los controles. */
  code: (values: ControlValues<C>) => string;
  /** Alineación del preview; `center` por defecto. */
  layout?: "center" | "stretch" | "start";
}

/** Fija la inferencia de tipos de los controles al definir un playground. */
export function definePlayground<C extends Record<string, DocControl>>(
  playground: DocPlayground<C>
): DocPlayground {
  return playground as unknown as DocPlayground;
}

export interface DocExample {
  id: string;
  title: string;
  description?: string;
  code: string;
  render: () => React.ReactNode;
  /** Alineación del preview; `center` por defecto. */
  layout?: "center" | "stretch" | "start";
  /** Clases extra para el marco del preview (p. ej. una altura mínima). */
  frameClassName?: string;
}

/** La pieza trabajando con un servidor: qué pasa mientras guarda, si sale bien y si falla. */
export interface DocRecipe extends DocExample {
  /** Lo que hay que mirar en el código, en una línea cada cosa. */
  points: readonly string[];
}

export interface DocProp {
  name: string;
  type: string;
  default?: string;
  description: Localized;
}

/**
 * Los bloques visuales de una ficha, los mismos que enseña Botón: se pintan solos cuando la entrada
 * los trae y, si no, la ficha se queda con playground, ejemplos y reglas en texto.
 */
export interface DocVisualItem {
  id: string;
  /** El nombre corto que se lee en la tarjeta o en la lista. */
  label: string;
  /** Una frase: cuándo se usa o qué se ve. */
  note?: string;
  render: () => React.ReactNode;
  code?: string;
  /** En Casos, `full` ocupa toda la fila: para piezas anchas (una escala de títulos) que a media columna se verían diminutas. */
  span?: "full";
}

export interface DocRuleCase {
  title: string;
  good: { note: string; render: () => React.ReactNode };
  bad: { note: string; render: () => React.ReactNode };
}

/**
 * La ficha de cualquier componente sigue el molde de Botón. Cada bloque es opcional; los que vengan
 * salen siempre en este orden y con este nombre:
 *
 * Uso · Pruébalo (playground con su código vivo) → Cuándo usarlo (choose) → Tipos → Anatomía → Tamaños → Casos → Estados → En acción
 * Qué hacer y qué no · Haz y evita (comparador) → Más reglas (guidelines)
 * Código · Importar → Ejemplos → Con datos reales (recipes) → Props (por subpieza)
 * Accesibilidad · Contraste y teclado → Antes de entregar
 * Relacionados · Historial
 */
export interface DocVisual {
  /** Los tipos en tarjetas que se tocan. La primera es la protagonista. */
  /**
   * `wide` para piezas que necesitan ancho (campos, alertas, pestañas): menos por fila. `showcase` para las que
   * en miniatura no se leen (gráficas, mapas de calor): una pestaña por tipo y la pieza a su tamaño.
   */
  variants?: { title?: string; lead?: string; layout?: "compact" | "wide" | "showcase"; items: DocVisualItem[] };
  /**
   * Cómo está hecho: la pieza en su sitio con sus partes numeradas. Al elegir una parte se oscurece el
   * resto. `parts` (un selector CSS por marca) sirve cuando la pieza no trae sus números: el escenario
   * los pone y sabe qué destacar.
   */
  anatomy?: { title?: string; lead: string; render: () => React.ReactNode; marks: string[]; parts?: (string | null)[] };
  /** Los tamaños en fila con su altura medida en vivo. */
  sizes?: { lead?: string; items: DocVisualItem[] };
  /** Usos concretos (con icono, con valor en medio…): tarjetas pequeñas con su nota y su código. */
  cases?: { title?: string; lead?: string; items: DocVisualItem[] };
  /** Los estados, que se recorren solos hasta que se elige uno. */
  states?: { lead?: string; items: DocVisualItem[] };
  /** El componente haciendo su tarea real en una pantalla de la barbería. */
  inAction?: { lead: string; hint?: string; render: () => React.ReactNode };
  /** Haz y evita con el ejemplo malo y el bueno pintados (el comparador que se desliza). */
  rules?: DocRuleCase[];
  /** Las teclas que entiende. Sin esto, se dan las de cualquier control: Tab, Enter y Espacio. */
  keyboard?: { key: string; does: string }[];
  /** Lo que se revisa de esta pieza antes de entregar. Sin esto, la lista general. */
  checks?: { id: string; title: string; detail: string; code: string }[];
  /** Lo que ha cambiado, del más nuevo al más viejo. */
  history?: DocChange[];
}

/** Un cambio de una pieza. Con todos se arma la página «Cambios» (`src/docs/changes`). */
export interface DocChange {
  /** «18 dic 2026». */
  date: string;
  title: string;
  body: string;
  /** Solo si obliga a tocar el código que ya la usaba: qué hay que cambiar. */
  breaking?: string;
}

/** La ayuda para decidir entre piezas que se parecen. */
export interface DocChoose {
  /** Los casos en que es esta, en una frase cada uno. */
  when: string[];
  /** Los casos en que es otra: la necesidad y el id de la ficha que la resuelve. */
  instead: DocAlternative[];
  /** Lo que sorprende aunque el uso sea correcto: un límite, un valor que llega distinto. */
  pitfalls?: string[];
}

export interface DocAlternative {
  need: string;
  /** Id de otra entrada del registro; una prueba comprueba que exista. */
  use: string;
}

export interface DocEntry {
  /** Slug estable, usado en la URL: `#/components/<id>`. */
  id: string;
  name: string;
  group: DocGroupId;
  description: Localized;
  /** Sentencia de import completa, p. ej. `import { Button } from "@/components/ui/button"`. */
  importPath: string;
  /** Ruta del archivo fuente relativa al proyecto. */
  sourcePath?: string;
  status?: "stable" | "beta" | "legacy";
  tags?: string[];
  playground?: DocPlayground;
  examples: DocExample[];
  /** «Con datos reales»: guardar, esperar y deshacer si falla. Viven en `registry/recipes/`. */
  recipes?: readonly DocRecipe[];
  props?: DocProp[];
  /** Para elegir: cuándo es esta pieza, cuál va en los demás casos y qué trampas tiene. Es lo primero de la ficha. */
  choose?: DocChoose;
  /** Cómo se usa bien una vez elegida. Lo de «no es esta, es aquella» va en `choose.instead`. */
  guidelines?: { do?: string[]; dont?: string[] };
  /** Ids de otras entradas relacionadas. */
  related?: string[];
  /** Bloques visuales a la manera de la ficha de Botón. */
  visual?: DocVisual;
}

export function defineEntry(entry: DocEntry): DocEntry {
  return entry;
}
