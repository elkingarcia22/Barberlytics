import type { PieceSpecs } from "../spec";

/** rotating-seal, tilt, vapor, vignette, action-footer, dashboard-section, detail-drawer, filter-tiles, form-drawer, metric-row, module-shell. Investigación en `docs/movil/piezas/<id>.md`. */
export const SPECS_LOTE06: PieceSpecs = {
  "rotating-seal": {
    aspects: {
      medidas: {
        web: "Sello de 128 px por defecto (`size`), texto de unos 8 px en el anillo y la flecha en un círculo del 46 %. No tiene área táctil.",
        app: "No existe en la app: la marca es el `BarberlyticsLogo` quieto del inicio de sesión, sin área táctil.",
      },
      tocar: {
        web: "No responde al puntero ni al teclado: es decorativo.",
        app: "No aplica: el logo de la app no se pulsa.",
      },
      estados: {
        web: "Girando (28 s el anillo, 44 s la corona, latido de 2,1 s) y quieto con «reducir movimiento».",
        app: "El logo solo cambia entre claro y oscuro; no gira nunca.",
      },
      disposicion: {
        web: "Junto al titular de una portada de la landing o de la doc.",
        app: "El logo va centrado sobre el formulario de entrada.",
      },
      lector: {
        web: "Es `aria-hidden`: el texto del anillo tiene que estar también como contenido.",
        app: "El logo se lee una vez como imagen: «Barberlytics».",
      },
      soloApp: {
        web: "No aplica: la web no tiene nada que la app sume a la marca.",
        app: "Nada propio: no hay pieza, se usa el logo que ya existe.",
      },
      soloWeb: {
        web: "El sello entero: el texto en anillo, la corona de marcas y el latido.",
        app: "No existe en la app: un texto que gira no se lee en un teléfono y Apple cuenta el giro como disparador de mareo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La marca cede ante el contenido; el logo no se repite por la app.", url: "https://developer.apple.com/design/human-interface-guidelines/branding" },
      { system: "Apple App Store", how: "El giro y el movimiento continuo son disparadores; lo decorativo se para con «Reducir movimiento».", url: "https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria" },
      { system: "Apple HIG", how: "No añadir movimiento por añadirlo y evitar objetos que oscilen sin parar.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" },
      { system: "web.dev", how: "Lo que se mueve solo más de 5 s necesita pausa (WCAG 2.2.2).", url: "https://web.dev/learn/accessibility/motion" },
    ],
  },

  tilt: {
    aspects: {
      medidas: {
        web: "Mide lo que la tarjeta que envuelve, con 6° de tope por eje y perspectiva de 1100 px.",
        app: "No existe en la app: la `Card` con `onPress` se pulsa entera y el blanco es toda la tarjeta.",
      },
      tocar: {
        web: "Sigue al ratón y vuelve en 160 ms al salir. Con dedo o con teclado no hace nada.",
        app: "Pulsar oscurece el fondo de la tarjeta; no se inclina ni vibra.",
      },
      estados: {
        web: "Quieta, inclinada y volviendo. Con «reducir movimiento» o sin puntero fino, siempre quieta.",
        app: "Reposo y pulsada, los de `Card`.",
      },
      disposicion: {
        web: "Envuelve una sola tarjeta o un panel de la landing.",
        app: "La tarjeta va directa en su lista o rejilla, sin envoltorio.",
      },
      lector: {
        web: "No cambia nada para el lector: es un `div`.",
        app: "Se lee lo que diga la tarjeta, como `button` si se pulsa.",
      },
      soloApp: {
        web: "No aplica: la web no tiene pulsado propio en esta pieza.",
        app: "Nada propio: el pulsado ya viene en `Card`.",
      },
      soloWeb: {
        web: "La inclinación hacia el puntero con `maxDegrees`.",
        app: "No existe en la app: sin puntero no hay a qué seguir, y con el giroscopio sería paralaje.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El efecto cambia según cómo se interactúa y no se añade a interacciones frecuentes.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" },
      { system: "Apple HIG", how: "Con «Reducir movimiento», no animar cambios de profundidad en el eje z.", url: "https://developer.apple.com/design/human-interface-guidelines/accessibility" },
      { system: "Apple App Store", how: "El paralaje y la profundidad simulada se apagan o se cambian.", url: "https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria" },
      { system: "Material 3", how: "La tarjeta responde al toque con el ripple, no con una inclinación.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
    ],
  },

  vapor: {
    aspects: {
      medidas: {
        web: "Un `canvas` a todo el contenedor, a 1,25 de densidad y 30 cuadros por defecto.",
        app: "Toda la pantalla de entrada: cuatro nubes de degradado en SVG, quietas.",
      },
      tocar: {
        web: "El cursor remueve el humo; la forma `hair` suelta cabello al moverlo.",
        app: "El dedo no lo remueve y no vibra: es fondo.",
      },
      estados: {
        web: "Animado, un cuadro quieto con «reducir movimiento», parado fuera de pantalla y degradado sin WebGL.",
        app: "Uno, quieto. Apagado con «Aumentar contraste» o «Reducir transparencia».",
      },
      disposicion: {
        web: "Detrás de `AdminShell` y de las portadas, con diez formas (`shape`).",
        app: "Solo detrás del formulario de entrada; ninguna pantalla de producto lo lleva.",
      },
      lector: {
        web: "Es `aria-hidden`.",
        app: "Queda fuera del árbol de accesibilidad.",
      },
      soloApp: {
        web: "No existe en la web: el navegador no avisa del modo de bajo consumo.",
        app: "Se apaga con los ajustes de contraste y transparencia del sistema.",
      },
      soloWeb: {
        web: "Nueve formas más, `maxDpr`, `fps` y el humo que sigue al cursor.",
        app: "No existen en la app: el vapor no va detrás de las pantallas de trabajo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Movimiento con propósito y opción de ahorrar batería y rendimiento.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" },
      { system: "Apple App Store", how: "El movimiento decorativo continuo se para del todo con «Reducir movimiento».", url: "https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria" },
      { system: "Apple HIG", how: "La bienvenida puede llevar la marca; en el resto, la marca cede ante el contenido.", url: "https://developer.apple.com/design/human-interface-guidelines/branding" },
      { system: "Skia", how: "SkSL es casi GLSL, con coordenadas locales y color premultiplicado: el shader se porta, no se copia.", url: "https://skia.org/docs/user/sksl/" },
    ],
  },

  vignette: {
    aspects: {
      medidas: {
        web: "El contenedor o el viewport entero, con un óvalo de 120 × 95 % centrado al 38 % de alto.",
        app: "Toda la pantalla de entrada, detrás del área segura, con el mismo óvalo en `RadialGradient`.",
      },
      tocar: {
        web: "`pointer-events: none`: el clic pasa a lo de debajo.",
        app: "`pointerEvents=\"none\"`: el toque pasa al formulario.",
      },
      estados: {
        web: "Claro (velo del primario al 12 %) y oscuro (sombra del 50 % en el borde).",
        app: "Claro, oscuro y apagada con «Aumentar contraste».",
      },
      disposicion: {
        web: "Una vez, sobre el fondo de la página o de una portada; nunca sobre una tarjeta.",
        app: "Una capa absoluta bajo el formulario del inicio de sesión, y en ninguna otra pantalla.",
      },
      lector: {
        web: "Es `aria-hidden`.",
        app: "Queda fuera del árbol de accesibilidad.",
      },
      soloApp: {
        web: "No existe en la web: se pinta igual con cualquier ajuste de contraste.",
        app: "Se apaga con «Aumentar contraste», porque oscurece los bordes de la pantalla.",
      },
      soloWeb: {
        web: "`scope` para fijarla al contenedor o al viewport.",
        app: "No existe en la app: siempre cubre la pantalla entera.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Los fondos cambian con «Reducir transparencia» y «Aumentar contraste».", url: "https://developer.apple.com/design/human-interface-guidelines/materials" },
      { system: "Apple HIG", how: "La marca va de forma discreta y cede ante el contenido.", url: "https://developer.apple.com/design/human-interface-guidelines/branding" },
      { system: "Apple HIG", how: "Lo decorativo no puede restar contraste con ningún ajuste.", url: "https://developer.apple.com/design/human-interface-guidelines/accessibility" },
      { system: "react-native-svg", how: "`RadialGradient` con `rx`, `ry` y `stopOpacity` da la misma viñeta sin Skia.", url: "https://github.com/software-mansion/react-native-svg/blob/main/USAGE.md" },
    ],
  },

  "action-footer": {
    aspects: {
      medidas: {
        web: "Botones de 32 px (36 a lo ancho), 8 px entre ellos y «⋮» de 32. Con dedo, cada uno se toca en 44.",
        app: "Botones de 44 pt (48 dp en Android) a lo ancho, letra de 17 y «⋯» de 44.",
      },
      tocar: {
        web: "Clic o Intro. El «⋮» abre un menú desplegable que se recorre con flechas.",
        app: "Pulsar. El «⋯» abre el menú del sistema en iOS y la hoja de acciones en Android; el resultado vibra.",
      },
      estados: {
        web: "Normal, desactivada y en curso (`busy`): ninguna responde.",
        app: "Normal, desactivada y en curso con giro en la principal. Con letra grande, los botones se apilan.",
      },
      disposicion: {
        web: "En fila: la principal al final, hasta tres a la vista y el «⋮» al principio. Bajo 1024 px, una sola línea que sube con el teclado.",
        app: "La principal a lo ancho, una secundaria y el «⋯». Sube sobre el teclado con `KeyboardFooter`.",
      },
      lector: {
        web: "Botones con su texto; el «⋮» lleva `aria-label` («Más acciones»).",
        app: "Orden principal, secundaria, «⋯». La destructiva dice su verbo y va en rojo en la hoja.",
      },
      soloApp: {
        web: "No existe en la web: el navegador no vibra.",
        app: "La vibración de éxito o de error.",
      },
      soloWeb: {
        web: "`layout` (`end` o `stretch`) y la tercera acción a la vista.",
        app: "No existen en la app: el pie siempre va a lo ancho y `maxVisible` es 2.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Elecciones de una acción ya empezada en hoja de acciones; la destructiva arriba y «Cancelar» abajo.", url: "https://developer.apple.com/design/human-interface-guidelines/action-sheets" },
      { system: "Apple HIG", how: "Una sola acción principal; lo menos importante en el menú «Más».", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Material 3", how: "La hoja modal se cierra al tocar fuera o al arrastrar; asa de 48 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
      { system: "Ant Design Mobile", how: "Acciones en rojo (`danger`) o en negrita, con cancelar y área segura.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md" },
    ],
  },

  "dashboard-section": {
    aspects: {
      medidas: {
        web: "Título de 18 px, descripción de 14 y 12 px hasta las tarjetas. La sección no se toca.",
        app: "Título de 20 pt, descripción de 15 y 12 pt hasta las tarjetas. Lo tocable son sus tarjetas.",
      },
      tocar: {
        web: "La sección no responde: solo sus `actions` y sus tarjetas.",
        app: "Tampoco responde: solo su acción y sus tarjetas.",
      },
      estados: {
        web: "Cargando con siluetas, que se anuncia una vez, y con datos.",
        app: "Cargando, con datos, vacío con su motivo y sin conexión con «Cifras de hace 2 h».",
      },
      disposicion: {
        web: "Rejilla de 12 columnas desde `lg`; una columna debajo.",
        app: "Una columna con cada gráfica a lo ancho; dos en iPad. La acción va a la derecha del título.",
      },
      lector: {
        web: "`section` con `aria-label`; el título es un encabezado de la página.",
        app: "El título es encabezado y el rotor de VoiceOver salta de sección en sección.",
      },
      soloApp: {
        web: "No existen en la web: cada tarjeta dice por su cuenta que está vacía o vieja.",
        app: "`staleLabel` y `emptyLabel`, que lo dicen una vez para toda la sección.",
      },
      soloWeb: {
        web: "`id` con ancla en la URL y varios controles en `actions`.",
        app: "No existen en la app: no hay anclas (`sectionId` marca el sitio) y `action` admite un solo control.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un titular resume lo esencial antes del detalle; las gráficas del mismo dato se parecen.", url: "https://developer.apple.com/design/human-interface-guidelines/charting-data" },
      { system: "Material 3", how: "En el teléfono, tarjetas con 8 dp de margen; agrupa la tarjeta, no la sección.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Polaris", how: "Las columnas iguales y las de 2/3 + 1/3 se apilan en pantalla chica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/layout.mdx" },
    ],
  },

  "detail-drawer": {
    aspects: {
      medidas: {
        web: "Cajón de 512 px a todo el alto. Cuatro cifras de 14 px con etiqueta de 12 y botón de 32 al pie.",
        app: "La pantalla entera, con la cabecera del sistema, filas de 56 pt y botón de 44 al pie.",
      },
      tocar: {
        web: "Se cierra con la equis, Esc o un clic fuera. Las pestañas se recorren con flechas.",
        app: "«Atrás» o el gesto desde el borde vuelve. Cambiar de pestaña vibra suave.",
      },
      estados: {
        web: "Cargando, vacío, con pestañas y con subpágina.",
        app: "Los mismos.",
      },
      disposicion: {
        web: "Cajón a la derecha; bajo 1024 px, pantalla con «Volver». El botón al pie con el «⋮» al lado.",
        app: "Pantalla de la pila. La subpágina cambia su contenido y el «⋯» va arriba.",
      },
      lector: {
        web: "Diálogo con su título y el foco atrapado dentro.",
        app: "El título se anuncia al abrir y la cifra se lee entera, con su tendencia y si es buena o mala.",
      },
      soloApp: {
        web: "No existe en la web: la gráfica grande la pasa quien lo usa como hijo.",
        app: "`chart`, la gráfica en grande debajo de la cifra.",
      },
      soloWeb: {
        web: "`open` y `onClose` para abrirlo y cerrarlo desde la pantalla.",
        app: "No existen en la app: la abre la función que devuelve `useDetailDrawer` y se cierra con «Atrás».",
      },
    },
    references: [
      { system: "Apple HIG", how: "Alturas media y grande, asa si cambia de altura y una sola hoja a la vez.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Apple HIG", how: "La gráfica pequeña lleva a la grande con el mismo estilo, como Salud.", url: "https://developer.apple.com/design/human-interface-guidelines/charting-data" },
      { system: "Material 3", how: "Estados contraída, media y expandida; el asa de 48 dp funciona con TalkBack.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
      { system: "Ant Design Mobile", how: "Panel con alturas fijas (`anchors`) que se arrastra entre ellas.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/floating-panel/index.en.md" },
    ],
  },

  "filter-tiles": {
    aspects: {
      medidas: {
        web: "Fichas de unos 44 px de alto y 176 de ancho en el celular, letra de 14 y `rounded-xl`.",
        app: "Chips de 32 pt de alto, tan anchos como su texto, redondos y con toque de 44.",
      },
      tocar: {
        web: "Clic, o flechas del teclado dentro del grupo. No vibra.",
        app: "Pulsar elige el chip con vibración de selección.",
      },
      estados: {
        web: "Elegida, sin elegir y cargando con el nombre conocido y la cuenta en silueta.",
        app: "Elegido, sin elegir y cargando con cuatro chips sin nombre.",
      },
      disposicion: {
        web: "Fila deslizable en el celular y rejilla de 3 a 6 desde `sm`, con el título encima.",
        app: "Una fila con scroll a 16 pt del borde, sin título a la vista.",
      },
      lector: {
        web: "`radiogroup` con `aria-label` y cada ficha como `radio`.",
        app: "`radiogroup`; cada chip se lee «Cortes, 12, seleccionado».",
      },
      soloApp: {
        web: "No existe en la web: el navegador no vibra al elegir.",
        app: "La vibración al elegir.",
      },
      soloWeb: {
        web: "`title` a la vista, `hint`, `actions`, el icono de cada ficha y la rejilla.",
        app: "No existen en la app: las acciones van al «⋯» y la pista al resumen de la lista.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La barra de ámbito filtra entre categorías claras y empieza por la más amplia.", url: "https://developer.apple.com/design/human-interface-guidelines/search-fields" },
      { system: "Material 3", how: "Chips de 32 dp con blanco de 48; una sola y siempre una, en una fila con scroll.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md" },
      { system: "Ant Design Mobile", how: "Pestañas en cápsula para cambiar de grupo en listas.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/capsule-tabs/index.en.md" },
    ],
  },

  "form-drawer": {
    aspects: {
      medidas: {
        web: "Cajón de 448 px (`size=\"md\"`), 20 px entre campos y botones de 32 en el pie.",
        app: "Hoja a la altura del contenido o completa, campos de 44 pt y el verbo a lo ancho en 44.",
      },
      tocar: {
        web: "Enter en un campo envía, salvo con `tone=\"danger\"`. La equis, Esc o un toque fuera cierran.",
        app: "El retorno pasa de campo y en el último envía. Arrastrar abajo cierra y el resultado vibra.",
      },
      estados: {
        web: "Abierta, desactivada y guardando: el principal gira y no se cierra. Con cambios, bajo 1024 px pregunta antes de cerrar.",
        app: "Los mismos, más con cambios: cerrar pide «¿Descartar los cambios?». Si falla, lo escrito se queda.",
      },
      disposicion: {
        web: "Cancelar y el verbo juntos en el pie. Bajo 1024 px, hoja completa con «Cancelar» arriba y el verbo solo en el pie.",
        app: "«Cancelar» arriba a la izquierda (la equis en Android) y el verbo en el pie, sobre el teclado.",
      },
      lector: {
        web: "Diálogo con su título y el foco dentro.",
        app: "El foco va al título y luego al primer campo; al cerrar, vuelve a quien la abrió.",
      },
      soloApp: {
        web: "No existen en la web: los pasos se arman dentro del cuerpo y el navegador no vibra.",
        app: "`onBack` para los pasos, `header` para el `Stepper` y la vibración.",
      },
      soloWeb: {
        web: "`as=\"modal\"`, `size`, `formId` y `submitIcon`.",
        app: "No existen en la app: no hay `form` de HTML y el ancho lo da el teléfono.",
      },
    },
    references: [
      { system: "Apple HIG", how: "«Cancelar» arriba a la izquierda, «Atrás» en los pasos y hoja de acciones si hay cambios sin guardar.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Material 3", how: "Diálogo a pantalla completa para tareas con varios datos.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md" },
      { system: "Material 3", how: "La hoja modal se cierra al tocar fuera, al arrastrar o con el gesto de volver.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
      { system: "Ant Design Mobile", how: "Panel desde abajo con equis opcional, que no cierra al tocar fuera por defecto.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popup/index.en.md" },
    ],
  },

  "metric-row": {
    aspects: {
      medidas: {
        web: "Tarjetas con 24 px de relleno, título de 14, cifra de 26 y 12 px entre ellas.",
        app: "16 pt de relleno, título de 15 y cifra de 28 que baja sola si no cabe. La que abre detalle se toca entera.",
      },
      tocar: {
        web: "Clic en la tarjeta que abre su detalle.",
        app: "Pulsar oscurece el fondo y abre su detalle, sin vibrar.",
      },
      estados: {
        web: "Cargando con la cifra en silueta y con datos. Las que no tocan se saltan.",
        app: "Los mismos, más una por fila con letra grande.",
      },
      disposicion: {
        web: "Dos, tres o cuatro según el ancho y cuántas hay. Bajo 1024 px, dos; si son impares, la primera ocupa la fila.",
        app: "Dos por fila. Si son impares, la primera ocupa la fila: es la única que lleva gráfica al lado.",
      },
      lector: {
        web: "`section` con `aria-label`; cada tarjeta se lee por partes.",
        app: "La fila es un grupo y cada tarjeta se lee de una vez, con su cifra y su tendencia.",
      },
      soloApp: {
        web: "No existe en la web: con tres cifras, se reparten en tres columnas iguales.",
        app: "La primera a lo ancho con tres cifras y el paso a una por fila con letra grande.",
      },
      soloWeb: {
        web: "Tres y cuatro columnas, `className` y `testId`.",
        app: "No existen en la app: en el teléfono no caben más de dos, y la prueba usa `testID`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un número de un vistazo y el detalle en otra vista, cuando se pida.", url: "https://developer.apple.com/design/human-interface-guidelines/charting-data" },
      { system: "Material 3", how: "Tarjetas con 8 dp de margen en el teléfono y ripple al tocar.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Ant Design Mobile", how: "Rejilla de columnas fijas con `span`: una celda puede ocupar la fila.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/grid/index.en.md" },
      { system: "Polaris", how: "Las columnas iguales se apilan en pantalla chica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/layout.mdx" },
    ],
  },

  "metric-summary": {
    aspects: {
      medidas: {
        web: "Tarjetas en computador. En el teléfono, una línea con la cifra en 16 y su nombre en 12.",
        app: "Cifra de 17 y nombre de 13 en una fila de al menos 60 pt.",
      },
      tocar: {
        web: "En el teléfono se toca la línea entera y abre una hoja con las tarjetas.",
        app: "Pulsar oscurece la línea y sube la hoja, sin vibrar.",
      },
      estados: {
        web: "Cargando con la cifra en silueta y con datos. Las que no tocan se saltan.",
        app: "Los mismos, y con letra grande cada cifra en su fila.",
      },
      disposicion: {
        web: "Hasta tres cifras en una línea; con cuatro, dos y dos.",
        app: "Tres en una línea; con letra grande, una debajo de otra.",
      },
      lector: {
        web: "Un botón que lee el título y cada cifra con su nombre.",
        app: "Un solo elemento con todas las cifras y la pista «abre el detalle».",
      },
      soloApp: {
        web: "La web no cambia con el tamaño de letra del sistema.",
        app: "Una cifra por fila cuando la letra del teléfono es grande.",
      },
      soloWeb: {
        web: "La fila de tarjetas a partir de 1024 px, `className` y `testId`.",
        app: "No aplica: en el teléfono siempre es la línea, y la prueba usa `testID`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un número de un vistazo y el detalle en otra vista, cuando se pida.", url: "https://developer.apple.com/design/human-interface-guidelines/charting-data" },
      { system: "Material 3", how: "Tarjetas con 8 dp de margen en el teléfono y ripple al tocar.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Ant Design Mobile", how: "Rejilla de columnas fijas con `span`: una celda puede ocupar la fila.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/grid/index.en.md" },
    ],
  },

  "dashboard-parts": {
    aspects: {
      medidas: {
        web: "En el teléfono, una tira de pestañas de 44 px y 12 px hasta la primera tarjeta.",
        app: "Control de 44 pt y 12 pt hasta la primera tarjeta.",
      },
      tocar: {
        web: "Tocar una pestaña cambia el tema.",
        app: "Igual, con el toque suave de selección.",
      },
      estados: {
        web: "Una parte abierta. Con una sola parte no hay pestañas.",
        app: "Los mismos; al volver a la pantalla sigue abierta la última.",
      },
      disposicion: {
        web: "Todas las partes seguidas desde 1024 px; por debajo, una a la vez.",
        app: "Siempre una a la vez; si no caben, la tira se desliza.",
      },
      lector: {
        web: "`tablist` con sus `tab`; la sección conserva su nombre.",
        app: "Cada pestaña dice su posición: «Volvieron, 2 de 3».",
      },
      soloApp: {
        web: "La web no vibra al cambiar de pestaña.",
        app: "El toque suave al cambiar de tema.",
      },
      soloWeb: {
        web: "El tablero entero a partir de 1024 px, `className` y `testId`.",
        app: "No aplica: el teléfono enseña un tema a la vez, y la prueba usa `testID`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Unos cinco segmentos en iPhone, del mismo ancho, todo texto o todo icono.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Pestañas primarias y secundarias de 48 dp, fijas o deslizables, con aviso.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md" },
      { system: "Ant Design Mobile", how: "Raya de 2 px en primario; si no caben, la tira se desliza.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tabs/index.en.md" },
    ],
  },

  "module-shell": {
    aspects: {
      medidas: {
        web: "Título de 24 px, tira de pestañas ajustada al texto y 48 px de aire hasta la pantalla.",
        app: "Título grande de 34 pt que baja a 17 al hacer scroll. Segmentado de 32 y pestañas deslizables de 48.",
      },
      tocar: {
        web: "Clic en las migas, las acciones y las pestañas, o Tab y flechas con el teclado.",
        app: "Atrás y el gesto del borde. La acción principal es el botón redondo de abajo y el «⋯» abre la hoja; cambiar de pestaña vibra.",
      },
      estados: {
        web: "Con pestañas, una sola (sin tira), cargando (solo las migas) y sin permiso con candado.",
        app: "Con pestañas, una sola y cargando. Sin permiso dice «No tienes acceso» y el motivo.",
      },
      disposicion: {
        web: "Migas en la cabecera del marco, el título con sus acciones a la derecha y la tira debajo. En pantalla chica, el título sube a la cabecera y no hay migas.",
        app: "Título en la cabecera del sistema; debajo, una sola fila de control: las pestañas o lo que la pantalla ponga en `control`.",
      },
      lector: {
        web: "El título es `h1` y las pestañas, un `tablist`.",
        app: "El título es encabezado y cada segmento se lee «pestaña, 2 de 3».",
      },
      soloApp: {
        web: "No existe en la web: las acciones van libres junto al título.",
        app: "`actions`, `control` y `scroll={false}` para una lista que ya hace scroll.",
      },
      soloWeb: {
        web: "`breadcrumbs`, `leading` y `actions` libres.",
        app: "No existen en la app: el camino lo da Atrás y la cabecera del sistema no admite foto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Título grande de menos de 15 caracteres, Atrás estándar, una acción principal y el resto en «Más».", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Apple HIG", how: "Segmentado para vistas hermanas, cinco como mucho en iPhone y del mismo ancho.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Pestañas primarias de 48 dp bajo la barra; fijas si caben, deslizables si no.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md" },
      { system: "Polaris", how: "Título corto, una acción principal y las secundarias juntas en pantalla chica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx" },
    ],
  },
};
