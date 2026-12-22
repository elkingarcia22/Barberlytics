import type { PieceSpecs } from "../spec";

const HIG_GEN_AI = "https://developer.apple.com/design/human-interface-guidelines/generative-ai";
const HIG_LOADING = "https://developer.apple.com/design/human-interface-guidelines/loading";
const M3_PROGRESS = "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md";
const M3_CARD = "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md";
const CARBON_AI_LABEL = "https://carbondesignsystem.com/components/ai-label/usage/";
const POLARIS_CARD = "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx";
const KEYBOARD_CHAT = "https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-chat-scroll-view";
const STREAM_COMPOSER = "https://getstream.io/chat/docs/sdk/react-native/ai-components/composer/";

/** ai-analyzing-state, ai-button, ai-generated-badge, ai-insight-card, ai-loader, ai-panel, ai-spark-glyph, chat-action-card, chat-composer, chat-panel, chat-question-card. */
export const SPECS_LOTE03: PieceSpecs = {
  "ai-analyzing-state": {
    aspects: {
      medidas: {
        web: "`panel` mide 300 px de alto como mínimo, con chispa de 42, titular de 16 y barra de 6. `inline` es una línea de 12,5 con chispa de 18.",
        app: "`panel` ocupa el hueco de la pantalla, con chispa de 42 pt y titular de 17. `inline` es una fila de 44 con chispa de 18 y letra de 15.",
      },
      tocar: {
        web: "No se pulsa: es una espera. Mientras dura, el resto de la pantalla sigue respondiendo al puntero.",
        app: "No se toca ni vibra. La vibración llega con el resultado, no con la espera.",
      },
      estados: {
        web: "Con progreso, sin progreso y titular que cambia con un fundido. No tiene error ni terminado: los pinta quien la usa.",
        app: "Los mismos tres. Con «Reducir movimiento» el titular cambia sin fundido y el halo no late.",
      },
      disposicion: {
        web: "`panel` centrado dentro de una tarjeta o un cajón; `inline` en la línea de una tarjeta que se rehace.",
        app: "`panel` centrado en el cuerpo de la pantalla o de la hoja; `inline` en la fila de la tarjeta que se rehace.",
      },
      lector: {
        web: "`role=\"status\"` con `aria-live=\"polite\"`: lee cada titular nuevo en cuanto cambia.",
        app: "Anuncia el titular con `announceForAccessibility`, como mucho cada pocos segundos. La barra se lee como `progressbar` con su porcentaje.",
      },
      soloApp: {
        web: "No existe en la web: no hay límite de anuncios y el lector oye cada cambio de titular.",
        app: "El límite de anuncios, para que VoiceOver no encadene titulares, y la barra sobre `Progress`, que escala con `transform`.",
      },
      soloWeb: {
        web: "El borde con el degradado de IA y el brillo `shimmer-mirror` que recorre el panel.",
        app: "No existe en la app: el brillo que recorre cuesta en el teléfono y el borde del degradado se queda quieto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Mensajes concretos de lo que pasa mientras genera, no un aviso genérico, y dejar seguir usando la app.", url: HIG_GEN_AI },
      { system: "Apple HIG", how: "Indicador determinado si se sabe cuánto falta; si no, uno indeterminado con texto.", url: HIG_LOADING },
      { system: "Material 3", how: "Determinado o indeterminado, con descripción para TalkBack; una sola forma por tipo de espera.", url: M3_PROGRESS },
      { system: "Polaris", how: "El giro dice que el pedido llegó y su etiqueta describe el estado en pocas palabras.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/spinner.mdx" },
    ],
  },

  "ai-button": {
    aspects: {
      medidas: {
        web: "`xs` 28 · `sm` 32 · `md` 40 · `lg` 48 px, píldora y letra de 10 a 16. Su `overflow-hidden` recorta el `::after` de 44 px con dedo.",
        app: "`xs` y `sm` 36 · `md` 44 pt (48 dp en Android) · `lg` 52, píldora y letra de 17. Los de 36 se tocan en 44 con `hitSlop`.",
      },
      tocar: {
        web: "`onClick` con el puntero, o Intro y espacio. Encima brilla un poco más y al pulsar se encoge al 95 %.",
        app: "`onPress` con el dedo; al pulsar se atenúa. No vibra salvo que se pida con `haptic`: el resultado avisa con su toast.",
      },
      estados: {
        web: "Reposo, encima, foco, pulsado, cargando con giro y «Generando…», y desactivado sin degradado.",
        app: "Reposo, pulsado, generando con giro y `loadingLabel` a todo color, y desactivado en gris con borde.",
      },
      disposicion: {
        web: "Suelto en la cabecera o junto a la acción que mejora, con `helperText` debajo en cursiva.",
        app: "En la cabecera abre `/agente`; en el pie de una hoja va a lo ancho. `helperText` va debajo, sin cursiva.",
      },
      lector: {
        web: "`button` nativo con su texto y `aria-busy` mientras carga. El orbe es decorativo.",
        app: "`role=\"button\"` con su texto; cargando, se anuncia ocupado. El orbe lleva `accessibilityElementsHidden`.",
      },
      soloApp: {
        web: "No existen en la web: no tiene `haptic` ni `fullWidth`, y el ancho se pinta con `className`.",
        app: "`haptic`, `fullWidth` y `loadingLabel`, y el orbe como dibujo quieto en los de contorno.",
      },
      soloWeb: {
        web: "`type=\"submit\"` en formularios y, en los de contorno, el filo con el degradado que gira.",
        app: "No existen en la app: no hay formularios HTML, y el filo que gira espera una prueba con Reanimated.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Blanco de 44 × 44 pt e indicador de actividad dentro del botón, con otra etiqueta.", url: "https://developer.apple.com/design/human-interface-guidelines/buttons" },
      { system: "Material 3", how: "Botones con forma de píldora y blanco táctil de 48 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/CommonButton.md" },
      { system: "Ant Design Mobile", how: "`block` a lo ancho y `loading` con `loadingText` en el mismo botón.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/button/index.en.md" },
      { system: "Carbon", how: "La IA se marca en el control con una etiqueta propia, sin cambiar cómo se pulsa.", url: CARBON_AI_LABEL },
    ],
  },

  "ai-generated-badge": {
    aspects: {
      medidas: {
        web: "Solo el orbe de Clipper, de 14 px, en la línea del rótulo. No tiene área táctil: no se pulsa.",
        app: "El orbe de 16 pt en la línea del rótulo, tocable en 44 con `hitSlop`. Con letra grande suma «IA» a 13.",
      },
      tocar: {
        web: "No se pulsa ni recibe foco: al pasar el puntero sale el tooltip «Generado por Clipper».",
        app: "Tocar el orbe abre el mismo aviso que el `hint` de `StatusBadge`; tocar fuera lo cierra. No vibra.",
      },
      estados: {
        web: "Uno solo: la marca con su tooltip. No cambia aunque se edite el texto.",
        app: "La marca sola o, con letra grande, la marca con la palabra «IA». Tocada, muestra el aviso.",
      },
      disposicion: {
        web: "En la línea del rótulo de la tarjeta, junto a «SECCIÓN 3», nunca junto al título.",
        app: "En la misma línea del rótulo. Si con la palabra no cabe, baja bajo el rótulo, alineada a la izquierda.",
      },
      lector: {
        web: "Un texto `sr-only` dice «Generado por Clipper». El tooltip no llega con teclado: el `span` no recibe foco.",
        app: "`accessibilityLabel` «Escrito con IA» y `role=\"button\"`, con la pista «Muestra de dónde sale».",
      },
      soloApp: {
        web: "No existe en la web: la explicación cabe en el tooltip y no pide un toque.",
        app: "El aviso al tocar, que dice «Lo escribió Clipper. Revísalo antes de enviarlo», y la palabra con letra grande.",
      },
      soloWeb: {
        web: "El tooltip al pasar el puntero, que solo nombra a Clipper.",
        app: "No existe en la app: sin puntero no hay tooltip, y el aviso al tocar lo sustituye.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Decir con claridad qué escribió la IA y que puede equivocarse.", url: HIG_GEN_AI },
      { system: "Carbon", how: "La etiqueta de IA se pulsa y abre una explicación; en línea mide 16 a 22 px según la letra.", url: CARBON_AI_LABEL },
      { system: "Carbon", how: "Su nombre al lector es «AI - Show information», con `aria-expanded` para la explicación.", url: "https://carbondesignsystem.com/components/ai-label/accessibility/" },
      { system: "Material 3", how: "Lo que se toca mide 48 dp aunque el dibujo sea más chico.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md" },
    ],
  },

  "ai-insight-card": {
    aspects: {
      medidas: {
        web: "Tarjeta `rounded-xl` con rótulo de 12, título de 16 y texto de 14. La acción es un botón fantasma de 36 a lo ancho.",
        app: "A todo el ancho, `rounded-xl`, título de 17 y texto de 15. La acción es una fila de 44 pt al pie.",
      },
      tocar: {
        web: "Solo se pulsa la acción del pie. La tarjeta gana sombra al pasar encima, aunque no se pulse.",
        app: "Solo se toca la fila de la acción, que vibra con su resultado. La tarjeta no responde al toque.",
      },
      estados: {
        web: "Cuatro tipos (hallazgo, riesgo, recomendación y oportunidad) y tres niveles de confianza, o sin ella.",
        app: "Los mismos tipos y niveles, con la confianza baja dicha con palabra. La carga la pone `AIPanel` con `Skeleton`.",
      },
      disposicion: {
        web: "En rejilla o dentro de `AIPanel`; evidencia e impacto van lado a lado desde 640 px.",
        app: "Una debajo de otra, a lo ancho; evidencia e impacto siempre apilados.",
      },
      lector: {
        web: "Se lee en el orden del dibujo: rótulo, confianza, título, texto y botón.",
        app: "La tarjeta se lee de una vez: «Riesgo, confianza alta. Título». La acción es otro elemento, con su texto.",
      },
      soloApp: {
        web: "No existe en la web: la acción no vibra y la confianza va escrita en el archivo.",
        app: "La vibración con el resultado de la acción y los textos de confianza en `i18n`.",
      },
      soloWeb: {
        web: "La sombra al pasar encima y las dos columnas de evidencia e impacto.",
        app: "No existen en la app: no hay encima, y a 375 pt dos columnas cortan el texto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Explicar de dónde sale lo que propone la IA y cuánto fiarse.", url: "https://developer.apple.com/design/human-interface-guidelines/machine-learning" },
      { system: "Material 3", how: "Tarjeta elevada, rellena o con borde; el contenido de dentro sigue su propia accesibilidad.", url: M3_CARD },
      { system: "Polaris", how: "Una sola acción principal por tarjeta, al pie, para el paso siguiente.", url: POLARIS_CARD },
      { system: "Carbon", how: "El contenedor hecho por IA lleva su etiqueta arriba a la derecha.", url: CARBON_AI_LABEL },
    ],
  },

  "ai-loader": {
    aspects: {
      medidas: {
        web: "`inline` con giro de 16 y letra de 14. `block` y `card` llevan relleno de 16 y 24 y barras de 8 a 10.",
        app: "No existe en la app: usa `AiAnalyzingState`, con `inline` en una fila de 44 pt y `panel` en el hueco.",
      },
      tocar: {
        web: "No se pulsa: es una espera sin acciones.",
        app: "No se toca: `AiAnalyzingState` tampoco tiene acciones ni vibra.",
      },
      estados: {
        web: "`thinking`, `generating`, `analyzing`, `complete` y `error`, cada uno con su texto fijo.",
        app: "Sin estados propios: `AiAnalyzingState` cambia el titular y el error lo pinta la pantalla con `Alert`.",
      },
      disposicion: {
        web: "`inline` en una línea, `block` punteado en el flujo y `card` como tarjeta suelta.",
        app: "Lo de `block` y `card` va en el `panel` de `AiAnalyzingState`; lo de `inline`, en su fila.",
      },
      lector: {
        web: "`role=\"status\"` con `aria-live`: lee el texto fijo de cada estado.",
        app: "Lo anuncia `AiAnalyzingState`, con el titular concreto de quien la usa y como mucho cada pocos segundos.",
      },
      soloApp: {
        web: "No existe en la web: allí conviven `AILoader` y `AiAnalyzingState` para la misma espera.",
        app: "Una sola espera de IA: la app no porta `AILoader`, porque dos dibujos para lo mismo confunden.",
      },
      soloWeb: {
        web: "Los textos fijos como «Pensando…», la tarjeta `card` y el estado `complete`.",
        app: "No existen en la app: el titular lo escribe quien la usa y lo terminado es el contenido que llega.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Decir qué pasa en concreto mientras se espera, no un texto genérico.", url: HIG_LOADING },
      { system: "Material 3", how: "Una sola forma de indicador para cada tipo de espera en toda la app.", url: M3_PROGRESS },
      { system: "Polaris", how: "El giro es para esperas cortas y no sustituye a la carga de una página.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/spinner.mdx" },
      { system: "Ant Design Mobile", how: "Dos esperas mínimas, puntos y giro, que toman el tamaño del texto de al lado.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/loading/index.en.md" },
    ],
  },

  "ai-panel": {
    aspects: {
      medidas: {
        web: "Tarjeta con relleno `p-card`, icono de 20 y título de 18. Cargando reserva 96 px de alto, con un giro de 32.",
        app: "A todo el ancho, con relleno de 16 pt, icono de 20 y título de 20. Las acciones de cabecera se tocan en 44.",
      },
      tocar: {
        web: "La tarjeta no se pulsa. Las acciones de cabecera y pie son botones, con puntero y teclado.",
        app: "La tarjeta no se toca y sus acciones son botones. Tirar de la pantalla que la contiene vuelve a pedir los hallazgos.",
      },
      estados: {
        web: "Con contenido, cargando con giro y texto fijo, y vacío. El error lo pinta quien la usa.",
        app: "Con contenido, cargando con `Skeleton` en forma de tarjetas, vacío y error con «Intentar de nuevo».",
      },
      disposicion: {
        web: "Tarjeta en la pantalla, con las acciones a la derecha del título y las tarjetas en una columna.",
        app: "A todo el ancho. Las acciones bajan debajo del título si no caben y el pie va a lo ancho.",
      },
      lector: {
        web: "Un `div` sin rol; el título es `CardTitle` y la carga no se anuncia.",
        app: "El título es encabezado (`role=\"header\"`). Al terminar de cargar, anuncia cuántos hallazgos hay.",
      },
      soloApp: {
        web: "No existen en la web: la pieza no trae error ni reintento propios.",
        app: "`error` con `onRetry` dentro de la pieza y el anuncio del número de hallazgos.",
      },
      soloWeb: {
        web: "Las subpartes de `Card` (`CardHeader`, `CardFooter`) y el texto de carga fijo.",
        app: "No existen en la app: su `Card` es una sola pieza y la carga se ve con la forma, no con un texto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Mostrar la forma del contenido mientras carga y no dejar la pantalla vacía.", url: HIG_LOADING },
      { system: "Material 3", how: "Tarjeta como contenedor de un tema, con el contenido accesible por separado.", url: M3_CARD },
      { system: "Polaris", how: "Las acciones fijas en la cabecera de la tarjeta; la del paso siguiente, al pie.", url: POLARIS_CARD },
      { system: "Carbon", how: "Un contenedor hecho por IA se marca arriba a la derecha, con margen.", url: CARBON_AI_LABEL },
    ],
  },

  "ai-spark-glyph": {
    aspects: {
      medidas: {
        web: "Cuadrado de 42 px en el panel y de 18 en una línea. Bajo 32 va sin halo ni anillo.",
        app: "Los mismos lados en pt, pintados con Skia. Bajo 32 pt va sin halo ni anillo; en `inline` crece con la letra.",
      },
      tocar: {
        web: "No se pulsa: es decorativa y el puntero la atraviesa.",
        app: "No se toca ni vibra: solo marca que la IA trabaja.",
      },
      estados: {
        web: "Uno: el orbe pensando, que gira rápido y aviva el halo. Queda quieto con «Reducir movimiento».",
        app: "Pensando o quieto. Se anima solo mientras se ve y se para con «Reducir movimiento» del sistema.",
      },
      disposicion: {
        web: "Dentro de `AiAnalyzingState`, del botón del agente y del buscador de Ayuda.",
        app: "Dentro de `AiAnalyzingState` y del botón del agente en la cabecera. No va suelta en una pantalla.",
      },
      lector: {
        web: "Lleva `aria-hidden`: el nombre lo pone el texto de al lado.",
        app: "Lleva `accessibilityElementsHidden` e `importantForAccessibility=\"no\"`: lo dice el texto de al lado.",
      },
      soloApp: {
        web: "No existe en la web: el giro sigue aunque el orbe quede fuera de la vista.",
        app: "La pausa del giro cuando sale de la pantalla, para no gastar batería.",
      },
      soloWeb: {
        web: "El dibujo con CSS sobre los tokens del degradado, sin peso extra.",
        app: "No existe en la app: el CSS del orbe no corre en nativo y Skia lo sustituye.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Respetar «Reducir movimiento» y no animar sin motivo.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" },
      { system: "Apple HIG", how: "Indicar con claridad dónde trabaja la IA.", url: HIG_GEN_AI },
      { system: "Material 3", how: "El indicador circular se pinta encima de un botón o una tarjeta y lleva descripción si informa.", url: M3_PROGRESS },
      { system: "Carbon", how: "La marca de IA toma su tamaño del texto que acompaña.", url: CARBON_AI_LABEL },
    ],
  },

  "chat-action-card": {
    aspects: {
      medidas: {
        web: "Tarjeta `rounded-2xl` con relleno de 16, título de 14 y filas de 14. Los botones son `sm` de 28.",
        app: "Tarjeta a lo ancho del hilo, con relleno de 16 pt y letra de 17. Los botones son `sm` de 36 y se tocan en 44.",
      },
      tocar: {
        web: "Clic en «Aplicar», «Descartar», «Deshacer» o «Ver»; Intro y espacio con el teclado.",
        app: "Toque en los mismos botones. Aplicado o deshecho vibra con `success`; si falla, con `error`.",
      },
      estados: {
        web: "Propuesto, aplicando, aplicado, descartado, deshaciendo, deshecho y falló, cada uno con su texto.",
        app: "Los mismos siete. Con letra grande, el antes y el después pasan a dos líneas.",
      },
      disposicion: {
        web: "En el hilo, bajo la respuesta. Desde 640 px, etiqueta y valor van en dos columnas.",
        app: "En el hilo, a lo ancho. Etiqueta arriba, valor debajo y los botones en fila al pie.",
      },
      lector: {
        web: "`section` con el título como nombre. Lo tachado se lee como texto suelto, sin decir que es lo de antes.",
        app: "Cada fila se lee «Hora: antes 4:00, ahora 5:00». El estado se anuncia al cambiar.",
      },
      soloApp: {
        web: "No existe en la web: no vibra y el estado nuevo no se anuncia.",
        app: "La vibración con el resultado y el anuncio del estado, porque el cambio de color no se ve bajo el dedo.",
      },
      soloWeb: {
        web: "«Ver» navega con `onNavigate` y el chat sigue abierto al lado.",
        app: "No existe en la app: no hay columna al lado, así que «Ver» cierra el chat y navega.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pedir confirmación antes de actuar en nombre de alguien y facilitar deshacer.", url: HIG_GEN_AI },
      { system: "Carbon", how: "Lo que cambió la IA se puede revertir con un botón que devuelve lo de antes.", url: CARBON_AI_LABEL },
      { system: "Material 3", how: "La tarjeta agrupa un tema y sus acciones; el contenido de dentro lleva su propia descripción.", url: M3_CARD },
      { system: "Polaris", how: "Una acción principal por tarjeta, al pie, y las demás más discretas.", url: POLARIS_CARD },
    ],
  },

  "chat-composer": {
    aspects: {
      medidas: {
        web: "Caja `rounded-[22px]`, campo de 64 px como mínimo y letra de 16. Enviar es un círculo de 36 y voz, un `sm` de 28.",
        app: "Caja de 44 pt en una línea, que crece hasta seis y luego desplaza, con letra de 17. Un solo botón de 44.",
      },
      tocar: {
        web: "Intro envía, Shift+Intro baja de línea y ⌘U adjunta. Con el puntero, clic en «Enviar», voz o «+».",
        app: "Intro baja de línea y se envía con el botón, que vibra `tap`. El micrófono del teclado dicta solo.",
      },
      estados: {
        web: "Vacío, con texto, desactivado, enfocado con el borde que recorre, con novedad, con contexto y con adjuntos.",
        app: "Vacío con voz, con texto y «Enviar», contestando con «Detener», sin conexión y con el teclado abierto.",
      },
      disposicion: {
        web: "Al pie del panel o de la pantalla del chat, con los chips encima y el aviso de IA debajo.",
        app: "Pegada al teclado con `KeyboardChatScrollView`, sin zona segura debajo. Los chips van en una fila que se desliza.",
      },
      lector: {
        web: "El campo se llama «Mensaje para el agente»; enviar, voz y adjuntar llevan su `aria-label`.",
        app: "El campo se llama «Pregunta a Clipper» y el botón dice «Enviar», «Detener» o «Hablar con Clipper».",
      },
      soloApp: {
        web: "No existe en la web: enviar, detener y voz van en botones separados.",
        app: "Un solo botón que cambia con el estado, y fotos de la galería o la cámara con `expo-image-picker`.",
      },
      soloWeb: {
        web: "Los atajos ⌘U y Shift+Intro, la pista `Kbd`, el menú «+» con conectores y el borde que recorre.",
        app: "No existen en la app: no hay teclado físico ni conectores, y el borde no se ve con el teclado abierto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La tecla de retorno dice lo que hace y el teclado no tapa el campo.", url: "https://developer.apple.com/design/human-interface-guidelines/keyboards" },
      { system: "Material 3", how: "El campo lleva su nombre en `hint` y cada icono del final, su descripción.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md" },
      { system: "Stream Chat", how: "En el teléfono, «Enviar» pasa a «Detener» mientras contesta y adjuntar abre cámara o galería.", url: STREAM_COMPOSER },
      { system: "Ant Design Mobile", how: "El área de texto crece con `autoSize` entre `minRows` y `maxRows`.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/text-area/index.en.md" },
      { system: "Keyboard Controller", how: "Mueve el hilo con el teclado, admite cerrarlo arrastrando y suma el alto de la caja que crece.", url: KEYBOARD_CHAT },
    ],
  },

  "chat-panel": {
    aspects: {
      medidas: {
        web: "Columna de `min(400px, 45vw)` a todo el alto, con cabecera de unos 56 px y botones `icon-sm` de 28.",
        app: "No existe en la app: `chat-screen` ocupa la pantalla, con cabecera del sistema de 44 pt y botones de 44.",
      },
      tocar: {
        web: "Escape o la equis lo cierran. El reloj cambia al historial y «+» abre un chat nuevo.",
        app: "Deslizar abajo cierra la ruta modal. «Historial» en el menú «⋯» empuja la lista.",
      },
      estados: {
        web: "Cerrado, abierto con saludo e ideas, con hilo, con historial y, bajo 768 px, a pantalla completa.",
        app: "Los de `chat-screen`: nuevo, con hilo, contestando, error y sin conexión. No hay cerrado ni abierto.",
      },
      disposicion: {
        web: "Empuja la pantalla y la estrecha. Bajo 768 px sube como hoja a pantalla completa.",
        app: "Ruta modal `/agente`: hoja grande en iOS y pantalla completa en Android.",
      },
      lector: {
        web: "`aside` con `aria-label` y `aria-hidden` mientras está cerrado. Al abrir, el foco va a la caja.",
        app: "Al abrir, el foco va al título, que es encabezado. En la caja, el teclado taparía el saludo.",
      },
      soloApp: {
        web: "No existe en la web: el panel se cierra con un botón, no con un gesto.",
        app: "El gesto de cerrar del sistema, que con texto escrito pregunta «¿Descartar lo escrito?».",
      },
      soloWeb: {
        web: "Trabajar con el chat al lado de la pantalla, viendo los dos a la vez.",
        app: "No existe en la app: a 375 pt no caben dos columnas, así que el chat cubre la pantalla.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Una tarea cerrada se abre en modal y se cierra con el gesto del sistema.", url: "https://developer.apple.com/design/human-interface-guidelines/modality" },
      { system: "Material 3", how: "La hoja lateral que convive con la pantalla no se recomienda en pantallas estrechas.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/SideSheet.md" },
      { system: "Material 3", how: "Diálogo a pantalla completa para tareas largas en el teléfono.", url: "https://m3.material.io/components/dialogs/overview" },
      { system: "Keyboard Controller", how: "La lista del chat sube con el teclado solo si se miraba el final.", url: KEYBOARD_CHAT },
    ],
  },

  "chat-question-card": {
    aspects: {
      medidas: {
        web: "Tarjeta `rounded-2xl`. Cada opción mide unos 48 px y el buscador, 40. Desde seis opciones la lista llega a 320 y desplaza.",
        app: "Cada opción es una fila de 56 pt, nunca menos de 44, con letra de 17. El buscador mide 44.",
      },
      tocar: {
        web: "Clic en una opción o la tecla de su número, hasta nueve. «Otro» se contesta con su campo e Intro.",
        app: "Tocar una opción la elige y vibra `selection`. Con varias, se confirma con el botón del pie.",
      },
      estados: {
        web: "Sin responder, respondida y plegada, varias elegidas, con cantidad, con buscador y apagada si no es la última.",
        app: "Los mismos. La cantidad usa el `Stepper` de la app y «Otro» sube con el teclado.",
      },
      disposicion: {
        web: "En el hilo, bajo la respuesta; la lista desplaza por dentro desde seis opciones.",
        app: "En el hilo, a lo ancho. La lista no desplaza por dentro: crece con el hilo y el buscador filtra.",
      },
      lector: {
        web: "`group` con la pregunta como nombre y opciones con `aria-pressed`. La versión simple se llama «Pulsa el número de la opción».",
        app: "La pregunta es encabezado. Cada opción es botón y, con varias, casilla que dice «seleccionada».",
      },
      soloApp: {
        web: "No existe en la web: elegir no vibra.",
        app: "La vibración de selección al marcar, que confirma el toque sin mirar.",
      },
      soloWeb: {
        web: "Las teclas de número con su pista `Kbd` y la lista que desplaza por dentro.",
        app: "No existen en la app: no hay teclado físico, y dos desplazamientos anidados se pelean con el dedo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Ofrecer opciones curadas para acotar un pedido abierto a la IA.", url: HIG_GEN_AI },
      { system: "Material 3", how: "Las sugerencias son chips de 32 dp que se tocan en 48.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md" },
      { system: "Ant Design Mobile", how: "Opciones tocables con descripción, `multiple` para varias y marca de elegida.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md" },
      { system: "Apple HIG", how: "Filas de lista para elegir; con varias, la marca de verificación a la derecha.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
    ],
  },
};
