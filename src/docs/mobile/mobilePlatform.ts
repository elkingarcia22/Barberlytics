// La matriz móvil vive en scripts/ porque la genera un script de Node; la doc la lee de ahí.
import { CLASIFICACION, SOLO_MOVIL, WEB_COMPACTA, type Clase } from "../../../scripts/lib/movilClasificacion.mjs";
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
}

function toInfo([id, clase, ola, esfuerzo, alcance, nota, deps = []]: (typeof CLASIFICACION)[number]): MobileInfo {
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

/** ¿Va a la app nativa? Las «solo web» no. */
export const goesToApp = (info: MobileInfo | undefined): boolean => Boolean(info && info.clase !== "web");

/** Dónde está la investigación de su ola. */
export function researchPath(ola: string): string | undefined {
  return /^[A-J]$/.test(ola) ? `docs/movil/olas/ola-${ola.toLowerCase()}.md` : undefined;
}
