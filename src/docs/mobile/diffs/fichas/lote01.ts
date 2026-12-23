import type { PieceSpecs } from "../spec";

/** Lote 01 (piloto): investigación en `docs/movil/piezas/<id>.md`. */
export const SPECS_LOTE01: PieceSpecs = {
  button: {
    aspects: {
      medidas: {
        web: "`xs` 24 · `sm` 28 · `default` 32 · `lg` 36 px, letra de 14 y `rounded-lg`. Con dedo, un `::after` invisible da 44 px de toque.",
        app: "`xs` 28 · `sm` 36 · `default` 44 pt (48 dp en Android) · `lg` 52, letra de 17 y `rounded-xl`. Los chicos llegan a 44 con `hitSlop`.",
      },
      tocar: {
        web: "`onClick` con el puntero, o Intro y espacio con el teclado.",
        app: "`onPress` con el dedo: iOS oscurece el fondo y Android pinta el ripple. No vibra salvo que pidas `haptic`.",
      },
      estados: {
        web: "Reposo, encima, foco, presionado y desactivado. No tiene «cargando»: se pinta a mano con `Spinner`.",
        app: "Reposo, pulsado, cargando y desactivado. No hay «encima»: el dedo no flota sobre la pantalla.",
      },
      disposicion: {
        web: "En fila, el principal al final y las secundarias a su izquierda.",
        app: "En el pie de una hoja se apilan a lo ancho, el principal arriba. Las secundarias de pantalla van a la cabecera.",
      },
      lector: {
        web: "Es un `button` nativo y el nombre es su texto. Los de solo icono llevan `aria-label` y tooltip.",
        app: "`role=\"button\"` y el texto como nombre. En los de solo icono, `aria-label` es obligatorio porque no hay tooltip.",
      },
      soloApp: {
        web: "No existen en la web: la carga se pinta con `Spinner` y el ancho completo con `w-full`.",
        app: "`loading` con `loadingLabel` («Cobrando…»), `haptic` y `fullWidth` vienen en la pieza.",
      },
      soloWeb: {
        web: "`asChild` para un enlace con forma de botón, `type=\"submit\"` y el hover.",
        app: "No existen en la app: los enlaces van con el enlace de Expo Router (`asChild`) y no hay formularios HTML.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Blanco de 44 × 44 pt, estado pulsado siempre e indicador de actividad dentro del botón con otra etiqueta.", url: "https://developer.apple.com/design/human-interface-guidelines/buttons" },
      { system: "Material 3", how: "Cinco tamaños en M3 Expressive y forma que cambia al pulsar.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/CommonButton.md" },
      { system: "Android", how: "Todo lo que se toca mide al menos 48 × 48 dp.", url: "https://developer.android.com/guide/topics/ui/accessibility/apps" },
      { system: "Ant Design Mobile", how: "Cuatro tamaños, `block` a lo ancho y `loading` con `loadingText`.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/button/index.en.md" },
      { system: "Polaris", how: "`fullWidth` para botones apilados en columnas estrechas y estado de carga propio.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/actions/button.mdx" },
    ],
  },

  "attention-center": {
    aspects: {
      medidas: {
        web: "Cerrada mide unos 56 px, con icono de 32 y letra de 14. Cada tema es una fila de 52 y la acción de un caso, un botón de 28.",
        app: "Tarjeta de 64 pt como mínimo, icono de 36 y letra de 17. Temas y casos en filas de 56; la acción de un caso se toca en 44.",
      },
      tocar: {
        web: "Clic en la cabecera abre el acordeón. Clic en un tema abre el cajón, que navega con «Atrás».",
        app: "Tocar la tarjeta hace `push` a los temas. La acción de un caso es un botón a la vista y también sale al deslizar la fila.",
      },
      estados: {
        web: "Calma, cerrado, abierto, con «ver N más» y un solo tema.",
        app: "Calma, con temas y con un solo tema, que va directo a sus casos. No hay abierto ni «ver más».",
      },
      disposicion: {
        web: "Acordeón sobre la lista del módulo, con los temas en dos columnas. Bajo 1024 px, temas y casos son pantallas con «Volver».",
        app: "La tarjeta arriba del módulo, a lo ancho. Temas, casos y detalle en tres pantallas de la pila, en una columna.",
      },
      lector: {
        web: "`section` con `aria-label` y la cabecera con `aria-expanded`. El tono solo se ve en el color de la franja.",
        app: "Se lee «Por atender: 3 temas, 12 casos. Lo más urgente: …». El tono se dice con palabra.",
      },
      soloApp: {
        web: "No existe en la web: la acción de un caso es un botón y solo cierra el cajón.",
        app: "Deslizar el caso para hacer su acción, y la vibración con el resultado.",
      },
      soloWeb: {
        web: "`defaultOpen`, `visible` con «ver N más» y los temas en dos columnas.",
        app: "No existen en la app: la tarjeta siempre está cerrada y la pantalla de temas cabe entera.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El estado se muestra de forma pasiva y no solo con color.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
      { system: "Apple HIG", how: "La flecha de la fila entra al siguiente nivel: tema, casos, caso.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Filas de dos líneas con el blanco táctil como alto mínimo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Polaris", how: "Lo crítico primero y con cómo se resuelve; en pantallas chicas el icono puede irse.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx" },
      { system: "Ant Design Mobile", how: "Acordeón en la misma página para la web móvil; Vaho prefiere la pila de pantallas.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/collapse/index.en.md" },
    ],
  },

  switch: {
    aspects: {
      medidas: {
        web: "32 × 18 px, o 24 × 14 con `size=\"sm\"`. Con dedo, el `::after` da 44 px de toque.",
        app: "Lo que mide el sistema: 51 × 31 pt en iOS y blanco de 48 dp en Android. Con `label`, la fila entera mide 44.",
      },
      tocar: {
        web: "Clic en el control o en su `Label`, o espacio con el teclado.",
        app: "Tocar o arrastrar el mango; tocar el texto también lo cambia. El háptico lo pone el sistema.",
      },
      estados: {
        web: "Encendido, apagado, desactivado y con error (`aria-invalid`). No tiene «guardando».",
        app: "Encendido, apagado, desactivado y guardando (`pending`). No hay error: un interruptor no se equivoca.",
      },
      disposicion: {
        web: "Suelto junto a su `Label`, o dentro de un `Field` o de una fila de ajustes.",
        app: "Siempre en una fila: texto a la izquierda y control a la derecha. Fuera de una lista, la app usa `toggle`.",
      },
      lector: {
        web: "Radix le da `role=\"switch\"` y `aria-checked`; el nombre sale del `Label`.",
        app: "El control del sistema dice «activado» o «desactivado». `label` es el nombre y `description`, la pista.",
      },
      soloApp: {
        web: "No existen en la web: la etiqueta va aparte y la espera se resuelve con `disabled`.",
        app: "`label`, `description` y `pending`, que muestra el giro y bloquea mientras guarda.",
      },
      soloWeb: {
        web: "`size=\"sm\"`, `defaultChecked` para usarlo sin estado y `aria-invalid`.",
        app: "No existen en la app: la medida es del sistema y el valor siempre va controlado con `checked`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iOS el interruptor va solo en una fila de lista; fuera de ella, un botón de dos estados.", url: "https://developer.apple.com/design/human-interface-guidelines/toggles" },
      { system: "Material 3", how: "Pista y mango con icono opcional; el alto mínimo es el blanco de 48 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Switch.md" },
      { system: "Ant Design Mobile", how: "51 × 31 px y `loading` mientras dura la promesa de `onChange`.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/switch/index.en.md" },
    ],
  },

  select: {
    aspects: {
      medidas: {
        web: "Campo de 40 px, letra de 13 y `rounded-md`. Las opciones miden unos 36 px; por debajo de 1024 px, 48.",
        app: "Campo de 44 pt (48 dp en Android), letra de 17 y `rounded-xl`. Las filas son las del menú del sistema o de 56.",
      },
      tocar: {
        web: "Clic abre la lista. Con teclado: flechas, escribir para saltar, Intro para elegir y Esc para cerrar.",
        app: "Un toque abre el menú, la hoja o la pantalla de selección. Elegir vibra «selección» y cierra.",
      },
      estados: {
        web: "Sin elegir, elegido, abierto con el borde en primario, desactivado y con error.",
        app: "Sin elegir, elegido, desactivado y con error. El campo no tiene «abierto»: lo abierto es el menú.",
      },
      disposicion: {
        web: "Lista flotante pegada al campo. Por debajo de 1024 px sube desde abajo, a lo ancho.",
        app: "Hasta 7 opciones de texto, menú del sistema en iOS y hoja de acciones en Android. Desde 8, pantalla de selección.",
      },
      lector: {
        web: "El campo es `combobox` con `aria-expanded`; cada opción es `option` con `aria-selected`.",
        app: "`combobox` con el valor en `accessibilityValue`; sin valor dice «Sin elegir». El menú lo lee el sistema.",
      },
      soloApp: {
        web: "No existe en la web: la lista siempre es la misma, con desplazamiento si son muchas.",
        app: "`presentation` fuerza menú o pantalla, y el buscador aparece solo con más de 10 opciones.",
      },
      soloWeb: {
        web: "Grupos con `SelectGroup` y `SelectLabel`, separadores, `position` y `size`.",
        app: "No existen en la app: las opciones llegan en `options` y la posición la decide el sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Lista corta en un menú, media en un picker y muy larga en una lista con índice.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Apple HIG", how: "Lo más usado arriba; un menú largo se divide.", url: "https://developer.apple.com/design/human-interface-guidelines/menus" },
      { system: "Material 3", how: "El campo de selección es un menú que cuelga del campo (exposed dropdown).", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md" },
      { system: "Ionic", how: "Alerta, hoja de acciones, popover o modal; la hoja elige al tocar y no admite varias.", url: "https://ionicframework.com/docs/api/select" },
      { system: "Polaris", how: "El `select` del navegador, que en el teléfono abre el selector del sistema.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/select.mdx" },
    ],
  },

  "data-list-block": {
    aspects: {
      medidas: {
        web: "Controles de cabecera de 32 px, cabecera de tabla de 40 y celdas con 8 px de relleno. En lista, filas de unos 60.",
        app: "Un bloque a 16 pt del borde, con filas de 56 (44 en `sm`), título de 17 y detalle de 15. Cada acción al deslizar mide 80 de ancho.",
      },
      tocar: {
        web: "Clic en la fila, el menú «más» de cada fila y el clic derecho. Con dedo, mantener pulsado abre ese menú.",
        app: "Tocar abre la ficha y deslizar actúa. Mantener pulsado abre el menú en iOS y selecciona en Android.",
      },
      estados: {
        web: "Cargando, vacío, sin resultados, error, seleccionando y paginado con «Página 1 de 4» en escritorio.",
        app: "Cargando con la silueta dentro del bloque, vacío, sin resultados, error, seleccionando y tirando para actualizar. No hay páginas: carga al llegar al final.",
      },
      disposicion: {
        web: "Tabla con columnas en escritorio; bajo 1024 px, un bloque de filas y una sola línea de controles: buscador y «Filtros» con su cifra. Vistas, orden y «Seleccionar» van en su hoja.",
        app: "Siempre un bloque de filas, igual con 3 que con 300. Búsqueda en la cabecera del sistema, filtros en una hoja y la selección en una barra abajo.",
      },
      lector: {
        web: "Tabla o lista del navegador; cada casilla dice «Seleccionar Carlos». `aria-busy` marca la recarga.",
        app: "Cada fila se lee de una vez con título, detalle y cifra. El total y los marcados se anuncian al cambiar.",
      },
      soloApp: {
        web: "No existe en la web: con puntero no se tira de la lista ni se desliza una fila.",
        app: "`onRefresh`, `onRowPress`, filas deslizables y la pulsación larga para seleccionar.",
      },
      soloWeb: {
        web: "Columnas configurables y redimensionables, paginado con números y detalle desplegable en la fila.",
        app: "No existen en la app: no hay columnas y el detalle de un registro es su ficha.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Filas para leer texto, modo edición para seleccionar y flecha solo para entrar.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Filas de una, dos o tres líneas con el blanco táctil como alto mínimo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Polaris", how: "La tabla pasa a filas en pantalla chica; las acciones en lote se quitan solo si no son esenciales.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx" },
      { system: "Ant Design Mobile", how: "Deslizar descubre acciones a cada lado y se cierra al tocar fuera.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/swipe-action/index.en.md" },
    ],
  },

  calendar: {
    aspects: {
      medidas: {
        web: "Celdas de 40 px, letra de 14, `rounded-md` y flechas de mes de 28. Con dedo, cada día se toca en 44.",
        app: "Las del selector del sistema: estilo `graphical` en iOS y el calendario en línea de Material en Android.",
      },
      tocar: {
        web: "Puntero, o flechas del teclado para moverse y Re Pág o Av Pág para cambiar de mes.",
        app: "Toque para elegir y deslizar entre meses, con el háptico que trae el sistema.",
      },
      estados: {
        web: "Hoy, elegido, rango, fuera del mes, desactivado, foco de teclado y encima.",
        app: "Hoy, elegido, rango, fuera del mes y desactivado. Sin foco ni encima: los pinta el sistema.",
      },
      disposicion: {
        web: "Suelto o dentro de un `Popover`; en pantalla chica, dentro de la hoja de abajo.",
        app: "No va suelto: vive dentro de `DatePicker`, en línea con `inline` o en la hoja del sistema.",
      },
      lector: {
        web: "La rejilla de react-day-picker, con el nombre completo de cada día.",
        app: "El que trae el control del sistema, con la fecha completa en VoiceOver y TalkBack.",
      },
      soloApp: {
        web: "No aplica: la app no suma nada al mes, lo dibuja el sistema.",
        app: "No aplica: no hay pieza propia, es el selector de cada sistema.",
      },
      soloWeb: {
        web: "Dos meses lado a lado, marcas propias por día y el dibujo de Vaho.",
        app: "No existen en la app: el selector de Material no admite marcas por día.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Fecha en estilo compacto, en línea (un calendario) o con ruedas, siempre cerca del campo.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Material 3", how: "Calendario acoplado bajo el campo, modal o entrada escrita; el modal admite rangos.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Ant Design Mobile", how: "Mes propio para la web móvil, con texto arriba o abajo de cada día.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker-view/calendar-picker-view.en.md" },
    ],
  },
};
