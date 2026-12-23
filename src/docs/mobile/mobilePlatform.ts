// La matriz móvil vive en scripts/ porque la genera un script de Node; la doc la lee de ahí.
import { CLASIFICACION, SIN_PIEZA_PROPIA, SOLO_MOVIL, WEB_COMPACTA, type Clase } from "../../../scripts/lib/movilClasificacion.mjs";
import { NATIVE_IMPLEMENTATIONS, type NativeImplementation } from "./nativeImplementations";

export type { Clase };

export const CLASE_LABEL: Readonly<Record<Clase, string>> = {
  igual: "Igual en los dos",
  transforma: "Se transforma",
  nativa: "La pinta el sistema",
  web: "Solo web",
  movil: "Solo móvil",
};

export const OLA_LABEL: Readonly<Record<string, string>> = {
  A: "Esqueleto",
  B: "Primitivos",
  C: "Formularios",
  D: "Listas",
  E: "Fechas y agenda",
  F: "Datos y gráficas",
  G: "Paneles y bloques",
  H: "IA y chat",
  I: "Solo móvil",
  J: "Atmósfera",
  núcleo: "Lógica compartida",
  "—": "No va a móvil",
};

export const ALCANCE_LABEL: Readonly<Record<string, string>> = { p: "Plataforma", r: "Reserva" };

export interface MobileInfo {
  id: string;
  clase: Clase;
  ola: string;
  esfuerzo: string;
  alcance: readonly string[];
  /** Cómo es en la app nativa. */
  enLaApp: string;
  /** Qué hace la web por debajo de 1024 px. */
  webCompacta: string;
  deps: readonly string[];
  native?: NativeImplementation;
  /** La pieza que hace su papel en la app, si no tiene una propia. */
  absorbedBy?: string;
  /** Por qué no se construye todavía. */
  onHold?: string;
}

function toInfo([id, clase, ola, esfuerzo, alcance, nota, deps = []]: (typeof CLASIFICACION)[number]): MobileInfo {
  const none = SIN_PIEZA_PROPIA[id];
  return {
    id,
    clase,
    ola,
    esfuerzo,
    alcance: [...alcance].map((a) => ALCANCE_LABEL[a] ?? a),
    enLaApp: nota,
    webCompacta: WEB_COMPACTA[id] ?? (clase === "igual" ? "Igual" : "Como en la app, con las piezas de la web"),
    deps,
    native: NATIVE_IMPLEMENTATIONS[id],
    absorbedBy: none && "en" in none ? none.en : undefined,
    onHold: none && "espera" in none ? none.espera : undefined,
  };
}

const BY_ID: ReadonlyMap<string, MobileInfo> = new Map([...CLASIFICACION, ...SOLO_MOVIL].map((row) => [row[0], toInfo(row)]));

export function mobileInfo(id: string): MobileInfo | undefined {
  return BY_ID.get(id);
}

export function allMobileInfo(): readonly MobileInfo[] {
  return [...BY_ID.values()];
}

/** Las piezas nuevas que solo nacen para móvil (aún sin ficha propia hasta que se construyen). */
export function mobileOnlyInfo(): readonly MobileInfo[] {
  return SOLO_MOVIL.map(toInfo);
}

/** Vive solo en el navegador: ni está en la app ni otra pieza hace su papel allí. Su otra vista es «Responsive», no «Móvil». */
export const isBrowserOnly = (info: MobileInfo | undefined): info is MobileInfo => Boolean(info && !info.native && !info.absorbedBy);

/** Las que por debajo de 1024 px se ocultan o ceden su sitio a otra: ahí no hay pieza que enseñar, solo qué pasa. */
const REPLACED_ON_SMALL: ReadonlySet<string> = new Set([
  "app-sidebar", "breadcrumbs", "command", "dual-date-range-picker", "event-calendar", "guided-tour", "header", "hover-card", "kbd", "rail-drag-handle",
  "rail-settings-menu", "scrollspy", "sidebar-icon-rail", "table", "table-config", "tooltip", "truncation-tooltip", "upload-zone", "workspace-menu",
]);

/** Qué hay en su lugar en pantalla chica; `undefined` si la pieza sigue ahí. */
export const replacedOnSmall = (info: MobileInfo): string | undefined => (REPLACED_ON_SMALL.has(info.id) ? `${info.webCompacta.replace(/\s*\([^)]*\)/g, "").replaceAll("`", "").replace(/[.\s]*$/, "")}.` : undefined);

/** ¿Va a la app nativa? Las «solo web» no. */
export const goesToApp = (info: MobileInfo | undefined): boolean => Boolean(info && info.clase !== "web");

export type AppState = "stable" | "beta" | "pending" | "absorbed" | "hold" | "web";

/** En qué está la pieza en la app. Solo «pending» es trabajo por hacer. */
export function appState(info: MobileInfo): AppState {
  if (info.clase === "web") return "web";
  if (info.native) return info.native.status;
  if (info.absorbedBy) return "absorbed";
  return info.onHold ? "hold" : "pending";
}

/** Por qué una pieza no está en la app, en una frase; `undefined` si ya está. */
export function notInAppText(info: MobileInfo): string | undefined {
  switch (appState(info)) {
    case "web":
      return "No va a la app: es solo de la web.";
    case "absorbed":
      return `No tiene pieza propia en la app: usa \`${info.absorbedBy}\`.`;
    case "hold":
      return `Aún no se construye: ${info.onHold?.replace(/^./, (c) => c.toLowerCase())}.`;
    case "pending":
      return `Aún no está en la app: llega con la ola ${info.ola}${OLA_LABEL[info.ola] ? ` (${OLA_LABEL[info.ola]})` : ""}.`;
    default:
      return undefined;
  }
}

/** Dónde está la investigación de su ola. */
export function researchPath(ola: string): string | undefined {
  return /^[A-J]$/.test(ola) ? `docs/movil/olas/ola-${ola.toLowerCase()}.md` : undefined;
}
