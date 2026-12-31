import type { IconName } from "@/icons";
import type { HapticMoment } from "@/lib/haptics/haptics";

/**
 * Los gestos de la app, con sus números de verdad. Cada medida dice de qué archivo sale (`source`) y
 * el trozo de código que la fija (`proof`): `gesturesData.test.ts` lee ese archivo y falla si el
 * número cambió allí y no aquí. Lo leen la página «Gestos» y el buscador de la doc.
 */
export interface GestureFact {
  label: string;
  value: string;
  /** Relativa a `apps/mobile/src/vaho`, o a la raíz si empieza por `src/`. */
  source: string;
  proof: string;
}

/** El recorrido del dedo que se dibuja en la muestra. */
export type GestureTrace = "tap" | "hold" | "left" | "sides" | "down" | "pinch" | "lift" | "scrub";

export type GestureId = "tocar" | "mantener" | "deslizar-fila" | "cambiar-periodo" | "reordenar" | "bajar-hoja" | "ampliar" | "recorrer-grafica" | "mover-cita" | "repetir" | "actualizar";

export interface Gesture {
  id: GestureId;
  name: string;
  icon: IconName;
  trace: GestureTrace;
  /** Qué hace el dedo. */
  finger: string;
  /** Qué pasa en la pantalla. */
  result: string;
  /** La pieza de la app que lo usa: la página enlaza su ficha. */
  piece: { id: string; name: string };
  /** Qué hay que probar en la escena. */
  tryIt: string;
  facts: readonly GestureFact[];
  haptic?: { moment: HapticMoment; when: string };
  /** La otra forma de hacer lo mismo, sin el gesto. */
  alternative: string;
  /** Cómo se hace en la web. */
  web: string;
}

