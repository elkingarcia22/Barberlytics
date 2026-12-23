import type { MobileTabId } from "@/features/access/mobileTabs";
import type { IconName } from "@/icons";

/** Cómo se usa la app en la barbería: los momentos, las partes de una pantalla y qué abre cada cosa. */

/** Un caso con la pieza de la app que lo resuelve, viva al lado. */
export interface PieceStop {
  id: string;
  icon: IconName;
  title: string;
  /** En qué está la persona. */
  scene: string;
  /** La demo de la app que lo resuelve. */
  piece: string;
  name: string;
  does: readonly string[];
}

/** Un momento del día, con la pantalla entera del teléfono en la que se resuelve. */
export interface MomentStop extends PieceStop {
  /** El título que se lee arriba en el teléfono. */
  screen: string;
  /** La pestaña en la que está; sin ella, es una tarea que se abrió encima. */
  tab?: MobileTabId;
  /** La muestra de la pieza que se enseña («sección.nombre»); sin ella, su demo. */
  sample?: string;
  /** La pantalla ya trae título y «Cancelar». */
  hasOwnHeader?: boolean;
  /** La ficha que se enlaza, si la pantalla no tiene una propia. */
  entry?: string;
}

export const MOMENTS: readonly MomentStop[] = [
  { id: "sigue", icon: "clock", title: "Ver quién sigue", scene: "De pie, entre un cliente y otro. Mira el teléfono tres segundos.", piece: "resource-day-grid", name: "La agenda del día", screen: "Agenda", tab: "agenda", does: ["La línea roja marca la hora de ahora.", "Quien está en la silla se lee: no depende del color.", "Arriba se cambia de barbero con un toque."] },
  { id: "encontrar", icon: "search", title: "Encontrar a alguien", scene: "Suena el teléfono: «Hola, soy Carlos». Hay que dar con él mientras habla.", piece: "data-list-block", name: "La lista de clientes", screen: "Clientes", tab: "clientes", does: ["Busca desde la primera letra, sin botón.", "El nombre o el celular, en el mismo campo.", "Los grupos de más uso están a un toque."] },
  { id: "resolver", icon: "calendar", title: "Resolver una cita", scene: "El cliente está delante y tiene una mano ocupada.", piece: "swipe-row", name: "La fila de la cita", screen: "Citas", tab: "agenda", does: ["Se desliza con el pulgar, sin entrar a la cita.", "A la derecha confirma; a la izquierda cobra o cancela.", "Lo que cancela se puede deshacer."] },
  { id: "hora", icon: "calendar", title: "Dar una hora", scene: "El cliente pregunta «¿qué tienes en la tarde?» y mira la pantalla.", piece: "time-slot-picker", sample: "tipos.desk", name: "Las horas libres", screen: "Nueva cita", does: ["Las horas se tocan; no se escriben.", "Las ocupadas salen tachadas y no responden.", "La elegida se ve de lejos, con el teléfono girado."] },
  { id: "escribir", icon: "phone", title: "Apuntar un celular", scene: "Se lo dictan rápido y no hay tiempo de corregir.", piece: "form-drawer", sample: "ejemplos.rhf", hasOwnHeader: true, entry: "phone-input", name: "El campo de celular", screen: "Crear cliente", does: ["Abre el teclado de números.", "Separa las cifras mientras escribes: se revisa de un vistazo.", "El país ya viene puesto."] },
  { id: "cantidad", icon: "cashRegister", title: "Poner una cantidad", scene: "Con prisa, en la caja y con alguien esperando.", piece: "number-field", name: "El campo de número", screen: "Editar servicio", does: ["Con «+» y «−» no hace falta el teclado.", "No deja pasar del límite.", "La unidad va escrita al lado."] },
];

/** Una parte de la pantalla: qué va ahí y con qué se hace. */
export interface ScreenPart {
  id: string;
  name: string;
  body: string;
  code: string;
}

