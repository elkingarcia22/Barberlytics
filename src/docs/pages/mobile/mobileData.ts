import type { IconName } from "@/icons";
import type { TeamRole } from "@/features/team/types";
import type { Clase } from "../../mobile/mobilePlatform";

/** Los datos de Fundamentos › Móvil. `mobileData.test.ts` compara los números con el código de la app. */

export interface Principle {
  icon: IconName;
  title: string;
  body: string;
}

export const PRINCIPLES: readonly Principle[] = [
  { icon: "users", title: "Una sola app", body: "Dueños, recepción y barberos usan la misma. Cambia lo que cada rol puede ver y hacer, como en la web." },
  { icon: "layers", title: "Los mismos fundamentos", body: "Color, letra, esquinas, espacio y tiempos salen de los archivos de la web. Un tema nuevo llega a las dos." },
  { icon: "phone", title: "Del sistema donde importa", body: "Pestañas, hojas, menús y fechas son los del teléfono: la gente ya sabe usarlos y respetan sus ajustes." },
  { icon: "compass", title: "Una decisión, dos lugares", body: "Lo que hace una pieza en la app lo hace también la web por debajo de 1024 px." },
];

export interface ClassInfo {
  clase: Clase;
  body: string;
  /** Piezas de muestra, las más conocidas. */
  sample: readonly string[];
  tone: string;
}

export const CLASSES: readonly ClassInfo[] = [
  { clase: "igual", body: "Se ve y se comporta igual en los dos sitios. En la app se escribe con React Native.", sample: ["badge", "avatar", "metric-card", "progress-ring"], tone: "bg-success" },
  { clase: "transforma", body: "La misma intención con otra forma: el modal es una hoja que sube y la tabla, una lista.", sample: ["dialog", "data-list-block", "select", "filter-panel"], tone: "bg-primary" },
  { clase: "nativa", body: "La pinta el teléfono y Vaho le pone su tema: fecha, menú, alerta y pestañas.", sample: ["date-picker", "dropdown-menu", "confirm-dialog", "switch"], tone: "bg-info" },
  { clase: "movil", body: "Nace para el teléfono: deslizar una fila, la cámara, el widget, la vibración.", sample: ["swipe-row", "camera-capture", "home-widget", "haptics"], tone: "bg-ai-gradient-start" },
  { clase: "web", body: "En un teléfono no hace falta. En la web chica se esconde o se resume.", sample: ["table", "tooltip", "command", "app-sidebar"], tone: "bg-border-strong" },
];

/** Una pieza que cambia de forma: qué ficha pinta la web y cuál la app. */
export interface Transformation {
  id: string;
  label: string;
  web: { piece: string; name: string };
  app: { piece: string; name: string };
  why: string;
}

export const TRANSFORMATIONS: readonly Transformation[] = [
  { id: "tabla", label: "Tabla", web: { piece: "table", name: "Columnas" }, app: { piece: "list-item", name: "Filas de dos líneas" }, why: "En 375 puntos no caben cinco columnas. Queda lo que sirve para reconocer la fila y, a la derecha, la cifra." },
  { id: "ventana", label: "Ventana", web: { piece: "dialog", name: "Modal centrado" }, app: { piece: "bottom-sheet", name: "Hoja que sube" }, why: "El centro de la pantalla queda lejos del pulgar. La hoja trae los botones a la mano y se cierra tirando de ella." },
  { id: "elegir", label: "Lista de opciones", web: { piece: "select", name: "Desplegable" }, app: { piece: "select", name: "Menú o pantalla" }, why: "Hasta siete opciones, un menú. Desde ocho, una pantalla con buscador: con el teclado abierto, un desplegable no cabe." },
  { id: "fecha", label: "Fecha", web: { piece: "date-picker", name: "Calendario de Vaho" }, app: { piece: "date-picker", name: "El del teléfono" }, why: "La gente lo usa en todas sus apps y ya viene con su idioma, su letra y su lector." },
  { id: "filtros", label: "Filtros", web: { piece: "filter-panel", name: "Panel junto al botón" }, app: { piece: "filter-panel", name: "Hoja con el resultado" }, why: "La hoja tapa la lista. Por eso el pie dice cuántos quedan antes de cerrarla." },
  { id: "pestanas", label: "Pestañas", web: { piece: "thema-tabs", name: "Tira bajo el título" }, app: { piece: "thema-tabs", name: "Segmentado o tira" }, why: "Si los nombres caben, el control del sistema. Si no, una tira que se desliza, sin cortar palabras." },
  { id: "grafica", label: "Gráfica", web: { piece: "area-chart", name: "Globo al pasar" }, app: { piece: "area-chart", name: "Línea fija arriba" }, why: "El dedo taparía el globo. La cifra sale arriba y cambia mientras lo mueves." },
];