export const GESTURES: readonly Gesture[] = [
  {
    id: "tocar",
    name: "Tocar",
    icon: "pointer",
    trace: "tap",
    finger: "Toca una vez y suelta.",
    result: "Abre, elige o confirma. En iPhone cambia el fondo; en Android sale la onda de Material.",
    piece: { id: "button", name: "Botón" },
    tryIt: "Toca uno y mira cómo responde.",
    facts: [
      { label: "Blanco en iPhone", value: "44 pt", source: "primitives/VahoPressable.tsx", proof: "ios: 44" },
      { label: "Blanco en Android", value: "48 dp", source: "primitives/VahoPressable.tsx", proof: "android: 48" },
    ],
    alternative: "Es el gesto base: teclado externo y lector de pantalla lo hacen igual.",
    web: "Un clic, `Intro` o la barra espaciadora.",
  },
  {
    id: "mantener",
    name: "Mantener",
    icon: "clock",
    trace: "hold",
    finger: "Deja el dedo quieto sobre una fila o una tarjeta.",
    result: "Abre el menú con lo que se puede hacer. En iPhone trae vista previa; en Android sube una hoja.",
    piece: { id: "context-menu", name: "Menú contextual" },
    tryIt: "Deja el dedo quieto en la tarjeta.",
    facts: [{ label: "En la agenda", value: "350 ms", source: "scheduling/ResourceDayColumn.tsx", proof: "LONG_PRESS_MS = 350" }],
    haptic: { moment: "selection", when: "al abrirse el menú" },
    alternative: "El «⋯» de la fila abre las mismas acciones.",
    web: "Clic derecho o, en el celular, mantener el dedo. También el «⋯» de la fila.",
  },
  {
    id: "deslizar-fila",
    name: "Deslizar una fila",
    icon: "arrowLeft",
    trace: "left",
    finger: "Arrastra la fila hacia un lado.",
    result: "Asoman hasta dos acciones por lado. Si la deslizas del todo, se ejecuta la primera.",
    piece: { id: "swipe-row", name: "SwipeRow" },
    tryIt: "Desliza la fila a la izquierda.",
    facts: [
      { label: "Cada acción", value: "80 pt", source: "lists/SwipeRow.tsx", proof: "ACTION_WIDTH = 80" },
      { label: "Queda abierta desde", value: "40 pt", source: "lists/SwipeRow.tsx", proof: "rightThreshold={ACTION_WIDTH / 2}" },
      { label: "Se ejecuta desde", value: "55 % del ancho", source: "lists/SwipeRow.tsx", proof: "FULL_SWIPE_FRACTION = 0.55" },
      { label: "Acciones por lado", value: "2", source: "lists/SwipeRow.tsx", proof: "MAX_PER_SIDE = 2" },
    ],
    haptic: { moment: "selection", when: "al cruzar el punto donde ya se ejecuta" },
    alternative: "El «⋯» de la fila y las acciones del lector de pantalla.",
    web: "Las acciones salen al pasar el puntero o en el «⋯».",
  },
  {
    id: "cambiar-periodo",
    name: "Cambiar de periodo",
    icon: "calendar",
    trace: "sides",
    finger: "Desliza el contenido de lado.",
    result: "Pasa al día, la semana o el mes de al lado. El contenido acompaña al dedo solo un poco.",
    piece: { id: "period-navigator", name: "Navegador de periodo" },
    tryIt: "Desliza el día de lado.",
    facts: [
      { label: "Distancia", value: "25 % del ancho", source: "date/PeriodSwipe.tsx", proof: "SWIPE_RATIO = 0.25" },
      { label: "O un tirón de", value: "800 pt/s", source: "date/PeriodSwipe.tsx", proof: "FLING_VELOCITY = 800" },
      { label: "Borde reservado", value: "24 pt", source: "date/PeriodSwipe.tsx", proof: "EDGE = 24" },
      { label: "Acompaña al dedo", value: "30 %", source: "date/PeriodSwipe.tsx", proof: "FOLLOW = 0.3" },
    ],
    haptic: { moment: "selection", when: "al pasar de periodo" },
    alternative: "Las flechas de la cabecera.",
    web: "Las flechas de la cabecera. En el celular también se desliza.",
  },
  {
    id: "reordenar",
    name: "Reordenar",
    icon: "sliders",
    trace: "lift",
    finger: "Toca el asa de una fila y arrástrala arriba o abajo.",
    result: "La fila se levanta y las demás le abren paso.",
    piece: { id: "sortable", name: "Sortable" },
    tryIt: "Arrastra una fila arriba o abajo.",
    facts: [
      { label: "Se levanta", value: "2 %", source: "sortable/Sortable.tsx", proof: "LIFT_SCALE = 1.02" },
      { label: "Alto de fila", value: "64 pt", source: "sortable/Sortable.tsx", proof: "DEFAULT_ITEM_HEIGHT = 64" },
    ],
    haptic: { moment: "selection", when: "en cada puesto que gana o pierde" },
    alternative: "«Subir» y «Bajar» con el lector de pantalla.",
    web: "Arrastrar el asa. Con teclado, espacio la levanta y las flechas la mueven.",
  },
  {
    id: "bajar-hoja",
    name: "Bajar una hoja",
    icon: "chevronDown",
    trace: "down",
    finger: "Tira de la hoja hacia abajo.",
    result: "La hoja se cierra. Si tiene dos alturas, primero baja a la mitad.",
    piece: { id: "bottom-sheet", name: "Hoja inferior" },
    tryIt: "Tira de la hoja hacia abajo.",
    facts: [
      { label: "En la web chica, cierra desde", value: "96 px", source: "src/components/ui/sheet-grip.tsx", proof: "DISMISS_DISTANCE_PX = 96" },
      { label: "O un tirón de", value: "600 px/s", source: "src/components/ui/sheet-grip.tsx", proof: "DISMISS_VELOCITY = 0.6" },
      { label: "Que baje al menos", value: "32 px", source: "src/components/ui/sheet-grip.tsx", proof: "MIN_FLICK_DISTANCE_PX = 32" },
    ],
    alternative: "El botón «Cerrar» y, en Android, el gesto de atrás.",
    web: "Por debajo de 1024 px también se arrastra, desde el asa.",
  },
  {
    id: "ampliar",
    name: "Ampliar una foto",
    icon: "zoomIn",
    trace: "pinch",
    finger: "Separa dos dedos, o toca dos veces.",
    result: "La foto crece. Si la bajas con el dedo, se cierra.",
    piece: { id: "media-preview", name: "Vista de foto" },
    tryIt: "Separa los dedos o toca dos veces.",
    facts: [
      { label: "Doble toque", value: "2×", source: "media/ZoomableImage.tsx", proof: "DOUBLE_TAP_SCALE = 2" },
      { label: "Máximo", value: "3×", source: "media/ZoomableImage.tsx", proof: "MAX_SCALE = 3" },
      { label: "Cierra al bajar", value: "120 pt", source: "media/ZoomableImage.tsx", proof: "CLOSE_DISTANCE = 120" },
      { label: "Vuelve a su sitio en", value: "200 ms", source: "media/ZoomableImage.tsx", proof: "SETTLE_MS = 200" },
    ],
    alternative: "El botón «Cerrar» y el doble toque, que no pide dos dedos.",
    web: "Se abre en grande con un clic; no se amplía más.",
  },
  {
    id: "recorrer-grafica",
    name: "Recorrer una gráfica",
    icon: "chart",
    trace: "scrub",
    finger: "Pon el dedo en la gráfica y muévelo de lado.",
    result: "La cifra de arriba cambia al punto que tienes debajo.",
    piece: { id: "area-chart", name: "Gráfica de área" },
    tryIt: "Mueve el dedo por la curva.",
    facts: [
      { label: "La toma con", value: "8 pt de lado", source: "charts/useScrub.ts", proof: "TAKE_X = 8" },
      { label: "La suelta con", value: "12 pt en vertical", source: "charts/useScrub.ts", proof: "GIVE_UP_Y = 12" },
    ],
    haptic: { moment: "selection", when: "en cada punto" },
    alternative: "Tocar un punto, o el resumen que lee el lector de pantalla.",
    web: "Pasar el puntero por encima.",
  },
  {
    id: "mover-cita",
    name: "Mover una cita",
    icon: "appointment",
    trace: "lift",
    finger: "Mantén oprimida la cita y muévela sin soltar.",
    result: "La cita cambia de hora o, con varias columnas, de persona o de día. Si solo la mantienes, abre sus acciones.",
    piece: { id: "resource-day-grid", name: "Agenda del día" },
    tryIt: "Mantén la cita y muévela.",
    facts: [{ label: "Se toma a los", value: "350 ms", source: "scheduling/ResourceDayColumn.tsx", proof: "LONG_PRESS_MS = 350" }],
    haptic: { moment: "press", when: "al tomarla; «éxito» o «error» al soltarla" },
    alternative: "«Mover» y «Cambiar duración», en las acciones de la cita.",
    web: "Arrastrar la tarjeta. En el celular, igual que en la app.",
  },
  {
    id: "repetir",
    name: "Mantener para repetir",
    icon: "plus",
    trace: "hold",
    finger: "Deja el dedo en «más» o en «menos».",
    result: "El número avanza solo hasta que sueltas.",
    piece: { id: "number-field", name: "Campo de número" },
    tryIt: "Deja el dedo en «más».",
    facts: [
      { label: "Empieza a los", value: "400 ms", source: "forms/NumberField.tsx", proof: "REPEAT_DELAY_MS = 400" },
      { label: "Avanza cada", value: "90 ms", source: "forms/NumberField.tsx", proof: "REPEAT_EVERY_MS = 90" },
    ],
    alternative: "Escribir el número.",
    web: "Mantener el clic, las flechas del teclado o escribir.",
  },
  {
    id: "actualizar",
    name: "Jalar para actualizar",
    icon: "refresh",
    trace: "down",
    finger: "Baja la lista cuando ya está arriba del todo.",
    result: "Vuelve a pedir los datos y la lista no se vacía mientras llegan.",
    piece: { id: "pull-to-refresh", name: "Jalar para actualizar" },
    tryIt: "Baja la tarjeta y suéltala.",
    facts: [{ label: "Quién lo pinta", value: "El sistema", source: "lists/DataList.tsx", proof: "<RefreshControl" }],
    alternative: "Volver a entrar a la pantalla también actualiza.",
    web: "Un botón «Actualizar» donde haga falta.",
  },
];

