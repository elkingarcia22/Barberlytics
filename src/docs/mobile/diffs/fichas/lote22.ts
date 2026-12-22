import type { PieceSpecs } from "../spec";

/** fluid-highlight, hover-card, input, input-group, kbd, label, magic-card, moving-border-beam, pagination, popover, progress. */
export const SPECS_LOTE22: PieceSpecs = {
  "fluid-highlight": {
    aspects: {
      medidas: {
        web: "Copia el alto, el ancho y el radio del ítem activo: unos 32 px en un menú y 44 con dedo. No se toca: `pointer-events-none`.",
        app: "No existe en la app. La fila del menú nativo mide 44 pt en iOS y 48 dp en Android.",
      },
      tocar: {
        web: "Sigue al puntero y a las flechas del teclado dentro de `DropdownMenu`, `ContextMenu` y `Command`.",
        app: "No hay nada que seguir: el dedo no flota. El sistema resalta la fila mientras el dedo la pisa.",
      },
      estados: {
        web: "Oculta, apareciendo sin deslizarse, deslizándose de un ítem a otro y teñida en un ítem destructivo.",
        app: "No existe en la app: el menú del sistema tiene sus propios estados de pulsado y de acción destructiva.",
      },
      disposicion: {
        web: "Primer hijo absoluto del contenedor con scroll, debajo de los ítems, para acompañar la lista al desplazarse.",
        app: "No hay capa propia: el menú nativo y el control segmentado del sistema ya deslizan su indicador.",
      },
      lector: {
        web: "Va con `aria-hidden`: el lector sigue al ítem activo, no a la píldora.",
        app: "No aplica: no hay pieza. El lector anuncia la fila del menú nativo con su nombre y su rol.",
      },
      soloApp: {
        web: "No aplica: la web no tiene un menú del sistema que la sustituya.",
        app: "El resaltado nativo de `UIMenu` y del menú de Compose, que respeta el tema y la accesibilidad del teléfono.",
      },
      soloWeb: {
        web: "La píldora entera: medir con `offsetTop`, vigilar `data-highlighted` y el rebote corto al llegar.",
        app: "No existe en la app: con dedo no hay recorrido que mostrar y el sistema ya da el suyo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iPad, el efecto de resaltado del puntero lo pone el sistema en barras, pestañas y controles segmentados.", url: "https://developer.apple.com/design/human-interface-guidelines/pointing-devices" },
      { system: "Apple HIG", how: "El control segmentado ya muestra la elección; en iPhone, cinco segmentos como mucho.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "El menú de Android pinta su propia fila activa y su elevación de 3 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md" },
      { system: "Apple HIG", how: "Evita el movimiento en interacciones frecuentes; el sistema ya da el suyo.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" },
    ],
  },

  "hover-card": {
    aspects: {
      medidas: {
        web: "Globo de 288 px de ancho, 10 px de relleno, letra de 14 y `rounded-lg`. El disparador del chat es una píldora de unos 20 px.",
        app: "En su lugar, la píldora es un `Chip` que se toca en 44 pt y abre una hoja que mide lo que su contenido.",
      },
      tocar: {
        web: "Se abre a los 150 ms de dejar el puntero encima y se cierra a los 100 ms de salir. Un toque no la abre.",
        app: "Un toque en la píldora abre la hoja con el detalle. Se cierra deslizando abajo o con «Atrás».",
      },
      estados: {
        web: "Cerrada, esperando el retraso y abierta. No tiene estado tocado: con dedo nunca se abre.",
        app: "Píldora en reposo y pulsada, hoja abierta. No hay espera: la hoja sale al tocar.",
      },
      disposicion: {
        web: "Globo anclado arriba de la píldora, con 4 px de separación y 16 de margen al borde.",
        app: "Hoja de abajo con `sheetScreenOptions({ detents: [\"fit\"] })`, título y el detalle de la fuente.",
      },
      lector: {
        web: "El disparador del chat es un `span` sin foco: ni el teclado ni el lector llegan al detalle.",
        app: "El `Chip` es un botón con el nombre de la fuente y la pista «Muestra de dónde sale».",
      },
      soloApp: {
        web: "No existe en la web: allí el detalle se lee al pasar el puntero, sin abrir nada.",
        app: "La hoja con el detalle, porque en el teléfono no hay puntero que flote sobre la píldora.",
      },
      soloWeb: {
        web: "La tarjeta al pasar el puntero, con `openDelay` y `closeDelay`.",
        app: "No existe en la app: lo que la web cuenta al pasar, aquí se abre con un toque.",
      },
    },
    references: [
      { system: "Apple HIG", how: "No uses globos en anchos compactos; usa una hoja.", url: "https://developer.apple.com/design/human-interface-guidelines/popovers" },
      { system: "Material 3", how: "El tooltip enriquecido se abre con el puntero encima o al mantener pulsado en el teléfono.", url: "https://developer.android.com/develop/ui/compose/components/tooltip" },
      { system: "Apple HIG", how: "No dependas del puntero: la interfaz debe entenderse igual tocando la pantalla.", url: "https://developer.apple.com/design/human-interface-guidelines/pointing-devices" },
      { system: "Ant Design Mobile", how: "Su `Popover` solo admite `trigger: click`; no hay variante al pasar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popover/index.en.md" },
    ],
  },

  input: {
    aspects: {
      medidas: {
        web: "40 px de alto, `rounded-md` y 14 px de relleno lateral. Letra de 13 desde 1024 px y de 16 por debajo, para que Safari no haga zoom.",
        app: "44 pt (48 dp en Android), letra de 17 y `rounded-xl`. El borde pasa de 1 a 2 al enfocar; borrar y ver se tocan en 44.",
      },
      tocar: {
        web: "Clic o Tab para enfocar; el navegador elige el teclado por `type` y `inputMode`.",
        app: "Un toque abre el teclado que pide `inputMode`. El retorno dice «Siguiente» dentro de `FormFocusScope`.",
      },
      estados: {
        web: "Reposo, foco con anillo, con error y desactivado. Solo lectura no se distingue a la vista.",
        app: "Reposo, foco, con error, desactivado y solo lectura con fondo `muted`. No hay anillo de foco: el borde engorda.",
      },
      disposicion: {
        web: "A lo ancho de su `Field`, en una o dos columnas según el formulario.",
        app: "Siempre en una columna, a lo ancho, con la etiqueta encima y el pie del teclado debajo.",
      },
      lector: {
        web: "`input` nativo nombrado por el `Label` con `htmlFor`; el error llega con `aria-invalid` y `aria-describedby`.",
        app: "`accessibilityLabel` y `accessibilityHint` salen de `Field`; suma `aria-invalid` y `aria-required`.",
      },
      soloApp: {
        web: "No existen en la web: el borrar, el ojo y el icono inicial se arman con `input-group`.",
        app: "`clearable`, `secure` con el botón de ver, `leading` y el orden de foco del formulario.",
      },
      soloWeb: {
        web: "`type` del navegador (incluido `file`) y los estilos del selector de archivo.",
        app: "No existen en la app: el dato se dice con `inputMode` y `secure`, y los archivos van por `file-upload`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Teclado según el dato, botón de borrar al final y campo seguro para contraseñas.", url: "https://developer.apple.com/design/human-interface-guidelines/text-fields" },
      { system: "Material 3", how: "Borde de 1 dp que pasa a 2 al enfocar e iconos de inicio y final de 48 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md" },
      { system: "Ant Design Mobile", how: "Letra de 17 px y `clearable` solo mientras el campo tiene el foco.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/input/index.en.md" },
      { system: "Polaris", how: "Prefijo, sufijo y botón de borrar dentro del mismo campo.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx" },
    ],
  },

  "input-group": {
    aspects: {
      medidas: {
        web: "Caja de 32 px y `rounded-lg`; sus botones miden 24 (`xs`, `icon-xs`) o 32 (`icon-sm`). Con dedo crecen a 44 con `::after`.",
        app: "No hay caja aparte: es `Input` de 44 pt (48 dp), con el icono o `prefix` al inicio y `suffix` o un botón al final.",
      },
      tocar: {
        web: "Clic en un complemento enfoca el campo; clic en un botón hace su acción sin enfocar.",
        app: "Tocar el icono o el texto inicial enfoca el campo. Borrar, ver la contraseña y `trailing` son botones con su propio toque.",
      },
      estados: {
        web: "Reposo, foco del conjunto con anillo, con error y desactivado, tomados del control de dentro.",
        app: "Los de `Input`: foco, con error, desactivado y solo lectura. El botón de borrar solo sale con texto y foco.",
      },
      disposicion: {
        web: "Complementos al principio, al final, encima o debajo del campo; también con `textarea`.",
        app: "Solo en línea: icono al principio y botones al final. Lo de encima o debajo va en `Field` como ayuda.",
      },
      lector: {
        web: "`role=\"group\"` en la caja y en cada complemento, sin nombre propio.",
        app: "La unidad se dice con el nombre: «Duración, en min». Cada botón tiene el suyo. No hay grupo que anunciar.",
      },
      soloApp: {
        web: "No existe en la web: `secure` y `clearable` hay que armarlos con complementos.",
        app: "`secure`, `clearable`, `prefix`, `suffix` y `trailing` en la propia pieza, sin componer nada.",
      },
      soloWeb: {
        web: "Complementos `block-start` y `block-end`, `InputGroupTextarea` y el `Kbd` como complemento.",
        app: "No existen en la app: no hay atajos de teclado y una zona encima del campo es la etiqueta de `Field`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El principio del campo dice su propósito y el final ofrece acciones extra.", url: "https://developer.apple.com/design/human-interface-guidelines/text-fields" },
      { system: "Material 3", how: "Prefijo, sufijo e iconos de inicio y final forman parte del mismo campo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md" },
      { system: "Polaris", how: "Prefijo para la moneda, sufijo para la unidad y campos conectados cuando forman un dato.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx" },
    ],
  },

  kbd: {
    aspects: {
      medidas: {
        web: "Tecla de 20 px de alto (16 en `sm`), letra mono de 11 (10 en `sm`) y `rounded-xs`. No se toca.",
        app: "No se pinta en el teléfono: no hay teclado físico que enseñar. El texto de ayuda dice la acción con palabras.",
      },
      tocar: {
        web: "No aplica: tiene `pointer-events-none`; solo informa del atajo.",
        app: "No aplica: en su lugar hay un botón visible, como «Enviar» en el chat.",
      },
      estados: {
        web: "No aplica: no tiene estados, solo los tamaños `default` y `sm`.",
        app: "No aplica: la pieza no existe en la app y su sitio lo ocupa un botón con sus estados.",
      },
      disposicion: {
        web: "En línea con el texto, en pies de campo, menús y la búsqueda; `KbdGroup` une varias teclas.",
        app: "Nada en línea: el pie del chat muestra el botón de enviar en vez de «Enter para enviar».",
      },
      lector: {
        web: "`<kbd>` real; el «+» de `KbdGroup` va con `aria-hidden` para no leerse.",
        app: "No aplica: sin tecla no hay nada que leer; el botón dice su acción.",
      },
      soloApp: {
        web: "No aplica: la web no tiene un listado de atajos del sistema.",
        app: "Ninguna pieza propia. Si llega iPad con teclado, los atajos se publican al sistema y él los lista.",
      },
      soloWeb: {
        web: "Enseñar atajos: ⌘K, Enter para enviar, Esc para cerrar.",
        app: "No existe en la app: con dedo no hay atajos que enseñar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Los atajos son para quien usa teclado físico; respeta los del sistema.", url: "https://developer.apple.com/design/human-interface-guidelines/keyboards" },
      { system: "Android", how: "Los atajos se publican al sistema y se ven con Meta y barra.", url: "https://developer.android.com/develop/ui/compose/touch-input/keyboard-input/keyboard-shortcuts-helper" },
      { system: "Polaris", how: "El lector lee la tecla pero no su aspecto: el atajo debe entenderse sin el estilo.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/keyboard-key.mdx" },
    ],
  },

  label: {
    aspects: {
      medidas: {
        web: "Letra de 14 en peso medio, con `leading-none`. Solo hace de blanco por su texto.",
        app: "Letra de 15 en peso medio, que crece con la letra grande del sistema. Con `onPress`, se toca la línea del texto.",
      },
      tocar: {
        web: "Clic en la etiqueta enfoca o cambia su control por `htmlFor`.",
        app: "Un toque llama a `onPress`, que enfoca o cambia el control. Sin `onPress`, no responde.",
      },
      estados: {
        web: "Normal y atenuada al 70 % con `peer-disabled`, solo si el control lleva `peer`.",
        app: "Normal y desactivada en tono `muted`, por la prop `disabled`. Suma letra grande, que la web no sigue.",
      },
      disposicion: {
        web: "Encima del control o a su lado, en una fila de filtros.",
        app: "Siempre encima del control, en una columna. Al lado solo en filas de lista, que ya traen su texto.",
      },
      lector: {
        web: "`label` nativo: el control toma su nombre por `htmlFor`.",
        app: "La etiqueta queda fuera del lector (`accessible={false}`) y el control la nombra con `aria-labelledby` y `nativeID`.",
      },
      soloApp: {
        web: "No existe en la web: `htmlFor` ya hace el trabajo sin una prop de toque.",
        app: "`onPress` y `nativeID`, porque React Native no tiene `htmlFor` ni etiquetas que enfoquen solas.",
      },
      soloWeb: {
        web: "`htmlFor`, `className` libre y cualquier hijo, no solo texto.",
        app: "No existen en la app: `children` es solo texto, para que el lector lo pueda leer como nombre.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El texto del marcador desaparece al escribir: una etiqueta aparte recuerda qué pide el campo.", url: "https://developer.apple.com/design/human-interface-guidelines/text-fields" },
      { system: "Apple HIG", how: "Las etiquetas usan la letra del sistema y siguen el tamaño dinámico.", url: "https://developer.apple.com/design/human-interface-guidelines/labels" },
      { system: "Android", how: "Cada elemento describe su propósito; el texto no necesita descripción aparte.", url: "https://developer.android.com/guide/topics/ui/accessibility/apps" },
      { system: "Ant Design Mobile", how: "La etiqueta va en `Form.Item`, en vertical por defecto u horizontal.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/form/index.en.md" },
    ],
  },

  "magic-card": {
    aspects: {
      medidas: {
        web: "Botón con `rounded-[12px]`, borde de 1,5 px y 16 px de relleno. El alto lo da el contenido; en la reserva supera los 56.",
        app: "En su lugar va `selectable-card` de 56 pt como mínimo, radio 12 y borde de 1,5 al elegir.",
      },
      tocar: {
        web: "Clic para elegir. Al pasar el puntero, un lavado de color y una subida de 1 px.",
        app: "Un toque elige con vibración de selección. Al pulsar baja a 0,98 y Android pinta el ripple.",
      },
      estados: {
        web: "Reposo, encima con lavado y subida, elegida y la variante `ai`. No tiene pulsado ni desactivado.",
        app: "Reposo, pulsada, elegida y desactivada. No hay encima: el dedo no flota.",
      },
      disposicion: {
        web: "En rejillas de dos o tres columnas, o apiladas en la reserva.",
        app: "Apiladas a lo ancho en una columna; dos columnas solo si cada tarjeta es una imagen.",
      },
      lector: {
        web: "`button` sin estado propio: quien la usa pone `role=\"radio\"` y `aria-checked`, como la reserva.",
        app: "`accessibilityRole=\"radio\"` con `accessibilityState.checked`; el nombre es el título de la tarjeta.",
      },
      soloApp: {
        web: "No existe en la web: allí elegir no vibra y la tarjeta no se encoge al pulsar.",
        app: "La vibración de selección y la escala al pulsar, el estado que el dedo sí ve.",
      },
      soloWeb: {
        web: "El lavado radial y la subida de 1 px al pasar el puntero, que son su razón de ser.",
        app: "No existe en la app: sin puntero no hay barrido; la reserva del cliente vive en la web.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iPad, el efecto `hover` sube o tiñe un elemento grande bajo el puntero; el dedo no lo ve.", url: "https://developer.apple.com/design/human-interface-guidelines/pointing-devices" },
      { system: "Material 3", how: "Tarjeta marcable con icono de 24 dp, borde que cambia al marcar y ripple al pulsar.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Ant Design Mobile", how: "`Selector` para elegir una o varias opciones en formularios y filtros.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md" },
    ],
  },

  "moving-border-beam": {
    aspects: {
      medidas: {
        web: "Haz de 1,5 px que recorre un rectángulo de radio 22 en 6 s; el resplandor mide 160 px. No se toca.",
        app: "Trazo de 1,5 pt en SVG con el radio del campo que rodea, una vuelta en 6 s. No se toca.",
      },
      tocar: {
        web: "No aplica: `pointer-events-none`, el clic pasa al campo de debajo.",
        app: "No aplica: no recibe toques; el campo de debajo abre el teclado.",
      },
      estados: {
        web: "Siempre corriendo mientras se ve en pantalla. No se para con «reducir movimiento».",
        app: "Corre solo con `active`: mientras la IA piensa. Al escribir no se ve. Con «Reducir movimiento» queda quieto, como borde degradado.",
      },
      disposicion: {
        web: "Capa absoluta sobre el borde del campo del chat, de Ayuda y de la vista del agente.",
        app: "Capa absoluta sobre el borde del campo del chat con Clipper, a lo ancho del pie.",
      },
      lector: {
        web: "Es decorativo pero el `svg` no lleva `aria-hidden`. Que es IA lo dice el texto del campo.",
        app: "Oculto al lector. El campo dice «Escribe a Clipper» y el lector anuncia «Pensando» al responder.",
      },
      soloApp: {
        web: "No existe en la web: allí el haz corre siempre que se ve.",
        app: "`active` para correr solo mientras la IA piensa, y la animación en el hilo de la UI con Reanimated.",
      },
      soloWeb: {
        web: "Los modos `glow` y `line`, y `beamSize` para el resplandor.",
        app: "No existen en la app: un solo trazo, que basta para un campo ancho y bajo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Con «Reducir movimiento», reduce las animaciones automáticas y repetidas.", url: "https://developer.apple.com/design/human-interface-guidelines/accessibility" },
      { system: "Apple HIG", how: "El movimiento no debe ser la única forma de comunicar algo importante.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" },
      { system: "Apple HIG", how: "Deja claro cuándo y dónde se usa la IA.", url: "https://developer.apple.com/design/human-interface-guidelines/generative-ai" },
      { system: "Material 3", how: "El indicador de progreso se mueve mientras algo pasa y se va al terminar.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md" },
    ],
  },

  pagination: {
    aspects: {
      medidas: {
        web: "Botones de página de 32 px, que con dedo se tocan en 44. «Anterior» y «Siguiente» pierden el texto bajo 640 px.",
        app: "No hay botones: al llegar al final, `DataList` carga más y muestra un pie de 44 pt con el giro.",
      },
      tocar: {
        web: "Clic o Intro en un número, en «Anterior» o en «Siguiente».",
        app: "Deslizar la lista hacia arriba; la página siguiente se pide sola antes de llegar al final.",
      },
      estados: {
        web: "Página actual con borde, resto en `ghost`, y puntos suspensivos. La pieza no desactiva «Anterior» en la primera.",
        app: "Cargando más, sin más y falló con «Intentar de nuevo». No hay página actual: la lista es una sola.",
      },
      disposicion: {
        web: "Fila centrada al pie de la tabla; en `PaginationShell` se apila bajo 640 px.",
        app: "Pie de la lista, a lo ancho, debajo de la última fila.",
      },
      lector: {
        web: "`nav` con `aria-current=\"page\"`, con sus nombres en español: «Paginación», «Anterior».",
        app: "El pie se anuncia «Cargando más» y, al terminar, el lector sigue por las filas nuevas.",
      },
      soloApp: {
        web: "No existe en la web: allí la lista no carga sola al bajar.",
        app: "La carga al bajar con `server` de `DataList` y el reintento en el pie.",
      },
      soloWeb: {
        web: "Saltar a una página concreta y ver cuántas hay.",
        app: "No existe en la app: en el teléfono se busca o se filtra en vez de saltar a la página 7.",
      },
    },
    references: [
      { system: "Polaris", how: "En la web, botones; en iOS y Android, scroll infinito con un giro bajo la lista.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/pagination.mdx" },
      { system: "Ant Design Mobile", how: "`InfiniteScroll` llama a `loadMore` a 250 px del final y deja intentar de nuevo.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/infinite-scroll/index.en.md" },
      { system: "Apple HIG", how: "El control de páginas es para pocas páginas hermanas; más de 10 puntos ya no se cuentan.", url: "https://developer.apple.com/design/human-interface-guidelines/page-controls" },
      { system: "Android", how: "Paging 3 carga los datos por páginas a medida que la lista se desplaza.", url: "https://developer.android.com/topic/libraries/architecture/paging/v3-overview" },
    ],
  },

  popover: {
    aspects: {
      medidas: {
        web: "Globo de 288 px de ancho, 10 px de relleno, letra de 14 y `rounded-lg`, a 4 px del disparador.",
        app: "Hoja que mide su contenido, radio 24 arriba, asa visible y título. En iPad, globo anclado.",
      },
      tocar: {
        web: "Clic en el disparador abre y cierra; Esc o clic fuera lo cierra. El foco entra al globo.",
        app: "Un toque abre la hoja; se cierra deslizando abajo, tocando fuera o con «Atrás» en Android.",
      },
      estados: {
        web: "Cerrado, abierto con escala y fundido, y `liquid` con el recorte circular de la cabecera.",
        app: "Cerrada, abierta a la altura del contenido y con el teclado arriba. No hay `liquid`: la hoja sube del borde.",
      },
      disposicion: {
        web: "Anclado al disparador, del lado que quepa. Bajo 1024 px sigue siendo un globo de 288 px.",
        app: "Hoja de abajo a lo ancho, como ruta de la pila con `sheetScreenOptions({ detents: [\"fit\"] })`.",
      },
      lector: {
        web: "Radix enlaza disparador y contenido con `aria-expanded`. `PopoverTitle` es un `div`, no un encabezado.",
        app: "La hoja es una pantalla: el lector empieza por su título y «Atrás» o el gesto de escape la cierran.",
      },
      soloApp: {
        web: "No existe en la web: allí no hay asa ni deslizar para cerrar.",
        app: "El asa, deslizar para cerrar, «Atrás» de Android y la URL propia de la hoja.",
      },
      soloWeb: {
        web: "`align`, `side`, `sideOffset`, `PopoverAnchor` y la apertura `liquid`.",
        app: "No existen en la app: en el teléfono no hay a qué lado abrir; la hoja siempre sale de abajo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "No muestres globos en anchos compactos; usa una hoja a pantalla.", url: "https://developer.apple.com/design/human-interface-guidelines/popovers" },
      { system: "Material 3", how: "La hoja de abajo lleva el contenido secundario en el teléfono.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
      { system: "Polaris", how: "Para información y acciones secundarias; el foco entra y vuelve al disparador al cerrar.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/overlays/popover.mdx" },
      { system: "Ant Design Mobile", how: "Su `Popover` es un globo al tocar, pensado para pocas acciones de la barra.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popover/index.en.md" },
    ],
  },

  progress: {
    aspects: {
      medidas: {
        web: "Barra de 8 px de alto a lo ancho, `rounded-full`. Cuatro colores: primario, éxito, aviso y error.",
        app: "Barra de 8 pt de alto a lo ancho, `rounded-full`. Hoy solo en color primario.",
      },
      tocar: {
        web: "No aplica: solo informa, no se hace clic en ella.",
        app: "No aplica: solo informa, no recibe toques.",
      },
      estados: {
        web: "Determinada de 0 a 100, con transición al cambiar. No tiene indeterminada a la vista.",
        app: "Determinada de 0 a 100, sin transición. Lo indeterminado va con `Spinner` o `Skeleton`.",
      },
      disposicion: {
        web: "Debajo de su texto, en tarjetas, filas de meta o pasos de un flujo.",
        app: "Debajo de su texto, a lo ancho de la tarjeta o de la fila.",
      },
      lector: {
        web: "Radix da `role=\"progressbar\"`, pero la pieza no le pasa `value`: el lector no oye el porcentaje.",
        app: "`role=\"progressbar\"` con `accessibilityValue` de 0 a 100 y `label` como nombre.",
      },
      soloApp: {
        web: "No existe en la web: el nombre lo pone quien la usa con `aria-label`.",
        app: "La prop `label`, para que el lector diga qué avanza.",
      },
      soloWeb: {
        web: "`color` en positivo, aviso y error, y la transición del relleno.",
        app: "Aún no existen en la app: `color` está decidido en la ola B y falta construirlo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La barra se llena del inicio al final y se va al terminar; sé preciso con el avance.", url: "https://developer.apple.com/design/human-interface-guidelines/progress-indicators" },
      { system: "Material 3", how: "Pista de 4 dp por defecto, 8 dp como variante gruesa y un punto de parada al final.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md" },
      { system: "Ant Design Mobile", how: "Pista de 8 px, esquinas redondas y texto del porcentaje opcional.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/progress-bar/index.en.md" },
      { system: "Polaris", how: "Dice cuánto falta de una tarea; no se usa para cargar una página entera.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/progress-bar.mdx" },
    ],
  },
};
