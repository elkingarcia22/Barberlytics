import type { PieceSpecs } from "../spec";

const HIG = "https://developer.apple.com/design/human-interface-guidelines";
const M3 = "https://github.com/material-components/material-components-android/blob/master/docs/components";
const ANDROID_A11Y = "https://developer.android.com/guide/topics/ui/accessibility/principles";
const POLARIS = "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components";
const FIGMA_MOBILE = "https://help.figma.com/hc/en-us/articles/1500007537281";
const DOCS_ANDROID = "https://workspaceupdates.googleblog.com/2020/06/new-comment-interface-android-google-docs-sheets-slides.html?hl=en";
const ATLASSIAN_DND = "https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines";

/** comment-layer, comments-panel, comments-toggle, journey-loop, kanban, list-item, progress-ring, row-actions-menu, row-context-menu, sortable, status-badge. Investigación en `docs/movil/piezas/<id>.md`. */
export const SPECS_LOTE09: PieceSpecs = {
  "comment-layer": {
    aspects: {
      medidas: {
        web: "Pin de unos 40 px (avatar de 32 con borde de 2), caja de borrador de 288 y pastilla de pista de 40 de alto.",
        app: "No hay pins: la hoja de opinión tiene un campo de 44 pt (48 dp), letra de 17 y «Enviar» de 44.",
      },
      tocar: {
        web: "Clic donde se quiere comentar; `C` pasa a comentar y `Esc` vuelve a navegar.",
        app: "Mantener pulsado ya abre el menú contextual de las filas. La opinión entra por «Contar algo» en «Más».",
      },
      estados: {
        web: "Navegar, comentar, borrador, hilo elegido, sin leer y resuelto.",
        app: "La hoja tiene escribiendo, enviando, enviado y error. No hay modo comentar ni pins.",
      },
      disposicion: {
        web: "Capa encima de la pantalla, con la caja junto al pin y la pista abajo al centro.",
        app: "Hoja de abajo sobre la pantalla, que queda sin marcas encima.",
      },
      lector: {
        web: "Cada pin es un botón con «autor: texto» y `aria-pressed`; la capa de clics va oculta.",
        app: "La hoja anuncia su título y el campo es lo primero; no hay pins que recorrer.",
      },
      soloApp: {
        web: "No existe en la web: quien comenta elige el punto con el puntero.",
        app: "La pantalla y la captura viajan solas con la opinión, sin elegir dónde.",
      },
      soloWeb: {
        web: "Pins con posición, `locate` con ruta y elemento, atajos y modo comentar.",
        app: "No existen en la app: la revisión interna del equipo se hace en la web.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Tocar y mantener es el gesto del menú contextual; usarlo para comentar chocaría con él.", url: `${HIG}/context-menus` },
      { system: "Material 3", how: "La hoja modal pide algo breve sin sacar a la persona de la pantalla.", url: `${M3}/BottomSheet.md` },
      { system: "Figma", how: "Comenta con pulsación larga sobre el lienzo, que no reacciona al toque; la lista sale del «⋯».", url: FIGMA_MOBILE },
      { system: "Google Docs", how: "En Android los comentarios tienen su propia interfaz, más grande, sin pins sobre el texto.", url: DOCS_ANDROID },
    ],
  },

  "comments-panel": {
    aspects: {
      medidas: {
        web: "Panel de 384 px de ancho, filas de hilo de unos 64 y caja de respuesta de 64 de alto como mínimo.",
        app: "En su lugar, la hoja de opinión a lo ancho, con campo de 44 pt y botón de 44 (48 dp).",
      },
      tocar: {
        web: "Clic en un hilo para abrirlo, filtros en un menú y «Resolver» o «Marcar como no leído».",
        app: "Un toque en «Contar algo» abre la hoja; deslizar hacia abajo la cierra.",
      },
      estados: {
        web: "Lista, sin hilos, hilo abierto, sin leer y resuelto, con filtros por estado y lectura.",
        app: "Escribiendo, enviando, enviado y error. No hay hilos, filtros ni resueltos.",
      },
      disposicion: {
        web: "Columna a la derecha que empuja el contenido; bajo 768 px ocupa la pantalla.",
        app: "Hoja de abajo sobre la pantalla en curso, sin columna lateral.",
      },
      lector: {
        web: "`complementary` con `aria-label`; cada hilo es un botón con autor, texto y fecha.",
        app: "La hoja anuncia su título y lleva el foco al campo.",
      },
      soloApp: {
        web: "No existe en la web: quien comenta elige la vista desde el panel.",
        app: "La hoja se lleva la pantalla y la captura sin que nadie las elija.",
      },
      soloWeb: {
        web: "Filtros, hilos con respuestas, resolver y `onNavigate` a la vista del hilo.",
        app: "No existen en la app: el teléfono no tiene modo revisión.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Lista de títulos cortos y el detalle en otra vista.", url: `${HIG}/lists-and-tables` },
      { system: "Material 3", how: "Hoja modal para una tarea breve encima de la pantalla.", url: `${M3}/BottomSheet.md` },
      { system: "Figma", how: "La lista de comentarios sale del «⋯» y cada uno se responde en una vista rápida.", url: FIGMA_MOBILE },
      { system: "Google Docs", how: "Comentarios en una interfaz propia con gestos para ir de uno al siguiente.", url: DOCS_ANDROID },
    ],
  },

  "comments-toggle": {
    aspects: {
      medidas: {
        web: "Botón `sm` de 28 px, o `icon-sm` de 28 × 28, con letra de 13 y una cuenta de 16.",
        app: "En su lugar, la fila «Contar algo» de 56 pt en «Más», con letra de 17.",
      },
      tocar: {
        web: "Clic abre y cierra el panel de comentarios.",
        app: "Un toque en la fila abre la hoja de opinión.",
      },
      estados: {
        web: "Cerrado, presionado con el panel abierto y con hilos sin leer.",
        app: "La fila no tiene presionado ni cuenta: la opinión no tiene hilos que leer.",
      },
      disposicion: {
        web: "En la cabecera, junto a las demás acciones; bajo 1024 px se queda ahí con `iconOnly`.",
        app: "En la lista de «Más», con las filas de cuenta y ayuda; la cabecera no tiene sitio.",
      },
      lector: {
        web: "«Comentarios» con `aria-pressed` y la cuenta con su propio `aria-label`.",
        app: "Se lee «Contar algo, botón» y la hoja anuncia su título al abrir.",
      },
      soloApp: {
        web: "No existe en la web: el botón vive en la cabecera de cada pantalla.",
        app: "La fila vive en «Más», donde el teléfono junta lo que no es diario.",
      },
      soloWeb: {
        web: "El estado presionado, la cuenta de sin leer e `iconOnly`.",
        app: "No existen en la app: no hay panel que abrir ni hilos que contar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pocas acciones en la barra; las menos importantes van al menú «Más».", url: `${HIG}/toolbars` },
      { system: "Material 3", how: "La cuenta va pegada al icono y se anuncia con su `contentDescription`.", url: `${M3}/BadgeDrawable.md` },
      { system: "Polaris", how: "Lo que se dice con color o icono lleva texto oculto para el lector.", url: `${POLARIS}/feedback-indicators/badge.mdx` },
    ],
  },

  "journey-loop": {
    aspects: {
      medidas: {
        web: "Desde `md`, dibujo de 1000 × 400 con cifras de 30. Debajo, filas de unos 36 px con letra de 14.",
        app: "Filas `ListItem` de 56 pt, nombre y cifra de 17, y la frase de cada paso en 15.",
      },
      tocar: {
        web: "Clic o Intro en una parada con `onSelect` abre su cajón con la lista.",
        app: "Tocar una etapa con personas abre su detalle; sin personas no es botón.",
      },
      estados: {
        web: "Paso débil en el dibujo, parada destacada, encima y foco. La lista chica no marca el paso débil.",
        app: "Paso débil con la flecha en tono de aviso, etapa destacada, sin personas, letra grande y oscuro.",
      },
      disposicion: {
        web: "Bucle horizontal desde `md`: el camino arriba y el ciclo abajo. Debajo, dos listas.",
        app: "Siempre una columna: el camino, la frase de salida, el ciclo y la frase de vuelta.",
      },
      lector: {
        web: "El dibujo es un `group` con `ariaLabel`; cada parada se lee con nombre, cifra y texto.",
        app: "Se lee en orden: etapa, cifra y paso a la siguiente («pasa el 53 %»).",
      },
      soloApp: {
        web: "No existe en la web: el paso débil solo se ve en el color de la flecha del dibujo.",
        app: "La frase del paso va escrita junto a la flecha hacia abajo, no solo en color.",
      },
      soloWeb: {
        web: "El dibujo del bucle y el trazo más grueso al pasar el puntero.",
        app: "No existen en la app: en 375 pt el bucle no se lee y la lista cuenta lo mismo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Mejor gráficas conocidas, con un texto que resuma y etiquetas con los valores.", url: `${HIG}/charting-data` },
      { system: "Material 3", how: "Filas de una o dos líneas con el blanco táctil como alto mínimo.", url: `${M3}/List.md` },
      { system: "Ant Design Mobile", how: "Los pasos de un proceso van en vertical, con título y descripción.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/steps/index.en.md" },
    ],
  },

  kanban: {
    aspects: {
      medidas: {
        web: "Columnas de 288 px y `rounded-2xl`, título de 14 y tarjetas `rounded-xl` con 12 de relleno.",
        app: "Una columna por página a todo el ancho, tarjetas de 64 pt como mínimo, título de 17 y «⋯» de 44.",
      },
      tocar: {
        web: "Arrastrar la tarjeta con el puntero, o levantarla con teclado y moverla con las flechas.",
        app: "Deslizar de lado pasa de columna; «Mover a…» en el menú de la tarjeta la cambia de etapa.",
      },
      estados: {
        web: "Columna vacía, sobre el límite, tarjeta arrastrada, destino marcado y levantada con teclado.",
        app: "Columna vacía, sobre el límite, moviendo y, si falla, de vuelta con aviso. Sin arrastre.",
      },
      disposicion: {
        web: "Columnas lado a lado con scroll lateral, también bajo 1024 px.",
        app: "Páginas horizontales con el nombre y la cuenta arriba; las tarjetas en lista vertical.",
      },
      lector: {
        web: "Cada columna es una región con su título; los movimientos se anuncian en `aria-live`.",
        app: "Cada página dice «Entrevista, 4 de 6, 3 tarjetas»; «Mover a…» es una acción de la tarjeta.",
      },
      soloApp: {
        web: "No existe en la web: hoy no hay menú para mover sin arrastrar.",
        app: "«Mover a…» en el menú de la tarjeta y vibración al cambiar de columna.",
      },
      soloWeb: {
        web: "Arrastrar entre columnas, las flechas del teclado y `columnWidth`.",
        app: "No existen en la app: ninguna pantalla lo usa y se construye cuando una lo pida.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Arrastrar siempre con otra forma de hacerlo, como una orden de menú.", url: `${HIG}/drag-and-drop` },
      { system: "Material 3", how: "Contenido en páginas que se pasan con el dedo, un ítem a todo el ancho.", url: `${M3}/Carousel.md` },
      { system: "Atlassian", how: "Las acciones de mover van en el menú «⋯» del elemento, para quien no arrastra.", url: ATLASSIAN_DND },
      { system: "Trello", how: "En el teléfono, «Mover tarjeta» desde el menú es lo que funciona en iOS y Android.", url: "https://community.atlassian.com/forums/Trello-questions/In-Trello-on-IOS-how-do-I-move-a-card-within-a-list/qaq-p/795048" },
    ],
  },

  "list-item": {
    aspects: {
      medidas: {
        web: "Unos 56 px con `py-3` (`py-2` en `sm`), título de 14 y descripción de 12. En grupo, tarjetas `rounded-xl`; bajo 1024 px, un bloque `rounded-2xl` con 16 px dentro.",
        app: "56 pt como mínimo (44 en `sm`) y 16 pt de relleno a cada lado. Título de 17 en una o dos líneas; descripción de 15.",
      },
      tocar: {
        web: "`href` la vuelve enlace y `onClick`, botón; encima se aclara el fondo.",
        app: "`onPress` abre y se oscurece al pulsar; `onLongPress` queda para el menú o la selección.",
      },
      estados: {
        web: "Reposo, encima, foco con anillo y elegida con una raya a la izquierda.",
        app: "Reposo, pulsada, elegida y desactivada. No hay encima ni foco visible.",
      },
      disposicion: {
        web: "En `ListItemGroup`, cada fila es su tarjeta, separadas por 8 px. Bajo 1024 px pasan a un bloque con líneas, como en la app.",
        app: "Filas seguidas con una línea fina, siempre dentro de un bloque: `ListSection` o `DataList`. El nombre solo comparte línea con la cifra; la insignia baja con el detalle, que es lo único que se corta.",
      },
      lector: {
        web: "Lee el enlace o el botón de la fila; las acciones son controles aparte.",
        app: "Un solo botón con título, descripción y cifra. Con `actions`, los botones van al lado.",
      },
      soloApp: {
        web: "No existen en la web: la flecha la pinta quien usa la fila.",
        app: "`accessory` con flecha o visto, `onLongPress`, `disabled` y `separator`.",
      },
      soloWeb: {
        web: "`href`, la fila como tarjeta en escritorio y el hover.",
        app: "No existen en la app: se navega con `onPress` y la pantalla ya es la superficie.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Texto breve; la flecha solo si entra al siguiente nivel y un visto para la opción elegida.", url: `${HIG}/lists-and-tables` },
      { system: "Material 3", how: "Filas de una o dos líneas con `minTouchTargetSize` y 16 dp de relleno.", url: `${M3}/List.md` },
      { system: "Android", how: "Lo que forma un grupo se lee de una vez y solo el contenedor se toca.", url: ANDROID_A11Y },
      { system: "Ant Design Mobile", how: "Letra de 17, flecha sola si la fila se toca y `extra` a la derecha.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md" },
    ],
  },

  "progress-ring": {
    aspects: {
      medidas: {
        web: "32, 44 o 64 px con trazo de 3, 4 o 5; `pending` en el mismo color al 35 %.",
        app: "Las mismas tallas en pt, dibujadas con `react-native-svg`. A 44 iguala el blanco táctil, pero no se toca.",
      },
      tocar: {
        web: "No responde al puntero: solo informa.",
        app: "No es un control: si abre algo, lo toca la fila o la tarjeta que lo contiene.",
      },
      estados: {
        web: "Vacío, en curso, con `pending` y completo. El arco se alarga con transición.",
        app: "Vacío, en curso, con `pending`, completo y oscuro. Salta al valor nuevo, sin animar.",
      },
      disposicion: {
        web: "En línea con su texto o en una tarjeta; acepta `className` para colocarlo.",
        app: "A la izquierda de una fila o en el centro de una tarjeta; solo `size` lo cambia.",
      },
      lector: {
        web: "`progressbar` con `aria-valuenow`; lo nombras con `aria-label` y el centro queda oculto.",
        app: "`progressbar` con `accessibilityValue`; `label` lo nombra y el centro también se lee.",
      },
      soloApp: {
        web: "No existe en la web: el nombre lo pone quien usa el anillo con `aria-label`.",
        app: "`label` como prop propia, y el centro llega al lector.",
      },
      soloWeb: {
        web: "`className`, las props de un `div` y la transición, quieta con «reducir movimiento».",
        app: "No existen en la app: el color sale del tema nativo y el arco no anima todavía.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El circular se llena en el sentido de las agujas y avanza con la verdad.", url: `${HIG}/progress-indicators` },
      { system: "Material 3", how: "Indicador circular con pista y grosor configurable; la variante gruesa usa 8 dp.", url: `${M3}/ProgressIndicator.md` },
      { system: "Ant Design Mobile", how: "Anillo de 50 px con pista de 3 y contenido propio en el centro.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/progress-circle/index.en.md" },
    ],
  },

  "row-actions-menu": {
    aspects: {
      medidas: {
        web: "«⋮» `icon-sm` de 28 px y menú de 192 con filas de 32. Bajo 1024 px, hoja con filas de 48.",
        app: "«⋯» de 44 pt en iOS y 48 dp en Android. Filas del menú del sistema, o de 56 en la hoja.",
      },
      tocar: {
        web: "Clic abre el menú; con teclado, flechas e Intro. No cambia el clic de la fila.",
        app: "Un toque abre y elegir cierra. iOS vibra con su menú; la hoja no suma vibración.",
      },
      estados: {
        web: "Cerrado, abierto, acción bloqueada con su motivo y una sola acción como botón.",
        app: "Cerrado, abierto y acción apagada sin motivo. Siempre es menú, aunque tenga una sola opción.",
      },
      disposicion: {
        web: "En la columna «Acciones» de la tabla, al final de la fila.",
        app: "Al lado de la fila, fuera de su parte tocable. Menú anclado en iOS, hoja de abajo en Android.",
      },
      lector: {
        web: "«Acciones de Carlos Pérez» con `rowLabel`, o «Acciones de la fila».",
        app: "«Más acciones» por defecto, o lo que diga `accessibilityLabel`.",
      },
      soloApp: {
        web: "No existen en la web: no hay submenús ni opción marcada en las acciones de fila.",
        app: "Un submenú de un nivel y `checked` para marcar la opción elegida.",
      },
      soloWeb: {
        web: "El botón directo con una sola acción y el motivo de lo bloqueado en `title`.",
        app: "No existen en la app: en pantalla chica todo va al menú, como pide Polaris.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En un menú normal lo no disponible sale apagado; lo destructivo, al final.", url: `${HIG}/menus` },
      { system: "Material 3", how: "El menú de desborde cuelga del botón que lo abre.", url: `${M3}/Menu.md` },
      { system: "Material 3", how: "La hoja modal admite una lista de acciones a la altura del pulgar.", url: `${M3}/BottomSheet.md` },
      { system: "Polaris", how: "Las acciones de fila al pasar el puntero no existen en pantalla chica; las fijas van al desborde.", url: `${POLARIS}/lists/resource-list.mdx` },
    ],
  },

  "row-context-menu": {
    aspects: {
      medidas: {
        web: "Menú de 224 px con filas de unos 32 y el `rowLabel` encima en letra de 12.",
        app: "Filas del menú del sistema en iOS, o de 56 en la hoja de Android. La vista previa mide lo que la fila.",
      },
      tocar: {
        web: "Clic derecho sobre la fila; bajo 1024 px, la pulsación larga de Radix.",
        app: "Mantener pulsada la fila. iOS vibra y agranda; Android vibra con `selection` de Vaho.",
      },
      estados: {
        web: "Cerrado, abierto y acción bloqueada, apagada con su motivo. Sin acciones no envuelve.",
        app: "Cerrado, abierto con vista previa en iOS y sin acciones. Lo que no aplica no se muestra.",
      },
      disposicion: {
        web: "Menú flotante junto al puntero, con lo destructivo al final y separado.",
        app: "iOS: la fila arriba y el menú pegado. Android: hoja de abajo con el nombre de la fila.",
      },
      lector: {
        web: "Menú de Radix con `menu` y `menuitem`; el clic derecho no se descubre con teclado.",
        app: "iOS lo ofrece como acciones de la fila. En Android falta la etiqueta de la pulsación larga.",
      },
      soloApp: {
        web: "No existe en la web: el menú se pinta sin agrandar la fila.",
        app: "`preview` en iOS y la vibración al abrir.",
      },
      soloWeb: {
        web: "Clic derecho, el motivo de lo bloqueado y el menú junto al puntero.",
        app: "No existen en la app: la HIG pide ocultar lo que no aplica en un menú contextual.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pocas opciones y también a la vista; ocultar lo que no aplica y vista previa del objetivo.", url: `${HIG}/context-menus` },
      { system: "Material 3", how: "Android tiene estilo de menú contextual, sin vista previa.", url: `${M3}/Menu.md` },
      { system: "Android", how: "La pulsación larga se anuncia genérica; hay que darle una etiqueta con lo que hace.", url: ANDROID_A11Y },
      { system: "Polaris", how: "Los atajos de una fila tienen que existir también por otro camino.", url: `${POLARIS}/lists/resource-list.mdx` },
    ],
  },

  sortable: {
    aspects: {
      medidas: {
        web: "Filas `rounded-xl` con `px-3 py-2` y un asa de 24 px. Alto libre, en vertical u horizontal.",
        app: "Filas de 64 pt (`itemHeight`) y asa de 56 × 64 a la derecha. Solo en vertical.",
      },
      tocar: {
        web: "Arrastrar desde el asa, o desde la fila sin `handle`. Con teclado, espacio, flechas y `Esc`.",
        app: "Con «Editar orden», arrastrar desde el asa. Vibra al levantar y al cruzar cada fila.",
      },
      estados: {
        web: "Quieta, arrastrando, destino marcado y levantada con teclado.",
        app: "Quieta, editando, arrastrando y, si falla, de vuelta al orden de antes con aviso.",
      },
      disposicion: {
        web: "Lista con asas siempre a la vista, a la izquierda de cada fila.",
        app: "Lista de una columna; las asas aparecen solo en modo edición.",
      },
      lector: {
        web: "Cada asa dice «Reordenar Corte clásico» y los cambios se anuncian en `aria-live`.",
        app: "Cada fila dice «Corte clásico, posición 2 de 8» y ofrece «Subir» y «Bajar».",
      },
      soloApp: {
        web: "No existe en la web: `onReorder` no se deshace solo si falla.",
        app: "Modo edición, vibración y vuelta atrás si `onReorder` devuelve una promesa que falla.",
      },
      soloWeb: {
        web: "Orden horizontal, filas de alto libre, arrastre sin asa y el teclado.",
        app: "No existen en la app: el arrastre necesita filas iguales y la pulsación larga es del menú.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Reordenar gusta; en iOS se entra en modo edición antes de tocar la lista así.", url: `${HIG}/lists-and-tables` },
      { system: "Apple HIG", how: "Feedback continuo al arrastrar y siempre otra forma de hacerlo.", url: `${HIG}/drag-and-drop` },
      { system: "Android", how: "Lo que se arrastra se ofrece también como acción propia para TalkBack.", url: ANDROID_A11Y },
      { system: "Atlassian", how: "Asa a la vista si arrastrar es lo principal, y mover también desde el menú.", url: ATLASSIAN_DND },
    ],
  },

  "status-badge": {
    aspects: {
      medidas: {
        web: "20 px de alto, letra de 12, `rounded-md` y 8 de relleno, con icono de 12.",
        app: "Unos 24 pt de alto, letra de 13 y `rounded-full`. Con `hint`, 10 pt de `hitSlop` alrededor.",
      },
      tocar: {
        web: "Con `hint`, el tooltip sale al pasar encima o al enfocar con Tab.",
        app: "Sin `hint` no se toca. Con `hint`, un toque abre el aviso del sistema con la explicación.",
      },
      estados: {
        web: "Los ocho del sistema o los del módulo, más encima y foco cuando lleva `hint`.",
        app: "Los ocho del sistema o los del módulo, en claro y oscuro. Sin encima ni foco.",
      },
      disposicion: {
        web: "En una celda de tabla, que puede estrechar el nombre con `truncate`.",
        app: "En `badge` de `ListItem`, junto a la cifra. Uno por fila y el nombre entero.",
      },
      lector: {
        web: "Lee el nombre; con `hint` entra en el orden de Tab y el tooltip lo describe.",
        app: "Lee el nombre; con `hint` es un botón y la explicación se oye como pista.",
      },
      soloApp: {
        web: "No existe en la web: la explicación vive en el tooltip.",
        app: "El aviso del sistema al tocar, porque el dedo no tiene «encima».",
      },
      soloWeb: {
        web: "El tooltip, `truncate` y las props de un `div`.",
        app: "No existen en la app: un estado cortado no se puede leer, como advierte Atlassian.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El color nunca es la única señal: va con texto o forma.", url: `${HIG}/color` },
      { system: "Android", how: "Usar señales además del color: forma, texto o vibración.", url: ANDROID_A11Y },
      { system: "Atlassian", how: "El lozenge no se toca ni se enfoca; texto corto, porque lo cortado no se lee.", url: "https://atlassian.design/components/lozenge/usage" },
      { system: "Polaris", how: "Una palabra por estado, y texto para el lector en lo que dice el color.", url: `${POLARIS}/feedback-indicators/badge.mdx` },
    ],
  },
};
