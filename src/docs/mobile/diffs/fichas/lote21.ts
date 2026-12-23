import type { PieceSpecs } from "../spec";

/** barberlytics-logo, border-beam, button-group, card, carousel, checkbox, collapsible, command, context-menu, dialog, dropdown-menu. */
export const SPECS_LOTE21: PieceSpecs = {
  "barberlytics-logo": {
    aspects: {
      medidas: {
        web: "SVG de 32 px de alto por defecto; el ancho sale de la proporción. No se toca, así que no tiene área táctil.",
        app: "El mismo SVG en `react-native-svg`, con `height` en pt y 32 por defecto. No se toca y no pide blanco táctil.",
      },
      tocar: {
        web: "No responde al puntero. Si el marco lo envuelve en un enlace, el clic lleva al inicio.",
        app: "No se toca: en la app el inicio es la primera pestaña, no el logo.",
      },
      estados: {
        web: "Tres tintas: `brand`, `ai` y `mono`. Sigue al tema y al modo oscuro por `currentColor`.",
        app: "Las mismas tres tintas. Cambia de modo con el sistema, sin recargar la pantalla.",
      },
      disposicion: {
        web: "En la cabecera del menú lateral, en el login y en la página legal.",
        app: "Solo en la entrada y en «Acerca de». La cabecera lleva el título de la pantalla, no el logo.",
      },
      lector: {
        web: "`role=\"img\"` con `aria-label` igual a `title`, que vale «Barberlytics».",
        app: "`accessibilityRole=\"image\"` y `accessibilityLabel` con el nombre. Junto al nombre escrito, se oculta al lector.",
      },
      soloApp: {
        web: "No existe en la web: la pestaña del navegador lleva el favicon y ya está.",
        app: "La pantalla de arranque usa una imagen fija de 200 × 80 dp en Android, no este componente.",
      },
      soloWeb: {
        web: "El logo fijo en la cabecera del menú lateral y las descargas de la página Marca.",
        app: "No existen en la app: Apple pide no repetir el logo en cada pantalla y las descargas son de la doc.",
      },
    },
    references: [
      { system: "Apple HIG", how: "No mostrar el logo por toda la app; la marca cede el sitio al contenido.", url: "https://developer.apple.com/design/human-interface-guidelines/branding" },
      { system: "Android", how: "La imagen de marca del arranque mide 200 × 80 dp.", url: "https://developer.android.com/develop/ui/views/launch/splash-screen" },
      { system: "Atlassian", how: "Margen mínimo alrededor del logo y solo el isotipo cuando no cabe completo.", url: "https://atlassian.design/foundations/logos" },
    ],
  },

  "border-beam": {
    aspects: {
      medidas: {
        web: "Capa sobre todo el borde, de 1,5 px de grosor, con el radio del padre. Un cuadrado de 4000 px gira detrás.",
        app: "Un `Rect` de SVG del tamaño del padre, trazo de 1,5 pt y `radius` que pasa el padre. Sin capa gigante.",
      },
      tocar: {
        web: "No recibe el puntero: `pointer-events-none` deja pasar el clic a lo de debajo.",
        app: "`pointerEvents=\"none\"`: el toque llega a la tarjeta o al campo que rodea.",
      },
      estados: {
        web: "Solo animado, una vuelta cada 15 s por defecto. No tiene estado quieto.",
        app: "Animado, quieto con el degradado si hay «Reducir movimiento» y parado fuera de pantalla.",
      },
      disposicion: {
        web: "Encima del borde de una sola tarjeta: hoy, el campo del chat de la reserva.",
        app: "Alrededor de una sola pieza por pantalla, nunca en una lista.",
      },
      lector: {
        web: "Es un `div` vacío: no dice nada, pero tampoco lleva `aria-hidden`.",
        app: "Oculto al lector con `accessibilityElementsHidden` e `importantForAccessibility`.",
      },
      soloApp: {
        web: "No existe en la web: el haz gira aunque la tarjeta salga de la pantalla.",
        app: "Se pausa fuera de pantalla para no gastar batería.",
      },
      soloWeb: {
        web: "`anchor` fija el ángulo de salida del degradado cónico.",
        app: "No existe en la app: el trazo recorre el rectángulo y no hay ángulo que fijar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El movimiento es opcional y no debe ser la única señal.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" },
      { system: "Material 3", how: "Duraciones y curvas del sistema de movimiento de Android.", url: "https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md" },
      { system: "Reanimated", how: "`useReducedMotion` lee el ajuste del sistema para quitar el movimiento.", url: "https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/" },
    ],
  },

  "button-group": {
    aspects: {
      medidas: {
        web: "Botones pegados de 32 px, con los radios internos a cero y el borde solapado 1 px.",
        app: "No hay grupo: cada botón mide 44 pt (48 dp en Android) y va separado 8 pt del vecino.",
      },
      tocar: {
        web: "Cada botón responde a su clic; con el teclado, Tab pasa de uno a otro.",
        app: "Cada botón se toca suelto. Si las opciones eligen un valor, es `segmented-control`.",
      },
      estados: {
        web: "Los de cada botón; el que tiene foco sube por encima del vecino con `z-10`.",
        app: "Los de cada botón. No hay foco que subir: el dedo no deja anillo.",
      },
      disposicion: {
        web: "En fila o en columna con `orientation`, con `ButtonGroupSeparator` entre botones sin borde.",
        app: "Una acción a la vista y las demás en el «⋯» de `Menu`. Para elegir, el control segmentado.",
      },
      lector: {
        web: "`role=\"group\"` sin nombre propio: conviene darle `aria-label`.",
        app: "Cada botón con su verbo; el «⋯» dice «Más acciones».",
      },
      soloApp: {
        web: "No existe en la web: el «⋯» con el resto de acciones lo pone cada pantalla.",
        app: "El menú del sistema guarda las acciones que no caben, como el desborde del grupo de Material.",
      },
      soloWeb: {
        web: "Toda la pieza: el grupo pegado y su separador.",
        app: "No existe en la app: Apple pide no poner botones chicos en fila y el grupo tiene cero usos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Blanco de 44 pt y evitar botones pequeños en fila o en columna.", url: "https://developer.apple.com/design/human-interface-guidelines/buttons" },
      { system: "Apple HIG", how: "Un control segmentado agrupa opciones o acciones del mismo tipo, sin mezclarlas.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Grupo estándar con 12 dp entre botones, grupo conectado y desborde a un menú.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ButtonGroup.md" },
      { system: "Material 3", how: "El botón dividido junta la acción y un menú con 2 dp de separación.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/SplitButton.md" },
    ],
  },

  card: {
    aspects: {
      medidas: {
        web: "Radio de 16 px, borde al 60 %, sombra suave y 24 px por dentro. El título mide 18.",
        app: "Radio de 16 pt, el mismo borde, sin sombra y 24 pt por dentro. El título es un `Heading`.",
      },
      tocar: {
        web: "No se toca: es una superficie. Lo que se pulsa son los botones de dentro.",
        app: "Con `onPress`, la tarjeta entera es el botón y se oscurece al tocar.",
      },
      estados: {
        web: "Uno solo, en reposo. No tiene pulsado ni encima.",
        app: "Reposo y, con `onPress`, pulsado y desactivado.",
      },
      disposicion: {
        web: "En rejilla de dos o tres columnas en escritorio; una sola bajo 640 px.",
        app: "Siempre en una columna, a lo ancho, con 16 pt de margen a los lados.",
      },
      lector: {
        web: "Un `div` sin rol. `CardTitle` es un `div`, no un encabezado.",
        app: "Sin `onPress` no se anuncia. Con `onPress` es `button` y `accessibilityLabel` resume la tarjeta.",
      },
      soloApp: {
        web: "No existe en la web: para pulsar una tarjeta se usa `selectable-card` o un enlace.",
        app: "`onPress` en la propia tarjeta, con el oscurecido del sistema.",
      },
      soloWeb: {
        web: "La sombra y las subpiezas `CardHeader`, `CardTitle`, `CardDescription` y `CardFooter`.",
        app: "No existen en la app: el contenido va con `Heading`, `Text` y `Separator`, y el borde basta.",
      },
    },
    references: [
      { system: "Material 3", how: "Tarjeta con contorno por defecto, sin elevación, y 8 dp de margen en móvil.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Apple HIG", how: "iOS no tiene tarjeta: agrupa con la lista agrupada y su espacio entre grupos.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Ant Design Mobile", how: "Tarjeta con título, `extra` a la derecha, `onClick` propio y radio de 8 px.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/card/index.en.md" },
    ],
  },

  carousel: {
    aspects: {
      medidas: {
        web: "Cada página a lo ancho. Las flechas miden 28 px y quedan 48 px fuera del carrusel.",
        app: "Página a lo ancho con 16 pt de margen. Puntos de 8 pt en una franja tocable de 44.",
      },
      tocar: {
        web: "Arrastrar con el ratón o el dedo, clic en las flechas y flechas del teclado.",
        app: "Deslizar con `pagingEnabled`. Tocar a un lado de los puntos pasa de página y vibra «selección».",
      },
      estados: {
        web: "Primera, intermedia y última página; la flecha del extremo se apaga.",
        app: "Una página sin puntos, varias con puntos y más de diez con contador «2 de 14».",
      },
      disposicion: {
        web: "En fila horizontal, con las flechas a los lados.",
        app: "Fila horizontal con los puntos centrados debajo. Las fotos de la galería van a pantalla completa.",
      },
      lector: {
        web: "`aria-roledescription` «Carrusel» y «Diapositiva». Las flechas dicen «Diapositiva anterior» y «Diapositiva siguiente».",
        app: "Es ajustable: deslizar arriba o abajo con VoiceOver cambia de página y anuncia «Foto 2 de 5».",
      },
      soloApp: {
        web: "No existe en la web: la página cambia sin vibrar y sin acciones del lector.",
        app: "La vibración al cambiar de página con el dedo y las acciones de subir y bajar del lector.",
      },
      soloWeb: {
        web: "Las flechas, el teclado, la orientación vertical y `opts.loop` de Embla.",
        app: "No existen en la app: el dedo pasa las páginas y Apple pide puntos, no flechas.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Puntos centrados abajo, tocar a un lado pasa de página y más de diez puntos no se cuentan.", url: "https://developer.apple.com/design/human-interface-guidelines/page-controls" },
      { system: "Material 3", how: "Cinco formas de carrusel, entre ellas la de pantalla completa, con ajuste al elemento más cercano.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Carousel.md" },
      { system: "Ant Design Mobile", how: "`Swiper` con gesto, indicador de página propio y `loop` opcional.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/swiper/index.en.md" },
    ],
  },

  checkbox: {
    aspects: {
      medidas: {
        web: "Casilla de 16 px con marca de 14. Con dedo, el `::after` da 44 px de toque.",
        app: "Marca `SelectMark` de 24 pt con radio de 6. Con `label`, la fila entera mide 44 como mínimo.",
      },
      tocar: {
        web: "Clic en la casilla o en su `Label`, o espacio con el teclado.",
        app: "Tocar la marca o cualquier parte de la fila. Vibra «selección» al cambiar.",
      },
      estados: {
        web: "Sin marcar, marcada, a medias, desactivada, con error y con foco.",
        app: "Sin marcar, marcada, a medias, desactivada y con error. No hay foco: el dedo no lo deja.",
      },
      disposicion: {
        web: "A la izquierda de su texto, suelta o en filas de tabla y filtros.",
        app: "A la izquierda de una fila con texto y descripción, una debajo de otra.",
      },
      lector: {
        web: "Radix le da `role=\"checkbox\"` y `aria-checked`, con «mixed» para la de a medias.",
        app: "`accessibilityRole=\"checkbox\"` con `checked: \"mixed\"` a medias. La descripción va de pista.",
      },
      soloApp: {
        web: "No existen en la web: el texto va en un `Label` aparte y no vibra.",
        app: "`label` y `description` en la pieza, y la vibración al marcar.",
      },
      soloWeb: {
        web: "`name` y `value` para enviar un formulario, y el anillo de foco.",
        app: "No existen en la app: no hay formularios HTML ni teclado que mueva el foco.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La casilla es de macOS; en iOS se usa el interruptor en una fila de lista.", url: "https://developer.apple.com/design/human-interface-guidelines/toggles" },
      { system: "Material 3", how: "Marcada, sin marcar y a medias, cada una con su versión de error.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Checkbox.md" },
      { system: "Ant Design Mobile", how: "Marca de 22 px, texto de 17 y `block` para ocupar la fila.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/checkbox/index.en.md" },
      { system: "Android", how: "Todo lo que se toca mide al menos 48 × 48 dp.", url: "https://developer.android.com/guide/topics/ui/accessibility/apps" },
    ],
  },

  collapsible: {
    aspects: {
      medidas: {
        web: "No tiene medida propia: la pone el disparador que le pases. El contenido entra en 200 ms.",
        app: "Fila de 48 pt con el título, el resumen y un chevrón pequeño. El contenido entra en 180 ms.",
      },
      tocar: {
        web: "Clic en el disparador, o Intro y espacio con el teclado.",
        app: "Tocar cualquier parte de la fila. Vibra «selección» al abrir y al cerrar.",
      },
      estados: {
        web: "Abierto, cerrado y desactivado. Sin movimiento con `motion-reduce`.",
        app: "Abierto y cerrado, con el resumen visible solo cerrado. Quieto con «Reducir movimiento».",
      },
      disposicion: {
        web: "Donde lo pongas: suele ir dentro de una tarjeta o de un panel.",
        app: "Una fila a lo ancho y el contenido debajo, empujando lo que sigue.",
      },
      lector: {
        web: "El disparador lleva `aria-expanded` y `aria-controls` hacia el contenido.",
        app: "`button` con el estado `expanded`; dice el título y, cerrado, su resumen.",
      },
      soloApp: {
        web: "No existe en la web: el disparador es libre y nadie pinta el resumen.",
        app: "`title` y `summary` en la pieza, la fila ya hecha y la vibración.",
      },
      soloWeb: {
        web: "Disparador libre con `asChild`, `disabled` y `forceMount`.",
        app: "No existen en la app: la fila es siempre la misma y lo cerrado no se monta.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Ocultar el detalle hasta que importe, con una etiqueta que diga qué se abre.", url: "https://developer.apple.com/design/human-interface-guidelines/disclosure-controls" },
      { system: "Material 3", how: "Filas de lista con el blanco táctil como alto mínimo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "Paneles con flecha que gira y modo acordeón opcional.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/collapse/index.en.md" },
    ],
  },

  command: {
    aspects: {
      medidas: {
        web: "Ventana a un tercio del alto, lista de 288 px como máximo y filas de unos 32 px que crecen a 44 con dedo.",
        app: "No hay paleta: la búsqueda es una pantalla con la barra del sistema y filas de 44 pt o más.",
      },
      tocar: {
        web: "⌘K la abre; las flechas recorren, Intro elige y Esc cierra.",
        app: "Tocar «Buscar» abre la pantalla. Tocar una fila la abre y el gesto atrás vuelve.",
      },
      estados: {
        web: "Vacía, con grupos, sin resultados y con la fila activa marcada por `FluidHighlight`.",
        app: "Recientes antes de escribir, resultados por tipo y sin resultados. No hay fila activa.",
      },
      disposicion: {
        web: "Ventana flotante sobre la pantalla, o lista dentro de los selectores.",
        app: "Pantalla propia en la ruta `/buscar`; en los selectores, `selection-screen`.",
      },
      lector: {
        web: "`combobox` con `listbox`; el título oculto dice «Buscar», en el idioma de la cuenta.",
        app: "La barra del sistema se anuncia como búsqueda y cada fila dice su nombre y su tipo.",
      },
      soloApp: {
        web: "No existe en la web: la paleta no guarda búsquedas recientes.",
        app: "Las búsquedas recientes guardadas en el teléfono.",
      },
      soloWeb: {
        web: "Toda la paleta: el atajo ⌘K, los atajos por fila y el recorrido con flechas.",
        app: "No existen en la app: un teléfono no tiene teclado de atajos y Apple pide pantalla de búsqueda.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Campo de búsqueda con sugerencias recientes y barra de alcance para filtrar.", url: "https://developer.apple.com/design/human-interface-guidelines/search-fields" },
      { system: "Material 3", how: "`SearchView` es un modal a pantalla completa que abre la barra de búsqueda.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md" },
      { system: "Ant Design Mobile", how: "`SearchBar` con botón para cancelar que limpia lo escrito.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/search-bar/index.en.md" },
    ],
  },

  "context-menu": {
    aspects: {
      medidas: {
        web: "Globo de 160 px de ancho mínimo, radio de 12 y filas de unos 32 px que crecen a 44 con dedo.",
        app: "En iOS, el menú del sistema. En Android, la hoja de acciones con filas de 48 dp y «Cancelar» de 48.",
      },
      tocar: {
        web: "Clic derecho sobre el elemento; con dedo, Radix lo abre al mantener pulsado.",
        app: "Mantener pulsado. iOS agranda la fila como vista previa; Android vibra y abre la hoja.",
      },
      estados: {
        web: "Cerrado, abierto, fila activa, desactivada, destructiva, con casilla y con submenú.",
        app: "Cerrado y abierto. Lo que no aplica se esconde, no se apaga. La destructiva va al final, en rojo.",
      },
      disposicion: {
        web: "Globo anclado al puntero, encima de la pantalla.",
        app: "iOS: menú sobre la fila agrandada. Android: hoja desde abajo con el nombre de lo que se toca.",
      },
      lector: {
        web: "`menu` con `menuitem`. Nada avisa de que el elemento tiene menú.",
        app: "Las mismas acciones están a la vista en otro sitio, así el lector no depende de mantener pulsado.",
      },
      soloApp: {
        web: "No existe en la web: no hay vista previa ni vibración al abrir.",
        app: "La vista previa de iOS y la vibración al abrir en Android.",
      },
      soloWeb: {
        web: "Atajos de teclado, casillas y radios dentro del menú, y submenús de varios niveles.",
        app: "No existen en la app: Apple quita los atajos del menú contextual y pide un solo nivel de submenú.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pocas acciones, también a la vista, sin atajos, un nivel de submenú y lo destructivo al final.", url: "https://developer.apple.com/design/human-interface-guidelines/context-menus" },
      { system: "Material 3", how: "Android tiene su estilo de menú contextual y menús emergentes anclados.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md" },
      { system: "Ant Design Mobile", how: "La hoja de acciones con acción peligrosa, descripción y botón para cancelar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md" },
    ],
  },

  dialog: {
    aspects: {
      medidas: {
        web: "Ventana centrada de 384 px como máximo, radio de 12 y 16 px por dentro. La equis mide 28.",
        app: "Hoja del sistema con radio de 24, asa visible y alto de su contenido. Galería y reserva, a pantalla completa.",
      },
      tocar: {
        web: "La equis, Esc o clic en el velo la cierran.",
        app: "Deslizar hacia abajo o el atrás de Android la cierran. «Cancelar» va a la izquierda de la cabecera.",
      },
      estados: {
        web: "Abierta y cerrada; con «Reducir movimiento» aparece sin zoom.",
        app: "Alto del contenido, mitad y completa. Con cambios sin guardar, pide confirmar antes de cerrar.",
      },
      disposicion: {
        web: "Centrada sobre un velo. En el pie, los botones se apilan bajo 640 px.",
        app: "Desde abajo, como una ruta de la pila. El botón principal va a lo ancho en el pie.",
      },
      lector: {
        web: "`dialog` de Radix con su título y foco atrapado. La equis dice «Cerrar».",
        app: "El sistema anuncia la hoja y el foco va al título. Volver al cerrar es del sistema.",
      },
      soloApp: {
        web: "No existe en la web: la ventana tiene una sola altura y no tiene URL.",
        app: "Alturas, cerrar deslizando, el atrás de Android y una URL por hoja.",
      },
      soloWeb: {
        web: "Ventana centrada, cierre con Esc o clic fuera y `showCloseButton` en el pie.",
        app: "No existen en la app: Apple no centra ventanas en el teléfono y no hay teclado para Esc.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Hojas con alturas media y grande, asa, «Cancelar» a la izquierda y pantalla completa para fotos.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Material 3", how: "Diálogo básico y de pantalla completa, con márgenes de 24 dp a los lados.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md" },
      { system: "Material 3", how: "Hoja inferior modal con asa, mitad del alto y ancho máximo de 640 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
      { system: "Ant Design Mobile", how: "Diálogo centrado solo para decisiones cortas; el contenido va en `Popup` desde abajo.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dialog/index.en.md" },
    ],
  },

  "dropdown-menu": {
    aspects: {
      medidas: {
        web: "Globo de 160 a 384 px, radio de 12 y filas de unos 32 px que crecen a 44 con dedo.",
        app: "El «⋯» mide 36 y se toca en 44. iOS usa el menú del sistema; Android, filas de 48 dp en la hoja.",
      },
      tocar: {
        web: "Clic en el disparador. Flechas, escribir para saltar, Intro para elegir y Esc para cerrar.",
        app: "Tocar el «⋯» y luego la acción. El submenú abre una segunda hoja con su nombre.",
      },
      estados: {
        web: "Abierto, fila activa con `FluidHighlight`, desactivada, destructiva, con casilla o radio.",
        app: "Abierto, desactivada, destructiva y elegida con «✓». No hay fila activa: el dedo no la recorre.",
      },
      disposicion: {
        web: "Globo anclado al disparador con `align` y `side`. Bajo 1024 px es la hoja de acciones, con filas de 48 y «Cancelar».",
        app: "iOS: menú anclado al «⋯». Android: hoja de acciones desde abajo.",
      },
      lector: {
        web: "`menu` y `menuitem`; el disparador lleva `aria-haspopup` y `aria-expanded`.",
        app: "El disparador dice «Más acciones» y cada fila, su verbo. El sistema anuncia el menú.",
      },
      soloApp: {
        web: "No existe en la web: el navegador no vibra.",
        app: "La vibración que pone el sistema.",
      },
      soloWeb: {
        web: "Atajos, `inset`, `align`, `side`, `sideOffset`, el resaltado que sigue al puntero y submenús anidados.",
        app: "No existen en la app: no hay teclado de atajos ni puntero, y el sistema coloca el menú.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Lo importante primero, grupos con separador y submenús con chevrón.", url: "https://developer.apple.com/design/human-interface-guidelines/menus" },
      { system: "Apple HIG", how: "El botón que abre un menú de acciones ligadas a lo que hay en pantalla.", url: "https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons" },
      { system: "Material 3", how: "Menú desplegable anclado y menú expuesto para elegir un valor.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md" },
      { system: "Ant Design Mobile", how: "La hoja de acciones con «Cancelar», descripción y acción peligrosa.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md" },
    ],
  },
};
