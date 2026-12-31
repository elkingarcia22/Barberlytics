import type { DocsRoute } from "../router";
import { LARGE_TEXT_SCALE, TEXT_CAPS, TOUCH } from "../pages/mobile/mobileData";
import { COMPACT_MAX_WIDTH } from "@/lib/viewport";
import { FIRST_ANSWERS } from "./firstAnswers";
import { MISSING_PIECES } from "./missing";

/**
 * Preguntas que se hacen siempre y cuya respuesta está repartida entre varias páginas. Lo que ya
 * contesta una sola sección no va aquí: el buscador la encuentra.
 */
export interface KnownAnswer {
  id: string;
  question: string;
  /** Otras maneras de preguntarlo. */
  also: string;
  answer: string;
  /** Lo que se copia: un comando o un ejemplo corto. */
  code?: string;
  route: DocsRoute;
  mobile?: boolean;
}

const mobile = (section: string): DocsRoute => ({ kind: "foundation", id: "mobile", section });
const gestures = (section: string): DocsRoute => ({ kind: "foundation", id: "gestures", section });
const decimal = (value: number) => String(value).replace(".", ",");

export const KNOWN_ANSWERS: readonly KnownAnswer[] = [
  ...FIRST_ANSWERS,
  ...MISSING_PIECES,
  { id: "tacto", question: "¿Cuánto mide lo que se toca en el teléfono?", also: "area tactil minima tamano dedo blanco hitslop alto boton minimo", answer: `${TOUCH.ios} puntos en iPhone y ${TOUCH.android} en Android. Si la pieza se dibuja más pequeña, \`hitSlop\` completa lo que falta sin que se vea.`, route: mobile("dedo"), mobile: true },
  { id: "corte", question: "¿Desde qué ancho cambia la web a pantalla chica?", also: "breakpoint corte responsive tablet movil 1024 ancho lg", answer: `Por debajo de ${COMPACT_MAX_WIDTH + 1} px: el menú pasa a pestañas abajo, las tablas a listas y los cajones a hojas. Las piezas lo hacen solas.`, route: mobile("ancho"), mobile: true },
  { id: "tabla-movil", question: "¿Qué pasa con una tabla en el teléfono?", also: "tabla columnas movil lista ancho no cabe", answer: "Se vuelve una lista: quién es, un dato para reconocerlo y la cifra. El resto se ve al abrir la fila.", route: mobile("haz-y-evita"), mobile: true },
  { id: "modal-movil", question: "¿Qué pasa con un modal en el teléfono?", also: "ventana dialog cajon drawer movil hoja abajo", answer: "Sube desde abajo como hoja y se cierra tirando de ella. Para confirmar algo que no se puede deshacer se usa la alerta del sistema.", route: { kind: "guide", id: "ventanas", section: "en-movil" }, mobile: true },
  { id: "hover-movil", question: "¿Qué reemplaza al hover en el teléfono?", also: "pasar el puntero encima tooltip cursor movil no hay raton", answer: "El cambio al pulsar para lo que se toca, y texto a la vista o una alerta para la ayuda. Nada importante puede depender de pasar el puntero.", route: { kind: "foundation", id: "cursors", section: "en-movil" }, mobile: true },
  { id: "vibrar", question: "¿Cuándo vibra el teléfono?", also: "haptico haptics vibracion feedback tactil boton", answer: "Cuando algo pasó: se guardó, falló, se eligió o se soltó una pieza. El botón no vibra; vibra el resultado, una sola vez.", route: gestures("momentos"), mobile: true },
  { id: "gesto-unico", question: "¿Puedo dejar una acción solo al deslizar?", also: "swipe gesto oculto alternativa boton accesibilidad", answer: "No. Todo gesto es un atajo: la misma acción está en un botón o en el «⋯», y también la encuentra el lector.", route: gestures("sin-el-gesto"), mobile: true },
  { id: "letra-grande", question: "¿Qué pasa si la persona usa letra grande?", also: "dynamic type tamano texto accesibilidad escala fuente sistema", answer: `La app crece con ella. El cuerpo no tiene tope; los títulos llegan a ${decimal(TEXT_CAPS.h2)} veces y los botones a ${decimal(TEXT_CAPS.chrome)}. Desde ${decimal(LARGE_TEXT_SCALE)}, lo que iba en una línea pasa a dos.`, route: mobile("letra-grande"), mobile: true },
  { id: "teclado-movil", question: "¿Qué teclado se abre en cada campo?", also: "keyboard inputmode numerico correo celular codigo autocompletar", answer: "El de ese dato: números para un precio, la arroba a la vista para un correo. El celular propio y el código los pone el teléfono.", route: mobile("teclado"), mobile: true },
  { id: "sin-conexion", question: "¿Qué pasa cuando no hay internet?", also: "offline sin senal wifi aviso avisar internet cae datos cola pendiente conexion", answer: "Lo ya cargado se queda y se dice de qué hora es. Una nota espera y se envía al volver; cobrar y mover citas se apagan con el motivo.", route: mobile("sin-conexion"), mobile: true },
  { id: "lector-movil", question: "¿Cómo se oye la app con el lector de pantalla?", also: "voiceover talkback accesibilidad ciego lector foco", answer: "Cada fila es una sola parada y se oye en una frase. Sus botones van como acciones, para no alargar el camino.", route: mobile("lector"), mobile: true },
  { id: "pestanas-app", question: "¿Cuántas pestañas tiene la app?", also: "tab bar menu inferior barra abajo roles navegacion movil maximo", answer: "De cuatro a cinco según el rol, con lo que esa persona hace cada día. Lo demás está en «Más».", route: mobile("roles"), mobile: true },
  { id: "gestos-lista", question: "¿Qué gestos hay?", also: "gestos moviles tactiles deslizar mantener arrastrar pellizcar jalar lista", answer: "Once: desde tocar y mantener hasta deslizar una fila, reordenar, bajar una hoja o jalar para actualizar. Cada uno se prueba con la pieza real.", route: gestures("todos"), mobile: true },
  { id: "misma-app", question: "¿La app usa los mismos colores y temas que la web?", also: "tokens compartidos react native expo mismo sistema copia tema", answer: "Sí. Lee los mismos archivos de tokens, así que un tema nuevo llega a las dos sin copiar nada.", route: mobile("compartido"), mobile: true },
  { id: "hex", question: "¿Puedo usar un color hexadecimal?", also: "puedo hex color a mano bg-blue-500 paleta tailwind fuera del tema", answer: "No. Usa las clases del tema, como `bg-primary` o `text-text-secondary`: así cambian con el tema y con el modo oscuro. `npm run check` lo señala.", route: { kind: "guide", id: "como-usar", section: "reglas" } },
  { id: "icono-nuevo", question: "¿Cómo pongo un icono?", also: "usar agregar importar importo add icon iconos icono nuevo otra libreria registro themaicon lucide svg hugeicons", answer: "Con `<ThemaIcon name=\"calendar\" />`, por su concepto. Si falta uno, se suma al registro; no se pega un SVG.", code: `import { ThemaIcon } from "@/icons"\n\n<ThemaIcon name="calendar" />`, route: { kind: "foundation", id: "icons", section: "uso" } },
  { id: "borrar", question: "¿Cómo se borra algo?", also: "eliminar borrar quitar papelera destructivo rojo confirmar cliente registro", answer: "Con un botón `variant=\"destructive\"` que abre un `ConfirmDialog`: dice qué se borra y qué pasa. Nada se elimina al primer clic.", route: { kind: "component", id: "confirm-dialog", section: "cuando" } },
  { id: "texto-boton", question: "¿Cuánto puede medir el texto de un botón?", also: "largo maximo caracteres letras 24 etiqueta boton corto", answer: "24 caracteres como máximo: una etiqueta, no una frase. «Fecha de contacto», no «Contactados: cualquier fecha».", route: { kind: "foundation", id: "language", section: "etiquetas" } },
  { id: "cambiar-tema", question: "¿Cómo cambio el tema o el modo oscuro?", also: "cambiar tema modo oscuro claro dark mode setPreset setMode useTheme", answer: "Con `useTheme()`: `setPreset` cambia el tema y `setMode` el modo claro, oscuro o el del sistema. Las clases del tema se ajustan solas.", route: { kind: "foundation", id: "themes", section: "uso" } },
  { id: "atajos", question: "¿Qué atajos de teclado hay?", also: "atajo shortcut cmd k ctrl k tecla teclado abrir buscador", answer: "⌘K (o Ctrl K) abre la búsqueda. Dentro, ↑ y ↓ mueven, Enter abre y Tab cambia de grupo. Para pintar una tecla se usa `Kbd`.", route: { kind: "component", id: "global-search", section: "foco" } },
  { id: "contraste", question: "¿Cuánto contraste mínimo necesita un texto?", also: "wcag legible accesibilidad ratio 4,5 3 aa color fondo", answer: "4,5 : 1 sobre su fondo, y 3 : 1 si es grande. Con las clases del tema ya se cumple; «Contraste», en Colores, lo mide en vivo.", route: { kind: "foundation", id: "colors", section: "contraste" } },
  { id: "nueva-pantalla", question: "¿Cómo empiezo una pantalla nueva?", also: "crear pagina modulo desde cero receta pasos comenzar", answer: "Busca primero la pieza en el sistema, arma la pantalla con ellas y corre `npm run check`. Las cinco reglas están en «Cómo usar Vaho».", route: { kind: "guide", id: "como-usar" } },
];