/* ── Umbrales para el laboratorio ─────────────────────────────────────────────────────────── */

export interface ThresholdMark {
  /** Dónde está, en puntos. */
  at: number;
  label: string;
  /** Qué pasa si se suelta de ahí en adelante. */
  outcome: string;
}

export interface ThresholdScene {
  id: string;
  label: string;
  axis: "x" | "y";
  /** El recorrido completo de la escena, en puntos. */
  length: number;
  marks: readonly ThresholdMark[];
  /** Un tirón de esta velocidad (pt/s) vale lo mismo que la primera marca. */
  fling?: { velocity: number; min: number };
  short: string;
}

const ROW_WIDTH = 360;

export const THRESHOLDS: readonly ThresholdScene[] = [
  {
    id: "fila",
    label: "Fila",
    axis: "x",
    length: ROW_WIDTH,
    marks: [
      { at: 40, label: "Abre", outcome: "Queda abierta con sus acciones a la vista." },
      { at: Math.round(ROW_WIDTH * 0.55), label: "Ejecuta", outcome: "Se ejecuta la primera acción, sin tocarla." },
    ],
    short: "Vuelve a su sitio: el dedo no llegó a la primera marca.",
  },
  {
    id: "periodo",
    label: "Periodo",
    axis: "x",
    length: ROW_WIDTH,
    marks: [{ at: ROW_WIDTH * 0.25, label: "Cambia", outcome: "Pasa al día de al lado." }],
    fling: { velocity: 800, min: 1 },
    short: "Se queda en el mismo día: ni lejos ni rápido.",
  },
  {
    id: "hoja",
    label: "Hoja",
    axis: "x",
    length: 240,
    marks: [{ at: 96, label: "Cierra", outcome: "La hoja se cierra." }],
    fling: { velocity: 600, min: 32 },
    short: "La hoja vuelve arriba.",
  },
];