export type ScreenKind = "list" | "sheet";

export const SCREEN_KINDS: readonly { value: ScreenKind; label: string }[] = [
  { value: "list", label: "Una lista" },
  { value: "sheet", label: "Una hoja" },
];

export const SCREEN_PARTS: Readonly<Record<ScreenKind, readonly ScreenPart[]>> = {
  list: [
    { id: "top", name: "La franja de arriba", body: "Hora, batería y cámara. Es del teléfono: ahí no se pone nada que se lea o se toque.", code: "useSafeAreaInsets" },
    { id: "header", name: "La cabecera", body: "El nombre de la pantalla, una sola acción con texto y el resto en el «⋯». Queda lejos del pulgar: no va nada urgente.", code: "ModuleScreen" },
    { id: "content", name: "El contenido", body: "Una columna que baja. Arriba, lo que toca ahora; cada fila se toca entera.", code: "DataList" },
    { id: "tabs", name: "Las pestañas", body: "De cuatro a cinco, siempre en el mismo sitio y con su nombre. Es lo que mejor alcanza el pulgar.", code: "TabStack" },
    { id: "bottom", name: "El borde de abajo", body: "La barra para volver al inicio. Se deja libre: un botón pegado al borde cierra la app sin querer.", code: "useSafeAreaInsets" },
  ],
  sheet: [
    { id: "behind", name: "Lo de atrás", body: "Se oscurece y no se toca. Recuerda de dónde vienes y a dónde vuelves.", code: "sheetScreenOptions" },
    { id: "grabber", name: "El asa", body: "Dice que la hoja se puede bajar con el dedo. También se cierra con un botón.", code: "sheetGrabberVisible" },
    { id: "content", name: "El contenido", body: "Una sola tarea. Si hay más de lo que cabe, se desplaza por dentro y el pie no se mueve.", code: "FormSheet" },
    { id: "footer", name: "El pie", body: "La acción principal, a lo ancho y con lo que va a pasar escrito. Sube con el teclado: nunca queda detrás.", code: "KeyboardFooter" },
    { id: "bottom", name: "El borde de abajo", body: "El pie termina antes de la barra de inicio.", code: "useSafeAreaInsets" },
  ],
};

/** Lo que puede aparecer en la pantalla, de lo que más tapa a lo que menos. */
export interface Layer {
  id: "screen" | "sheet" | "menu" | "alert" | "toast";
  name: string;
  need: string;
  when: string;
  closes: string;
  piece: string;
}

export const LAYERS: readonly Layer[] = [
  { id: "screen", name: "Pantalla", need: "Ir a otro sitio", when: "La persona cambia de tema o va a pasar un rato ahí: la ficha de un cliente, un día de la agenda.", closes: "Con «Atrás», o deslizando desde el borde izquierdo.", piece: "nav-row" },
  { id: "sheet", name: "Hoja", need: "Hacer algo y volver", when: "Una tarea corta sin perder el sitio: filtrar, agregar una nota, crear un cliente.", closes: "Tirando de ella hacia abajo. Si hay algo escrito, pregunta antes.", piece: "form-drawer" },
  { id: "menu", name: "Menú", need: "Elegir una acción", when: "Hay varias acciones sobre lo mismo y todas caben en una línea.", closes: "Al elegir, o tocando afuera.", piece: "dropdown-menu" },
  { id: "alert", name: "Alerta", need: "Parar un momento", when: "Lo que sigue no se puede deshacer. Una pregunta, dos botones y el verbo de lo que pasa.", closes: "Eligiendo uno de los dos botones. En Android, tocar afuera cancela.", piece: "confirm-dialog" },
  { id: "toast", name: "Aviso", need: "Saber qué pasó", when: "Ya se hizo y la persona puede seguir. A veces trae «Deshacer».", closes: "Solo, a los pocos segundos, o empujándolo hacia arriba.", piece: "thema-toaster" },
];
