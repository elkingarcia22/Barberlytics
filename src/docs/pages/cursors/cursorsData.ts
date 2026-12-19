import type { BarberCursorId } from "@/themes";
import type { NativeCursorId } from "./nativeCursorArt";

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

export interface ActionRow {
  action: string;
  cursor: string;
  art: readonly (BarberCursorId | NativeCursorId)[];
  cls: string;
  place: string;
}

/** Si la persona va a hacer esto, este es su puntero. */
export const ACTION_ROWS: readonly ActionRow[] = [
  { action: "Agendar en un espacio libre", cursor: "Tijeras", art: ["book"], cls: "cursor-book", place: "Calendario" },
  { action: "Abrir una cita cobrada", cursor: "Mano con dedo", art: ["pointer"], cls: "cursor-pointer", place: "Calendario" },
  { action: "Cambiar una cita de hora o de barbero", cursor: "Mano abierta y cerrada", art: ["grab", "grabbing"], cls: "cursor-grab active:cursor-grabbing", place: "Calendario" },
  { action: "Alargar o acortar una cita", cursor: "Flecha doble vertical", art: ["ns-resize"], cls: "cursor-ns-resize", place: "Calendario" },
  { action: "Soltar donde no cabe", cursor: "Prohibido", art: ["not-allowed"], cls: "cursor-not-allowed", place: "Calendario" },
  { action: "Aceptar un reacomodo", cursor: "Peine", art: ["tidy"], cls: "cursor-tidy", place: "Calendario" },
  { action: "Elegir barbero", cursor: "Silla", art: ["seat"], cls: "cursor-seat", place: "Reserva en línea" },
  { action: "Ver una foto en grande", cursor: "Espejo", art: ["look"], cls: "cursor-look", place: "Reserva en línea" },
  { action: "Ajustar el ancho de una columna", cursor: "Ancho de columna", art: ["col-resize"], cls: "cursor-col-resize", place: "Tablas y calendario" },
  { action: "Dejar un comentario en un punto", cursor: "Cruz", art: ["crosshair"], cls: "cursor-crosshair", place: "Comentarios" },
  { action: "Escribir en un campo o un buscador", cursor: "Texto", art: ["text"], cls: "cursor-text", place: "Todos los formularios" },
  { action: "Ordenar tarjetas, columnas o una lista", cursor: "Mano abierta y cerrada", art: ["grab", "grabbing"], cls: "cursor-grab active:cursor-grabbing", place: "Tableros y tablas" },
  { action: "Elegir en un menú desplegable", cursor: "Flecha", art: ["default"], cls: "cursor-default", place: "Menús y listas" },
  { action: "Guardar, cobrar, eliminar", cursor: "Mano con dedo", art: ["pointer"], cls: "cursor-pointer", place: "Todos los botones" },
];
