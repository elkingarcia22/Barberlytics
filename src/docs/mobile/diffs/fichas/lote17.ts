import type { PieceSpecs } from "../spec";

/** tabs-nav, thema-mobile-tab-bar, thema-product-header, thema-tabs, confirm-dialog, drawer-section, drawer-shell, modal-shell, record-modal, side-panel-shell, template-catalog-drawer. */
export const SPECS_LOTE17: PieceSpecs = {
  "tabs-nav": {
    aspects: {
      medidas: {
        web: "Píldoras `rounded-full` de unos 32 px de alto con letra de 14, en una barra con 32 px de relleno a los lados.",
        app: "No hay pieza: usa `ThemaTabs`, con el segmentado de 36 pt visibles y blanco de 44, o la tira deslizable de 48.",
      },
      tocar: {
        web: "Clic o Intro en cada píldora. Con dedo no llega a 44 px: los botones no llevan `data-slot`.",
        app: "Tocar un segmento de `ThemaTabs` cambia la vista y vibra «selección».",
      },
      estados: {
        web: "Activa, rellena en primario, y encima con el fondo de acento.",
        app: "Los del segmentado del sistema: activa y pulsada. No hay «encima» porque el dedo no flota.",
      },
      disposicion: {
        web: "Una fila sin scroll; a 375 px las píldoras no caben y la fila desborda.",
        app: "El segmentado a lo ancho o, con más de cinco opciones, la tira que se desliza de lado.",
      },
      lector: {
        web: "Cada píldora es `button` con `aria-current=\"page\"`, que anuncia «página actual» aunque solo cambie la vista.",
        app: "`role=\"tab\"` con «seleccionada» y la posición, como «2 de 4».",
      },
      soloApp: {
        web: "No existe en la web: la pieza no cambia de forma según cuántas opciones lleve.",
        app: "El paso solo a tira deslizable con más de cinco opciones o con letra grande, que da `ThemaTabs`.",
      },
      soloWeb: {
        web: "La pieza entera, sin uso en ninguna pantalla del producto.",
        app: "No se construye: elegir una vista o un periodo ya lo resuelve `ThemaTabs`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un segmentado para vistas muy relacionadas, unos cinco segmentos en iPhone y del mismo ancho.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Pestañas de 48 dp con raya de 2 dp; deslizables con un mínimo de 72 dp por pestaña.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md" },
      { system: "Ant Design Mobile", how: "La píldora es solo otro estilo de pestañas (`CapsuleTabs`), con el mismo uso.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/capsule-tabs/index.en.md" },
      { system: "Polaris", how: "Una sola pieza de pestañas, con la variante «fitted» para dos o tres en columna estrecha.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/tabs.mdx" },
    ],
  },

  "thema-mobile-tab-bar": {
    aspects: {
      medidas: {
        web: "64 px más la zona segura, icono de 24 y etiqueta de 11. El aviso es un óvalo de 14 o un punto de 8.",
        app: "Lo que mide la barra del sistema. En Android, 64 dp con el indicador activo de 56 × 32 e icono de 24.",
      },
      tocar: {
        web: "Clic en la pestaña llama a `onItemSelect`; con teclado, Tab e Intro.",
        app: "Tocar cambia de pila. Tocar la activa vuelve a la raíz y sube arriba. Sin háptico propio.",
      },
      estados: {
        web: "Activa en primario, inactiva apagada, desactivada al 40 % y con aviso.",
        app: "Activa, inactiva y con aviso. No hay desactivada: Apple pide no apagar ni esconder pestañas.",
      },
      disposicion: {
        web: "Fija abajo bajo 1024 px, debajo del contenido, con hasta cinco pestañas a partes iguales.",
        app: "Flota sobre el contenido en iOS y va pegada abajo en Android. Cada rol ve sus cinco, con Clipper al centro y «Más» al final.",
      },
      lector: {
        web: "`nav` «Navegación principal» con `aria-current`. El `aria-label` del botón tapa el aviso.",
        app: "Se lee «Agenda, pestaña, 3 avisos, 1 de 5». El aviso se dice con palabras.",
      },
      soloApp: {
        web: "No existen en la web: la barra no se minimiza ni pasa a barra lateral.",
        app: "Minimizar al bajar en iOS 26, la barra lateral del iPad y volver a la raíz al tocar la activa.",
      },
      soloWeb: {
        web: "`disabled` por pestaña y `activeItemId` con `onItemSelect` para llevar la pestaña a mano.",
        app: "No existen en la app: la pestaña activa la lleva el router y ninguna se apaga.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La barra navega, no actúa; siempre visible salvo bajo un modal y sin pestañas apagadas.", url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars" },
      { system: "Material 3", how: "De tres a cinco destinos con icono y etiqueta; M3 Expressive baja el alto a 64 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md" },
      { system: "Ant Design Mobile", how: "Barra de abajo con aviso de número o punto y relleno para la zona segura.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tab-bar/index.en.md" },
    ],
  },

  "thema-product-header": {
    aspects: {
      medidas: {
        web: "64 px de alto, `rounded-xl` y 24 px de relleno; logo de 24 de alto y título de 20 en negrita.",
        app: "No hay pieza: la cabecera del sistema, con título grande que se pliega en iOS y barra pequeña en Android.",
      },
      tocar: {
        web: "La cabecera no se toca; solo lo que lleve en `children`.",
        app: "«Atrás» del sistema y las acciones de `Stack.Toolbar`, cada una con blanco de 44 pt.",
      },
      estados: {
        web: "Uno solo: fija, como tarjeta con borde y sombra.",
        app: "Título grande arriba y plegado al bajar. No hay tarjeta flotante.",
      },
      disposicion: {
        web: "Logo, raya, título y acciones en una fila; a 375 px no caben.",
        app: "Solo el título de la pantalla. La marca va en el arranque y en Cuenta.",
      },
      lector: {
        web: "`header` con un `h1`; el logo se lee como imagen.",
        app: "El título de la pantalla se lee como encabezado; la marca no se anuncia en cada pantalla.",
      },
      soloApp: {
        web: "No existe en la web: el título no se pliega al hacer scroll.",
        app: "El plegado del título con el scroll y el gesto de volver desde el borde.",
      },
      soloWeb: {
        web: "El logo junto al título y la cabecera como tarjeta con sombra.",
        app: "No existen en la app: Apple pide no titular con el nombre de la app.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El título dice dónde estás, en menos de 15 caracteres, y nunca es el nombre de la app.", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Material 3", how: "Barra superior pequeña o flexible con título y subtítulo, sin logo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Ant Design Mobile", how: "Barra de 45 px con «atrás», título y acciones a la derecha.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md" },
      { system: "Polaris", how: "La barra de arriba no navega: lleva búsqueda, la cuenta y el botón del menú en pantalla chica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/top-bar.mdx" },
    ],
  },

  "thema-tabs": {
    aspects: {
      medidas: {
        web: "Pista de 36 px en `view` y 40 en `page`, letra de 13 y aviso de 18. Con dedo, cada pestaña llega a 44.",
        app: "Segmentado de 36 pt visibles con blanco de 44. La tira deslizable mide 48, con letra de 17.",
      },
      tocar: {
        web: "Clic en la pestaña, o flechas del teclado para moverse entre ellas.",
        app: "Tocar cambia la vista y vibra «selección». En la tira se desliza de lado para ver las que no caben.",
      },
      estados: {
        web: "Activa, encima, foco, desactivada, con contador y con aviso de color (`badgeTone`).",
        app: "Activa, con contador y con punto de novedades. No hay «encima» ni aviso con número.",
      },
      disposicion: {
        web: "Rejilla a lo ancho, al texto (`fitContent`) o deslizable (`scrollable`). Bajo 1024 px pasa sola a deslizable y se desvanece por donde sigue.",
        app: "Lo decide la pieza: segmentado hasta cinco que quepan, y tira deslizable con más, con letra grande o con punto.",
      },
      lector: {
        web: "Radix da `tablist`, `tab` y `aria-selected`; el contador se lee junto al nombre.",
        app: "Se lee «Ventas, pestaña, seleccionada, 2 de 4». El punto se dice «hay novedades».",
      },
      soloApp: {
        web: "No existen en la web: la forma la elige quien la usa, con sus props.",
        app: "El paso automático a tira deslizable según el ancho y la letra, y el háptico al cambiar.",
      },
      soloWeb: {
        web: "`variant=\"page\"`, `icon`, `badgeTone`, `fitContent` y `scrollable`.",
        app: "No existen en la app: el segmentado no mezcla icono y texto y la forma se decide sola.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Unos cinco segmentos en iPhone, del mismo ancho, todo texto o todo icono.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Pestañas primarias y secundarias de 48 dp, fijas o deslizables, con aviso.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md" },
      { system: "Ant Design Mobile", how: "Raya de 2 px en primario; si no caben, la tira se desliza.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tabs/index.en.md" },
      { system: "Polaris", how: "«Fitted» solo para dos o tres pestañas en una columna estrecha.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/tabs.mdx" },
    ],
  },

  "confirm-dialog": {
    aspects: {
      medidas: {
        web: "Centrado de 320 px (384 desde 640), relleno de 24, `rounded-xl` y título de 16. Los botones llegan a 44 con dedo.",
        app: "Lo que mide la alerta del sistema. Vaho solo pone el título, el mensaje y el verbo del botón.",
      },
      tocar: {
        web: "Clic, Intro o Esc. Con `loading`, se queda abierto y el botón gira.",
        app: "Tocar un botón cierra al instante. Si es destructiva, vibra «aviso» al abrir.",
      },
      estados: {
        web: "Normal, aviso, destructiva, cargando, desactivada y a la espera del texto de `confirmationText`.",
        app: "Normal y destructiva. No hay cargando: el progreso se ve en la pantalla de atrás.",
      },
      disposicion: {
        web: "Centrado sobre un velo; dos botones iguales en una línea. Solo se apilan si el texto no cabe.",
        app: "Centrado, del sistema. Tres salidas pasan a la hoja de acciones y escribir el nombre, a una hoja.",
      },
      lector: {
        web: "`alertdialog` con su título y el foco dentro; con `confirmationText`, el foco va al campo.",
        app: "La alerta la anuncia el sistema y el botón dice su verbo, como «Borrar el gasto».",
      },
      soloApp: {
        web: "No existen en la web: el diálogo se abre con `open` y avisa con `onConfirm`.",
        app: "La promesa (`await confirm(...)`) que dice si confirmó, y el háptico de aviso.",
      },
      soloWeb: {
        web: "`loading`, `variant=\"warning\"`, `confirmationText`, `trigger` y el título en rojo.",
        app: "No existen en la alerta del sistema: no tiene giro, ni campo en Android, ni color en el título.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Hasta tres botones con verbo, «Cancelar» siempre y nada de alertas para lo que se deshace.", url: "https://developer.apple.com/design/human-interface-guidelines/alerts" },
      { system: "Apple HIG", how: "Varias salidas de una acción van en hoja de acciones, con «Cancelar» abajo.", url: "https://developer.apple.com/design/human-interface-guidelines/action-sheets" },
      { system: "Material 3", how: "El diálogo básico, centrado, es para alertas y confirmar, con los botones al final.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md" },
      { system: "Ant Design Mobile", how: "`Dialog.confirm` devuelve una promesa con lo que eligió, centrado y con botones a lo ancho.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dialog/index.en.md" },
    ],
  },

  "drawer-section": {
    aspects: {
      medidas: {
        web: "Tarjeta `rounded-2xl` con relleno de 14, chip de 32, título de 13,5 y ayuda de 12.",
        app: "Relleno de 16, chip de 36, título de 17 y ayuda de 15. La cabecera plegable mide 44 pt como mínimo.",
      },
      tocar: {
        web: "Clic, Intro o espacio en la cabecera abre y cierra la plegable.",
        app: "Tocar la cabecera abre y cierra con un fundido corto; la acción de la derecha tiene su propio blanco.",
      },
      estados: {
        web: "Fija, plegable abierta o cerrada, y con la cabecera pegada arriba (`stickyHeader`).",
        app: "Fija y plegable. No hay cabecera pegada: el contenido de una hoja del teléfono es corto.",
      },
      disposicion: {
        web: "Tarjetas apiladas en el cuerpo del cajón, con la acción a la derecha del título.",
        app: "Apiladas en una columna. Con letra grande, la acción baja bajo el título para no cortarse.",
      },
      lector: {
        web: "`section` con `h3`; la plegable es `role=\"button\"` con `aria-expanded`.",
        app: "El título se lee como encabezado; la plegable es botón con «expandido» o «contraído».",
      },
      soloApp: {
        web: "No existe en la web: la acción siempre se queda a la derecha del título.",
        app: "Que la acción baje bajo el título con letra grande.",
      },
      soloWeb: {
        web: "`stickyHeader` y `className` para que la tarjeta se lleve el alto sobrante del panel.",
        app: "No existen en la app: no hay cabecera pegada y el alto lo reparte la pantalla.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Listas agrupadas con encabezado de sección para ordenar contenido largo.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Tarjeta elevada, rellena o con borde de 1 dp, con esquina media.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Polaris", how: "La acción opcional arriba a la derecha y la tarjeta pierde esquinas en pantalla chica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx" },
      { system: "Ant Design Mobile", how: "Agrupar y esconder lo complejo para que la página quede ordenada.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/collapse/index.en.md" },
    ],
  },

  "drawer-shell": {
    aspects: {
      medidas: {
        web: "Cajón de 384 a 1280 px y equis de 28. En pantalla chica, hoja con esquinas de 16 y hasta el alto menos 64.",
        app: "Hoja del sistema con esquinas de 24 y asa. Los botones de la cabecera miden 44 pt.",
      },
      tocar: {
        web: "Equis, Esc o clic fuera. En pantalla chica, además, arrastrar la cabecera hacia abajo. Con `confirmDiscard`, pregunta.",
        app: "Arrastrar entre alturas y hacia abajo cierra. Con cambios, pregunta «¿Descartar cambios?» en una hoja de acciones.",
      },
      estados: {
        web: "Abierto, cargando con skeleton y no modal (`modal={false}`).",
        app: "Media altura, completa, cargando, con cambios sin guardar y con el teclado arriba.",
      },
      disposicion: {
        web: "A la derecha en escritorio y abajo bajo 1024 px. Allí el pie es una línea, con el principal a lo ancho, y sube con el teclado.",
        app: "Abajo. Para mirar, media y completa; para editar, solo completa, con el principal en el pie.",
      },
      lector: {
        web: "`dialog` con su título; el foco va a la hoja en pantalla chica. La equis dice «Cerrar».",
        app: "El título se anuncia al abrir. «Cancelar» o «Cerrar» con texto, a la izquierda en iOS.",
      },
      soloApp: {
        web: "No existen en la web: la hoja no tiene media altura ni URL propia.",
        app: "`detents`, `dirty`, una URL que abre la hoja desde un aviso y el gesto atrás de Android.",
      },
      soloWeb: {
        web: "`side`, `size`, `modal`, `overlayClassName`, `contentStyle` y `onInteractOutside`.",
        app: "No existen en la app: la hoja siempre sube desde abajo y siempre es modal.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Media altura y completa, asa que usa VoiceOver y deslizar para cerrar con aviso si hay cambios.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Apple HIG", how: "Tareas modales cortas, con un título que nombra la tarea y un solo camino.", url: "https://developer.apple.com/design/human-interface-guidelines/modality" },
      { system: "Material 3", how: "Hoja modal con media altura al 50 % y asa de 48 dp para TalkBack.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
      { system: "Polaris", how: "En pantalla chica la hoja entra desde abajo y en grande desde la derecha.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/sheet.mdx" },
    ],
  },

  "modal-shell": {
    aspects: {
      medidas: {
        web: "Centrado de 384 a 576 px. En pantalla chica, hoja a todo el ancho con esquinas de 16 y asa.",
        app: "Hoja con esquinas de 24 y la altura de su contenido. `full` ocupa la pantalla entera.",
      },
      tocar: {
        web: "Equis, Esc o clic fuera. En pantalla chica, arrastrar la cabecera hacia abajo. La hoja sube con el teclado.",
        app: "Deslizar abajo cierra. Con el teclado arriba, la hoja sube y el campo queda a la vista.",
      },
      estados: {
        web: "Centrado, hoja «fit» bajo 1024 px y pantalla completa con `size=\"full\"`.",
        app: "«Fit» y completa. Con letra grande, la hoja «fit» crece hasta completa y se desliza.",
      },
      disposicion: {
        web: "Botones en fila a la derecha del pie; en `full`, cabecera fija y cuerpo con su scroll.",
        app: "El principal a lo ancho en el pie, encima del teclado; lo secundario a la izquierda de la cabecera.",
      },
      lector: {
        web: "`dialog` con su título. La equis dice «Cerrar».",
        app: "Foco en el título al abrir; el primer campo se enfoca solo si la hoja es de escribir.",
      },
      soloApp: {
        web: "No existe en la web: el gesto atrás de Android sale de la página.",
        app: "El cierre con el gesto atrás de Android.",
      },
      soloWeb: {
        web: "`size`, `scroll` y la ranura de la barra flotante dentro de `full`.",
        app: "No existen en la app: la altura la pone el contenido y no hay barra flotante.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Hoja para pedir un dato o una tarea simple, con el tamaño justo de su contenido.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Apple HIG", how: "Pantalla completa para lo complejo y siempre una forma obvia de cerrar.", url: "https://developer.apple.com/design/human-interface-guidelines/modality" },
      { system: "Material 3", how: "Diálogo básico para lo corto y a pantalla completa para tareas de varios pasos.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md" },
      { system: "Polaris", how: "No más de dos botones abajo para no apretar la pantalla del móvil.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/modal.mdx" },
    ],
  },

  "record-modal": {
    aspects: {
      medidas: {
        web: "Modal a pantalla completa; flechas de 28 px (44 con dedo) y contador «3 de 40» de 12.",
        app: "Pantalla de la pila con dos botones de 44 pt en la cabecera, con chevrones arriba y abajo.",
      },
      tocar: {
        web: "Clic en las flechas, o ← y → del teclado fuera de un campo.",
        app: "Tocar las flechas cambia de registro sin animar la pila. Deslizar de lado no, porque choca con volver.",
      },
      estados: {
        web: "Primero y último con la flecha apagada, y cargando con el título «Cargando…».",
        app: "Primero y último, con su flecha apagada, y uno solo, sin flechas. No hay abierto ni cerrado: es una pantalla.",
      },
      disposicion: {
        web: "Modal sobre la lista; bajo 768 px la cabecera se apila en dos filas.",
        app: "Pantalla propia en la pila; volver deja la lista en el mismo sitio.",
      },
      lector: {
        web: "Flechas con `aria-label` y «3 de 40» en `aria-live=\"polite\"`.",
        app: "«Cliente siguiente», y al cambiar se anuncian el nombre y «4 de 40».",
      },
      soloApp: {
        web: "No existe en la web: cerrar es la equis, no un gesto.",
        app: "El gesto de volver a la lista, que se queda quieta donde estaba.",
      },
      soloWeb: {
        web: "Las teclas ← y → y la ranura de la barra flotante abajo del modal.",
        app: "No existen en la app: no hay teclado físico y las acciones van en la cabecera.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pantalla completa para contenido a fondo, sin jerarquías dentro del modal.", url: "https://developer.apple.com/design/human-interface-guidelines/modality" },
      { system: "Apple HIG", how: "La barra de arriba orienta y navega, con el «Atrás» estándar.", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Material 3", how: "El detalle es una pantalla con barra pequeña, título, «atrás» y acciones.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Ant Design Mobile", how: "Página de detalle con «atrás» a la izquierda y acciones a la derecha.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md" },
    ],
  },

  "side-panel-shell": {
    aspects: {
      medidas: {
        web: "De 400 a 460 px desde 1024, a 12 px del borde, `rounded-2xl`, equis de 28 y relleno de 20.",
        app: "La pantalla entera, con la cabecera del sistema y el botón principal de 48 pt en el pie.",
      },
      tocar: {
        web: "Equis o Esc cierra; la página de atrás se sigue usando con el panel abierto.",
        app: "«Atrás» o el gesto desde el borde vuelve a la agenda.",
      },
      estados: {
        web: "Cerrado, abierto al lado, cargando con skeleton y la hoja de abajo bajo 1024 px.",
        app: "Cargando, cita cambiada por otra persona y sin conexión. No hay «al lado».",
      },
      disposicion: {
        web: "Columna a la derecha que estrecha la página; bajo 1024 px, hoja, o pantalla con `compactAs=\"page\"`.",
        app: "Pantalla propia en la pila. Cada página interna, como reagendar o enviar el recibo, es otra pantalla.",
      },
      lector: {
        web: "`complementary` con el título como nombre; el foco entra al panel al abrir.",
        app: "El título es el cliente y la hora; «Atrás» es el estándar del sistema.",
      },
      soloApp: {
        web: "No existe en la web: las páginas internas cambian dentro del mismo panel.",
        app: "Las páginas internas como pantallas de la pila, cada una con su gesto de volver.",
      },
      soloWeb: {
        web: "Trabajar la agenda con el panel abierto y la animación que empuja la página.",
        app: "No existe en el teléfono: no hay ancho para dos columnas.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La hoja puede ser no modal para trabajar lo de atrás; una sola a la vez.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Apple HIG", how: "Si la tarea modal tiene subvistas, un solo camino por ellas.", url: "https://developer.apple.com/design/human-interface-guidelines/modality" },
      { system: "Material 3", how: "La hoja lateral estándar convive con la vista y la modal va sobre un velo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/SideSheet.md" },
      { system: "Material 3", how: "La hoja de abajo estándar deja ver y usar la pantalla principal a la vez.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
    ],
  },

  "template-catalog-drawer": {
    aspects: {
      medidas: {
        web: "Cajón de 1152 px, buscador de 280, escenario de 188 en la recomendada y rejilla de hasta cuatro columnas.",
        app: "Buscador de 44 pt, tarjetas de 240 de ancho por 72 de alto y botón «Usar esta plantilla» de 52.",
      },
      tocar: {
        web: "Clic en una tarjeta abre su ficha en el mismo cajón; «Atrás» vuelve a la galería.",
        app: "Tocar una tarjeta abre su ficha con `push`. Los estantes se deslizan de lado.",
      },
      estados: {
        web: "Galería en tarjetas o filas, buscando, sin resultados y ficha de una plantilla.",
        app: "Galería, buscando, sin resultados, cargando y ficha. No hay vista de filas: solo una forma.",
      },
      disposicion: {
        web: "Rejilla por estantes con la recomendada arriba, todo dentro del cajón.",
        app: "Pantalla modal a altura completa: la recomendada a lo ancho y un estante con scroll de lado por sección.",
      },
      lector: {
        web: "Cada estante es `section` con su título; el buscador lleva `aria-label`.",
        app: "Cada tarjeta se lee de una vez, con nombre y lo que trae. Cada estante es encabezado.",
      },
      soloApp: {
        web: "No existe en la web: la ficha cambia dentro del mismo cajón.",
        app: "La ficha como pantalla de la pila, con «Atrás» y su gesto.",
      },
      soloWeb: {
        web: "El segmentado de tarjetas o filas y la rejilla de cuatro columnas.",
        app: "No existen en la app: en una columna estrecha basta una sola forma.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Fila horizontal o rejilla para elegir por imagen; para texto, una lista.", url: "https://developer.apple.com/design/human-interface-guidelines/collections" },
      { system: "Apple HIG", how: "Si la tarea modal tiene subvistas, un solo camino y nada que parezca cerrar.", url: "https://developer.apple.com/design/human-interface-guidelines/modality" },
      { system: "Material 3", how: "Diálogo a pantalla completa para tareas de varios pasos.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md" },
      { system: "Ant Design Mobile", how: "Panel que sube desde abajo para elegir, con cierre al deslizar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popup/index.en.md" },
    ],
  },
};