/** Qué pasa al soltar a `distance` puntos con `velocity` puntos por segundo. */
export function releaseOutcome(scene: ThresholdScene, distance: number, velocity: number): { text: string; mark: ThresholdMark | null; byFling: boolean } {
  const reached = [...scene.marks].reverse().find((mark) => distance >= mark.at) ?? null;
  if (reached) return { text: reached.outcome, mark: reached, byFling: false };
  const isFling = Boolean(scene.fling && velocity >= scene.fling.velocity && distance >= scene.fling.min);
  if (isFling) return { text: scene.marks[0].outcome, mark: scene.marks[0], byFling: true };
  return { text: scene.short, mark: null, byFling: false };
}

/* ── Quién se queda con el dedo ───────────────────────────────────────────────────────────── */

export interface ArenaRule {
  id: string;
  label: string;
  takeX: number;
  giveUpY: number;
  winner: string;
}

export const ARENA_RULES: readonly ArenaRule[] = [
  { id: "grafica", label: "Gráfica", takeX: 8, giveUpY: 12, winner: "La gráfica: el dedo recorre los puntos." },
  { id: "periodo", label: "Periodo", takeX: 15, giveUpY: 12, winner: "El periodo: el día se mueve de lado." },
];

export type ArenaVerdict = "waiting" | "gesture" | "page";

/** Quién gana con el dedo en (dx, dy) desde donde se apoyó. El primero en cruzar su límite se lo queda. */
export function arenaVerdict(rule: ArenaRule, dx: number, dy: number): ArenaVerdict {
  if (Math.abs(dy) >= rule.giveUpY) return "page";
  return Math.abs(dx) >= rule.takeX ? "gesture" : "waiting";
}

/* ── Resortes ─────────────────────────────────────────────────────────────────────────────── */

export interface AppSpring {
  id: string;
  label: string;
  damping: number;
  stiffness: number;
  mass: number;
  use: string;
  source: string;
  proof: string;
}

export const SPRINGS: readonly AppSpring[] = [
  { id: "soltar", label: "Soltar", damping: 24, stiffness: 240, mass: 1, use: "Lo que arrastraste vuelve a su sitio: el periodo.", source: "date/PeriodSwipe.tsx", proof: "damping: 24, stiffness: 240" },
  { id: "abrir-paso", label: "Abrir paso", damping: 22, stiffness: 260, mass: 0.6, use: "Las filas se apartan para la que llevas en el dedo.", source: "sortable/Sortable.tsx", proof: "damping: 22, stiffness: 260, mass: 0.6" },
];

const SPRING_STEP_S = 1 / 240;

/** La posición (0 a 1) del resorte cada 1/240 s durante `seconds`. */
export function springCurve({ damping, stiffness, mass }: Pick<AppSpring, "damping" | "stiffness" | "mass">, seconds: number): readonly number[] {
  const steps = Math.ceil(seconds / SPRING_STEP_S);
  let position = 0;
  let speed = 0;
  return Array.from({ length: steps + 1 }, (_, index) => {
    if (index > 0) {
      const force = stiffness * (1 - position) - damping * speed;
      speed += (force / mass) * SPRING_STEP_S;
      position += speed * SPRING_STEP_S;
    }
    return position;
  });
}

const REST_DELTA = 0.005;

/** Cuánto tarda en quedarse quieto, en milisegundos. */
export function springSettleMs(spring: Pick<AppSpring, "damping" | "stiffness" | "mass">): number {
  const curve = springCurve(spring, 2);
  const last = curve.reduce((found, value, index) => (Math.abs(1 - value) > REST_DELTA ? index : found), 0);
  return Math.round(((last + 1) * SPRING_STEP_S * 1000) / 10) * 10;
}