/* ── El dedo ────────────────────────────────────────────────────────────────────────────── */

export const TOUCH: Readonly<Record<"ios" | "android", number>> = { ios: 44, android: 48 };

/** Lo que falta por lado para llegar al blanco: la misma cuenta que `hitSlopFor` en la app. */
export const missingPerSide = (size: number, target: number): number => Math.max(0, Math.ceil((target - size) / 2));

export type Reach = "easy" | "stretch" | "hard";

export const REACH: Readonly<Record<Reach, { label: string; use: string }>> = {
  easy: { label: "Fácil", use: "Lo de todos los días: las pestañas, el botón principal, el pie de una hoja." },
  stretch: { label: "Estirando", use: "Lo que se lee y se toca de vez en cuando: las filas de la lista, un filtro." },
  hard: { label: "Difícil", use: "Lo que casi no se toca o conviene pensar: «Atrás», el título, «Cancelar»." },
};

/** Qué tan lejos queda un punto (0 a 1 en cada eje) del pulgar que sostiene el teléfono. */
export function reachOf(x: number, y: number, hand: "left" | "right"): Reach {
  const fromThumb = hand === "right" ? 1 - x : x;
  // El pulgar nace abajo, en el lado de la mano: ni la esquina ni el otro extremo quedan cómodos.
  const distance = Math.hypot((fromThumb - 0.3) * 0.75, (0.82 - y) * 1.05);
  if (distance < 0.34) return "easy";
  return distance < 0.6 ? "stretch" : "hard";
}

/* ── El ancho ───────────────────────────────────────────────────────────────────────────── */

export interface WidthRule {
  what: string;
  compact: string;
  wide: string;
}

export const WIDTH_RULES: readonly WidthRule[] = [
  { what: "Menú", compact: "Pestañas abajo", wide: "Barra lateral" },
  { what: "Tabla", compact: "Lista de filas", wide: "Columnas" },
  { what: "Cajón y modal", compact: "Hoja de abajo", wide: "A la derecha o al centro" },
  { what: "Letra de un campo", compact: "16 px", wide: "13 px" },
  { what: "Avisos", compact: "Arriba al centro", wide: "Arriba a la derecha" },
];

export const WIDTH_STOPS: readonly { width: number; label: string }[] = [
  { width: 375, label: "Teléfono" },
  { width: 768, label: "Tableta" },
  { width: 1023, label: "Justo antes" },
  { width: 1024, label: "El corte" },
  { width: 1440, label: "Computador" },
];

/* ── La letra ───────────────────────────────────────────────────────────────────────────── */

/** Topes de `apps/mobile/src/vaho/typography/scale.ts`; 0 es sin tope. */
export const TEXT_CAPS = { h2: 2, body: 0, chrome: 1.5 } as const;
export const LARGE_TEXT_SCALE = 1.35;
export const TEXT_STEPS: readonly { value: number; label: string }[] = [
  { value: 0.82, label: "Pequeña" },
  { value: 1, label: "Normal" },
  { value: 1.35, label: "Grande" },
  { value: 2, label: "Muy grande" },
  { value: 3.1, label: "Máxima" },
];

export const cappedScale = (scale: number, cap: number): number => (cap ? Math.min(scale, cap) : scale);

/* ── Los roles ──────────────────────────────────────────────────────────────────────────── */

export const ROLE_OPTIONS: readonly { value: TeamRole; label: string }[] = [
  { value: "owner", label: "Dueño" },
  { value: "recepcion", label: "Recepción" },
  { value: "barbero-comision", label: "Barbero" },
];
