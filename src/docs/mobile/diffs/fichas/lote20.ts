import type { PieceSpecs } from "../spec";

/** screen-header, selection-screen, swipe-row, heading, text, accordion, activity-dropdown, alert, alert-dialog, avatar, badge. */
export const SPECS_LOTE20: PieceSpecs = {
  "screen-header": {
    aspects: {
      medidas: {
        web: "No hay pieza: la cabecera del marco mide 56 px. En pantalla chica lleva el título y botones de 44.",
        app: "La altura la pone el sistema, con título grande en iOS. Cada botón de la barra se toca en 44 pt o 48 dp.",
      },
      tocar: {
        web: "Clic en las migas para volver, o el atrás del navegador.",
        app: "La flecha o el gesto desde el borde vuelven. El título grande se pliega al hacer scroll, sin vibrar.",
      },
      estados: {
        web: "Uno solo: el título mide siempre lo mismo y se va con la página.",
        app: "Grande o plegado en iOS, y `large={false}` en las pantallas empujadas. Android siempre usa la barra pequeña.",
      },
      disposicion: {
        web: "Barra de 56 px con búsqueda y cuenta, y el título en el contenido. En pantalla chica el título sube a la barra.",
        app: "Atrás a la izquierda, el título entero, el avatar en las pestañas y el «⋯». La acción principal va abajo.",
      },
      lector: {
        web: "`header` con las migas en un `nav`; el título es el `h1` de `PageHeader`.",
        app: "El sistema lee el título como encabezado al llegar. Los botones de icono llevan `accessibilityLabel`.",
      },
      soloApp: {
        web: "No existen en la web: el título no se pliega y no hay gesto de borde para volver.",
        app: "El pliegue del título grande, el gesto de volver y la búsqueda dentro de la barra.",
      },
      soloWeb: {
        web: "Las migas y la barra lateral, solo en escritorio.",
        app: "No existen en la app: la pila sustituye a las migas y las pestañas al menú lateral.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Título grande que pasa a normal al hacer scroll, de menos de 15 caracteres, y atrás estándar sin texto.", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Material 3", how: "Barra pequeña, de búsqueda y las flexibles que se pliegan; puede volverse barra de acción contextual.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Android", how: "Marcar el título como encabezado deja a TalkBack saltar entre ellos.", url: "https://developer.android.com/guide/topics/ui/accessibility/principles" },
      { system: "Ant Design Mobile", how: "Barra de 45 px con atrás, título y una zona derecha para la web móvil.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md" },
    ],
  },

  "selection-screen": {
    aspects: {
      medidas: {
        web: "No hay pieza: el popover del campo trae filas `SelectItem` de unos 36 px y letra de 14.",
        app: "Filas de 48 pt como mínimo, letra de 17 y detalle de 15. El buscador mide 44 y «Listo» es un botón `sm` de 36.",
      },
      tocar: {
        web: "Clic en una opción, o flechas e Intro dentro del popover.",
        app: "Tocar marca y vibra como selección. En la simple, vuelve sola a la pantalla anterior.",
      },
      estados: {
        web: "Abierto, cerrado y sin resultados, según la pieza que lo abre.",
        app: "Con y sin buscador, sin coincidencias y opción apagada. No hay «abierto»: es una pantalla.",
      },
      disposicion: {
        web: "Una lista flotante pegada al campo, que se cierra al elegir.",
        app: "Una pantalla de la pila. Si ya estás dentro de una hoja, sale como hoja grande.",
      },
      lector: {
        web: "`listbox` de Radix con cada `option` y su estado de elegida.",
        app: "Cada fila es `radio` o `checkbox` con su estado. «Listo» dice cuántas van elegidas.",
      },
      soloApp: {
        web: "No existe en la web: elegir varias exige cerrar el popover para guardar.",
        app: "Cada toque guarda al momento, así el gesto de atrás también guarda.",
      },
      soloWeb: {
        web: "Crear una opción nueva desde el buscador con `onCreate`.",
        app: "No existe en la app: la lista solo trae lo que llega en `options`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Para una lista muy larga, una lista o tabla con índice en vez de un selector.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Apple HIG", how: "Ajustes de iOS elige opciones con una jerarquía de listas.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "La fila lleva su casilla al final y las secciones cambian la forma de la primera y la última.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "`CheckList` sobre `List`: una o varias con `multiple` y la marca a la derecha.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md" },
    ],
  },

  "swipe-row": {
    aspects: {
      medidas: {
        web: "No hay pieza: el «⋮» de `RowActionsMenu` abre filas de 48 px en pantalla chica.",
        app: "Cada acción es un bloque de 80 pt, dos por lado. El deslizar completo empieza al 55 % del ancho.",
      },
      tocar: {
        web: "Clic en el «⋮», o en el botón cuando la fila tiene una sola acción.",
        app: "Deslizar descubre las acciones y deslizar del todo ejecuta la primera. Vibra una vez al cruzar el umbral.",
      },
      estados: {
        web: "El menú cerrado o abierto, y la acción bloqueada con su motivo.",
        app: "Cerrada, abierta, cruzando el umbral y apagada en modo selección.",
      },
      disposicion: {
        web: "El «⋮» a la derecha de la fila; las acciones, en una hoja abajo.",
        app: "Las acciones salen detrás de la fila, con la destructiva en el borde y en rojo.",
      },
      lector: {
        web: "El «⋮» se llama «Acciones de…» con el nombre de la fila.",
        app: "La fila es un solo elemento con sus acciones: rotor de VoiceOver y menú de acciones de TalkBack.",
      },
      soloApp: {
        web: "No existe en la web: con puntero no se desliza y nada vibra.",
        app: "El gesto, el deslizar completo con `fullSwipe` y la vibración al cruzar.",
      },
      soloWeb: {
        web: "El clic derecho sobre la fila y el «⋮» como única vía.",
        app: "No existe en la app: mantener pulsada la fila abre el menú en su lugar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un gesto atajo complementa a los controles visibles y nunca es la única vía.", url: "https://developer.apple.com/design/human-interface-guidelines/gestures" },
      { system: "Material 3", how: "`ListItemRevealLayout` muestra botones de 64 dp y deslizar del todo ejecuta la acción principal.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Android", how: "`SwipeToDismissBox` actualiza a un lado y descarta al otro.", url: "https://developer.android.com/develop/ui/compose/touch-input/user-interactions/swipe-to-dismiss" },
      { system: "Android", how: "Lo que se hace deslizando va también como acción accesible de la fila.", url: "https://developer.android.com/guide/topics/ui/accessibility/principles" },
      { system: "Ant Design Mobile", how: "`SwipeAction` con acciones a cada lado, color por acción y cierre al actuar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/swipe-action/index.en.md" },
    ],
  },

  heading: {
    aspects: {
      medidas: {
        web: "Seis niveles: 36, 30, 24, 20, 18 y 16 px. El 1 sube a 48 desde `lg`.",
        app: "Seis niveles: 34, 28, 22, 20, 18 y 17 pt. Cada uno tiene un tope de letra grande, de ×1,75 el 1 a ×3 el 5.",
      },
      tocar: {
        web: "No se toca: solo se lee, y se selecciona con el ratón.",
        app: "No se toca ni se selecciona: es un título y la fila que lo lleva es el blanco.",
      },
      estados: {
        web: "Ninguno propio: el zoom del navegador lo agranda junto con todo lo demás.",
        app: "Crece con la letra del sistema hasta su tope. `truncate` pasa a dos líneas con la letra grande.",
      },
      disposicion: {
        web: "El nivel 1 es el título de la página, dentro del contenido.",
        app: "Casi todo es nivel 2 a 4: el 1 lo pone la cabecera grande del sistema.",
      },
      lector: {
        web: "Un `h1` a `h6` real, con su nivel en el árbol de accesibilidad.",
        app: "`role=\"heading\"` para el rotor y los saltos de TalkBack. El nivel no se anuncia.",
      },
      soloApp: {
        web: "No existe en la web: el navegador agranda los títulos igual que el cuerpo.",
        app: "El tope de letra grande por nivel y un peso más con la negrita del sistema.",
      },
      soloWeb: {
        web: "`as` para cambiar la etiqueta y el salto de tamaño en `lg`.",
        app: "No existen en la app: no hay etiquetas HTML ni cortes de ancho en el teléfono.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Cuerpo de 17 pt y 11 como mínimo; la letra grande debe truncar lo mínimo.", url: "https://developer.apple.com/design/human-interface-guidelines/typography" },
      { system: "Apple HIG", how: "Títulos y encabezados únicos para recorrer la pantalla con el rotor.", url: "https://developer.apple.com/design/human-interface-guidelines/voiceover" },
      { system: "Material 3", how: "Escala con títulos de 32 a 14 sp, que crecen con la letra del sistema.", url: "https://github.com/material-components/material-components-android/blob/master/docs/theming/Typography.md" },
      { system: "Android", how: "`heading()` en la semántica deja a TalkBack saltar de título en título.", url: "https://developer.android.com/guide/topics/ui/accessibility/principles" },
      { system: "Polaris", how: "Solo los títulos grandes cambian de tamaño según el ancho.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/typography/text.mdx" },
    ],
  },

  text: {
    aspects: {
      medidas: {
        web: "Cinco tamaños: 12, 14, 16, 18 y 20 px. Por defecto mide 14.",
        app: "Cinco tamaños: 13, 15, 17, 20 y 22 pt. Por defecto mide 17, el cuerpo de iOS, sin tope de letra grande.",
      },
      tocar: {
        web: "Se selecciona y se copia con el ratón.",
        app: "No se selecciona salvo con `selectable`, para copiar un teléfono o un código.",
      },
      estados: {
        web: "Ninguno propio: crece con el zoom del navegador.",
        app: "Crece con la letra del sistema. `truncate` pasa de una a dos líneas desde ×1,35. Verde, naranja y rojo usan su color de texto, que se lee sobre el fondo.",
      },
      disposicion: {
        web: "En línea o en bloque según la etiqueta que elija `as`.",
        app: "Siempre un `Text` de React Native; el color de la caja llega con `TextClassContext`.",
      },
      lector: {
        web: "Texto plano dentro de su `p` o `span`.",
        app: "Texto plano. `eyebrow` va en mayúsculas por estilo, para que VoiceOver no deletree.",
      },
      soloApp: {
        web: "No existen en la web: el navegador no avisa de la negrita del sistema.",
        app: "`maxScale`, la negrita del sistema que sube un peso y el color heredado de la caja.",
      },
      soloWeb: {
        web: "`as` para elegir la etiqueta HTML del texto.",
        app: "No existe en la app: en React Native todo texto es el mismo componente.",
      },
    },
    references: [
      { system: "Apple HIG", how: "17 pt por defecto y 11 como mínimo; con letra propia fina, más grande.", url: "https://developer.apple.com/design/human-interface-guidelines/typography" },
      { system: "Material 3", how: "Cuerpo de 16, 14 y 12 sp y etiquetas de 14 a 11, en sp para que crezcan.", url: "https://github.com/material-components/material-components-android/blob/master/docs/theming/Typography.md" },
      { system: "Polaris", how: "Variantes cerradas de tamaño, interlínea y peso; el cuerpo no cambia con el ancho.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/typography/text.mdx" },
    ],
  },

  accordion: {
    aspects: {
      medidas: {
        web: "Disparador de unos 40 px, letra de 14 y chevrón de 16, con una línea entre filas.",
        app: "Filas de 48 pt como mínimo, letra de 17, en una tarjeta con radio de 16.",
      },
      tocar: {
        web: "Clic en el disparador, o Intro y espacio con el teclado.",
        app: "Tocar la fila entera abre y cierra, con una vibración de selección.",
      },
      estados: {
        web: "Abierto, cerrado, encima y apagado.",
        app: "Abierto y cerrado, con `summary` a la vista mientras está cerrado. No hay encima ni apagado.",
      },
      disposicion: {
        web: "Filas sueltas en la página, separadas por una línea.",
        app: "Una tarjeta con borde y las filas dentro; `single` deja abierta solo una.",
      },
      lector: {
        web: "`button` con `aria-expanded` dentro de un encabezado de Radix.",
        app: "`role=\"button\"` con `accessibilityState.expanded`; la etiqueta suma el resumen.",
      },
      soloApp: {
        web: "No existen en la web: no hay resumen cerrado ni vibración.",
        app: "`summary` a la derecha, la vibración y `single` por defecto, porque el teléfono tiene poco alto.",
      },
      soloWeb: {
        web: "El subrayado al pasar el ratón, `disabled` y el control con `value`.",
        app: "No existen en la app: no hay ratón y las secciones se pasan en `items`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Lo más usado visible arriba y lo avanzado oculto, con una etiqueta que dice qué esconde.", url: "https://developer.apple.com/design/human-interface-guidelines/disclosure-controls" },
      { system: "Material 3", how: "No tiene acordeón: usa filas de lista con estados y listas por secciones.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "`Collapse` con `accordion` para abrir uno solo y el chevrón que gira.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/collapse/index.en.md" },
      { system: "Polaris", how: "Plegar solo lo de menos prioridad, con `aria-expanded` y `aria-controls`.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/utilities/collapsible.mdx" },
    ],
  },

  "activity-dropdown": {
    aspects: {
      medidas: {
        web: "Hasta 448 px de ancho. Cabecera de unos 80 px con icono de 48, y filas de 64 con icono de 40.",
        app: "No se construye: es un `Collapsible` de 48 pt con filas `ListItem` de 56.",
      },
      tocar: {
        web: "Clic en la cabecera para abrir; las filas con `onClick` son botones.",
        app: "Tocar la cabecera abre. Tocar una fila hace `push` a su detalle.",
      },
      estados: {
        web: "Abierta, cerrada y vacía, con las filas entrando en cascada cada 80 ms.",
        app: "Abierta, cerrada y vacía. Sin cascada: el fundido del `Collapsible` basta.",
      },
      disposicion: {
        web: "En un panel lateral o una columna de resumen, junto al contenido.",
        app: "Una sección más de la pantalla, a lo ancho y en una columna.",
      },
      lector: {
        web: "Botón con `aria-expanded` y `aria-controls`; el panel cerrado es `inert`.",
        app: "La cabecera dice el título y cuántas hay. Cada fila se lee entera, con su hora.",
      },
      soloApp: {
        web: "No existe en la web: allí la pieza trae sus filas dibujadas por dentro.",
        app: "No hay pieza propia: `Collapsible` y `ListItem` hacen todo su papel.",
      },
      soloWeb: {
        web: "La cascada de filas y el radio que pasa de 16 a 24 al abrir.",
        app: "No existen en la app: animar cada fila cuesta y no aclara nada en el teléfono.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Ocultar lo que se usa poco y dejar lo esencial visible arriba.", url: "https://developer.apple.com/design/human-interface-guidelines/disclosure-controls" },
      { system: "Apple HIG", how: "Las listas expresan la jerarquía y se recorren entrando nivel a nivel.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Filas con icono al inicio, dos líneas y texto final, la forma de cada aviso.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Polaris", how: "Plegar solo lo de menos prioridad, con `aria-expanded` en el botón.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/utilities/collapsible.mdx" },
    ],
  },

  alert: {
    aspects: {
      medidas: {
        web: "Radio de 8, relleno de 16, letra de 14 e icono de 16. La acción reserva 72 px a la derecha.",
        app: "Radio de 12, relleno de 16, título de 17 y texto de 15. La acción es un `Button` `sm` que se toca en 44.",
      },
      tocar: {
        web: "El aviso no se toca: su acción es un botón con clic o teclado.",
        app: "El aviso tampoco se toca; solo su botón, con el estado pulsado del sistema.",
      },
      estados: {
        web: "Cinco variantes: `default`, `info`, `success`, `warning` y `destructive`.",
        app: "Cuatro tonos: `info`, `positive`, `warning` y `negative`. No hay neutro.",
      },
      disposicion: {
        web: "A lo ancho, con la acción arriba a la derecha en todos los anchos.",
        app: "A lo ancho, con la acción debajo del texto para que el título respire en 375.",
      },
      lector: {
        web: "`role=\"alert\"` siempre, aunque el aviso esté desde que carga la página.",
        app: "`role=\"alert\"`, y el tono va también en el icono, no solo en el color.",
      },
      soloApp: {
        web: "No existe en la web: la acción no baja bajo el texto en pantalla chica.",
        app: "La acción debajo del texto como única forma.",
      },
      soloWeb: {
        web: "La variante `default` y las subpiezas `AlertTitle` y `AlertDescription`.",
        app: "No existen en la app: el título va en `title` y el texto en los hijos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El estado se muestra de forma pasiva y no solo con color.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
      { system: "Material 3", how: "Sin aviso fijo en Android: el `Snackbar` es breve y se va solo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md" },
      { system: "Polaris", how: "Lo crítico primero, con cómo se resuelve; se cierra salvo que sea obligatorio.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx" },
      { system: "Ant Design Mobile", how: "`NoticeBar` con color por tono, `wrap` para varias líneas y `extra` para la acción.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/notice-bar/index.en.md" },
    ],
  },

  "alert-dialog": {
    aspects: {
      medidas: {
        web: "Modal centrado de 320 a 384 px, radio de 12 y relleno de 24. Los botones miden 32.",
        app: "La alerta del sistema, con sus medidas, su letra y sus botones a tamaño de dedo.",
      },
      tocar: {
        web: "Clic o teclado; Escape cancela y el foco queda atrapado dentro.",
        app: "Tocar un botón. En Android, atrás o tocar fuera cancela.",
      },
      estados: {
        web: "Abierto, cerrado, con icono en `AlertDialogMedia` y `size=\"sm\"`.",
        app: "Abierto, con vibración de aviso si es destructiva. No hay icono ni tamaños.",
      },
      disposicion: {
        web: "Centrado; bajo 640 px los botones se apilan con el principal arriba.",
        app: "Centrada. iOS apila los botones si no caben; Android pone tres como mucho.",
      },
      lector: {
        web: "`alertdialog` de Radix, con título y descripción enlazados.",
        app: "El sistema lee el título, el mensaje y los botones en su orden.",
      },
      soloApp: {
        web: "No existen en la web: no vibra y el resultado va en `onClick`.",
        app: "La vibración de aviso y `confirm()`, que devuelve si la persona confirmó.",
      },
      soloWeb: {
        web: "`AlertDialogMedia`, `size=\"sm\"` y botones con cualquier variante de `Button`.",
        app: "No existen en la app: la alerta del sistema no admite icono ni otros botones.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Hasta tres botones con verbo; el principal arriba al apilar y «Cancelar» abajo.", url: "https://developer.apple.com/design/human-interface-guidelines/alerts" },
      { system: "Material 3", how: "Diálogo básico con botones neutro, negativo y positivo al final.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md" },
      { system: "Ant Design Mobile", how: "Capa centrada con pocas acciones, que no se cierra al tocar el velo.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dialog/index.en.md" },
    ],
  },

  avatar: {
    aspects: {
      medidas: {
        web: "Círculo de 24, 32 o 40 px con iniciales de 12 a 14 y un borde fino.",
        app: "Círculo de 28, 40, 56 u 80 pt, con iniciales al 38 % del tamaño y tope de letra grande.",
      },
      tocar: {
        web: "No se toca: si abre algo, lo hace la fila o el botón que lo envuelve.",
        app: "Tampoco se toca solo: el blanco es la fila de 56 que lo lleva.",
      },
      estados: {
        web: "Cargando, foto y respaldo con iniciales tras `delayMs`, más el punto de `AvatarBadge`.",
        app: "Foto, o iniciales si no hay o falla al cargar. No hay espera ni punto.",
      },
      disposicion: {
        web: "Suelto, o en grupo solapado con `AvatarGroup` y su contador.",
        app: "Suelto, al inicio de una fila o en la cabecera de una ficha.",
      },
      lector: {
        web: "El `alt` de la foto, que es opcional y puede faltar.",
        app: "`role=\"img\"` con el nombre, también cuando la fila ya lo dice.",
      },
      soloApp: {
        web: "No existen en la web: el mayor mide 40 px.",
        app: "Los tamaños de 56 y 80 pt, para fichas y cabeceras de perfil.",
      },
      soloWeb: {
        web: "`AvatarBadge`, `AvatarGroup` y `AvatarGroupCount`.",
        app: "Aún no existen en la app: el grupo solapado está pendiente y el punto no se porta.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Describir las imágenes con sentido y quitar del lector las decorativas.", url: "https://developer.apple.com/design/human-interface-guidelines/voiceover" },
      { system: "Material 3", how: "El avatar es una parte opcional al inicio de la fila de lista.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Polaris", how: "Cinco tamaños de 20 a 40 px y `alt` vacío si el nombre ya va al lado.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/avatar.mdx" },
      { system: "Ant Design Mobile", how: "44 px por defecto, radio de 4 y `fallback` cuando no hay imagen.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/avatar/index.en.md" },
    ],
  },

  badge: {
    aspects: {
      medidas: {
        web: "20 px de alto fijo, letra de 12 en `medium`, radio de 6 y relleno de 8.",
        app: "Alto según la letra, letra de 13 y forma de píldora. Crece hasta ×1,5 con la letra grande.",
      },
      tocar: {
        web: "No se toca, salvo con `asChild` como enlace con hover.",
        app: "Nunca se toca: para filtrar está `Chip`.",
      },
      estados: {
        web: "Reposo, y encima y foco cuando es un enlace.",
        app: "Solo reposo, en cualquiera de sus diez variantes.",
      },
      disposicion: {
        web: "En línea junto al texto o dentro de una celda de tabla.",
        app: "Al final de la fila o bajo el título, sin partirse en dos líneas.",
      },
      lector: {
        web: "Texto dentro de un `span`, leído junto con su fila.",
        app: "Texto plano, leído con la fila que lo contiene.",
      },
      soloApp: {
        web: "No existe en la web: el alto fijo no deja crecer la letra.",
        app: "El tope de letra grande de ×1,5 y un icono opcional en `icon`.",
      },
      soloWeb: {
        web: "`asChild`, las variantes fantasma y de enlace, y el hover.",
        app: "No existen en la app: una etiqueta no es un enlace en el teléfono.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La insignia de Apple es un óvalo rojo con número sobre una pestaña, solo para lo crítico.", url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars" },
      { system: "Material 3", how: "Insignias de punto o con número sobre iconos, con `maxNumber` para acotar.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BadgeDrawable.md" },
      { system: "Polaris", how: "Etiqueta del tono de un objeto, con una o dos palabras en pasado.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/badge.mdx" },
      { system: "Ant Design Mobile", how: "Número, texto o punto arriba a la derecha de lo que marca.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/badge/index.en.md" },
    ],
  },
};
