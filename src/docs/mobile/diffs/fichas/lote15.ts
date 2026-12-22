import type { PieceSpecs } from "../spec";

const HIG = "https://developer.apple.com/design/human-interface-guidelines";
const MCA = "https://github.com/material-components/material-components-android/blob/master/docs/components";
const ADM = "https://github.com/ant-design/ant-design-mobile/blob/master/src/components";
const POLARIS = "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components";

/** nav-row, page-shell, panel-box, panel-card, panel-question, panel-subpage, process-center, resizable, sidebar-icon-rail, workspace-menu, empty-gallery-state. */
export const SPECS_LOTE15: PieceSpecs = {
  "nav-row": {
    aspects: {
      medidas: {
        web: "Tarjeta de unos 62 px con borde y `rounded-2xl`, icono de 36, título de 14 y resumen de 12.",
        app: "Fila de 56 pt como mínimo, relleno de 16 a la izquierda, título de 17 y resumen de 15. Toda la fila es el blanco.",
      },
      tocar: {
        web: "Clic o Intro. Al pasar el puntero, el borde se tiñe y la flecha se mueve 2 px.",
        app: "`onPress` hace `push` a la pantalla hija y el fondo se oscurece mientras se pulsa. Navegar no vibra.",
      },
      estados: {
        web: "Reposo, encima, foco y desactivado.",
        app: "Reposo, pulsado y desactivado. No hay encima ni anillo de foco salvo con teclado externo.",
      },
      disposicion: {
        web: "Tarjetas sueltas apiladas en la columna del panel, con hueco entre ellas.",
        app: "Filas pegadas con separador dentro de una `ListSection`, que pone la caja del grupo.",
      },
      lector: {
        web: "Es un `button` con título y resumen como nombre. No dice a dónde lleva.",
        app: "`accessibilityRole=\"button\"`, etiqueta compuesta y `accessibilityHint` con el destino («Abre sus citas»).",
      },
      soloApp: {
        web: "No existen en la web: la cifra a la derecha y mantener pulsado no están en `ActionTile`.",
        app: "`meta`, `badge` y `onLongPress`, que vienen de `ListItem`.",
      },
      soloWeb: {
        web: "`NavRowLink`, la prop `icon` por nombre y el movimiento de la flecha al pasar.",
        app: "No existen en la app: el enlace discreto es el `action` de `SectionHeader` y el icono va en `leading`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La flecha de la fila revela el siguiente nivel de la jerarquía.", url: `${HIG}/lists-and-tables` },
      { system: "Material 3", how: "Filas continuas con icono, titular y apoyo, y 16 dp de relleno.", url: `${MCA}/List.md` },
      { system: "Ant Design Mobile", how: "Letra de 17 px y modo `card`: el grupo lleva la caja, no cada fila.", url: `${ADM}/list/index.en.md` },
    ],
  },

  "page-shell": {
    aspects: {
      medidas: {
        web: "Relleno `p-page` de 24 px y 48 entre secciones. Tope de ancho de 720, 1140, 1200 o 1600.",
        app: "Margen de 16 pt a los lados y área segura arriba y abajo. El aire entre secciones sigue al token de densidad.",
      },
      tocar: {
        web: "Rueda, barra de scroll o teclado: flechas, espacio y avance de página.",
        app: "Arrastre con rebote, tocar la barra de estado sube arriba en iOS y bajar actualiza con háptico al soltar.",
      },
      estados: {
        web: "Con contenido y nada más: la carga y el vacío los pone cada pantalla.",
        app: "Actualizando, teclado abierto, sin conexión, letra grande e iPad.",
      },
      disposicion: {
        web: "Columna centrada con `mx-auto` y su tope de ancho.",
        app: "Columna a lo ancho dentro de `ModuleScreen`. `maxWidth` solo centra la columna en iPad.",
      },
      lector: {
        web: "`<main>` es un punto de referencia para saltar al contenido.",
        app: "No hay puntos de referencia. Se anuncia el título de la cabecera y el scroll lleva el campo enfocado a la vista.",
      },
      soloApp: {
        web: "No existen en la web: no hay bajar para actualizar ni ajuste al teclado en `PageShell`.",
        app: "`onRefresh` con `RefreshControl`, `keyboardAware` y el ajuste bajo el título grande de iOS.",
      },
      soloWeb: {
        web: "`enterprise`, `constrained`, `scroll-smooth` y `className`, que siguen por compatibilidad.",
        app: "No existen en la app: el ancho se decide en iPad y el scroll lo pinta el sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Gestos y rebote del sistema, y contenido cortado en el borde para que se note que hay más.", url: `${HIG}/scroll-views` },
      { system: "Apple HIG", how: "Respetar el área segura para que la isla y las barras no tapen nada.", url: `${HIG}/layout` },
      { system: "Android", how: "`PullToRefreshBox` envuelve el contenido y pide `isRefreshing` y `onRefresh`.", url: "https://developer.android.com/develop/ui/compose/components/pull-to-refresh" },
      { system: "Ant Design Mobile", how: "En la web móvil, el área segura sale de `env(safe-area-inset-*)`.", url: `${ADM}/safe-area/index.en.md` },
      { system: "Polaris", how: "El marco lleva siempre título y la acción principal en la cabecera.", url: `${POLARIS}/layout-and-structure/page.mdx` },
    ],
  },

  "panel-box": {
    aspects: {
      medidas: {
        web: "Radio de 12, borde de 1 px y relleno de 12. Título de 14, detalle de 12; filas `divided` de 12 × 10.",
        app: "Radio de 12, borde de 1 pt y relleno de 16. Título de 17, detalle de 15; filas `divided` de 44 pt como mínimo.",
      },
      tocar: {
        web: "No se toca. Con `as=\"label\"`, un clic en la caja acciona su control.",
        app: "No se toca. Con `as=\"label\"`, la caja es un `Pressable` que cambia su interruptor.",
      },
      estados: {
        web: "Los cuatro tonos: `default`, `subtle`, `primary` y `warning`. Sin encima ni foco propios.",
        app: "Los cuatro tonos, pulsado en la caja `label` y letra grande, donde la acción baja bajo el título.",
      },
      disposicion: {
        web: "Apilada en la columna del panel, con 12 px entre cajas.",
        app: "Apilada a lo ancho de la pantalla, con el margen de página a los lados.",
      },
      lector: {
        web: "Habla la etiqueta HTML: `ul` es una lista y `label` nombra su control.",
        app: "`as` pasa a rol: `ul` da `role=\"list\"` y `label` junta la caja en un elemento con el rol del control.",
      },
      soloApp: {
        web: "No existe en la web: la caja `label` no marca la pulsación.",
        app: "El estado pulsado de la caja `label`, porque el dedo necesita ver que tocó.",
      },
      soloWeb: {
        web: "`as=\"form\"` y cualquier atributo HTML.",
        app: "No existen en la app: no hay formularios HTML y cada campo guarda por su lado.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Una caja agrupa con borde o fondo; los subgrupos van con relleno, no con otra caja.", url: `${HIG}/boxes` },
      { system: "Material 3", how: "Tarjeta *outlined* con borde de 1 dp y sin elevación en reposo.", url: `${MCA}/Card.md` },
      { system: "Polaris", how: "Caja sin opinión con relleno por lado según el punto de corte.", url: `${POLARIS}/layout-and-structure/box.mdx` },
      { system: "Ant Design Mobile", how: "En modo `card`, el grupo lleva la caja y las filas solo el separador.", url: `${ADM}/list/index.en.md` },
    ],
  },

  "panel-card": {
    aspects: {
      medidas: {
        web: "Radio de 16, relleno de 12 (16 desde 640 px). Rótulo de 12, título de 30 y línea de 14.",
        app: "Radio de 16 y relleno de 16. Rótulo de 13, título de 28 con `Heading` 2 y línea de 15.",
      },
      tocar: {
        web: "La tarjeta no se toca: se tocan sus campos y botones con clic.",
        app: "La tarjeta no se toca. El `aside` se toca en 44 pt aunque se vea más chico.",
      },
      estados: {
        web: "Cinco tonos según el momento: `primary`, `info`, `success`, `warning` y `danger`.",
        app: "Los cinco tonos, cargando con `Skeleton` y letra grande, donde el `aside` baja bajo el título.",
      },
      disposicion: {
        web: "Arriba del panel. Bajo 640 px sangra 4 px a cada lado con `-mx-1`.",
        app: "Arriba de la pantalla, a lo ancho con el margen de página y sin sangrar.",
      },
      lector: {
        web: "`section` sin nombre y título `h2`. El tono solo se ve en el color.",
        app: "El título es encabezado; se lee rótulo, título y línea. El tono se dice con palabra.",
      },
      soloApp: {
        web: "No existe en la web: el tono no llega al lector.",
        app: "Fondo plano del tono al 10 % y el tono dicho al lector.",
      },
      soloWeb: {
        web: "El degradado del tono y el sangrado de 4 px, hechos con CSS.",
        app: "No existen en la app: el degradado pediría `expo-linear-gradient` y no aporta en pantalla chica.",
      },
    },
    references: [
      { system: "Material 3", how: "La *filled card* usa un color de contenedor sin borde ni sombra.", url: `${MCA}/Card.md` },
      { system: "Apple HIG", how: "Una caja separa con fondo o borde; dentro se agrupa con relleno.", url: `${HIG}/boxes` },
      { system: "Polaris", how: "Lo más importante primero, título claro y una sola acción principal.", url: `${POLARIS}/layout-and-structure/card.mdx` },
      { system: "Ant Design Mobile", how: "Cabecera con título a la izquierda y `extra` a la derecha.", url: `${ADM}/card/index.en.md` },
    ],
  },

  "panel-question": {
    aspects: {
      medidas: {
        web: "Fila de 32 px como mínimo, título de 14 en peso medio y 8 px hasta el contenido.",
        app: "Fila de 44 pt si el `aside` se toca, título de 15 en seminegrita y 8 pt hasta el contenido.",
      },
      tocar: {
        web: "El título no se toca. El `aside` es un botón o enlace con clic.",
        app: "El título no se toca. El `aside` se toca en 44 pt.",
      },
      estados: {
        web: "Uno solo. El título largo se corta con puntos suspensivos.",
        app: "Con letra grande, el título pasa a dos líneas y el `aside` baja debajo.",
      },
      disposicion: {
        web: "Título a la izquierda y `aside` a la derecha; las preguntas se apilan en el panel.",
        app: "En fila a lo ancho. A letra grande, título arriba y `aside` debajo.",
      },
      lector: {
        web: "`section` con `aria-labelledby`, pero el título es texto y no encabezado.",
        app: "El título lleva `accessibilityRole=\"header\"`: se salta de pregunta en pregunta con el rotor.",
      },
      soloApp: {
        web: "No existe en la web: el `aside` nunca baja bajo el título.",
        app: "El salto del `aside` debajo del título con letra grande.",
      },
      soloWeb: {
        web: "El título truncado con `truncate`, que cabe por el ancho del cajón.",
        app: "No existe en la app: truncar una pregunta le quita el sentido.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Las listas agrupadas llevan un encabezado corto sobre cada grupo.", url: `${HIG}/lists-and-tables` },
      { system: "Apple HIG", how: "Un título breve ayuda a VoiceOver a prever lo que viene.", url: `${HIG}/boxes` },
      { system: "Material 3", how: "Los grupos de filas se separan con encabezado y divisor opcional.", url: `${MCA}/List.md` },
      { system: "Polaris", how: "Las acciones opcionales y persistentes van arriba a la derecha.", url: `${POLARIS}/layout-and-structure/card.mdx` },
    ],
  },

  "panel-subpage": {
    aspects: {
      medidas: {
        web: "«Volver» de 28 px (44 con dedo), título de 24 truncado y 20 px hasta el contenido.",
        app: "Cabecera del sistema: «Atrás» de 44 pt en iOS y 48 dp en Android, con el título en ella.",
      },
      tocar: {
        web: "Clic en «Volver» llama a `onBack`. Entra con fundido y 16 px desde la derecha.",
        app: "«Atrás», deslizar desde el borde en iOS y el gesto atrás de Android.",
      },
      estados: {
        web: "Entrando y quieta. Con «Reducir movimiento» no se anima.",
        app: "Con formulario y pie sobre el teclado, y con cambios sin guardar, donde volver pide confirmar.",
      },
      disposicion: {
        web: "Sustituye el cuerpo del panel o de la hoja, que sigue abierta.",
        app: "Pantalla propia de la pila. El `aside` pasa a `headerRight`.",
      },
      lector: {
        web: "El foco cae en «Volver» y se oye «Atrás, botón». El título no se anuncia.",
        app: "Al entrar se anuncia el título de la pantalla. «Atrás» lo pone el sistema.",
      },
      soloApp: {
        web: "No existen en la web: no hay gesto de volver ni aviso de cambios sin guardar.",
        app: "Los gestos de volver y confirmar los cambios sin guardar con `beforeRemove`.",
      },
      soloWeb: {
        web: "`onBack` y la entrada de 16 px, porque dentro de un cajón no hay pila.",
        app: "No existen en la app: la pila del sistema anima y vuelve sola.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Botón «Atrás» estándar con su símbolo y título de menos de 15 caracteres.", url: `${HIG}/toolbars` },
      { system: "Android", how: "En compacto se ve lista o detalle; el atrás del sistema vuelve a la lista.", url: "https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts" },
      { system: "Ant Design Mobile", how: "Barra de 45 px con flecha atrás, título y acciones a la derecha.", url: `${ADM}/nav-bar/index.en.md` },
    ],
  },

  "process-center": {
    aspects: {
      medidas: {
        web: "Botón de 32 px y popover de 340. Filas de unos 64, barra de 6 y acción de 28.",
        app: "Botón de 44 pt en la cabecera. Filas de 56 como `ListItem`, barra de 4 y acción que se toca en 44.",
      },
      tocar: {
        web: "Clic abre el popover. La acción lo cierra y la ejecuta; el chevron pliega la lista.",
        app: "Tocar abre una hoja a media altura. Al terminar, vibra con `success` o `error`.",
      },
      estados: {
        web: "Vacío, corriendo, en espera, terminado, fallido y plegado.",
        app: "Los mismos menos plegado. Suma en pausa sin conexión y en segundo plano.",
      },
      disposicion: {
        web: "Popover bajo el botón, alineado a la derecha. Bajo 640 px el botón no se ve.",
        app: "Hoja de abajo a media altura, que crece a completa si hay muchos procesos.",
      },
      lector: {
        web: "«Procesos, 1 en curso» en el botón y el resumen con `aria-live`, que habla en cada cambio.",
        app: "La misma etiqueta. El avance se anuncia al terminar con `announceForAccessibility`, no en cada paso.",
      },
      soloApp: {
        web: "No existen en la web: si la pestaña se cierra, el proceso no avisa.",
        app: "El aviso local si la app quedó en segundo plano y la subida con `sessionType: BACKGROUND`.",
      },
      soloWeb: {
        web: "Plegar la lista con el chevron y el `title` del botón como tooltip.",
        app: "No existen en la app: la hoja ya se cierra con el gesto y no hay tooltip.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Progreso determinado siempre que se pueda, y exacto en su avance.", url: `${HIG}/progress-indicators` },
      { system: "Apple HIG", how: "Avisos cortos en frases completas, sin truncar a mano.", url: `${HIG}/notifications` },
      { system: "Android", how: "El aviso se actualiza con el mismo id y `setOnlyAlertOnce` suena solo la primera vez.", url: "https://developer.android.com/develop/ui/views/notifications/build-notification" },
      { system: "Material 3", how: "Progreso lineal o circular, determinado o no.", url: `${MCA}/ProgressIndicator.md` },
    ],
  },

  resizable: {
    aspects: {
      medidas: {
        web: "Asa de 8 px con raya de 1 y tirador de 6 × 32. Las flechas mueven 2 puntos.",
        app: "No hay asa. En iPad horizontal, los dos paneles tienen anchos fijos de un tercio y dos tercios.",
      },
      tocar: {
        web: "Arrastrar el asa con el puntero, o flechas, Inicio y Fin con el teclado.",
        app: "Tocar una fila hace `push` al detalle y atrás vuelve. No hay nada que arrastrar.",
      },
      estados: {
        web: "Reposo, encima, foco, arrastrando y plegado.",
        app: "Lista sola, detalle solo y, en iPad, los dos a la vez.",
      },
      disposicion: {
        web: "Paneles lado a lado o uno sobre otro, con el reparto en porcentajes.",
        app: "Una columna en el teléfono. En iPad horizontal, dos columnas fijas.",
      },
      lector: {
        web: "`role=\"separator\"` con valor actual, mínimo y máximo.",
        app: "Cada panel es una pantalla con su título. No hay separador que anunciar.",
      },
      soloApp: {
        web: "No existe en la web: la pieza no pasa a lista y detalle bajo 1024 px.",
        app: "Lista y detalle en la pila, con el gesto de volver.",
      },
      soloWeb: {
        web: "El reparto arrastrable y sus atajos de teclado.",
        app: "No existe en la app: un asa de 8 px no se puede usar con el dedo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La vista dividida es para ancho regular; el divisor que se arrastra es de macOS.", url: `${HIG}/split-views` },
      { system: "Android", how: "Lista y detalle o panel de apoyo: en compacto, uno solo, debajo o en una hoja.", url: "https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts" },
      { system: "Ant Design Mobile", how: "En la web móvil, una barra vertical fija en vez de paneles que se arrastran.", url: `${ADM}/side-bar/index.en.md` },
    ],
  },

  "sidebar-icon-rail": {
    aspects: {
      medidas: {
        web: "Rail de 64 px, botones de 40 con iconos de 18 y cambio de modo de 28.",
        app: "Barra de pestañas del sistema abajo, con pestañas de 44 pt como mínimo.",
      },
      tocar: {
        web: "Clic en un icono navega. Si tiene hijos, abre un desplegable con submenús.",
        app: "Tocar una pestaña cambia de pila. Volver a tocarla sube al inicio de esa pila.",
      },
      estados: {
        web: "Activo, encima, foco y con novedad. La etiqueta sale como tooltip al pasar.",
        app: "Activa, inactiva y con globo. No hay encima ni tooltip.",
      },
      disposicion: {
        web: "Columna fija a la izquierda, a todo el alto. Bajo 1024 px no existe.",
        app: "Barra fija abajo, sobre el área segura. Lo que no cabe en cinco va en «Más».",
      },
      lector: {
        web: "`nav` con `aria-label` y `aria-current=\"page\"` en el activo.",
        app: "Rol `tab` en cada pestaña, con su posición y el globo dicho.",
      },
      soloApp: {
        web: "No existe en la web: tocar dos veces el icono no sube al inicio.",
        app: "Volver a tocar la pestaña para subir al inicio, que es costumbre del sistema.",
      },
      soloWeb: {
        web: "Los tooltips, los submenús por sección y el cambio entre «Workspace» y «Agente IA».",
        app: "No existen en la app: las secciones hijas van en la pila de cada pestaña.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Con poco sitio, la barra de pestañas navega mejor que la lateral.", url: `${HIG}/sidebars` },
      { system: "Apple HIG", how: "Pestañas para las secciones más usadas y evitar la pestaña «Más».", url: `${HIG}/tab-bars` },
      { system: "Material 3", how: "El rail es para tableta y escritorio, de 80 a 96 dp.", url: `${MCA}/NavigationRail.md` },
      { system: "Android", how: "Barra abajo en ancho compacto y rail en el resto.", url: "https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation" },
    ],
  },

  "workspace-menu": {
    aspects: {
      medidas: {
        web: "Menú de 280 px, filas de 32 (44 con dedo), submenús de 240 y lema de 11.",
        app: "Pantalla «Cuenta» con filas de 56 pt, letra de 17 y el nombre de la barbería en 20.",
      },
      tocar: {
        web: "Clic en la marca abre el menú. Pasar o hacer clic en un grupo abre su submenú.",
        app: "Tocar «Cuenta» en «Más» hace `push`. Cada ajuste es un `NavRow` que abre su pantalla.",
      },
      estados: {
        web: "Cerrado, abierto y con un submenú abierto.",
        app: "Una pantalla con scroll. No hay abierto ni cerrado; el tema elegido se ve marcado.",
      },
      disposicion: {
        web: "Cuelga bajo la marca y los submenús salen a la derecha.",
        app: "Lista agrupada a lo ancho: cada grupo es una `ListSection`, uno debajo del otro.",
      },
      lector: {
        web: "`menu` con `menuitem`. El submenú anuncia que tiene más.",
        app: "Cada grupo es encabezado y cada fila, un botón con pista del destino.",
      },
      soloApp: {
        web: "No existe en la web: los grupos quedan escondidos en submenús.",
        app: "Los grupos a la vista de una vez, porque la pantalla tiene sitio y el dedo no sigue un submenú.",
      },
      soloWeb: {
        web: "Los submenús, «Ver toda la configuración» y abrirlo desde el rail.",
        app: "No existen en la app: la pantalla ya es toda la configuración.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Ajustes propios para lo general y poco cambiado, como la cuenta o el aspecto.", url: `${HIG}/settings` },
      { system: "Apple HIG", how: "Submenús con moderación y de un solo nivel.", url: `${HIG}/menus` },
      { system: "Material 3", how: "Menú emergente con elevación de 3 dp y submenús con `addSubMenu`.", url: `${MCA}/Menu.md` },
      { system: "Ant Design Mobile", how: "El menú burbuja desde un icono es para funciones de poco uso.", url: `${ADM}/popover/index.en.md` },
    ],
  },

  "empty-gallery-state": {
    aspects: {
      medidas: {
        web: "Caja punteada de 300 px de alto y relleno de 48. Icono de 64, título de 18 y descripción de 14.",
        app: "Sin caja y con relleno de 24 × 40. Icono en caja de 56, título de 20 y descripción de 17.",
      },
      tocar: {
        web: "Solo se toca la acción, con clic.",
        app: "La acción es un `Button` de 44 pt. Tocar el resto no hace nada.",
      },
      estados: {
        web: "Vacío y nada más.",
        app: "Vacío, cargando con `Skeleton` y sin conexión, que cambia el texto.",
      },
      disposicion: {
        web: "Caja punteada en el sitio de la rejilla de `Gallery`.",
        app: "Centrado en el hueco que deja la galería, a lo ancho.",
      },
      lector: {
        web: "El título es un `h3` fijo y el icono no tiene nombre.",
        app: "El título es encabezado, el icono se oculta y la acción dice qué sube.",
      },
      soloApp: {
        web: "No existe en la web: la acción es una sola y no abre la cámara.",
        app: "«Tomar foto» y «Elegir de la galería», porque las fotos están en el teléfono.",
      },
      soloWeb: {
        web: "El borde punteado, que sugiere soltar archivos encima.",
        app: "No existe en la app: no se arrastran archivos y el vacío no lleva caja.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pasos claros en la pantalla vacía y un botón para darlos.", url: `${HIG}/writing` },
      { system: "Ant Design Mobile", how: "`ErrorBlock` con estados `empty`, `disconnected` y `busy`.", url: `${ADM}/error-block/index.en.md` },
      { system: "Polaris", how: "Explica el beneficio y lleva una sola acción principal.", url: `${POLARIS}/layout-and-structure/empty-state.mdx` },
      { system: "Atlassian", how: "Ancho de 464 o 304 px e ilustración opcional de tono neutro.", url: "https://atlassian.design/components/empty-state/usage" },
    ],
  },
};
