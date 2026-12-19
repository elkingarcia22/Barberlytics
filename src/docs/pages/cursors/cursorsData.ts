import type { BarberCursorId } from "@/themes";

/** Los cuatro del oficio: qué avisan y dónde salen hoy en la plataforma. */
export interface BarberCursorDoc {
  id: BarberCursorId;
  name: string;
  says: string;
  where: string;
  fallback: string;
}

export const BARBER_CURSOR_DOCS: readonly BarberCursorDoc[] = [
  { id: "book", name: "Tijeras", says: "Aquí se toma un espacio: abre una cita nueva.", where: "Espacios libres y huecos sugeridos del calendario", fallback: "la mano" },
  { id: "tidy", name: "Peine", says: "Pone en orden lo que se corrió: acepta el reacomodo.", where: "Propuestas de reacomodo sobre la agenda", fallback: "la mano" },
  { id: "seat", name: "Silla", says: "Elige con quién se sienta el cliente.", where: "Paso «Barbero» de la reserva en línea", fallback: "la mano" },
  { id: "look", name: "Espejo", says: "Muestra el corte de cerca: abre la foto en grande.", where: "Fotos de barberos, de la sede y del chat de reserva", fallback: "la lupa" },
];

/** Los del sistema operativo: se usan tal cual. `cls` va entera para que Tailwind la genere. */
export interface NativeCursorDoc {
  cls: string;
  name: string;
  says: string;
  where: string;
}

export const NATIVE_CURSOR_DOCS: readonly NativeCursorDoc[] = [
  { cls: "cursor-default", name: "Flecha", says: "Solo se lee: un clic no hace nada.", where: "Texto, cifras y tarjetas sin acción" },
  { cls: "cursor-pointer", name: "Mano con dedo", says: "Un clic activa algo.", where: "Botones, enlaces, filas que abren su ficha" },
  { cls: "cursor-text", name: "Texto", says: "Se puede escribir aquí.", where: "Campos y buscadores" },
  { cls: "cursor-grab", name: "Mano abierta", says: "Se puede arrastrar a otro sitio.", where: "Citas sin cobrar, tableros, listas que se ordenan" },
  { cls: "cursor-grabbing", name: "Mano cerrada", says: "Lo tienes agarrado.", where: "Mientras dura el arrastre" },
  { cls: "cursor-ns-resize", name: "Flechas verticales", says: "Estira: cambia la duración.", where: "Borde de abajo de una cita" },
  { cls: "cursor-col-resize", name: "Ancho de columna", says: "Ensancha o estrecha la columna.", where: "Tablas, agenda y paneles" },
  { cls: "cursor-crosshair", name: "Cruz", says: "Marca un punto o un área exacta.", where: "Comentarios, recorte de captura, selector de color" },
  { cls: "cursor-not-allowed", name: "Prohibido", says: "Aquí no se puede, y al lado se dice por qué.", where: "Soltar una cita donde se pisa con otra; opciones sin cupo" },
];

export interface ActionRow {
  action: string;
  cursor: string;
  cls: string;
  place: string;
}

/** Si la persona va a hacer esto, este es su puntero. */
export const ACTION_ROWS: readonly ActionRow[] = [
  { action: "Agendar en un espacio libre", cursor: "Tijeras", cls: "cursor-book", place: "Calendario" },
  { action: "Abrir una cita cobrada", cursor: "Mano con dedo", cls: "cursor-pointer", place: "Calendario" },
  { action: "Cambiar una cita de hora o de barbero", cursor: "Mano abierta y cerrada", cls: "cursor-grab active:cursor-grabbing", place: "Calendario" },
  { action: "Alargar o acortar una cita", cursor: "Flechas verticales", cls: "cursor-ns-resize", place: "Calendario" },
  { action: "Soltar donde no cabe", cursor: "Prohibido", cls: "cursor-not-allowed", place: "Calendario" },
  { action: "Aceptar un reacomodo", cursor: "Peine", cls: "cursor-tidy", place: "Calendario" },
  { action: "Elegir barbero", cursor: "Silla", cls: "cursor-seat", place: "Reserva en línea" },
  { action: "Ver una foto en grande", cursor: "Espejo", cls: "cursor-look", place: "Reserva en línea" },
  { action: "Ajustar el ancho de una columna", cursor: "Ancho de columna", cls: "cursor-col-resize", place: "Tablas y calendario" },
  { action: "Dejar un comentario en un punto", cursor: "Cruz", cls: "cursor-crosshair", place: "Comentarios" },
  { action: "Guardar, cobrar, eliminar", cursor: "Mano con dedo", cls: "cursor-pointer", place: "Todos los botones" },
];
