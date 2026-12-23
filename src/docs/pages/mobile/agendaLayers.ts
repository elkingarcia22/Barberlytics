/**
 * Las capas del celular de la portada de Móvil: la Agenda real de un barbero (la app, con los datos de demo),
 * capturada por partes. Las imágenes miden lo mismo que el celular entero y tienen fondo transparente: una
 * encima de otra, dan la pantalla completa.
 */
export interface AgendaLayer {
  id: string;
  label: string;
  src: string;
  /** Cuánto se levanta al desarmarse, en puntos. */
  lift: number;
}

export const PHONE = { width: 414, height: 868 } as const;

export const PHONE_EDGE_SRC = "/movil/agenda-canto.webp";

/** Todas a la misma distancia: así se leen como láminas paralelas. */
const GAP = 215;

export const AGENDA_LAYERS: readonly AgendaLayer[] = [
  { id: "cuerpo", label: "El teléfono", src: "/movil/agenda-cuerpo.webp", lift: 0 },
  { id: "horas", label: "Las horas", src: "/movil/agenda-horas.webp", lift: GAP },
  { id: "citas", label: "Las citas", src: "/movil/agenda-citas.webp", lift: GAP * 2 },
  { id: "barras", label: "El día y las pestañas", src: "/movil/agenda-barras.webp", lift: GAP * 3 },
];

/** Desde qué ángulo se mira desarmado, en grados. */
export const VIEW = { tilt: 58, turn: 38 } as const;

const rad = (degrees: number): number => (degrees * Math.PI) / 180;
const [TURN, TILT] = [rad(VIEW.turn), rad(VIEW.tilt)];
const TOP_LIFT = GAP * (AGENDA_LAYERS.length - 1);

/** Lo que ocupa desarmado, sin escala. `drop` es lo que hay que bajarlo para que quede centrado: crece hacia arriba. */
export const OPEN = {
  width: PHONE.width * Math.cos(TURN) + PHONE.height * Math.sin(TURN),
  height: (PHONE.width * Math.sin(TURN) + PHONE.height * Math.cos(TURN)) * Math.cos(TILT) + TOP_LIFT * Math.sin(TILT),
  drop: (TOP_LIFT * Math.sin(TILT)) / 2,
} as const;

/** Dónde cae en la pantalla la esquina derecha de una lámina, medida desde el centro del celular y sin escala. */
export function anchorOf({ lift }: Pick<AgendaLayer, "lift">): { x: number; y: number } {
  // Un poco adentro: la esquina es redonda.
  const [x, y] = [PHONE.width / 2 - 18, PHONE.height / 2 - 18];
  return {
    x: x * Math.cos(TURN) + y * Math.sin(TURN),
    y: (y * Math.cos(TURN) - x * Math.sin(TURN)) * Math.cos(TILT) - lift * Math.sin(TILT),
  };
}
