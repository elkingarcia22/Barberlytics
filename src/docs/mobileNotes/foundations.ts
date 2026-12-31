import type { PageMobileNotes } from "./types";

/** Los fundamentos. `mobile` y `gestures` no están: hablan de móvil enteros. */
export const FOUNDATION_NOTES: Readonly<Record<string, PageMobileNotes>> = {
  vaho: {
    lead: "Es el mismo sistema: la app lee los tokens de la web y no guarda una copia.",
    items: [
      { id: "fuente", title: "Una sola fuente", web: "Colores, radios, espacios y tiempos viven en `src/styles/tokens.css`.", app: "Lee esos mismos archivos y los convierte a puntos. Si cambias un tema, cambia en las dos.", piece: "button", scene: "tipos.default" },
      { id: "piezas", title: "Las piezas se reescriben", web: "React con Radix y Tailwind.", app: "React Native con Expo, con los mismos nombres y casi las mismas props.", piece: "card", scene: "tipos.metric" },
      { id: "simbolo", title: "El símbolo de Vaho", web: "Abre esta documentación y no sale en el producto.", app: "Tampoco sale: la app lleva la marca de Barberlytics.", piece: "barberlytics-logo", scene: "tipos.barberlytics-logo-wordmark" },
    ],
  },
  brand: {
    lead: "La marca vive en el icono, en la pantalla de inicio y en las portadas; nunca detrás de los datos.",
    items: [
      { id: "icono", title: "Icono y pantalla de inicio", web: "El favicon y la portada de entrada.", app: "Un icono con fondo `#0C5BEF` y la misma tinta en la pantalla de inicio. Android tiene además una versión de un solo color.", piece: "barberlytics-logo", scene: "casos.mark" },
      { id: "logo", title: "El logo en movimiento", web: "Se dibuja al entrar.", app: "Se dibuja una vez al abrir. Con «Reducir movimiento», sale quieto.", piece: "logo-motion", scene: "casos.loading-screen" },
      { id: "atmosfera", title: "La atmósfera", web: "Halo en todas las páginas; cabello, poste y tijeras en portadas.", app: "Halo, grano y vapor solo en portadas y vacíos. En la agenda y en las listas no hay.", piece: "halo", scene: "tipos.title" },
      { id: "celebrar", title: "Celebrar", web: "La ráfaga de cabello al terminar una reserva.", app: "La misma ráfaga, acompañada de la vibración de «éxito».", piece: "hair-burst", scene: "tipos.rain" },
    ],
  },
  themes: {
    lead: "Los mismos temas, con el modo claro u oscuro del teléfono por defecto.",
    items: [
      { id: "mismos", title: "Los mismos temas", web: "Diez temas y «Personalizado», en Personalización.", app: "Los mismos diez y el de la barbería. El primario tiñe también los controles del sistema.", piece: "switch", scene: "casos.labelled" },
      { id: "modo", title: "Claro y oscuro", web: "Lo cambias con el botón de la cabecera.", app: "Sigue al teléfono. Si la persona cambia el modo del sistema, la app cambia con él.", piece: "card", scene: "tipos.action" },
      { id: "forma", title: "Esquinas y densidad", web: "Cambian al momento en toda la página.", app: "Usan la misma escala. Los blancos del dedo no bajan de 44 aunque la densidad sea compacta.", piece: "input", scene: "tipos.text" },
    ],
  },
  colors: {
    lead: "Los mismos nombres de color; cambia dónde se ven: al aire libre, con brillo bajo y sin puntero encima.",
    items: [
      { id: "nombres", title: "Los mismos nombres", web: "`bg-primary`, `text-text-secondary`, `border-border`.", app: "Las mismas clases. Para una gráfica o una barra del sistema, `theme.colors.primary`.", piece: "badge", scene: "tipos.positive" },
      { id: "encima", title: "Sin color al pasar", web: "`hover:` avisa de que algo se puede tocar.", app: "No hay puntero: el color cambia al pulsar. En Android es una onda con el 10 % del color del texto.", piece: "button", scene: "tipos.default" },
      { id: "foco", title: "El foco", web: "Un anillo de color alrededor.", app: "En un campo, el borde pasa de 1 a 2 puntos. El anillo del lector lo pinta el teléfono.", piece: "input", scene: "estados.filled" },
      { id: "rellenos", title: "Los rellenos suaves", web: "`bg-muted` vive dentro de tarjetas: basta un matiz.", app: "Va directo sobre el fondo de la pantalla. La app lo sube hasta que se note en los diez temas, en claro y en oscuro.", piece: "button", scene: "tipos.secondary" },
      { id: "estado", title: "El texto de estado", web: "El verde, el naranja y el rojo van casi siempre dentro de una insignia.", app: "Un texto suelto usa `success-text`, `warning-text` o `destructive-text`, nunca el color de relleno: al sol no se lee.", piece: "text", scene: "casos.tones" },
      { id: "sistema", title: "Lo que pinta el sistema", web: "No aplica: en la web todo lo pinta Vaho.", app: "Interruptores, fechas y pestañas toman el primario del tema, no el azul de iPhone.", piece: "switch", scene: "estados.on" },
    ],
  },
  typography: {
    lead: "El cuerpo sube de 14 a 17 y todo crece con la letra que eligió la persona.",
    items: [
      { id: "escala", title: "Una escala más grande", web: "Cuerpo de 14, detalle de 12 y título de página de 24.", app: "Cuerpo de 17, detalle de 13 y título grande de 34 que baja a 17 al desplazarte.", piece: "text", stage: "letra.escala" },
      { id: "letra-grande", title: "Letra grande", web: "Crece con el zoom del navegador.", app: "Sigue el tamaño del teléfono. Los títulos tienen tope; el cuerpo, no.", piece: "heading", stage: "letra.grande" },
      { id: "cortar", title: "Lo que se corta", web: "Una línea con «…» y el texto entero al pasar el puntero.", app: "Con letra grande pasa a dos líneas: no hay dónde pasar el puntero.", piece: "list-item", stage: "letra.cortar" },
      { id: "campos", title: "Letra de los campos", web: "16 px por debajo de 1024 px, para que Safari no haga zoom.", app: "17, igual que el cuerpo.", piece: "input", scene: "tipos.text" },
      { id: "negrita", title: "Texto en negrita", web: "No aplica: el navegador no tiene ese ajuste.", app: "Si está activo en iPhone, cada texto sube un peso.", piece: "text", stage: "letra.negrita" },
    ],
  },
  radius: {
    lead: "La misma escala, un paso más redonda en lo que se toca; la sombra casi desaparece.",
    items: [
      { id: "tocar", title: "Lo que se toca", web: "Botón con `rounded-lg` y campo con `rounded-md`.", app: "Botón y campo con `rounded-xl`: son más altos y piden más curva.", piece: "button", stage: "radio.tocar" },
      { id: "listas", title: "Listas", web: "La tabla va dentro de una tarjeta.", app: "Cada registro es una tarjeta `rounded-2xl`; las opciones comparten un bloque con esa misma esquina.", piece: "table-shell", stage: "radio.listas" },
      { id: "hojas", title: "Hojas", web: "Ventana con radio de 12.", app: "La hoja lleva 24 arriba y va pegada abajo.", piece: "bottom-sheet", stage: "radio.hojas" },
      { id: "sombras", title: "Sombras", web: "Tres niveles de elevación.", app: "La superficie y el borde separan. Solo levanta sombra lo que llevas en el dedo.", piece: "sortable", stage: "radio.sombras" },
    ],
  },
  spacing: {
    lead: "Un solo margen de 16, registros en tarjetas y 44 puntos para cada cosa que se toca.",
    items: [
      { id: "margen", title: "El margen", web: "24 px y un ancho máximo según la página.", app: "16 puntos a cada lado y una sola columna. Lo pone la pantalla con `px-page`; una pieza nunca trae el suyo.", piece: "card", stage: "espacio.margen" },
      { id: "listas", title: "Opciones en un bloque", web: "Bajo 1024 px, el mismo bloque que en la app.", app: "Menús, ajustes y selectores: un bloque con borde y margen de 16. Lo que se abre, como un cliente o una cuenta, va en su tarjeta.", piece: "list-item", stage: "espacio.listas" },
      { id: "bloque-vivo", title: "El bloque, con la pieza", web: "`ListItemGroup` pone el borde. Con `records`, y en `DataListBlock`, cada fila es su tarjeta.", app: "`ListSection` junta las filas. Con `records`, y en `DataList`, cada una es su tarjeta.", piece: "list-item", scene: "tipos.group" },
      { id: "linea", title: "Todo empieza en la misma línea", web: "Título, buscador y bloque comparten el borde izquierdo.", app: "El título de una sección se alinea con el texto de sus filas (`px-card`), no con el borde del bloque.", piece: "table-shell", scene: "tipos.footer" },
      { id: "tacto", title: "El blanco del dedo", web: "Con dedo, 44 × 44 px invisibles alrededor de lo pequeño.", app: "44 en iPhone y 48 en Android. Lo que mide menos se completa con `hitSlop`.", piece: "button", stage: "espacio.tacto" },
      { id: "filas", title: "El alto de una fila", web: "Fila de tabla de unos 40 px.", app: "56 puntos con dos líneas; 44 si es compacta.", piece: "list-item", stage: "espacio.filas" },
      { id: "cede", title: "Quién cede en una fila", web: "El nombre va en una línea; el estado y la cifra, a la derecha.", app: "El nombre ocupa hasta dos líneas y solo comparte la suya con la cifra. El estado baja con el detalle, que es lo único que se corta.", piece: "list-item", scene: "casos.actions" },
      { id: "bordes", title: "Los bordes del teléfono", web: "`env(safe-area-inset-bottom)` en lo que va pegado abajo.", app: "El área segura deja libre la cámara y la barra de inicio. Lo tuyo nunca pasa por debajo.", piece: "keyboard-footer", stage: "espacio.bordes" },
    ],
  },
  icons: {
    lead: "El mismo registro y el mismo trazo; las barras del sistema usan los suyos.",
    items: [
      { id: "registro", title: "El mismo registro", web: '`<ThemaIcon name="calendar" />`', app: "El mismo componente y los mismos nombres. Un icono nuevo aparece en las dos.", piece: "thema-icon", scene: "ejemplos.tones" },
      { id: "barras", title: "Las pestañas de abajo", web: "Iconos del registro.", app: "Símbolos del sistema: SF Symbols en iPhone y Material Symbols en Android.", piece: "thema-mobile-tab-bar", scene: "casos.basic" },
      { id: "menus", title: "Los menús", web: "Cada opción puede llevar icono.", app: "Van sin icono: el sistema pide los suyos y no hay uno para cada concepto.", piece: "dropdown-menu", scene: "casos.account" },
      { id: "tacto-icono", title: "Un icono que se toca", web: "Botón de 32 px con nombre al pasar el puntero.", app: "Blanco de 44 y `label` obligatorio: el lector lo dice y nadie más lo ve.", piece: "rail-button", scene: "tipos.icon" },
    ],
  },
  language: {
    lead: "La app está en español; el sistema pinta fechas y botones en el idioma del teléfono.",
    items: [
      { id: "hoy", title: "Hoy", web: "Español e inglés, con el selector de la cabecera.", app: "Todo en español hasta que lea los textos de la web. Así no se mezclan dos idiomas en una pantalla.", piece: "list-item", scene: "tipos.clickable" },
      { id: "sistema", title: "Lo que escribe el sistema", web: "Lo pone el navegador: el calendario de una fecha, por ejemplo.", app: "El selector de fecha, la hoja de compartir y los permisos salen en el idioma del teléfono.", piece: "date-picker", scene: "casos.basic" },
      { id: "largo", title: "Textos más largos", web: "El inglés suele ocupar menos.", app: "En 375 puntos se nota: las pestañas que no caben pasan a una tira que se desliza.", piece: "thema-tabs", scene: "tipos.view" },
    ],
  },
  voice: {
    lead: "La misma voz con menos sitio: una acción a la vista y el motivo siempre escrito.",
    items: [
      { id: "titulo-hoja", title: "El título de una hoja", web: "Título y descripción.", app: "Solo el título, con lo que se va a hacer: «Cobrar cita».", piece: "bottom-sheet", webPiece: "modal-shell" },
      { id: "permisos", title: "Pedir un permiso", web: "El navegador pregunta sin contexto.", app: "Primero una pantalla que dice para qué; después, la pregunta del sistema.", piece: "notification-prompt" },
      { id: "ayuda", title: "La ayuda", web: "Un texto que sale al pasar el puntero.", app: "Se escribe en la pantalla o sale en una alerta al tocar: no hay dónde pasar el puntero.", piece: "metric-card", scene: "tipos.plain" },
      { id: "lector", title: "Lo que oye el lector", web: "Rol y nombre: «Cobrar, botón».", app: "La fila entera en una frase: «Carlos Pérez, 10:30, Corte». Sus acciones, aparte.", piece: "swipe-row", stage: "voz.lector" },
    ],
  },
  motion: {
    lead: "Los tiempos son los mismos; lo que arrastras deja de tener duración y sigue al dedo.",
    items: [
      { id: "dedo", title: "Seguir al dedo", web: "Casi todo empieza con un clic y dura lo suyo.", app: "Mientras hay dedo, la pieza va pegada a él. Al soltarla, un resorte la lleva a su sitio.", piece: "swipe-row", stage: "movimiento.dedo" },
      { id: "entrada", title: "La entrada", web: "Una cascada cada 90 ms en toda pantalla nueva.", app: "Hasta cinco bloques de portada, cada 40 ms y una vez. Las filas de una lista no entran.", piece: "enter", stage: "movimiento.entrada" },
      { id: "pantallas", title: "Entre pantallas", web: "La página cambia y su contenido entra. Bajo 1024 px, igual que en la app.", app: "Lo mueve el sistema: de lado si bajas un nivel, desde abajo si es una hoja.", piece: "bottom-sheet", stage: "movimiento.pantallas" },
      { id: "carga", title: "La carga", web: "Un barrido de luz sobre el hueco.", app: "Un latido suave cada 900 ms.", piece: "skeleton", stage: "movimiento.carga" },
      { id: "menos", title: "Reducir movimiento", web: "`prefers-reduced-motion`.", app: "El ajuste del teléfono. El gesto sigue funcionando; se va el recorrido.", piece: "progress-ring", stage: "movimiento.menos" },
    ],
  },
  cursors: {
    lead: "En un teléfono no hay puntero: lo que decía el cursor lo dice la forma, el color o la vibración.",
    items: [
      { id: "tocable", title: "Esto se puede tocar", web: "La mano con el dedo.", app: "La flecha al final de la fila, el color del texto y el cambio al pulsar.", piece: "nav-row", stage: "puntero.tocable" },
      { id: "arrastrable", title: "Esto se arrastra", web: "La mano abierta.", app: "Un asa a la vista. Al tomarla, la fila se levanta y vibra.", piece: "sortable", stage: "puntero.arrastrable" },
      { id: "agendar", title: "Agendar en un hueco", web: "La mano con el dedo, y el hueco se ilumina.", app: "Tocar el hueco. Las horas libres se ven sin buscar con el puntero.", piece: "resource-day-grid", stage: "puntero.agendar" },
      { id: "externo", title: "Con ratón o trackpad", web: "Los punteros de siempre.", app: "En un iPad con trackpad, el sistema pone el suyo.", stage: "puntero.externo" },
    ],
  },
};
