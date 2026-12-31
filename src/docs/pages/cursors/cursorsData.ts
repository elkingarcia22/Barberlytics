import type { NativeCursorId } from "./nativeCursorArt";

export interface ActionRow {
  action: string;
  cursor: string;
  art: readonly NativeCursorId[];
  cls: string;
  place: string;
}

/** Si la persona va a hacer esto, este es su puntero. */
export const ACTION_ROWS: readonly ActionRow[] = [
  { action: "Agendar en un espacio libre", cursor: "Mano con dedo", art: ["pointer"], cls: "cursor-pointer", place: "Calendario" },
  { action: "Abrir una cita cobrada", cursor: "Mano con dedo", art: ["pointer"], cls: "cursor-pointer", place: "Calendario" },
  { action: "Cambiar una cita de hora o de barbero", cursor: "Mano abierta y cerrada", art: ["grab", "grabbing"], cls: "cursor-grab active:cursor-grabbing", place: "Calendario" },
  { action: "Alargar o acortar una cita", cursor: "Flecha doble vertical", art: ["ns-resize"], cls: "cursor-ns-resize", place: "Calendario" },
  { action: "Soltar donde no cabe", cursor: "Prohibido", art: ["not-allowed"], cls: "cursor-not-allowed", place: "Calendario" },
  { action: "Aceptar un reacomodo", cursor: "Mano con dedo", art: ["pointer"], cls: "cursor-pointer", place: "Calendario" },
  { action: "Elegir barbero", cursor: "Mano con dedo", art: ["pointer"], cls: "cursor-pointer", place: "Reserva en línea" },
  { action: "Ver una foto en grande", cursor: "Acercar", art: ["zoom-in"], cls: "cursor-zoom-in", place: "Reserva en línea" },
  { action: "Ajustar el ancho de una columna", cursor: "Ancho de columna", art: ["col-resize"], cls: "cursor-col-resize", place: "Tablas y calendario" },
  { action: "Dejar un comentario en un punto", cursor: "Cruz", art: ["crosshair"], cls: "cursor-crosshair", place: "Comentarios" },
  { action: "Saber qué mide una cifra", cursor: "Ayuda", art: ["help"], cls: "cursor-help", place: "Tarjetas de cifras" },
  { action: "Seguir mirando mientras llegan las cifras", cursor: "En segundo plano", art: ["progress"], cls: "cursor-progress", place: "Métricas y Clientes › Métricas" },
  { action: "Escribir en un campo o un buscador", cursor: "Texto", art: ["text"], cls: "cursor-text", place: "Todos los formularios" },
  { action: "Ordenar tarjetas, columnas o una lista", cursor: "Mano abierta y cerrada", art: ["grab", "grabbing"], cls: "cursor-grab active:cursor-grabbing", place: "Tableros y tablas" },
  { action: "Elegir en un menú desplegable", cursor: "Flecha", art: ["default"], cls: "cursor-default", place: "Menús y listas" },
  { action: "Guardar, cobrar, eliminar", cursor: "Mano con dedo", art: ["pointer"], cls: "cursor-pointer", place: "Todos los botones" },
];
