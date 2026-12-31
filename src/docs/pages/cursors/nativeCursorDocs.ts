import type { NativeCursorId } from "./nativeCursorArt";

/** Cómo se agrupan: por lo que la persona está haciendo. */
export const CURSOR_FAMILIES = {
  general: "Leer y activar",
  estado: "Avisos y espera",
  seleccion: "Escribir y marcar",
  arrastre: "Mover y soltar",
  tamano: "Cambiar el tamaño",
  zoom: "Acercar y alejar",
} as const;

export type CursorFamily = keyof typeof CURSOR_FAMILIES;

/** Los 36 punteros de CSS. `where`: dónde lo usa la plataforma. `instead`: por qué no, y qué va en su lugar. */
export type NativeCursorDoc = { family: CursorFamily; name: string; says: string } & ({ where: string; instead?: never } | { instead: string; where?: never });

const EDGE = "Nada se estira desde un solo lado: los bordes llevan la flecha doble.";
const CORNER = "Ninguna pieza se estira por la esquina.";

export const NATIVE_CURSOR_DOCS: Readonly<Record<NativeCursorId, NativeCursorDoc>> = {
  default: { family: "general", name: "Flecha", says: "Es el de reposo.", where: "Cifras, tarjetas sin acción y las opciones de los menús y listas desplegables" },
  pointer: { family: "general", name: "Mano con dedo", says: "Un clic activa algo.", where: "Botones, enlaces y filas que abren su ficha" },
  auto: { family: "general", name: "Automático", says: "El navegador elige: flecha, texto o mano.", where: "Todo lo que no pide un puntero propio" },
  "not-allowed": { family: "arrastre", name: "Prohibido", says: "Aquí no se puede, y al lado se dice por qué.", where: "Campos y opciones apagados; soltar una cita donde se pisa con otra" },
  text: { family: "seleccion", name: "Texto", says: "Se puede escribir o seleccionar.", where: "Campos, buscadores y párrafos" },
  crosshair: { family: "seleccion", name: "Cruz", says: "Marca un punto o un área exacta.", where: "Comentarios, recorte de captura y selector de color" },
  grab: { family: "arrastre", name: "Mano abierta", says: "Se puede arrastrar a otro sitio.", where: "Citas sin cobrar, tableros, columnas y listas que se ordenan" },
  grabbing: { family: "arrastre", name: "Mano cerrada", says: "Lo tienes agarrado.", where: "Mientras dura el arrastre" },
  "ns-resize": { family: "tamano", name: "Flecha doble vertical", says: "Estira hacia arriba o hacia abajo.", where: "Borde de abajo de una cita: cambia la duración" },
  "col-resize": { family: "tamano", name: "Ancho de columna", says: "Ensancha o estrecha.", where: "Columnas de las tablas y de la agenda, y paneles lado a lado" },
  "row-resize": { family: "tamano", name: "Alto de panel", says: "Sube o baja la división.", where: "Paneles uno encima del otro" },

  "context-menu": { family: "estado", name: "Menú contextual", says: "El clic derecho abre un menú.", instead: "Las filas y las citas tienen ese menú, pero el clic normal manda: conservan la mano." },
  help: { family: "estado", name: "Ayuda", says: "Hay una explicación.", where: "Iconos de información de las cifras y de los mensajes de la cita: explican, no abren nada" },
  progress: { family: "estado", name: "En segundo plano", says: "Algo trabaja y puedes seguir.", where: "Métricas y Clientes › Métricas, mientras llegan las cifras de otro periodo o filtro" },
  wait: { family: "estado", name: "Espera", says: "Nada responde hasta que termine.", instead: "Usa el skeleton o el estado de carga del botón." },
  none: { family: "estado", name: "Invisible", says: "El puntero desaparece.", instead: "En una pantalla de trabajo la persona se pierde. Solo sale en una demostración de esta doc." },
  cell: { family: "seleccion", name: "Celda", says: "Se seleccionan celdas, como en una hoja de cálculo.", instead: "Las tablas se marcan por filas, con casilla." },
  "vertical-text": { family: "seleccion", name: "Texto vertical", says: "Se selecciona texto escrito de arriba abajo.", instead: "No hay texto vertical." },
  move: { family: "arrastre", name: "Mover", says: "Se mueve en cualquier dirección.", instead: "Usa la mano abierta: dice lo mismo y ya la conocen." },
  copy: { family: "arrastre", name: "Copiar", says: "Al soltar queda una copia.", instead: "Nada se duplica arrastrando: se hace desde el menú de acciones." },
  alias: { family: "arrastre", name: "Acceso directo", says: "Al soltar se crea un atajo.", instead: "La plataforma no tiene atajos de archivos." },
  "no-drop": { family: "arrastre", name: "No soltar", says: "Aquí no se puede soltar.", instead: "Usa Prohibido: en varios equipos se ven igual." },
  "all-scroll": { family: "arrastre", name: "Desplazar", says: "Se recorre en todas las direcciones.", instead: "La agenda se recorre con las barras, la rueda o el trackpad." },
  "ew-resize": { family: "tamano", name: "Flecha doble horizontal", says: "Estira hacia los lados.", instead: "Para columnas va Ancho de columna. Solo sale en las comparaciones de esta doc." },
  "n-resize": { family: "tamano", name: "Borde de arriba", says: "Estira desde arriba.", instead: EDGE },
  "s-resize": { family: "tamano", name: "Borde de abajo", says: "Estira desde abajo.", instead: EDGE },
  "e-resize": { family: "tamano", name: "Borde derecho", says: "Estira desde la derecha.", instead: EDGE },
  "w-resize": { family: "tamano", name: "Borde izquierdo", says: "Estira desde la izquierda.", instead: EDGE },
  "ne-resize": { family: "tamano", name: "Esquina de arriba a la derecha", says: "Estira desde esa esquina.", instead: CORNER },
  "nw-resize": { family: "tamano", name: "Esquina de arriba a la izquierda", says: "Estira desde esa esquina.", instead: CORNER },
  "se-resize": { family: "tamano", name: "Esquina de abajo a la derecha", says: "Estira desde esa esquina.", instead: CORNER },
  "sw-resize": { family: "tamano", name: "Esquina de abajo a la izquierda", says: "Estira desde esa esquina.", instead: CORNER },
  "nesw-resize": { family: "tamano", name: "Diagonal ascendente", says: "Estira por dos esquinas opuestas.", instead: CORNER },
  "nwse-resize": { family: "tamano", name: "Diagonal descendente", says: "Estira por dos esquinas opuestas.", instead: CORNER },
  "zoom-in": { family: "zoom", name: "Acercar", says: "Un clic agranda.", where: "Fotos de los barberos, de la sucursal y del chat de la reserva" },
  "zoom-out": { family: "zoom", name: "Alejar", says: "Un clic reduce.", instead: "La foto en grande se cierra con su botón." },
};

const IDS = Object.keys(NATIVE_CURSOR_DOCS) as NativeCursorId[];
export const USED_CURSOR_IDS = IDS.filter((id) => NATIVE_CURSOR_DOCS[id].where);
export const UNUSED_CURSOR_IDS = IDS.filter((id) => NATIVE_CURSOR_DOCS[id].instead);
