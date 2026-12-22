import type { PieceSpecs } from "../spec";

/** radio-group, scroll-area, separator, sheet, skeleton, slider, sonner, table, tabs, textarea, thema-logo. */
export const SPECS_LOTE23: PieceSpecs = {
  "radio-group": {
    aspects: {
      medidas: {
        web: "Círculo de 16 px con un punto de 8 y `gap-2` entre opciones. Con dedo, el `::after` da 44 px de toque.",
        app: "Fila de 44 pt (48 dp en Android), marca de 24 y letra de 17. La descripción va en 15.",
      },
      tocar: {
        web: "Clic en el círculo o en su `Label`, y flechas del teclado para moverte entre opciones.",
        app: "Toda la fila elige y vibra «selección». Tocar la opción ya elegida no hace nada.",
      },
      estados: {
        web: "Sin elegir, elegido, foco, desactivado y error con `aria-invalid`.",
        app: "Sin elegir, elegido, pulsado y desactivado. No hay error en la pieza: lo dice el `Field`.",
      },
      disposicion: {
        web: "Rejilla de opciones, en columna o en fila. El texto va aparte, en un `Label`.",
        app: "Siempre en columna, con el texto dentro de la fila. Con más de cinco opciones, `select`.",
      },
      lector: {
        web: "Radix da `radiogroup` y `radio` con `aria-checked`. El nombre sale del `Label` unido.",
        app: "`radiogroup` con `aria-label`. Cada fila dice su nombre, «2 de 4» y si está elegida.",
      },
      soloApp: {
        web: "No existen en la web: la descripción se escribe a mano y la fila no es tocable entera.",
        app: "`options` con `description`, que el lector lee como pista, y el háptico al elegir.",
      },
      soloWeb: {
        web: "Hijos compuestos a mano, `orientation` horizontal y `aria-invalid` en cada opción.",
        app: "No existen en la app: las opciones se pasan como datos y siempre van en vertical.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El radio solo existe en macOS, de dos a cinco opciones; en iOS se elige en una lista.", url: "https://developer.apple.com/design/human-interface-guidelines/toggles" },
      { system: "Material 3", how: "Radio delante del texto con alto mínimo de `minTouchTargetSize`, 48 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/RadioButton.md" },
      { system: "Ant Design Mobile", how: "Todas las opciones a la vista, icono de 22 px, texto de 17 y `block` a lo ancho.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/radio/index.en.md" },
      { system: "Polaris", how: "Grupo con título que dice qué eliges y el error unido al grupo.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/choice-list.mdx" },
    ],
  },

  "scroll-area": {
    aspects: {
      medidas: {
        web: "Barra propia de 10 px con pulgar redondo del color del borde. Anillo de foco de 3 px.",
        app: "No tiene medida propia: el indicador fino del sistema aparece al moverte y se va.",
      },
      tocar: {
        web: "Rueda del ratón, arrastrar la barra o las flechas cuando la zona tiene foco.",
        app: "Deslizar con inercia y rebote. No hay barra que arrastrar.",
      },
      estados: {
        web: "Con barra, sin barra cuando cabe y con foco.",
        app: "Quieto y moviéndose. El indicador solo existe mientras te mueves.",
      },
      disposicion: {
        web: "Una caja con alto fijo dentro de la página, con su propio desplazamiento.",
        app: "Desplaza la pantalla entera. Dentro solo cabe un carrusel horizontal, nunca otro vertical.",
      },
      lector: {
        web: "La zona recibe foco y se mueve con las flechas del teclado.",
        app: "El lector desplaza con sus gestos de varios dedos, sin pieza de Vaho de por medio.",
      },
      soloApp: {
        web: "No existen en la web: el navegador no da el área segura ni el ajuste al teclado.",
        app: "`ScrollView` y `FlatList` del sistema, con el área segura y el teclado resueltos.",
      },
      soloWeb: {
        web: "La barra pintada con el color del tema, que el navegador no deja vestir igual.",
        app: "No aplica en la app: Apple pide el indicador del sistema y una barra propia estorba al dedo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El indicador aparece al moverse; nunca un scroll dentro de otro en el mismo sentido.", url: "https://developer.apple.com/design/human-interface-guidelines/scroll-views" },
      { system: "Android", how: "`verticalScroll` para un bloque y `LazyColumn` para listas largas.", url: "https://developer.android.com/develop/ui/compose/touch-input/pointer-input/scroll" },
      { system: "Material 3", how: "Las listas largas desplazan la pantalla, no una caja dentro de ella.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
    ],
  },

  separator: {
    aspects: {
      medidas: {
        web: "Línea de 1 px (`h-px`), o `w-px` en vertical, con el color `bg-border`.",
        app: "La línea más fina de la pantalla (`hairlineWidth`). En las listas empieza donde empieza el texto.",
      },
      tocar: {
        web: "No aplica: la línea no se toca ni recibe foco, solo ordena.",
        app: "No aplica: la línea no se toca; el dedo pasa a la fila de al lado.",
      },
      estados: {
        web: "Uno solo. Cambia con el modo oscuro porque cambia el token `border`.",
        app: "Uno solo, con el token del tema. No hay estado pulsado ni oculto.",
      },
      disposicion: {
        web: "Entre bloques a lo ancho, o en vertical dentro de una fila de acciones.",
        app: "Sobre todo entre filas de lista. Entre tarjetas sobra: las separa el espacio.",
      },
      lector: {
        web: "Decorativa por defecto: Radix no le pone rol y el lector la salta.",
        app: "Debe callarse como en la web. Hoy lleva `role=\"separator\"` siempre.",
      },
      soloApp: {
        web: "No existe en la web: la sangría se pone a mano con márgenes.",
        app: "La sangría que alinea la línea con el texto de la fila, como en las listas del sistema.",
      },
      soloWeb: {
        web: "`decorative={false}` para que el lector anuncie la separación.",
        app: "No existe en la app: la línea siempre es decorativa y no se anuncia.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Agrupa con espacio, formas de contenedor o líneas separadoras.", url: "https://developer.apple.com/design/human-interface-guidelines/layout" },
      { system: "Material 3", how: "Divisor de 1 dp, u 8 dp el grueso, con sangría de inicio y fin.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Divider.md" },
      { system: "Ant Design Mobile", how: "Horizontal o vertical, con texto opcional en el centro o a un lado.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/divider/index.en.md" },
      { system: "Polaris", how: "Para separar o agrupar contenido, con el color de los tokens.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/divider.mdx" },
    ],
  },

  sheet: {
    aspects: {
      medidas: {
        web: "Flota a 12 px de los bordes, con radio `2xl`. A un lado mide 384 px; cerrar es un botón de 28.",
        app: "Hoja del sistema con radio 24, a media altura o alta. El asa la dibuja el sistema.",
      },
      tocar: {
        web: "Clic en el velo, Esc o la equis. La hoja de abajo se cierra arrastrando su asa de 36 × 4.",
        app: "Deslizar hacia abajo la cierra y tocar el asa cambia de altura. En Android, «Atrás» también cierra.",
      },
      estados: {
        web: "Abierta, cerrada y no modal, con el velo recortado para un panel vecino.",
        app: "Media, alta o ajustada al contenido. No hay modo no modal.",
      },
      disposicion: {
        web: "A la derecha en escritorio; bajo 1024 px cae abajo, como hoja.",
        app: "Siempre abajo, como una pantalla más de la pila, con su propia URL.",
      },
      lector: {
        web: "`dialog` de Radix con título y descripción. El asa no existe para el lector.",
        app: "La hoja es una pantalla con título. VoiceOver puede cambiar su altura desde el asa.",
      },
      soloApp: {
        web: "No existen en la web: la hoja mide lo que mide su contenido.",
        app: "Alturas de reposo, ruta propia y el gesto de volver del sistema.",
      },
      soloWeb: {
        web: "Lados `left`, `right` y `top`, `modal={false}` y `overlayClassName`.",
        app: "No existen en la app: en el teléfono la hoja solo sale de abajo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iPhone, alturas media y grande, asa que cambia de altura y «Cancelar» a la izquierda.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Material 3", how: "Hoja modal sobre velo o estándar, con asa opcional y media altura al 0,5.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
      { system: "Ant Design Mobile", how: "Sale de abajo por defecto; cerrar deslizando y la equis son opcionales.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popup/index.en.md" },
    ],
  },

  skeleton: {
    aspects: {
      medidas: {
        web: "La forma del contenido que sustituye, con `rounded-md` y el alto que le pases.",
        app: "14 pt de alto por defecto y `rounded-md`. `SkeletonRow` trae avatar de 40 y dos líneas.",
      },
      tocar: {
        web: "No aplica: el skeleton no recibe clic ni foco, solo guarda el sitio.",
        app: "No aplica: el skeleton no se toca y la pantalla no responde hasta que llega el contenido.",
      },
      estados: {
        web: "Entrando tarde, barriendo y quieto con «Reducir movimiento».",
        app: "Latiendo y quieto con «Reducir movimiento». No hay entrada tardía.",
      },
      disposicion: {
        web: "Copia la pantalla que llega: tabla, gráfica, tarjeta de cifra o cajón.",
        app: "Copia la pantalla que llega, casi siempre filas de lista.",
      },
      lector: {
        web: "Cada bloque es `aria-hidden`. La región de carga, `role=\"status\"`, avisa «Cargando…».",
        app: "Oculto al lector. La pantalla anuncia «Cargando» una vez.",
      },
      soloApp: {
        web: "No existen en la web: el círculo se hace con `rounded-full` a mano.",
        app: "`circle` para el sitio de un avatar y `SkeletonRow`, la fila de lista hecha.",
      },
      soloWeb: {
        web: "El barrido único de toda la pantalla y el kit de piezas enteras (`SkeletonTable`, `SkeletonChart`).",
        app: "No existen en la app: el pulso es más barato que medir cada bloque para un barrido.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Muestra algo cuanto antes con relleno que luego se sustituye.", url: "https://developer.apple.com/design/human-interface-guidelines/loading" },
      { system: "Material 3", how: "No tiene skeleton: para esperar usa indicadores lineales y circulares.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md" },
      { system: "Fluent 2 iOS", how: "Shimmer con la forma del contenido, quieto con «Reducir movimiento» y etiqueta para VoiceOver.", url: "https://fluent2.microsoft.design/components/ios/core/shimmer/usage" },
      { system: "Atlassian", how: "Del tamaño del contenido; sin brillo en esperas cortas ni en listas densas.", url: "https://atlassian.design/components/skeleton/usage" },
      { system: "Polaris", how: "Lo que no cambia va escrito; lo que llega, en skeleton.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/skeleton-page.mdx" },
    ],
  },

  slider: {
    aspects: {
      medidas: {
        web: "Pista de 6 px y pulgar de 16. La regla de 44 px no incluye `role=\"slider\"`: con dedo se toca en 16.",
        app: "Las del sistema. En Android, pista de 16 dp, pulgar de 4 × 44 y toque de 48.",
      },
      tocar: {
        web: "Arrastrar el pulgar, clic en la pista o flechas del teclado.",
        app: "Arrastrar o tocar la pista. El sistema da el háptico por paso.",
      },
      estados: {
        web: "Reposo, encima con el pulgar crecido, foco con anillo y desactivado.",
        app: "Reposo, arrastrando, en un extremo y desactivado. No hay encima.",
      },
      disposicion: {
        web: "Horizontal o vertical, con la etiqueta y el valor encima.",
        app: "Siempre horizontal y a lo ancho, con la etiqueta arriba y el valor a la derecha.",
      },
      lector: {
        web: "El `role=\"slider\"` va en el pulgar, con su nombre o el de `thumbLabels`.",
        app: "Control ajustable del sistema: se cambia deslizando arriba o abajo y dice el valor.",
      },
      soloApp: {
        web: "No existen en la web: el valor final se lee en `onValueCommit` de Radix.",
        app: "`onValueCommit` al soltar y `formatValue`, para que el lector diga «20 %».",
      },
      soloWeb: {
        web: "Varios pulgares, `thumbLabels`, orientación vertical y el hover.",
        app: "No existen en la app: un pulgar por pieza; el rango es `range-slider`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Mínimo al inicio y máximo al final; para rangos amplios, un campo con el valor exacto.", url: "https://developer.apple.com/design/human-interface-guidelines/sliders" },
      { system: "Material 3", how: "Pista de 16 dp, pulgar de 4 × 44 dp y blanco táctil de 48 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Slider.md" },
      { system: "Ant Design Mobile", how: "Globo con el valor al arrastrar y `onAfterChange` al levantar el dedo.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/slider/index.en.md" },
      { system: "Polaris", how: "El de dos pulgares no lo soportan bien los lectores en móvil.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/range-slider.mdx" },
    ],
  },

  sonner: {
    aspects: {
      medidas: {
        web: "Iconos de 16 por tono, radio del tema y equis de 28 dentro de la fila.",
        app: "A lo ancho del área segura, radio `xl`, título de 17 y la acción en un botón de 44.",
      },
      tocar: {
        web: "Clic en la equis o en la acción. Con dedo, la equis sigue en 28.",
        app: "Deslizar hacia arriba lo cierra y la acción se toca. No hay equis.",
      },
      estados: {
        web: "Éxito, error, aviso, info, cargando y con promesa (`toast.promise`).",
        app: "Éxito, error, aviso, info y neutro. Cada tono vibra distinto; no hay promesa.",
      },
      disposicion: {
        web: "La posición la decide `ThemaToaster`: arriba a la derecha, o al centro bajo 1024 px.",
        app: "Arriba al centro, bajo la isla o la barra de estado. Abajo están las pestañas.",
      },
      lector: {
        web: "La región viva de Sonner lee el mensaje, pero se llama «Avisos» y su equis, «Cerrar aviso».",
        app: "`announceForAccessibility` lee el mensaje y la descripción una sola vez.",
      },
      soloApp: {
        web: "No existen en la web: el navegador del iPhone no vibra y la duración es una.",
        app: "El háptico por tono y 6 s en Android, para quien lee despacio.",
      },
      soloWeb: {
        web: "La equis, `toast.promise` y `classNames` para vestir cada parte.",
        app: "No existen en la app: se cierra deslizando y la carga se dice con dos avisos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Estado de forma pasiva, con color, texto, sonido y háptico juntos.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
      { system: "Material 3", how: "Se va sola o deslizando, con una acción como mucho y margen de 8 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md" },
      { system: "Ant Design Mobile", how: "Dura 2 s y va en el centro, arriba o abajo, con icono de éxito, fallo o carga.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/toast/index.en.md" },
    ],
  },

  table: {
    aspects: {
      medidas: {
        web: "Cabecera de 40 px, celdas con 8 de relleno, letra de 14 y sin cortes de línea.",
        app: "Filas de 56 pt (`list-item`), título de 17 y el valor de 15 a la derecha.",
      },
      tocar: {
        web: "Hover de fila y clic en lo que haya dentro de cada celda.",
        app: "La fila entera abre el detalle. Mantener abre sus acciones.",
      },
      estados: {
        web: "Reposo, encima, seleccionada (`data-state`) y pie con totales.",
        app: "Reposo, pulsada, seleccionada y cargando con `SkeletonRow`. No hay encima.",
      },
      disposicion: {
        web: "Columnas a la vista. Si no caben, el envoltorio desplaza de lado.",
        app: "Una columna con dos datos por fila. El resto va en la pantalla del detalle.",
      },
      lector: {
        web: "Semántica de tabla del navegador, con la cabecera de cada columna.",
        app: "Cada fila se lee como una frase: «Juan, 12 citas, 480 000».",
      },
      soloApp: {
        web: "No existe en la web: las secciones van en filas de grupo a mano.",
        app: "`ListSection` con cabecera de grupo y los totales en la cabecera de la pantalla.",
      },
      soloWeb: {
        web: "Varias columnas a la vista, `TableFooter` y `TableCaption`.",
        app: "No aplica en la app: Apple deja las tablas de columnas para pantallas grandes.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iOS la tabla es una lista de una columna; las de varias columnas son de productividad.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Filas de una a tres líneas con el blanco táctil como alto mínimo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Polaris", how: "Versión de pantalla chica que apila cada fila y oculta las acciones en lote bajo 490 px.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx" },
      { system: "Ant Design Mobile", how: "No tiene tabla: lo tabular va en filas de lista con un valor a la derecha.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md" },
    ],
  },

  tabs: {
    aspects: {
      medidas: {
        web: "Pista de 36 px (`view`) o 40 (`page`) y letra de 13. Con dedo, cada pestaña se toca en 44.",
        app: "Hasta cinco, el segmentado del sistema. Con más, una tira de 48 con letra de 17 y raya de 2.",
      },
      tocar: {
        web: "Clic en la pestaña o flechas del teclado; el fondo se desliza con resorte.",
        app: "Tocar cambia y vibra «selección». La tira larga se desliza de lado.",
      },
      estados: {
        web: "Activa, encima, foco y desactivada.",
        app: "Activa, pulsada y con punto de novedades. No hay desactivada.",
      },
      disposicion: {
        web: "En fila sobre su contenido, que se compone con `TabsContent`.",
        app: "Bajo la cabecera, a lo ancho. Con letra grande, tres segmentos como mucho.",
      },
      lector: {
        web: "`tablist`, `tab` y `aria-selected` de Radix.",
        app: "El segmentado dice «1 de 3». En la tira, cada pestaña dice su posición y «hay novedades».",
      },
      soloApp: {
        web: "No existen en la web: la forma no cambia según cuántas pestañas haya.",
        app: "El cambio solo entre segmentado y tira, y el punto de `badge`.",
      },
      soloWeb: {
        web: "`orientation=\"vertical\"`, la variante `page` y `TabsContent` dentro de la pieza.",
        app: "No existen en la app: se pasa un arreglo `tabs` y la pantalla pinta el contenido.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Segmentado de cinco como mucho en iPhone, para vistas muy relacionadas.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Pestañas de 48 dp con raya de 2 dp, fijas o con scroll.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md" },
      { system: "Ant Design Mobile", how: "Raya activa de 2 px, letra de 17 y cabecera estirada a lo ancho.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tabs/index.en.md" },
      { system: "Polaris", how: "Mismo tipo de contenido en cada pestaña y nombres de una palabra.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/tabs.mdx" },
    ],
  },

  textarea: {
    aspects: {
      medidas: {
        web: "120 px de alto mínimo, relleno de 14 × 12 y radio `md`. Letra de 16 en el teléfono para que Safari no haga zoom.",
        app: "De 3 a 8 líneas de 22 pt, letra de 17 y radio `xl`. Pasadas las 8, desplaza por dentro.",
      },
      tocar: {
        web: "Clic o tabulador para entrar. Intro baja de línea.",
        app: "Tocar abre el teclado. Intro baja de línea, por eso no entra en «Siguiente».",
      },
      estados: {
        web: "Reposo, foco con anillo, error con `aria-invalid` y desactivado.",
        app: "Reposo, foco con borde de 2, error, desactivado, solo lectura y contador al final.",
      },
      disposicion: {
        web: "A lo ancho dentro de un `Field`, con alto fijo.",
        app: "A lo ancho; crece con el texto y el pie con la acción sube sobre el teclado.",
      },
      lector: {
        web: "El `Label` del `Field` lo nombra y el error se une con `aria-describedby`.",
        app: "Nombre y pista salen del `Field`. El contador se anuncia al faltar 20 y al llegar al límite.",
      },
      soloApp: {
        web: "No existen en la web: el campo no crece ni cuenta caracteres.",
        app: "`minRows`, `maxRows` y el contador que aparece cuando faltan 20 caracteres.",
      },
      soloWeb: {
        web: "El alto fijo con `className` y el tirador de esquina del navegador.",
        app: "No existen en la app: el alto lo decide el texto, entre `minRows` y `maxRows`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Cualquier alto, desplaza si no cabe y respeta el tamaño de letra del sistema.", url: "https://developer.apple.com/design/human-interface-guidelines/text-views" },
      { system: "Material 3", how: "El campo en varias líneas con contador y texto de ayuda o error.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md" },
      { system: "Ant Design Mobile", how: "`autoSize` con `minRows` y `maxRows`, y `showCount` para el contador.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/text-area/index.en.md" },
      { system: "Polaris", how: "`multiline` con crecimiento automático e `inputMode` para el teclado.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx" },
    ],
  },

  "thema-logo": {
    aspects: {
      medidas: {
        web: "SVG de 24 px por defecto, con `size`, y tres franjas escalonadas.",
        app: "La marca es el icono de la app. En Android, logo de 48 a 66 dp sobre capas de 108.",
      },
      tocar: {
        web: "Crece al 110 % con hover y no hace nada más.",
        app: "No aplica dentro de la app: el icono del inicio lo maneja el sistema.",
      },
      estados: {
        web: "Reposo y encima, del color que le pases.",
        app: "Icono claro, oscuro y con tema, que pinta el sistema.",
      },
      disposicion: {
        web: "En la cabecera de la doc, junto al nombre del producto.",
        app: "La cabecera lleva el título de la pantalla. El isologo de la barbería va en la cuenta.",
      },
      lector: {
        web: "`aria-hidden`, porque siempre acompaña un nombre escrito.",
        app: "El sistema nombra el icono con el nombre de la app.",
      },
      soloApp: {
        web: "No existen en la web: el navegador solo pide el favicon.",
        app: "La capa monocroma de Android y las capas del icono de iOS.",
      },
      soloWeb: {
        web: "El SVG de tres franjas con `color` y el hover.",
        app: "No aplica en la app: Apple pide no repetir el logo por las pantallas.",
      },
    },
    references: [
      { system: "Apple HIG", how: "No repitas el logo por la app; la marca cede el sitio al contenido.", url: "https://developer.apple.com/design/human-interface-guidelines/branding" },
      { system: "Apple HIG", how: "La marca de una app de iOS es su icono en capas.", url: "https://developer.apple.com/design/human-interface-guidelines/app-icons" },
      { system: "Android", how: "Capas de 108 dp, logo de 48 a 66 dp y capa monocroma para el icono con tema.", url: "https://developer.android.com/develop/ui/views/launch/icon_design_adaptive" },
      { system: "Atlassian", how: "El símbolo solo cuando el contexto es claro; el texto alternativo es el nombre.", url: "https://atlassian.design/components/logo/usage" },
    ],
  },
};
