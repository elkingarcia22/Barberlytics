/**
 * Las capas del celular de la portada de Móvil: la Agenda real de un barbero (la app, con los datos de demo),
 * capturada por partes. Las seis imágenes miden lo mismo que el celular entero y tienen fondo transparente: una
 * encima de otra, dan la pantalla completa.
 */
export interface AgendaLayer {
  id: string;
  label: string;
  src: string;
  /** Cuánto se levanta al desarmarse, en puntos. */
  lift: number;
  /** A qué altura del celular sale su nombre: 0 arriba, 1 abajo. */
  at: number;
}

export const PHONE = { width: 414, height: 868 } as const;

export const PHONE_EDGE_SRC = "/movil/agenda-canto.webp";

export const AGENDA_LAYERS: readonly AgendaLayer[] = [
  { id: "cuerpo", label: "El teléfono", src: "/movil/agenda-cuerpo.webp", lift: 0, at: 0.96 },
  { id: "horas", label: "Las horas", src: "/movil/agenda-horas.webp", lift: 130, at: 0.84 },
  { id: "citas", label: "Las citas", src: "/movil/agenda-citas.webp", lift: 260, at: 0.43 },
  { id: "cabecera", label: "El día y sus filtros", src: "/movil/agenda-cabecera.webp", lift: 400, at: 0.15 },
  { id: "pestanas", label: "Las pestañas", src: "/movil/agenda-pestanas.webp", lift: 400, at: 0.95 },
];

/** Desde qué ángulo se mira desarmado, en grados. */
export const VIEW = { tilt: 55, turn: 40 } as const;

const rad = (degrees: number): number => (degrees * Math.PI) / 180;

/** Dónde cae en la pantalla el borde derecho de una capa, medido desde el centro del celular y sin escala. */
export function anchorOf({ lift, at }: Pick<AgendaLayer, "lift" | "at">): { x: number; y: number } {
  const x = PHONE.width / 2;
  const y = (at - 0.5) * PHONE.height;
  const [turn, tilt] = [rad(VIEW.turn), rad(VIEW.tilt)];
  return {
    x: x * Math.cos(turn) + y * Math.sin(turn),
    y: (y * Math.cos(turn) - x * Math.sin(turn)) * Math.cos(tilt) - lift * Math.sin(tilt),
  };
}
