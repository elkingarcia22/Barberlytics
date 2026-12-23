/** Los datos de Móvil › Accesibilidad. `mobileData.test.ts` los compara con el código de la app. */

/* ── El lector ──────────────────────────────────────────────────────────────────────────── */

/** Una parada del lector: qué trozo de la pantalla rodea y qué dice. */
export interface ReaderStop {
  /** El trozo que rodea; una fila entera es `row-1`, y un trozo suyo, `row-1/name`. */
  target: string;
  says: string;
}

export const READER_ROWS = [
  { id: "row-1", name: "Carlos Pérez", service: "Corte y barba", time: "10:30" },
  { id: "row-2", name: "Mateo Vargas", service: "Corte clásico", time: "11:15" },
] as const;

const looseRow = ({ id, name, service, time }: (typeof READER_ROWS)[number]): ReaderStop[] => [
  { target: `${id}/photo`, says: "Imagen." },
  { target: `${id}/name`, says: `${name}.` },
  { target: `${id}/service`, says: `${service}.` },
  { target: `${id}/time`, says: `${time}.` },
  { target: `${id}/more`, says: "Botón." },
];

export type ReaderMode = "grouped" | "loose";

export const READER_STOPS: Readonly<Record<ReaderMode, readonly ReaderStop[]>> = {
  grouped: [
    { target: "title", says: "Hoy. Encabezado." },
    ...READER_ROWS.map(({ id, name, service, time }) => ({ target: id, says: `${name}, ${service}, ${time}. Botón. Acciones disponibles.` })),
    { target: "add", says: "Nueva cita. Botón." },
  ],
  loose: [{ target: "title", says: "Hoy." }, ...READER_ROWS.flatMap(looseRow), { target: "add", says: "Botón." }],
};

/* ── La luz ─────────────────────────────────────────────────────────────────────────────── */

/** Cuánto blanco pone el reflejo sobre la pantalla. Es una aproximación para comparar, no una medida. */
export const LIGHTS: readonly { value: string; label: string; veil: number }[] = [
  { value: "in", label: "Adentro", veil: 0 },
  { value: "window", label: "Junto a la ventana", veil: 0.15 },
  { value: "street", label: "En la calle", veil: 0.3 },
  { value: "sun", label: "A pleno sol", veil: 0.45 },
];

/* ── Los ajustes de la persona ──────────────────────────────────────────────────────────── */

export type PersonSettingId = "bold" | "motion" | "contrast" | "gray";

export interface PersonSetting {
  id: PersonSettingId;
  name: string;
  where: string;
  does: string;
  code: string;
}

export const PERSON_SETTINGS: readonly PersonSetting[] = [
  { id: "bold", name: "Texto en negrita", where: "iPhone", does: "Toda la letra sube un peso.", code: "useBoldText" },
  { id: "motion", name: "Reducir movimiento", where: "iPhone y Android", does: "La hoja aparece en su sitio, sin recorrido.", code: "useReducedMotion" },
  { id: "contrast", name: "Más contraste", where: "iPhone y Android", does: "Se apaga la luz del fondo y el texto queda sobre un color liso.", code: "usePlainBackdrop" },
  { id: "gray", name: "Escala de grises", where: "iPhone y Android", does: "El estado se entiende igual: lo dice su texto, no su color.", code: "StatusBadge" },
];
