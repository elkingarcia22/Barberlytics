import type { PieceSpecs } from "../spec";

/** status-badge-animated, table-config, table-header-controls, table-shell, ticket-card, timeline, tree, date-filter-bar, date-picker, date-range-picker, date-utils. */
export const SPECS_LOTE10: PieceSpecs = {
  "status-badge-animated": {
    aspects: {
      medidas: {
        web: "20 px de alto, `rounded-full`, letra de 11 seminegrita e icono de 12. No se toca.",
        app: "Las del `StatusBadge` nativo: letra de 13 sobre 16 y unos 24 pt de alto. Con `hint`, `hitSlop` de 10.",
      },
      tocar: {
        web: "No se toca: solo informa, con `cursor-default`.",
        app: "No se toca. Con `hint`, tocarlo abre el aviso del sistema con la explicación.",
      },
      estados: {
        web: "`pending`, `failed`, `success`, `neutral` e `info`. `pending` gira cada 1,5 s.",
        app: "Los mismos cinco. `busy` pone el indicador del sistema. Con «Reducir movimiento», el cambio es directo.",
      },
      disposicion: {
        web: "Suelto en una fila o una cabecera; el ancho se acomoda con `layout=\"position\"`.",
        app: "En la fila que sigue un proceso, alineado al inicio. El ancho cambia sin animarse.",
      },
      lector: {
        web: "Se lee el texto del chip. El cambio de estado no se anuncia por sí solo.",
        app: "El cambio se anuncia: región viva educada en Android y anuncio de VoiceOver en iOS.",
      },
      soloApp: {
        web: "No existe en la web: el cambio solo se ve, no se oye ni vibra.",
        app: "El anuncio del cambio. El háptico de resultado lo pone la pantalla.",
      },
      soloWeb: {
        web: "El resorte de `framer-motion` y el texto que entra deslizando 4 px.",
        app: "No existe en la app: es `StatusBadge` con la prop `live`, y el cambio es un fundido, sin resorte.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un indicador quieto parece colgado: mientras dura el proceso, que se mueva.", url: "https://developer.apple.com/design/human-interface-guidelines/progress-indicators" },
      { system: "Apple HIG", how: "Animación breve y opcional, con háptico o sonido para quien no la ve.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" },
      { system: "Polaris", how: "Badges de incompleto, parcial y completo: el estado lo dice el texto.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/badge.mdx" },
      { system: "React Native", how: "`accessibilityLiveRegion=\"polite\"` hace que TalkBack lea el texto al cambiar.", url: "https://reactnative.dev/docs/accessibility" },
    ],
  },

  "table-config": {
    aspects: {
      medidas: {
        web: "Botón de 32 × 32 px con icono de 16 y punto de 6. Panel de 330 px con asas de 20 × 16.",
        app: "No hay botón ni panel. La fila es un `ListItem` de 56 pt con lo que importa.",
      },
      tocar: {
        web: "Clic abre el panel. Las columnas se arrastran por el asa o por el encabezado.",
        app: "Nada que tocar. El orden se elige en «Ordenar», dentro del menú de la cabecera.",
      },
      estados: {
        web: "Sin cambios, con cambios (el punto), columnas fijas con candado, rejilla o lista.",
        app: "No aplica: la lista no tiene columnas. La carga al llegar al final es de `DataList`.",
      },
      disposicion: {
        web: "Junto a «Filtros» en la cabecera de la tabla. Se oculta por debajo de 1024 px.",
        app: "Su hueco lo ocupa el «⋯» de la cabecera de la pantalla.",
      },
      lector: {
        web: "Botón «Configurar la tabla»; cada asa dice «Mover X» y fijar lleva `aria-pressed`.",
        app: "Nada que anunciar: la pieza no se pinta en la app.",
      },
      soloApp: {
        web: "Nada: la web ya trae todo lo que esta pieza hace.",
        app: "Nada propio: la lista del teléfono carga al bajar sin preguntar el modo.",
      },
      soloWeb: {
        web: "Ocultar, fijar y reordenar columnas, la vista Rejilla o Lista y el modo de filas.",
        app: "No existe en la app: una fila de 375 pt no tiene columnas que ocultar ni mover.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Encabezados de columna y ordenar por columna son de macOS; en iOS, lista y detalle aparte.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "La tabla de datos de Material para Android está sin terminar.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DataTable.md" },
      { system: "Polaris", how: "Ejemplos propios de pantalla chica: filas condensadas y sin acciones en lote bajo 490 px.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx" },
      { system: "Polaris", how: "Fijar la primera columna, cuidando que el resto se vea en pantallas chicas.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/data-table.mdx" },
    ],
  },

  "table-header-controls": {
    aspects: {
      medidas: {
        web: "Celdas de 32 px. Casilla de 16, flecha de 12 y embudo de 24 × 24. Menús de 288 y 224 px.",
        app: "«Seleccionar», «Todos» y «Listo» son texto de la cabecera, con 44 pt de toque (48 dp en Android).",
      },
      tocar: {
        web: "Clic en la casilla, en el título para ordenar o en el embudo para filtrar.",
        app: "«Seleccionar» entra en el modo y vibra con `selection`. En Android, también la pulsación larga.",
      },
      estados: {
        web: "Casilla vacía, a medias o llena. Menú solo si pagina. Orden subiendo o bajando y filtro puesto.",
        app: "Normal, en selección y todo seleccionado. No hay «esta página»: la lista carga al bajar.",
      },
      disposicion: {
        web: "En la fila de encabezados, sobre el eje de las casillas de las filas.",
        app: "En la cabecera: «Todos» a la izquierda, «3 seleccionados» de título y «Listo» a la derecha.",
      },
      lector: {
        web: "Casilla «Seleccionar todos (N)» o botón «Opciones de selección»; el embudo dice qué filtra.",
        app: "Entrar y salir del modo se anuncia, y el título dice cuántos van marcados.",
      },
      soloApp: {
        web: "No existe en la web: se selecciona con la casilla de cada fila.",
        app: "La pulsación larga que selecciona en Android y el háptico al entrar en el modo.",
      },
      soloWeb: {
        web: "Filtrar desde el encabezado, «Seleccionar esta página» y `labelStyle` en versalitas.",
        app: "No existen en la app: los filtros van en su hoja y la lista no pagina.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iOS hay que entrar en modo edición para seleccionar filas.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "La barra de arriba pasa a barra contextual, con título de lo marcado y sus acciones.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Polaris", how: "Acciones en lote, selección entre páginas y orden, con versión condensada.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx" },
    ],
  },

  "table-shell": {
    aspects: {
      medidas: {
        web: "`Card` con título de 16 seminegrita, descripción de 14 en una línea y pie con `py-3`.",
        app: "Título `eyebrow`, bloque con `rounded-2xl` y borde, filas de 56 pt (44 en `sm`) y pie de 15.",
      },
      tocar: {
        web: "El marco no se toca; la tabla ancha se desplaza de lado.",
        app: "Tocar una fila hace `push` a su ficha. No hay scroll lateral.",
      },
      estados: {
        web: "Cargando con seis filas de skeleton, vacío, con filas, y `surface` en `card` o `header`.",
        app: "Cargando con filas de skeleton, vacío y con filas. No hay `surface` ni cabecera fija.",
      },
      disposicion: {
        web: "Tarjeta con la tabla a sangre; las acciones bajan de línea si no caben.",
        app: "Sección en columna, a lo ancho. Una acción del título, como «Ver todo», va a la derecha.",
      },
      lector: {
        web: "El título es un `h2`; las filas se leen como tabla, celda por celda.",
        app: "El título es cabecera (`role=\"header\"`); cada fila se lee con título, detalle y dato.",
      },
      soloApp: {
        web: "No existe en la web: la línea de cada fila cruza la tarjeta de lado a lado.",
        app: "La última fila va sin separador, como en Ajustes de iOS.",
      },
      soloWeb: {
        web: "`stickyHeader`, `surface` y la tabla con columnas.",
        app: "No existen en la app: lo de dentro son `ListItem`, no filas de tabla.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El estilo agrupado separa grupos con cabeceras, pies y aire.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Filas con 16 dp a los lados y divisor entre secciones.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "`header` de 15 px, cuerpo de 17 y modo `card` redondeado.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md" },
    ],
  },

  "ticket-card": {
    aspects: {
      medidas: {
        web: "Talón de 80 px, muescas de radio 8 con `mask-image`, `rounded-2xl` y cuerpo con `p-3.5`.",
        app: "Talón de 80 pt, muescas de radio 8 con `react-native-svg`, radio 16 y 14 pt de relleno. Lo de dentro se toca a 44.",
      },
      tocar: {
        web: "La tarjeta no se toca; los botones del cuerpo, con clic o teclado.",
        app: "La tarjeta no se toca; los botones del cuerpo, con el dedo.",
      },
      estados: {
        web: "`brand` y `neutral`, en claro y en oscuro.",
        app: "`brand` y `neutral`, en claro y en oscuro. Con letra grande, el talón crece en alto.",
      },
      disposicion: {
        web: "En la columna de la reserva, con el ancho de su contenedor.",
        app: "A lo ancho en la columna de la reserva, con 16 pt a los lados.",
      },
      lector: {
        web: "Es un `section`; el talón lleva `aria-hidden`.",
        app: "El talón se oculta al lector y el cuerpo se lee como un grupo.",
      },
      soloApp: {
        web: "Nada propio: la web y la app pintan la misma entrada.",
        app: "Nada por ahora. Pasar a Apple Wallet queda en dudas: solo vale para un pase real.",
      },
      soloWeb: {
        web: "`className` y las props de `section`, como `id`.",
        app: "No existen en la app: se usan `style` y `testID` de React Native.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La entrada de evento tiene zonas fijas y un frente sin ruido; Wallet solo para pases reales.", url: "https://developer.apple.com/design/human-interface-guidelines/wallet" },
      { system: "Material 3", how: "Tarjeta con borde de 1 dp, forma media y 8 dp de margen en el teléfono.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Ant Design Mobile", how: "Contenedor con cabecera y cuerpo que se tocan por separado.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/card/index.en.md" },
      { system: "Polaris", how: "Radio de 8 y relleno de 16; el radio cambia por tamaño de pantalla.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx" },
    ],
  },

  timeline: {
    aspects: {
      medidas: {
        web: "Punto de 24 px con icono de 12 y línea de 1. Título de 14, hora y descripción de 12, y 24 px entre eventos.",
        app: "Punto de 24 pt y línea de 1. Título de 17, descripción de 15 y hora de 13 tabular.",
      },
      tocar: {
        web: "No se toca; lo que lleva dentro, con clic o teclado.",
        app: "No se toca; lo que lleva dentro se toca a 44 pt.",
      },
      estados: {
        web: "Cinco tonos. El zoom agranda el texto y el punto se queda arriba.",
        app: "Cinco tonos. Con letra grande, el punto baja con la primera línea del título.",
      },
      disposicion: {
        web: "`align` a la izquierda o `alternate`, a los dos lados de la línea.",
        app: "Siempre a la izquierda. La hora pasa bajo el título si no cabe.",
      },
      lector: {
        web: "Es un `ol`; la línea y los puntos van ocultos y el tono solo se ve.",
        app: "Es una lista; cada entrada se lee «hora, título, descripción», con el tono en palabra.",
      },
      soloApp: {
        web: "No existe en la web: el tono va solo en el color del punto.",
        app: "El tono dicho en palabra, porque VoiceOver no ve el color.",
      },
      soloWeb: {
        web: "`align=\"alternate\"`, que reparte los eventos a los dos lados.",
        app: "No existe en la app: a dos lados no cabe el texto en 375 pt.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Texto corto por fila; si hay mucho, el detalle en otra vista.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Fila con texto de apoyo y dato al final; no tiene línea de tiempo propia.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "Pasos en vertical con icono de 18, título de 13 y descripción de 12.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/steps/index.en.md" },
    ],
  },

  tree: {
    aspects: {
      medidas: {
        web: "Filas de unos 32 px con letra de 14 e icono de 16; en `sm`, letra de 12. Cada nivel entra 12 px.",
        app: "Filas de 48 pt como mínimo, letra de 17, en una tarjeta con radio de 16. Cada nivel entra 24 pt con su línea guía.",
      },
      tocar: {
        web: "Clic abre o marca. Flechas para moverse, abrir y cerrar; Inicio y Fin saltan.",
        app: "Tocar una rama la abre en su sitio, como un acordeón dentro de otro. Tocar una hoja la elige.",
      },
      estados: {
        web: "Abierto, cerrado, marcado, a medias, desactivado y vacío.",
        app: "Los mismos. Abrir y elegir vibran; con «Reducir movimiento» nada se mueve.",
      },
      disposicion: {
        web: "La flecha a la izquierda y una sola densidad de lista, sin caja.",
        app: "La flecha a la derecha y todo dentro de una tarjeta, con una línea entre las ramas de arriba.",
      },
      lector: {
        web: "`tree`, `treeitem`, `aria-level` y `aria-expanded` dicen la profundidad.",
        app: "Cada fila dice su nombre, su cuenta, su nivel y si está abierta.",
      },
      soloApp: {
        web: "La casilla y la fila hacen lo mismo cuando se puede elegir.",
        app: "La casilla de una rama marca todo lo de dentro y el resto de la fila la abre: son dos toques distintos.",
      },
      soloWeb: {
        web: "`size=\"sm\"`, las ramas controladas con `expandedIds` y elegir una rama con `single`.",
        app: "No existe en la app: con `single` las ramas solo abren.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El árbol con triángulos es solo de macOS; no se admite en iOS.", url: "https://developer.apple.com/design/human-interface-guidelines/outline-views" },
      { system: "Apple HIG", how: "`DisclosureGroup` abre en su sitio para ocultar detalle, no para jerarquías.", url: "https://developer.apple.com/design/human-interface-guidelines/disclosure-controls" },
      { system: "Material 3", how: "Una fila que se abre anuncia si está abierta o cerrada, con acciones de TalkBack.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "Un nivel por pestaña o columna, con filas de 50 px.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/cascader-view/index.en.md" },
    ],
  },

  "date-filter-bar": {
    aspects: {
      medidas: {
        web: "`Select` de modo de 40 × 128 px y control de 180 como mínimo, con etiqueta de 10 en versalitas.",
        app: "No hay barra. El chip de `date-range-picker` mide 36 pt y se toca en 44.",
      },
      tocar: {
        web: "Clic en el modo y luego en el control de periodo, día o rango.",
        app: "Nada propio: tocar el chip de rango abre la hoja de atajos.",
      },
      estados: {
        web: "Modo periodo, día o rango, y desactivado.",
        app: "Ninguno propio: el modo desaparece y «un día» es un atajo con `from = to`.",
      },
      disposicion: {
        web: "Dos controles en fila que saltan de línea si no caben.",
        app: "El chip va bajo el título del informe, con los demás filtros.",
      },
      lector: {
        web: "Cada control se nombra con su etiqueta en versalitas.",
        app: "El chip dice el periodo entero, como «últimos 90 días».",
      },
      soloApp: {
        web: "Nada: la web ya trae todo lo que esta pieza hace.",
        app: "Nada propio: la pieza se absorbe en `date-range-picker`.",
      },
      soloWeb: {
        web: "El `Select` de modo y los tres controles en fila.",
        app: "No existe en la app: tres controles en fila no caben en 375 pt.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iOS cabe poco: solo lo esencial a la vista y el resto en «Más».", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Material 3", how: "Un día y un rango van cada uno en su diálogo; no hay barra que los junte.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Polaris", how: "Un solo control: un toque fija el inicio y otro el fin.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/date-picker.mdx" },
    ],
  },

  "date-picker": {
    aspects: {
      medidas: {
        web: "Botón de 40 px con icono de 16 y letra de 14. Calendario con celdas de 40 px.",
        app: "Fila de `Field` de 44 pt (48 dp en Android). El calendario mide lo que diga el sistema.",
      },
      tocar: {
        web: "Clic abre el calendario y elegir un día lo cierra. Con teclado, flechas entre días.",
        app: "iOS abre el globo compacto. Android abre el diálogo: meses de lado y años en vertical.",
      },
      estados: {
        web: "Vacío con `placeholder`, con valor, error, desactivado y abierto.",
        app: "Sin valor («Elegir»), con valor, error y desactivado. No hay texto de ejemplo libre.",
      },
      disposicion: {
        web: "Campo apilado en un formulario; el calendario se ancla debajo.",
        app: "Etiqueta a la izquierda y valor a la derecha. Con letra grande, la etiqueta sube.",
      },
      lector: {
        web: "Botón con `aria-haspopup=\"dialog\"`, `aria-expanded`, etiqueta y descripción enlazadas.",
        app: "«Fecha del bloqueo, miércoles, 23 de diciembre, botón», y el error como pista.",
      },
      soloApp: {
        web: "No existe en la web: la fecha se elige en el calendario.",
        app: "Escribir la fecha con teclado en Android.",
      },
      soloWeb: {
        web: "`pickYear`, `placeholder`, `locale` y `className`.",
        app: "No existen en la app: el año lo elige el calendario del teléfono y el idioma es el de la app.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El compacto es un botón con el valor que abre el calendario; el orden lo pone la región.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Material 3", how: "Diálogo con meses de lado y años en vertical; el título se lee al abrir.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Ant Design Mobile", how: "Ruedas en una hoja de abajo con `min`, `max` y `precision`.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/picker/index.en.md" },
    ],
  },

  "date-range-picker": {
    aspects: {
      medidas: {
        web: "Botón de 40 px (32 con `size=\"sm\"`). Dos meses con celdas de 40 y atajos en una columna de 160.",
        app: "Chip de 32 pt (44 de toque) o campo de 44. Atajos en filas con marca.",
      },
      tocar: {
        web: "Clic en el inicio y en el fin, y se cierra. Un atajo cierra al elegirlo.",
        app: "El chip abre la hoja; un atajo la cierra. «Desde» y «Hasta» abren cada una el selector del sistema.",
      },
      estados: {
        web: "Atajo puesto, rango a mano, solo inicio, sin rango, error y desactivado.",
        app: "Atajo puesto, rango a mano, solo un lado («Desde 2 dic»), sin rango, error y desactivado.",
      },
      disposicion: {
        web: "Panel anclado al botón; los atajos a la izquierda, o arriba en pantalla chica.",
        app: "Hoja de abajo con los atajos arriba y «Desde» y «Hasta» debajo; con letra grande, hoja alta.",
      },
      lector: {
        web: "Los atajos son un `group` con `aria-pressed`; el botón dice el atajo o el rango.",
        app: "Los atajos son opciones con «seleccionada». Al cerrar, el chip dice «del 2 al 9 de diciembre».",
      },
      soloApp: {
        web: "No existen en la web: un solo botón de campo y el calendario de Vaho.",
        app: "`variant` en `chip` o `field`, y quitar un solo lado del rango.",
      },
      soloWeb: {
        web: "Dos meses a la vista, `size=\"sm\"`, `locale` y `placeholder`.",
        app: "No existen en la app: un mes cabe a lo justo y el idioma lo pone la app.",
      },
    },
    references: [
      { system: "Apple HIG", how: "No hay selector de rango; lo más cercano son dos selectores compactos.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Material 3", how: "Rango propio: se tocan inicio y fin y los meses bajan en vertical.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Ant Design Mobile", how: "Calendario en una hoja con `selectionMode=\"range\"` y botón de confirmar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker/calendar-picker.en.md" },
      { system: "Polaris", how: "El primer toque fija el inicio y el segundo el fin, con versión de dos meses.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/date-picker.mdx" },
    ],
  },

  "date-utils": {
    aspects: {
      medidas: {
        web: "No aplica: son funciones y no pintan nada. El texto mide lo que mida su campo.",
        app: "No aplica: las mismas funciones, sin vista. El texto lo pinta el campo nativo.",
      },
      tocar: {
        web: "No aplica: nada que tocar, solo devuelven texto y fechas.",
        app: "No aplica: nada que tocar; las llama el selector del sistema al cambiar.",
      },
      estados: {
        web: "Fecha buena, fecha mala (cadena vacía) e idioma malo, que vuelve a `en-US`.",
        app: "Los mismos tres. Con Hermes, el formato puede variar un poco entre iOS y Android.",
      },
      disposicion: {
        web: "Viven en `src/components/date/dateUtils.ts`.",
        app: "El mismo archivo, compartido como núcleo en la fase 2, sin copia.",
      },
      lector: {
        web: "No aplica: el lector lee el texto ya formateado del campo.",
        app: "La app pasa siempre el idioma: VoiceOver lee mejor «23 de diciembre» que «12/23/2026».",
      },
      soloApp: {
        web: "No existe en la web: el calendario de Vaho ya da el día local.",
        app: "Pasar el UTC del selector de Android al día local con `startOfDay`.",
      },
      soloWeb: {
        web: "El `Intl` completo del navegador, aunque estas funciones no lo necesitan.",
        app: "No existe en la app: Hermes solo garantiza `format` y `resolvedOptions` de `Intl.DateTimeFormat`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El orden de los valores de una fecha lo pone la región del teléfono.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Hermes", how: "Usa el `Intl` del sistema; de `DateTimeFormat` nombra `format` y `resolvedOptions`.", url: "https://github.com/facebook/hermes/blob/main/doc/IntlAPIs.md" },
      { system: "Material 3", how: "El selector trabaja en milisegundos UTC (`todayInUtcMilliseconds`).", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
    ],
  },
};
