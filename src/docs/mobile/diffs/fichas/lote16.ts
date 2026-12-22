import type { PieceSpecs } from "../spec";

const HIG_COLLECTIONS = "https://developer.apple.com/design/human-interface-guidelines/collections";
const HIG_SEARCH_FIELDS = "https://developer.apple.com/design/human-interface-guidelines/search-fields";
const HIG_SEARCHING = "https://developer.apple.com/design/human-interface-guidelines/searching";
const HIG_PAGE_CONTROLS = "https://developer.apple.com/design/human-interface-guidelines/page-controls";
const HIG_TOOLBARS = "https://developer.apple.com/design/human-interface-guidelines/toolbars";
const M3_CAROUSEL = "https://github.com/material-components/material-components-android/blob/master/docs/components/Carousel.md";
const M3_SEARCH = "https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md";
const M3_CARD = "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md";
const ANDROID_GRIDS = "https://developer.android.com/develop/ui/compose/lists";
const ADM = "https://github.com/ant-design/ant-design-mobile/blob/master/src/components";

/** gallery, image-grid, media-preview, preview-card, thema-carousel, breadcrumbs, global-search, pagination-shell, scrollspy, search-field, stepper. */
export const SPECS_LOTE16: PieceSpecs = {
  gallery: {
    aspects: {
      medidas: {
        web: "`SectionHeader` arriba y `ImageGrid` debajo, separados 24 px. Bajo 640 px la rejilla cae a una columna de tarjetas `aspect-video`.",
        app: "Título de sección de 20 pt y rejilla de tres columnas cuadradas con 2 pt de hueco. En 375 pt, cada miniatura mide unos 122 pt.",
      },
      tocar: {
        web: "Clic en una tarjeta la marca si es `selectable`; si no, no hace nada. Con teclado, Tab e Intro.",
        app: "Tocar una miniatura abre `media-preview` a pantalla completa. Mantener pulsado entra en modo selección y vibra.",
      },
      estados: {
        web: "Con fotos, vacía (`EmptyGalleryState`), seleccionable y desactivada.",
        app: "Cargando con skeleton de miniaturas, con fotos, vacía y en modo selección. No hay desactivada: lo que no se toca no se muestra.",
      },
      disposicion: {
        web: "Una, dos o tres columnas según el ancho, con tarjetas de título y metadatos.",
        app: "Siempre tres columnas cuadradas, sin texto encima; el título y los datos van en el visor.",
      },
      lector: {
        web: "Las tarjetas seleccionables son `checkbox` con el título como nombre. Las demás no tienen rol.",
        app: "Cada miniatura es `imagebutton` con su `alt` y «Foto 3 de 12». En modo selección dice «seleccionada».",
      },
      soloApp: {
        web: "No existen en la web: la tarjeta no abre visor y la selección va con clic.",
        app: "El visor al tocar, el modo selección con pulsación larga y la hoja de compartir del sistema.",
      },
      soloWeb: {
        web: "`columns`, `variant` (`cards`, `compact`, `bento`) y la acción del `SectionHeader` en la misma fila.",
        app: "No existen en la app: las columnas son fijas y la acción de la sección va al «⋯» de la cabecera.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Rejilla estándar para contenido de imagen: tocar elige, mantener edita y deslizar desplaza.", url: HIG_COLLECTIONS },
      { system: "Android", how: "`LazyVerticalGrid` con columnas fijas para rejillas de fotos.", url: ANDROID_GRIDS },
      { system: "Android", how: "El selector de fotos del sistema muestra miniaturas cuadradas en rejilla.", url: "https://developer.android.com/training/data-storage/shared/photopicker" },
      { system: "Ant Design Mobile", how: "`ImageViewer.Multi` abre la foto tocada desde la miniatura y pasa a las demás deslizando.", url: `${ADM}/image-viewer/index.en.md` },
    ],
  },

  "image-grid": {
    aspects: {
      medidas: {
        web: "Hueco de 24 px y tarjetas `aspect-video` con cabecera de 16 px de relleno. La marca de selección mide 24 px.",
        app: "Miniaturas cuadradas con 2 pt de hueco y sin cabecera. La marca de selección mide 24 pt y toda la miniatura es el blanco táctil.",
      },
      tocar: {
        web: "Clic o Intro marcan la tarjeta. La marca vacía solo se ve al pasar el puntero.",
        app: "Tocar abre el visor. Mantener pulsado entra en modo selección y vibra; ahí cada toque marca o desmarca.",
      },
      estados: {
        web: "Reposo, encima, marcada y desactivada en gris. Sin puntero, la marca vacía no se ve nunca.",
        app: "Reposo, pulsada, marcada y cargando la imagen. No hay «encima»: en modo selección la marca vacía siempre se ve.",
      },
      disposicion: {
        web: "Bajo 640 px, una columna; desde 640, dos; desde 1024, tres o cuatro. `bento` mezcla tamaños.",
        app: "Tres columnas fijas en teléfono y cinco en tablet, sin `bento`.",
      },
      lector: {
        web: "Si es seleccionable, `checkbox` con `aria-checked`. La imagen usa `alt` o el título.",
        app: "`imagebutton` con el `alt`; en modo selección, `checkbox` con su estado. El cambio de cuenta se anuncia.",
      },
      soloApp: {
        web: "No existe en la web: no hay visor ni pulsación larga.",
        app: "El modo selección con pulsación larga y la vibración al entrar.",
      },
      soloWeb: {
        web: "`variant` `bento` con `colSpan` y `rowSpan`, la insignia y los metadatos en la tarjeta.",
        app: "No existen en la app: el `bento` no cabe en 375 pt y los datos van en el visor.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Usa la rejilla estándar y evita disposiciones propias que confundan.", url: HIG_COLLECTIONS },
      { system: "Android", how: "`LazyVerticalGrid` con `GridCells.Fixed` o `Adaptive` según el ancho.", url: ANDROID_GRIDS },
      { system: "Material 3", how: "La tarjeta marcable muestra un icono de 24 dp arriba a la derecha; el ejemplo la marca con pulsación larga.", url: M3_CARD },
      { system: "Ant Design Mobile", how: "`Grid` con `columns` fijo y `gap` para la web móvil.", url: `${ADM}/grid/index.en.md` },
    ],
  },

  "media-preview": {
    aspects: {
      medidas: {
        web: "Recuadro de 240 px de alto mínimo y 600 px máximo, título de 18 y texto de 14. No ocupa la pantalla.",
        app: "Foto a pantalla completa sobre negro, con cerrar de 44 pt arriba y pie con título de 17 y datos de 15.",
      },
      tocar: {
        web: "Solo mira: no hay zoom ni gestos. Las acciones son botones al lado.",
        app: "Pellizcar acerca hasta 3×, doble toque alterna el zoom, deslizar de lado pasa de foto y deslizar abajo cierra.",
      },
      estados: {
        web: "Con imagen, sin vista previa (icono) y sin elemento (`EmptyState`).",
        app: "Cargando, con imagen, acercada, sin vista previa y sin conexión. No hay «sin elemento»: el visor solo se abre con uno.",
      },
      disposicion: {
        web: "En línea dentro de un cajón o una ficha; las acciones bajan bajo el texto por debajo de 768 px.",
        app: "Ruta `fullScreenModal` propia. Un toque esconde y muestra el título y las acciones.",
      },
      lector: {
        web: "La imagen lleva `alt` y el título es un `h3`. No hay región ni anuncio.",
        app: "Se anuncia «Foto 2 de 5, corte degradado». Deslizar arriba o abajo con VoiceOver pasa de foto.",
      },
      soloApp: {
        web: "No existen en la web: la vista previa es fija y no se comparte.",
        app: "El zoom con pellizco, cerrar deslizando hacia abajo y compartir con la hoja del sistema.",
      },
      soloWeb: {
        web: "`emptyState` y `actions` en fila junto a la descripción.",
        app: "No existen en la app: sin foto no hay visor y las acciones van al «⋯» de arriba.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Si permites zoom, fija una escala mínima y máxima razonable.", url: "https://developer.apple.com/design/human-interface-guidelines/scroll-views" },
      { system: "Material 3", how: "La estrategia de carrusel a pantalla completa muestra un elemento de borde a borde.", url: M3_CAROUSEL },
      { system: "Ant Design Mobile", how: "`ImageViewer` con `maxZoom` de 3 por defecto y varias fotos con `ImageViewer.Multi`.", url: `${ADM}/image-viewer/index.en.md` },
    ],
  },

  "preview-card": {
    aspects: {
      medidas: {
        web: "Tarjeta con imagen `aspect-video`, título de 14 y datos de 10. La marca de selección mide 24 px.",
        app: "La misma tarjeta con imagen 16:9, título de 17 y datos de 13. La marca mide 24 pt y toda la tarjeta es el blanco.",
      },
      tocar: {
        web: "Clic o Intro la marcan si tiene `onSelect`. Los botones del pie no marcan la tarjeta.",
        app: "Tocar la marca o la abre; mantener pulsado abre el menú contextual con sus acciones.",
      },
      estados: {
        web: "Reposo, encima, marcada y desactivada. Sin puntero la marca vacía no se ve.",
        app: "Reposo, pulsada, marcada, desactivada y cargando la imagen. No hay «encima».",
      },
      disposicion: {
        web: "Suelta, o en una rejilla de una a cuatro columnas.",
        app: "A lo ancho en una columna, o dos por fila en tablet.",
      },
      lector: {
        web: "Con `onSelect`, `checkbox` con el título como nombre. Sin él, no tiene rol.",
        app: "Un solo elemento con título y datos; con selección, rol `checkbox` y su estado dicho.",
      },
      soloApp: {
        web: "No existe en la web: las acciones van siempre a la vista en el pie.",
        app: "El menú contextual con pulsación larga, que repite las acciones del pie.",
      },
      soloWeb: {
        web: "El realce del borde al pasar el puntero.",
        app: "No existe en la app: el dedo no flota, así que el estado pulsado lo sustituye.",
      },
    },
    references: [
      { system: "Material 3", how: "Tarjeta marcable con icono de 24 dp arriba a la derecha y 8 dp de margen en móvil.", url: M3_CARD },
      { system: "Apple HIG", how: "Para que una imagen sea tocable usa un botón con imagen, no una vista de imagen.", url: "https://developer.apple.com/design/human-interface-guidelines/image-views" },
      { system: "Ant Design Mobile", how: "`Card` con cabecera, cuerpo y `onClick` para toda la tarjeta.", url: `${ADM}/card/index.en.md` },
    ],
  },

  "thema-carousel": {
    aspects: {
      medidas: {
        web: "Flechas de 32 px desde 768 px y puntos de 6 px de alto (24 de ancho el actual), sin área táctil extra.",
        app: "Es `carousel`: página a lo ancho con 16 pt de margen y puntos de 8 pt en una franja tocable de 44.",
      },
      tocar: {
        web: "Arrastrar con el dedo o el ratón (Embla), flechas y clic en un punto.",
        app: "Deslizar de lado pasa de página con `pagingEnabled`. Tocar a un lado de los puntos avanza o retrocede.",
      },
      estados: {
        web: "Con flechas, con puntos, en bucle y vertical.",
        app: "Una sola página (sin puntos) y varias. Con «Reducir movimiento» no avanza solo; no hay vertical.",
      },
      disposicion: {
        web: "`SectionHeader` arriba, la tira y los puntos centrados debajo.",
        app: "La cabecera es `SectionHeader` aparte y el `carousel` debajo; los puntos, centrados al pie.",
      },
      lector: {
        web: "El carrusel lleva `aria-label`; cada punto es un botón «Ir a la diapositiva N» con `aria-current`.",
        app: "Rol `adjustable`: deslizar arriba o abajo cambia de página y se anuncia «Foto 2 de 5».",
      },
      soloApp: {
        web: "No existe en la web: los puntos solo se tocan uno a uno.",
        app: "Ninguna propia: todo lo pone `carousel`, porque esta pieza se absorbe en él.",
      },
      soloWeb: {
        web: "`title`, `actions`, `showControls`, `orientation` vertical y `loop`.",
        app: "No existen en la app: la cabecera es otra pieza y no hay flechas ni carrusel vertical.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Puntos centrados abajo, no más de unos diez; tocar a un lado del actual pasa de página.", url: HIG_PAGE_CONTROLS },
      { system: "Material 3", how: "Cuatro disposiciones (multi-browse, uncontained, hero, pantalla completa) con ajuste al elemento más cercano.", url: M3_CAROUSEL },
      { system: "Ant Design Mobile", how: "`Swiper` con indicador, `slideSize` y autoavance apagado por defecto.", url: `${ADM}/swiper/index.en.md` },
    ],
  },

  breadcrumbs: {
    aspects: {
      medidas: {
        web: "Letra de 12 y chevrón de 12. Bajo 640 px solo queda la página actual, recortada; los tramos no crecen con el dedo.",
        app: "No hay migas. El botón «Atrás» del sistema mide 44 pt y el título va a 17 en la barra o a 34 en grande.",
      },
      tocar: {
        web: "Clic en un tramo con destino lleva a esa pantalla; el último nunca es clicable.",
        app: "Tocar «Atrás» o deslizar desde el borde vuelve un nivel. Mantener pulsado «Atrás» en iOS muestra la pila entera.",
      },
      estados: {
        web: "Tramo con destino, tramo de solo contexto y página actual.",
        app: "Raíz sin «Atrás» y pantalla hija con «Atrás». No hay tramos intermedios.",
      },
      disposicion: {
        web: "Encima del título, a la izquierda. Entre 640 y 1024 px se ve la ruta entera.",
        app: "El título en la cabecera de la pila y «Atrás» a la izquierda, con el nombre de la pantalla anterior en iOS.",
      },
      lector: {
        web: "`nav` con `aria-label=\"Breadcrumb\"`, en inglés. La página actual no lleva `aria-current`.",
        app: "«Atrás» es botón con el nombre de la pantalla anterior; el título es encabezado.",
      },
      soloApp: {
        web: "No existe en la web: solo se sube saltando a un tramo.",
        app: "El gesto de volver desde el borde y la pila completa al mantener pulsado «Atrás».",
      },
      soloWeb: {
        web: "La ruta entera con saltos a cualquier nivel.",
        app: "No existe en la app: la pila sube nivel a nivel y una pestaña vuelve a su raíz.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La barra de arriba lleva el título de la vista y los controles de navegación, como «Atrás».", url: HIG_TOOLBARS },
      { system: "Apple HIG", how: "El control de ruta existe solo en macOS; no se admite en iOS ni iPadOS.", url: "https://developer.apple.com/design/human-interface-guidelines/path-controls" },
      { system: "Material 3", how: "La barra superior lleva el icono de navegación para subir y el título de la pantalla.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Atlassian", how: "Las migas complementan la navegación principal y se pueden contraer en un «…».", url: "https://atlassian.design/components/breadcrumbs/usage" },
    ],
  },

  "global-search": {
    aspects: {
      medidas: {
        web: "Disparador de 32 px y diálogo a 12 % del alto, ancho de pantalla menos 32. Filas de 52 px y letra de 13,5.",
        app: "Pantalla propia con la barra de búsqueda del sistema. Filas `ListItem` de 56 pt con letra de 17.",
      },
      tocar: {
        web: "⌘K o clic abren. Flechas para moverse, Intro para abrir y Tab para cambiar de grupo.",
        app: "La lupa de la cabecera abre la pantalla con el teclado. Tocar abre un resultado; deslizar un reciente lo borra.",
      },
      estados: {
        web: "Inicio con recientes y sugerencias, escribiendo, sin resultados y con alcance.",
        app: "Recientes, escribiendo, sin resultados y sin conexión con solo pantallas y recientes.",
      },
      disposicion: {
        web: "Diálogo arriba con campo, grupos (`role=\"tab\"`), lista y pie de atajos de teclado, que también sale en el teléfono.",
        app: "Pantalla de la pila en `/buscar`: barra arriba y grupos por tipo con cabecera, en una columna.",
      },
      lector: {
        web: "Título y descripción ocultos del diálogo y filas `option` de cmdk. El número de resultados no se anuncia.",
        app: "Cada fila dice su tipo («Cliente, Carlos Pérez») y el número de resultados se anuncia al cambiar.",
      },
      soloApp: {
        web: "No existe en la web: los recientes se quitan uno a uno con su botón.",
        app: "Borrar un reciente deslizando, con «Borrar» visible, y los recientes guardados en el teléfono.",
      },
      soloWeb: {
        web: "El atajo ⌘K, el pie de atajos y Tab para cambiar de grupo.",
        app: "No existen en la app: no hay teclado físico que dé atajos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un solo lugar para buscar todo, con recientes que se pueden borrar.", url: HIG_SEARCHING },
      { system: "Apple HIG", how: "En iOS, la búsqueda va como pestaña, en una barra arriba o abajo, o en línea.", url: HIG_SEARCH_FIELDS },
      { system: "Material 3", how: "`SearchView` a pantalla completa, abierto desde la barra o un icono, con atrás predictivo.", url: M3_SEARCH },
      { system: "Ant Design Mobile", how: "`SearchBar` con «Cancelar» y tecla «Buscar» con `enterkeyhint`.", url: `${ADM}/search-bar/index.en.md` },
    ],
  },

  "pagination-shell": {
    aspects: {
      medidas: {
        web: "Botones de página de 32 px que crecen a 44 con el dedo, resumen de 14 y «Anterior» y «Siguiente» de 32.",
        app: "No hay botones: el pie de la lista mide dos filas skeleton de 56 pt al cargar, o 44 con «Intentar de nuevo».",
      },
      tocar: {
        web: "Clic en un número, en «Anterior» o en «Siguiente».",
        app: "Ningún toque: la lista pide el siguiente tramo cuando falta media pantalla para el final.",
      },
      estados: {
        web: "Primera página, intermedia, última y con puntos suspensivos a los lados.",
        app: "Cargando más, falló con «Intentar de nuevo» y fin de la lista. No hay número de página.",
      },
      disposicion: {
        web: "Bajo 640 px, apilado: los botones arriba y el resumen debajo, centrados.",
        app: "Es el `ListFooterComponent` de `DataList`, al final de la misma lista.",
      },
      lector: {
        web: "El `nav` y sus botones dicen «pagination», «Go to previous page» y «More pages», en inglés.",
        app: "«Cargando más clientes» se anuncia; «Intentar de nuevo» es botón.",
      },
      soloApp: {
        web: "No existe en la web: cada página se pide con un clic.",
        app: "La carga al llegar al final, que la lista controla con `onEndReached`.",
      },
      soloWeb: {
        web: "Saltar a una página concreta y el resumen «Mostrando 21–40 de 120».",
        app: "No existen en la app: en el teléfono se baja, no se salta, y el total va en la cabecera de la lista.",
      },
    },
    references: [
      { system: "Polaris", how: "En la web, botones para ir y volver; en iOS y Android, scroll infinito.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/pagination.mdx" },
      { system: "Ant Design Mobile", how: "`InfiniteScroll` llama a `loadMore` a 250 px del final y ofrece intentar de nuevo si falla.", url: `${ADM}/infinite-scroll/index.en.md` },
      { system: "Android", how: "Las listas perezosas de Compose cargan solo lo visible y se paginan al desplazar.", url: ANDROID_GRIDS },
      { system: "Apple HIG", how: "Muestra contenido parcial en el borde para que se note que hay más.", url: "https://developer.apple.com/design/human-interface-guidelines/scroll-views" },
    ],
  },

  scrollspy: {
    aspects: {
      medidas: {
        web: "Índice vertical con entradas de 14 (12 las de nivel 2) y unos 32 px de alto. Bajo 1024 px el centro de ayuda lo oculta.",
        app: "No hay índice. Los títulos de sección del artículo son encabezados de 20 pt, que el lector usa para saltar.",
      },
      tocar: {
        web: "Clic en una entrada desplaza con suavidad hasta la sección y escribe `#id` en la dirección.",
        app: "Se lee bajando con el dedo. El rotor de VoiceOver o la navegación por encabezados de TalkBack saltan de sección.",
      },
      estados: {
        web: "Entrada activa con filete y fondo primario, y entradas en reposo.",
        app: "Ninguno propio: no hay sección activa que pintar porque no hay índice.",
      },
      disposicion: {
        web: "Columna lateral fija junto al artículo, o tira horizontal con scroll.",
        app: "El artículo a lo ancho, en una sola columna, sin columna lateral.",
      },
      lector: {
        web: "`nav` con «En esta página» y `aria-current=\"location\"` en la activa.",
        app: "Cada título de sección lleva `accessibilityRole=\"header\"` para que el lector salte entre ellos.",
      },
      soloApp: {
        web: "No existe en la web: los títulos son `h2` y el índice hace el trabajo de saltar.",
        app: "El salto entre encabezados con el lector, que hace de índice sin ocupar pantalla.",
      },
      soloWeb: {
        web: "El índice lateral, el desplazamiento suave y el `#id` en la dirección.",
        app: "No existe en la app: en 375 pt no cabe una columna lateral y no hay barra de direcciones.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un control segmentado admite unos cinco segmentos en iPhone, así que no sirve de índice largo.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Las pestañas desplazables miden 48 dp y 72 dp de ancho mínimo; son para cambiar de vista, no de párrafo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md" },
      { system: "Ant Design Mobile", how: "`Tabs` con `position: sticky` para fijarlas arriba de una lista agrupada.", url: `${ADM}/tabs/index.en.md` },
      { system: "Apple HIG", how: "El desplazamiento automático solo lo necesario para no perder el contexto.", url: "https://developer.apple.com/design/human-interface-guidelines/scroll-views" },
    ],
  },

  "search-field": {
    aspects: {
      medidas: {
        web: "`sm` 32 px con letra de 12 y `md` 40 px. Bajo 1024 px la letra sube a 16; el botón de borrar mide 24 y no crece con el dedo.",
        app: "En una pantalla, la barra del sistema. En una hoja, campo de 44 pt (48 dp en Android) con letra de 17 y «Cancelar» de 44.",
      },
      tocar: {
        web: "Escribir filtra al momento; Esc borra antes de cerrar lo que lo contiene y ✕ vacía.",
        app: "Tocar enfoca y abre el teclado con la tecla «Buscar». ✕ vacía y «Cancelar» vacía y cierra el teclado.",
      },
      estados: {
        web: "Vacío, con texto y ✕, y desplegable con `onClear`. No tiene «Cancelar».",
        app: "Vacío, enfocado con «Cancelar», con texto y ✕, y teclado abierto. El estado desplegable no existe.",
      },
      disposicion: {
        web: "Dentro de un cajón, una ficha o una cabecera de tabla, a lo ancho de su caja.",
        app: "En una pantalla va en la cabecera con `useScreenSearch`; en una hoja, arriba de la lista con «Cancelar» al lado.",
      },
      lector: {
        web: "`input type=\"search\"` con el `placeholder` como nombre; el botón de borrar dice «Borrar búsqueda».",
        app: "El campo lee el `placeholder` como nombre y el número de resultados se anuncia al cambiar.",
      },
      soloApp: {
        web: "No existen en la web: no hay «Cancelar» ni tecla de envío propia.",
        app: "La barra del sistema en la cabecera, «Cancelar» con el foco y `onSubmit` desde la tecla «Buscar».",
      },
      soloWeb: {
        web: "`size` `sm` y `md`, Esc para borrar y `onClear` para cerrar un buscador desplegable.",
        app: "No existen en la app: hay una sola medida y no hay tecla Esc.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Buscar al escribir, texto de ejemplo con lo que se busca y campo en línea si filtra una sola vista.", url: HIG_SEARCH_FIELDS },
      { system: "Material 3", how: "`SearchBar` arriba de la pantalla y `SearchView` a pantalla completa al tocarla.", url: M3_SEARCH },
      { system: "Ant Design Mobile", how: "`SearchBar` con «Cancelar», `clearOnCancel` y tecla «Buscar» con `enterkeyhint`.", url: `${ADM}/search-bar/index.en.md` },
    ],
  },

  stepper: {
    aspects: {
      medidas: {
        web: "Círculos de 28 px (24 en `sm`) con letra de 12 y etiquetas de 14. Los pasos tocables no crecen con el dedo.",
        app: "«Paso 2 de 4 · Servicios» en 15 pt y una barra de 4 pt de alto a lo ancho. No se toca.",
      },
      tocar: {
        web: "Con `onStepClick`, clic en un paso hecho, actual o con error vuelve a él.",
        app: "Ningún toque: se avanza con el botón del pie y se vuelve con «Atrás» de la hoja.",
      },
      estados: {
        web: "Hecho, actual, pendiente y con error, cada paso con su círculo.",
        app: "Primero, intermedio y último paso. El error se dice en el campo, no en la barra.",
      },
      disposicion: {
        web: "En fila o en columna. En 375 px los cuatro pasos se aprietan en una sola fila.",
        app: "Fijo arriba de los campos en `FormSheet`, bajo la cabecera de la hoja.",
      },
      lector: {
        web: "`ol` con «Progreso» y `aria-current=\"step\"`. Hecho y error solo se ven por el icono.",
        app: "`progressbar` con «Paso 2 de 4: Servicios» y su valor de 1 a 4.",
      },
      soloApp: {
        web: "No existe en la web: Cancelar se queda en todos los pasos.",
        app: "«Atrás» en lugar de «Cancelar» desde el segundo paso, que pone `FormSheet`.",
      },
      soloWeb: {
        web: "`orientation`, `size`, `description` por paso y volver a un paso tocando el círculo.",
        app: "No existen en la app: un círculo de 12 pt no se puede tocar y no hay sitio para descripciones.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Indicador determinado siempre que se pueda, con una descripción breve y precisa.", url: "https://developer.apple.com/design/human-interface-guidelines/progress-indicators" },
      { system: "Material 3", how: "Indicador lineal determinado para un avance conocido.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md" },
      { system: "Atlassian", how: "De tres a seis pasos con etiquetas de una o dos palabras; los visitados se pueden volver a abrir.", url: "https://atlassian.design/components/progress-tracker/usage" },
      { system: "Ant Design Mobile", how: "`Steps` horizontal o vertical con iconos de 18 px y títulos de 13 px.", url: `${ADM}/steps/index.en.md` },
    ],
  },
};
