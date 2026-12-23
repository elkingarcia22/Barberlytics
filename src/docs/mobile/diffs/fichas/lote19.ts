import type { PieceSpecs } from "../spec";

const HIG = "https://developer.apple.com/design/human-interface-guidelines";
const COMPOSE = "https://developer.android.com/develop/ui/compose/components";
const MDC = "https://github.com/material-components/material-components-android/blob/master/docs/components";
const ADM = "https://github.com/ant-design/ant-design-mobile/blob/master/src/components";
const POLARIS_CHOICE = "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/choice-list.mdx";

/** panel-field, radio-card-group, segmented-control, select-mark, selectable-card, selectable-row, template-tile, action-sheet, bottom-sheet, keyboard-footer, pull-to-refresh. */
export const SPECS_LOTE19: PieceSpecs = {
  "panel-field": {
    aspects: {
      medidas: {
        web: "Campo de 64 px como mínimo, `rounded-xl`, foto de 36, nombre del campo de 12, valor de 14 y detalle de 12.",
        app: "Fila de 64 pt como mínimo, foto de 40, valor de 17, nombre y detalle de 13. Toda la fila es el blanco.",
      },
      tocar: {
        web: "Clic o Intro abre la lista debajo del campo y la flecha gira hacia arriba.",
        app: "Tocar hace `push` a la pantalla de selección. Elegir vibra «selección» y vuelve sola.",
      },
      estados: {
        web: "Vacío, elegido, abierto con tinte de marca, bloqueado con candado y con acción aparte.",
        app: "Vacío, elegido, bloqueado y con acción. No hay «abierto»: la lista es otra pantalla.",
      },
      disposicion: {
        web: "Apilado en el panel o en la hoja, con su `InlineList` abierta en su sitio.",
        app: "En una columna a lo ancho. Un nombre largo pasa a dos líneas aunque haya una acción al lado. La flecha apunta a la derecha porque entra, no despliega.",
      },
      lector: {
        web: "`button` con `aria-expanded`. Bloqueado es un `div` sin rol: no dice que no se puede cambiar.",
        app: "Se lee «Barbero: Andrés. Botón». Bloqueado suma el motivo: «Bloqueado: ya ingresó».",
      },
      soloApp: {
        web: "No existen en la web: el campo bloqueado no responde y no hay háptico.",
        app: "Tocar un campo bloqueado muestra su motivo en un aviso. Elegir vibra.",
      },
      soloWeb: {
        web: "`open` con el filo y el tinte de marca, y la lista abierta dentro de la hoja.",
        app: "No existe en la app: `open` se va, porque la lista es otra pantalla.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La fila de una lista que navega entra al siguiente nivel; la de opciones marca con check.", url: `${HIG}/lists-and-tables` },
      { system: "Apple HIG", how: "Conjuntos grandes de opciones van en una lista o tabla, no en un selector.", url: `${HIG}/pickers` },
      { system: "Material 3", how: "Cada opción es una fila entera de 56 dp con `Role.RadioButton` y grupo seleccionable.", url: `${COMPOSE}/radio-button` },
      { system: "Ant Design Mobile", how: "`CheckList` es la lista de opciones que se abre desde la fila.", url: `${ADM}/check-list/index.en.md` },
    ],
  },

  "radio-card-group": {
    aspects: {
      medidas: {
        web: "Tarjetas con `p-5`, icono en caja de 40, título de 14, descripción de 12 y check de 20. Hueco de 16.",
        app: "Filas `SelectableRow` de 56 pt, título de 17, descripción de 15 y marca de 24. Hueco de 8.",
      },
      tocar: {
        web: "Clic en la tarjeta, o flechas y espacio con el teclado, gracias a Radix.",
        app: "Tocar toda la fila elige y vibra «selección». No hay flechas.",
      },
      estados: {
        web: "Elegida con borde y anillo, sin elegir con borde al pasar el puntero y desactivada en gris.",
        app: "Elegida, sin elegir y desactivada. Sin insignia ni icono grande: no caben en una fila.",
      },
      disposicion: {
        web: "Rejilla de 1 a 4 columnas; una sola por debajo de 640 px.",
        app: "Siempre una columna. `columns` no aplica en el teléfono.",
      },
      lector: {
        web: "`radiogroup` de Radix: dice «1 de 3» y se mueve con flechas.",
        app: "`accessibilityRole=\"radiogroup\"` en el grupo y cada fila «radio, seleccionado», con su descripción.",
      },
      soloApp: {
        web: "No existe en la web: el clic no vibra.",
        app: "El háptico de selección al elegir.",
      },
      soloWeb: {
        web: "`columns`, `badge`, `eyebrow`, icono grande y `name` para formularios.",
        app: "No existen en la app: es `CardSelection`, una columna de filas sin formulario HTML.",
      },
    },
    references: [
      { system: "Apple HIG", how: "iOS no tiene radio ni casilla; Vaho dibuja su propia marca en la fila.", url: `${HIG}/toggles` },
      { system: "Material 3", how: "Fila entera de 56 dp con `selectable` y el grupo con `selectableGroup`.", url: `${COMPOSE}/radio-button` },
      { system: "Ant Design Mobile", how: "`Selector` con descripción, columnas y check visible por defecto.", url: `${ADM}/selector/index.en.md` },
      { system: "Polaris", how: "`ChoiceList` apila las opciones con ayuda debajo; para listas largas, el select.", url: POLARIS_CHOICE },
    ],
  },

  "segmented-control": {
    aspects: {
      medidas: {
        web: "`md` de unos 32 px con letra de 12; `sm` de unos 26 con letra de 11. Segmentos de 80 px como mínimo.",
        app: "La medida del sistema en iOS y Android, siempre a lo ancho. En la web de Expo, segmentos de 36 que se tocan en 44.",
      },
      tocar: {
        web: "Clic en el segmento. Con teclado, cada segmento es un tope de tabulación aparte.",
        app: "Un toque elige y vibra «selección». Tocar el elegido no hace nada.",
      },
      estados: {
        web: "Elegido, encima, foco y desactivado, en tres variantes: `solid`, `outline` y `underline`.",
        app: "Elegido, sin elegir, desactivado y con número. No hay «encima» ni variantes.",
      },
      disposicion: {
        web: "En línea o a lo ancho; si no cabe, se desplaza por dentro.",
        app: "Una fila a lo ancho bajo la cabecera. Con cifras o con cuatro opciones, usa una palabra por segmento: lo largo no cabe. Más de cinco pasan a pestañas.",
      },
      lector: {
        web: "`radiogroup` con cada segmento `radio` y `aria-checked`.",
        app: "El control del sistema dice «2 de 3, seleccionado». En iOS y Android aún no llega `accessibilityLabel`.",
      },
      soloApp: {
        web: "No existen en la web: el número va aparte y no vibra.",
        app: "El háptico y el número dentro del texto en iOS («Hoy 4»).",
      },
      soloWeb: {
        web: "`variant`, `size`, icono con texto, `label`, `description` y `error`.",
        app: "No existen en la app: el sistema pinta un solo estilo y no mezcla icono con texto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Unos cinco segmentos en iPhone, texto o imagen pero no los dos, del mismo ancho.", url: `${HIG}/segmented-controls` },
      { system: "Material 3", how: "Botón segmentado de una o varias opciones; con más de cinco, chips.", url: `${COMPOSE}/segmented-button` },
      { system: "Fluent 2 iOS", how: "Cinco en iPhone y siete en iPad; llena su contenedor y nunca baja de línea.", url: "https://fluent2.microsoft.design/components/ios/core/segmentedcontrol/usage" },
      { system: "Ant Design Mobile", how: "`Segmented` con `block` a lo ancho y `disabled` por opción.", url: `${ADM}/segmented/index.en.md` },
    ],
  },

  "select-mark": {
    aspects: {
      medidas: {
        web: "24 px, o 20 en `sm`, con borde de 1 y `rounded-md` en la casilla.",
        app: "24 pt, o 20 en `sm`, con borde de 2. Check de 16 y punto del radio de 8.",
      },
      tocar: {
        web: "No se toca: el clic es del botón que la contiene. Su borde se enciende con el puntero sobre la fila.",
        app: "No se toca: el blanco es la fila o la tarjeta. No reacciona sola al dedo.",
      },
      estados: {
        web: "Vacía y llena. No tiene mixta ni con error.",
        app: "Vacía, llena, mixta, desactivada y con error. No tiene el borde de «encima».",
      },
      disposicion: {
        web: "A la derecha de la fila o de la tarjeta, o a la izquierda con `markPosition`.",
        app: "A la derecha por defecto; a la izquierda en listas con «elegir todos» arriba.",
      },
      lector: {
        web: "`aria-hidden`: el rol y `aria-checked` los lleva el botón padre.",
        app: "`accessibilityElementsHidden` e `importantForAccessibility=\"no-hide-descendants\"`; el estado lo dice la fila.",
      },
      soloApp: {
        web: "No existen en la web: el radio lleno pinta un check, como la casilla.",
        app: "Estado mixto, `invalid` y el punto del radio, para no confundirlo con la casilla.",
      },
      soloWeb: {
        web: "El borde que se enciende con `group-hover/row`.",
        app: "No existe en la app: el dedo no pasa por encima de la fila.",
      },
    },
    references: [
      { system: "Apple HIG", how: "iOS solo documenta interruptor y botón de dos estados; casilla y radio son de macOS.", url: `${HIG}/toggles` },
      { system: "Apple HIG", how: "La lista de opciones marca la elegida con un check tras resaltarla.", url: `${HIG}/lists-and-tables` },
      { system: "Material 3", how: "La tarjeta que se marca pinta un check de 24 dp arriba al final.", url: `${MDC}/Card.md` },
      { system: "Material 3", how: "El radio va con `onClick = null`: la fila manda y el lector oye un solo elemento.", url: `${COMPOSE}/radio-button` },
    ],
  },

  "selectable-card": {
    aspects: {
      medidas: {
        web: "Tarjeta con `p-5`, `rounded-xl`, icono en caja de 40, título de 14 e indicador de 20.",
        app: "Es una `SelectableRow` de 56 pt con título de 17, descripción de 15 y marca de 24.",
      },
      tocar: {
        web: "Clic o Intro en la tarjeta. No se mueve con flechas porque no tiene grupo.",
        app: "Tocar elige y vibra «selección». Mantener no marca: en Vaho abre el menú contextual.",
      },
      estados: {
        web: "Elegida con anillo, sin elegir y desactivada. En `single` la marca vacía solo aparece con el puntero.",
        app: "Elegida, sin elegir y desactivada. La marca siempre se ve, también sin elegir.",
      },
      disposicion: {
        web: "Suelta o en una rejilla de tarjetas.",
        app: "A lo ancho, apilada con las demás. Nunca en rejilla en el teléfono.",
      },
      lector: {
        web: "`role=\"radio\"` o `\"checkbox\"` con `aria-checked`, sin `radiogroup` alrededor.",
        app: "`accessibilityRole` y `accessibilityState={{ checked }}`, con título y descripción en el nombre.",
      },
      soloApp: {
        web: "No existen en la web: la descripción no entra en el nombre accesible y no vibra.",
        app: "El háptico y la descripción dentro del nombre accesible.",
      },
      soloWeb: {
        web: "Icono grande, insignia, `eyebrow` y el anillo de elegida.",
        app: "No existen en la app: la fila no tiene sitio para ellos y no se construye aparte.",
      },
    },
    references: [
      { system: "Material 3", how: "`checkable` pinta un check de 24 dp; el ejemplo marca con pulsación larga.", url: `${MDC}/Card.md` },
      { system: "Apple HIG", how: "Tocar elige y mantener edita; para texto, mejor una lista que una rejilla.", url: `${HIG}/collections` },
      { system: "Ant Design Mobile", how: "`Selector` en bloques con descripción, check y `multiple`.", url: `${ADM}/selector/index.en.md` },
    ],
  },

  "selectable-row": {
    aspects: {
      medidas: {
        web: "56 px como mínimo (64 en `lg`), `rounded-xl` y marca de 24. El enlace de abajo tiene letra de 12.",
        app: "56 pt (48 en `sm`), título de 17, descripción de 15 y marca de 24. La acción se toca en 44.",
      },
      tocar: {
        web: "Clic o Intro en la fila. El enlace de abajo es otro botón.",
        app: "Tocar la fila elige y vibra «selección». La acción es un blanco aparte, a la derecha.",
      },
      estados: {
        web: "Elegida con fondo `primary/10`, encima con `foreground/5`, pulsada y desactivada.",
        app: "Elegida con borde primario, sin elegir, desactivada y con `below` abierto. No hay «encima».",
      },
      disposicion: {
        web: "En una columna dentro de una hoja de la reserva, con el enlace o la cantidad debajo.",
        app: "En una columna dentro de una hoja o de la pantalla de selección. `below` solo aparece al elegirla.",
      },
      lector: {
        web: "`button` con `role` y `aria-checked`; `label` da el nombre completo.",
        app: "`accessibilityRole` y `accessibilityState`, con la descripción sumada al nombre.",
      },
      soloApp: {
        web: "No existen en la web: la descripción va como hijo y `below` se ve siempre.",
        app: "`description` como prop, el háptico y `below` que se abre al elegir.",
      },
      soloWeb: {
        web: "`size=\"lg\"` de 64 y el fondo al pasar el puntero.",
        app: "No existen en la app: el tamaño chico es `sm` y no hay puntero.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La fila de opciones se resalta un momento y muestra el check de elegida.", url: `${HIG}/lists-and-tables` },
      { system: "Material 3", how: "Fila de 56 dp a lo ancho con `selectable`; el radio no recibe el toque.", url: `${COMPOSE}/radio-button` },
      { system: "Ant Design Mobile", how: "`CheckList` con `prefix`, `description` y `extra` a la derecha.", url: `${ADM}/check-list/index.en.md` },
      { system: "Polaris", how: "Cada opción con su ayuda debajo, apiladas.", url: POLARIS_CHOICE },
    ],
  },

  "template-tile": {
    aspects: {
      medidas: {
        web: "`compact` de unos 72 px, `card` con portada de 92 y `rounded-2xl`. Nombre de 13 y medida de 11.",
        app: "`compact` de 72 pt, `row` de 64 y `card` con portada de 92. Nombre de 15 y medida de 13.",
      },
      tocar: {
        web: "Clic abre la plantilla. Con el puntero encima, la miniatura se inclina y entra la flecha.",
        app: "Tocar hace `push` a la plantilla. Estado pulsado con fondo, sin escala ni inclinación.",
      },
      estados: {
        web: "Reposo, encima, foco y `dashed`. Con el dedo la flecha nunca aparece.",
        app: "Reposo, pulsado y `dashed`. No hay «encima»: la flecha se ve siempre en `row`.",
      },
      disposicion: {
        web: "Estante de `compact` en Inicio y rejilla de `card` o lista de `row` en el catálogo.",
        app: "Estante de `compact` que se desliza; buscando, `row` en una columna. `card` es la recomendada, a lo ancho, con el nombre en dos líneas como mucho.",
      },
      lector: {
        web: "`button` con su texto; el `title` con nombre y medida no lo lee el lector en móvil.",
        app: "`accessibilityRole=\"button\"` y el nombre «Plantilla: nombre, medida».",
      },
      soloApp: {
        web: "No existe en la web: el estante se acomoda en rejilla.",
        app: "El estante con scroll horizontal y el estado pulsado.",
      },
      soloWeb: {
        web: "La inclinación y la flecha con el puntero, el barrido `magic-card` y el `title`.",
        app: "No existen en la app: dependen del puntero.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Rejilla o fila horizontal estándar, mejor para imágenes; para texto, una lista.", url: `${HIG}/collections` },
      { system: "Apple HIG", how: "Controles de 44 × 44 pt por defecto y 28 como mínimo.", url: `${HIG}/accessibility` },
      { system: "Material 3", how: "Tarjeta tocable con estado pulsado.", url: `${MDC}/Card.md` },
      { system: "Ant Design Mobile", how: "Opciones en bloque en columnas, con título y descripción.", url: `${ADM}/selector/index.en.md` },
    ],
  },

  "action-sheet": {
    aspects: {
      medidas: {
        web: "Hoy es el `DropdownMenu` anclado: filas de letra 14 que con dedo crecen a 44 px.",
        app: "La hoja del sistema en iOS y Android. En la web de Expo, filas de 48 con letra de 17.",
      },
      tocar: {
        web: "Clic o flechas en el menú; Esc lo cierra.",
        app: "Un toque elige y cierra. Tocar fuera, deslizar o «atrás» de Android cancelan.",
      },
      estados: {
        web: "Abierto, ítem activo, destructivo y desactivado.",
        app: "Abierta, con título, mensaje, elegida y destructiva. La opción apagada se ve atenuada y no responde.",
      },
      disposicion: {
        web: "Anclado al botón que lo abre, por encima o por debajo.",
        app: "Desde abajo, a lo ancho, con la destructiva arriba y «Cancelar» al final en iOS.",
      },
      lector: {
        web: "`menu` con cada ítem `menuitem`.",
        app: "Cada fila es un botón con su verbo; la destructiva se dice con la palabra, no con el rojo.",
      },
      soloApp: {
        web: "No existen en la web: el menú no vibra ni usa la hoja del sistema.",
        app: "La hoja del sistema, el háptico de aviso con destructiva y el color del tema en iOS.",
      },
      soloWeb: {
        web: "Submenús, atajos de teclado y el anclaje al botón.",
        app: "No existen en la app: con dedo no hay atajos y un submenú no cabe en una hoja.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Destructiva arriba, «Cancelar» abajo, título de una línea y sin scroll.", url: `${HIG}/action-sheets` },
      { system: "Material 3", how: "No hay hoja de acciones aparte: se usa la hoja modal, que se cierra tocando fuera.", url: `${MDC}/BottomSheet.md` },
      { system: "Material 3", how: "`ModalBottomSheet` con `onDismissRequest` en Compose.", url: `${COMPOSE}/bottom-sheets` },
      { system: "Ant Design Mobile", how: "`ActionSheet.show()` imperativo, con `danger`, `disabled`, `cancelText` y área segura.", url: `${ADM}/action-sheet/index.en.md` },
    ],
  },

  "bottom-sheet": {
    aspects: {
      medidas: {
        web: "A lo ancho, `rounded-t-2xl`, alto máximo `100dvh - 4rem` y asa de 36 × 4 en una zona de 24 px.",
        app: "La hoja del sistema con radio de 24, alturas `half` y `full` y asa visible. En Android, 640 dp como máximo.",
      },
      tocar: {
        web: "Arrastrar solo desde el asa: pasar 96 px o un tirón rápido la cierran. También el botón «Cerrar».",
        app: "Arrastrar desde cualquier parte entre alturas o hacia abajo para cerrar. «Atrás» de Android también cierra.",
      },
      estados: {
        web: "Abierta y cerrada. No hay alturas: mide lo que su contenido.",
        app: "Media, completa, a medida del contenido y con teclado. Falta «¿Descartar cambios?» al deslizar.",
      },
      disposicion: {
        web: "Sobre la pantalla con velo, la usan `DrawerShell`, `ModalShell` y `SidePanelShell` por debajo de 1024 px.",
        app: "Una ruta de la pila con `presentation: \"formSheet\"` y su propia URL.",
      },
      lector: {
        web: "`dialog` de Radix con título; el asa es `aria-hidden` y el cierre accesible es el botón.",
        app: "El sistema anuncia la hoja. El asa se ajusta con VoiceOver; en Android hace falta el botón «Cerrar».",
      },
      soloApp: {
        web: "No existen en la web: sin alturas, sin URL y sin cerrar desde el contenido.",
        app: "Alturas, cerrar arrastrando desde el contenido, «atrás» de Android y la URL de la ruta.",
      },
      soloWeb: {
        web: "Una sola altura según el contenido y el foco atrapado de Radix.",
        app: "No existen en la app: las alturas son del sistema y el foco lo lleva la pila.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Alturas media y grande, asa que recorre alturas, deslizar para cerrar y una hoja a la vez.", url: `${HIG}/sheets` },
      { system: "Material 3", how: "Asa de 48 dp para TalkBack, ancho máximo de 640 dp y cuatro estados.", url: `${MDC}/BottomSheet.md` },
      { system: "Material 3", how: "`ModalBottomSheet` con `sheetState` para mostrar y ocultar.", url: `${COMPOSE}/bottom-sheets` },
      { system: "Ant Design Mobile", how: "`FloatingPanel` con `anchors` en px y arrastre opcional desde el contenido.", url: `${ADM}/floating-panel/index.en.md` },
      { system: "Apple HIG", how: "Si un gesto cierra una vista, también hay un botón.", url: `${HIG}/accessibility` },
    ],
  },

  haptics: {
    aspects: {
      medidas: {
        web: "Patrones cortos en milisegundos: 6 al cambiar una opción y 12, 60, 18 cuando algo sale bien.",
        app: "No se mide: cada momento pide un háptico del sistema, con la fuerza que tenga el teléfono.",
      },
      tocar: {
        web: "`navigator.vibrate`, solo después de que la persona toque la página.",
        app: "`haptic(\"selection\")` al elegir, `press` al dejar pulsado y `success` cuando algo se guardó.",
      },
      estados: {
        web: "Seis momentos en Android. En iPhone la web no vibra y no pasa nada.",
        app: "Los mismos seis. Con el modo de bajo consumo de iOS no vibra, y la pantalla dice lo mismo.",
      },
      disposicion: {
        web: "No pinta nada: vive en `src/lib/haptics`.",
        app: "No pinta nada: los controles de Vaho ya lo llevan y la pantalla solo lo pide al terminar una tarea.",
      },
      lector: {
        web: "No se anuncia: el aviso está en el texto.",
        app: "No sustituye al anuncio: un error vibra, se ve y se lee.",
      },
      soloApp: {
        web: "No existe en la web: no hay hápticos del sistema, solo duración.",
        app: "Los hápticos del sistema de iOS y de Android, sin pedir permiso para vibrar.",
      },
      soloWeb: {
        web: "El patrón en milisegundos de cada momento.",
        app: "No existe en la app: la fuerza y la duración las pone el sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Siempre con el mismo significado, sin abusar, y la app debe funcionar sin ellos.", url: `${HIG}/playing-haptics` },
      { system: "Android", how: "Mejor un toque claro que un zumbido; lo que se repite mucho, muy sutil.", url: "https://developer.android.com/develop/ui/views/haptics/haptics-principles" },
      { system: "Expo", how: "En Android usa los del sistema; en iOS no suenan con el modo de bajo consumo.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/haptics/" },
      { system: "MDN", how: "La web solo vibra después de un toque de la persona.", url: "https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate" },
    ],
  },

  "keyboard-footer": {
    aspects: {
      medidas: {
        web: "El pie de `PanelFooter`: `border-t`, `px-5 py-4` y hueco de 12. Botones de 32 px que se tocan en 44.",
        app: "Pie con `border-t`, `px-4 pt-3` y botón de 48 a lo ancho. Con el teclado cerrado, sobre el área segura.",
      },
      tocar: {
        web: "Clic en el botón del pie. Con el teclado abierto, en un teléfono, el pie de la hoja sube con él.",
        app: "El botón se toca sin cerrar el teclado. Tocar fuera de un campo lo baja.",
      },
      estados: {
        web: "Fijo abajo del panel. Bajo 1024 px, encima del teclado cuando está abierto.",
        app: "Teclado cerrado, abierto y letra grande. Sigue al teclado cuadro a cuadro.",
      },
      disposicion: {
        web: "Abajo del panel o de la hoja, a lo ancho del panel.",
        app: "Pegado encima del teclado, a lo ancho. Dentro de una `formSheet` de iOS no hace falta.",
      },
      lector: {
        web: "El pie va después del formulario en el orden del foco.",
        app: "El botón sigue al último campo en el orden del lector y no se esconde mientras se escribe.",
      },
      soloApp: {
        web: "No existe en la web: allí el pie lo sube la hoja, que mide `visualViewport`.",
        app: "`KeyboardStickyView` de react-native-keyboard-controller y `offset` para la barra de pestañas.",
      },
      soloWeb: {
        web: "El portal de `PanelFooter`, que lleva el pie al hueco del panel aunque se declare dentro del cuerpo.",
        app: "No existe en la app: el pie se pone al final de la pantalla o de la hoja, sin portal.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Controles sobre el teclado solo si sirven a la tarea; la guía del teclado deja lo importante a la vista.", url: `${HIG}/virtual-keyboards` },
      { system: "Android", how: "De borde a borde, `WindowInsets.ime` da lo que ocupa el teclado y se anima con él.", url: "https://developer.android.com/develop/ui/compose/layouts/insets" },
      { system: "Expo", how: "En Android la ventana no cambia con el teclado; keyboard-controller para pies y barras.", url: "https://docs.expo.dev/guides/keyboard-handling/" },
      { system: "Chrome", how: "`interactive-widget=resizes-content` achica el viewport con el teclado; Safari no lo admite.", url: "https://developer.chrome.com/blog/viewport-resize-behavior" },
    ],
  },

  "pull-to-refresh": {
    aspects: {
      medidas: {
        web: "No hay indicador: el marco hace scroll por dentro y el gesto del navegador no se dispara.",
        app: "El indicador del sistema arriba de la lista, con el primario del tema.",
      },
      tocar: {
        web: "No hay gesto. Hoy solo recargar la página trae datos nuevos.",
        app: "Bajar la lista desde arriba y soltar. El giro dura lo que la promesa de `onRefresh`.",
      },
      estados: {
        web: "No tiene: la web chica debería renovar al volver a la pestaña.",
        app: "Quieto, tirando, actualizando, terminado y falló. Hoy el fallo solo apaga el giro, sin aviso.",
      },
      disposicion: {
        web: "No ocupa sitio en la pantalla.",
        app: "Encima del primer elemento de la lista o de la pantalla con scroll.",
      },
      lector: {
        web: "Nada que anunciar: no hay control.",
        app: "El lector no hace el gesto: las consultas se renuevan al volver a la pantalla o a la app.",
      },
      soloApp: {
        web: "No existe en la web: `refetchOnWindowFocus` está apagado y no hay gesto.",
        app: "El gesto con el `RefreshControl` del sistema, como prop `onRefresh` de `DataList`.",
      },
      soloWeb: {
        web: "Recargar la página con el botón del navegador.",
        app: "No existe en la app: no hay barra del navegador y se renueva con el gesto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Indicador oculto que aparece al bajar; actualizar solo cada tanto y título solo si aporta.", url: `${HIG}/progress-indicators` },
      { system: "Material 3", how: "`PullToRefreshBox` envuelve la lista con `isRefreshing` y `onRefresh`.", url: `${COMPOSE}/pull-to-refresh` },
      { system: "Windows", how: "Solo funciona con el dedo: recomienda también un botón de actualizar.", url: "https://learn.microsoft.com/windows/apps/design/controls/pull-to-refresh" },
      { system: "Ant Design Mobile", how: "Umbral de 60 px, textos por estado y `onRefresh` que devuelve una promesa.", url: `${ADM}/pull-to-refresh/index.en.md` },
    ],
  },
};
