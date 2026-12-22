import { CLASE_LABEL, OLA_LABEL, type MobileInfo } from "./mobilePlatform";

/**
 * Las filas de «Diferencias con la web / con la app» que salen solas de la matriz móvil y de lo ya
 * construido. Todas las fichas traen las mismas cinco y ninguna celda queda vacía: lo que no aplica
 * dice por qué (regla «Nada vacío» de la voz, `scripts/lib/voice.mjs`). `diffRows.test.ts` lo vigila.
 */
export interface DiffText {
  label: string;
  web: string;
  app: string;
  /** El texto es un import: se pinta como código. */
  code?: { web?: boolean; app?: boolean };
}

const NOT_IN_APP = "No aplica: esta pieza no va a la app.";

const sentence = (text: string): string => {
  const trimmed = text.trim();
  return /[.!?…»]$/.test(trimmed) ? trimmed : `${trimmed}.`;
};

const arrives = (info: MobileInfo): string => `la ola ${info.ola}${OLA_LABEL[info.ola] ? ` (${OLA_LABEL[info.ola]})` : ""}`;

/** Qué cambia en la app, en una frase: lo construido manda; si aún no está, lo que se decidió. */
export function appChangeText(info: MobileInfo): string {
  if (info.native?.notes) return sentence(info.native.notes);
  if (info.clase === "web") return `No aplica: en la app no existe. ${sentence(info.enLaApp)}`;
  if (info.clase === "igual") return "Lo mismo que en la web, con las medidas del dedo: 44 de alto y letra de 17.";
  return `Aún no está construida. Lo decidido: ${sentence(info.enLaApp).replace(/^./, (c) => c.toLowerCase())}`;
}

/** Qué hace la web por debajo de 1024 px, sin dejar un «Igual» suelto. */
function compactText(info: MobileInfo): string {
  const raw = info.webCompacta.trim();
  if (/^igual\.?$/i.test(raw)) return "La misma pieza, a lo ancho de la pantalla.";
  return sentence(raw);
}

function stateText(info: MobileInfo): string {
  if (info.native) return info.native.status === "stable" ? "Lista en la app." : "En la app, en beta: se puede usar y aún puede cambiar.";
  if (info.clase === "web") return NOT_IN_APP;
  return `Aún no está en la app: llega con ${arrives(info)}.`;
}

export function baseDiffTexts(info: MobileInfo, webImport: string, withChange = true): DiffText[] {
  const native = info.native;
  return [
    {
      label: "Cómo llega",
      web: "La pieza de la web, pensada para puntero y teclado.",
      app: info.clase === "web" ? `No va a la app. ${sentence(info.enLaApp)}` : `${CLASE_LABEL[info.clase]}. ${sentence(info.enLaApp)}`,
    },
    { label: "Estado", web: "Lista en la web.", app: stateText(info) },
    ...(withChange ? [{ label: "En qué cambia", web: "Es la referencia: la app parte de esta pieza.", app: appChangeText(info) }] : []),
    {
      label: "Por debajo de 1024 px",
      web: compactText(info),
      app: "No aplica: la app ocupa siempre la pantalla del teléfono; este corte es solo de la web.",
    },
    {
      label: "Import",
      web: webImport,
      app: native ? native.importPath : info.clase === "web" ? NOT_IN_APP : `Aún no hay: llega con ${arrives(info)}.`,
      code: { web: true, app: Boolean(native) },
    },
  ];
}
