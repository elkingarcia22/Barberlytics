import type { PieceSpecs } from "../spec";

/** glass-icon, thema-icon, account-menu, admin-shell, agent-view, app-header, app-sidebar, company-menu, cover-hero, header, info-card. */
export const SPECS_LOTE14: PieceSpecs = {
  "glass-icon": {
    aspects: {
      medidas: {
        web: "Tallas fijas de 48, 64 y 96 px. El glifo ocupa 26 de las 64 unidades del lienzo, con trazo de 1,75.",
        app: "Las mismas tres tallas en pt, en `react-native-svg`. No escala con la letra: es ilustración y su texto ya crece.",
      },
      tocar: {
        web: "No se pulsa nunca: si va en un atajo, el clic es de la tarjeta que la rodea.",
        app: "No se toca nunca: el blanco es la fila o la tarjeta entera, con 44 pt como mínimo.",
      },
      estados: {
        web: "Solo cambia el tono, entre ocho degradados fijos. No tiene estados de interacción.",
        app: "Solo el tono. La mancha de atrás es un degradado radial, igual con o sin «Reducir transparencia».",
      },
      disposicion: {
        web: "Centrada sobre el título de un vacío o a la izquierda de un atajo.",
        app: "La de 64 sobre el título de un vacío y la de 48 en atajos. La de 96, solo en bienvenidas.",
      },
      lector: {
        web: "Sin `label` lleva `aria-hidden`; con él, `role=\"img\"` y `aria-label`.",
        app: "Sin `label`, `accessible={false}` y el lector la salta; con él, `accessibilityLabel`.",
      },
      soloApp: {
        web: "No existe en la web: el navegador pinta los filtros sin coste que medir.",
        app: "La mancha sin filtro de desenfoque, que cuesta lo mismo en cualquier teléfono.",
      },
      soloWeb: {
        web: "`className` para colocarla y el tono `brand`, que lee variables CSS del tema.",
        app: "No existen en la app: el degradado de marca sale de los tokens ya resueltos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Separa los iconos de interfaz, simples, de las ilustraciones con brillo y sombra; pide vector y texto alternativo.", url: "https://developer.apple.com/design/human-interface-guidelines/icons" },
      { system: "Material Symbols", how: "Tamaño óptico de 20 a 48 dp: más allá ya no es un símbolo sino una ilustración.", url: "https://developers.google.com/fonts/docs/material_symbols" },
      { system: "Polaris", how: "El texto alternativo no describe el dibujo ni repite el texto vecino.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/icon.mdx" },
    ],
  },

  "thema-icon": {
    aspects: {
      medidas: {
        web: "`xs` 14 · `sm` 16 · `md` 24 · `lg` 32 · `xl` 40 px, con trazo de 1,5.",
        app: "Las mismas cinco tallas en pt/dp. En botones y filas escala con la letra, con tope de 1,5.",
      },
      tocar: {
        web: "No se pulsa solo: el clic es del botón que lo contiene, con su `::after` de 44 al usar el dedo.",
        app: "Nunca es el blanco: lo es el botón o la fila, con 44 pt / 48 dp.",
      },
      estados: {
        web: "Ocho tonos y `transition-colors` cuando el padre cambia de color con el hover.",
        app: "Los ocho tonos, sin transición: no hay hover que seguir.",
      },
      disposicion: {
        web: "Hugeicons en todo, también en el menú lateral y la cabecera.",
        app: "Hugeicons en el contenido. Pestañas y cabecera usan SF Symbols y Material Symbols, porque son cromo del sistema.",
      },
      lector: {
        web: "`aria-hidden` por defecto. Solo se anuncia con `label`: sin él se calla, aunque pongas `decorative={false}`.",
        app: "Sin `label`, `accessible={false}`; con él, `accessibilityLabel`. Nunca inventa un nombre.",
      },
      soloApp: {
        web: "No existen en la web: el color va por clase y la letra no escala el icono.",
        app: "`color` con un token ya resuelto y la escala con la letra del sistema.",
      },
      soloWeb: {
        web: "`decorative`, `className` y el orbe de Clipper en `sparkles`.",
        app: "No existen en la app: el estilo va por props y `sparkles` es aún el glifo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Nueve pesos que casan con la letra y tres escalas relativas a la altura de mayúscula.", url: "https://developer.apple.com/design/human-interface-guidelines/sf-symbols" },
      { system: "Apple HIG", how: "Mismo tamaño y grosor en toda la app, y descripción para VoiceOver en los propios.", url: "https://developer.apple.com/design/human-interface-guidelines/icons" },
      { system: "Material Symbols", how: "Tamaño óptico de 20 a 48 dp, 24 como talla preferida y el eje «grade» para casar con el texto.", url: "https://developers.google.com/fonts/docs/material_symbols" },
      { system: "Polaris", how: "Etiqueta solo si el icono dice algo; nunca la palabra «icon».", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/icon.mdx" },
    ],
  },

  "account-menu": {
    aspects: {
      medidas: {
        web: "Chip de 40 px y 224 de ancho máximo, foto de 32 y letra de 12. El menú mide 300 y el submenú, 272.",
        app: "Avatar de 32 en la cabecera, tocable en 44. En la hoja, avatar de 56, nombre de 22 y filas de 48.",
      },
      tocar: {
        web: "Clic abre el menú; el submenú de sucursales se abre al pasar o con la flecha.",
        app: "Tocar el avatar abre la hoja. Elegir sucursal o rol vibra con `selection` y vuelve a montar la app.",
      },
      estados: {
        web: "Cerrado, abierto y submenú abierto. Con un rol o una sucursal, su bloque no aparece.",
        app: "Una sucursal, un rol y cerrando sesión con alerta. No hay submenú: todo cabe en la hoja.",
      },
      disposicion: {
        web: "Menú anclado a la esquina de la cabecera, con el submenú al lado.",
        app: "Hoja de alturas media y completa, con los grupos apilados y «Cerrar sesión» al final.",
      },
      lector: {
        web: "El chip dice nombre, correo, sucursal y rol en su `aria-label`.",
        app: "El avatar dice «Cuenta: Sucursal Centro, Recepción». Cada fila es `radio` con su `checked`.",
      },
      soloApp: {
        web: "No existen en la web: el menú se cierra al elegir y la página no se vuelve a montar.",
        app: "La hoja con alturas, el háptico y volver a montar la app al cambiar de sucursal o rol.",
      },
      soloWeb: {
        web: "La lista de enlaces con iconos, el consumo del espacio con `showUsage` y el submenú lateral.",
        app: "No existen en la app: los enlaces son filas de «Más» y el consumo no tiene sitio aún.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Submenús de un nivel y unos cinco elementos; con más, otra vista.", url: "https://developer.apple.com/design/human-interface-guidelines/menus" },
      { system: "Apple HIG", how: "Si la app crea cuentas, también deja borrarlas desde dentro.", url: "https://developer.apple.com/design/human-interface-guidelines/managing-accounts" },
      { system: "Material 3", how: "La barra de búsqueda lleva el avatar al final como puerta de la cuenta.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md" },
      { system: "Polaris", how: "Un menú de la cuenta que abre el avatar, con la persona y sus acciones globales.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/top-bar.mdx" },
    ],
  },

  "admin-shell": {
    aspects: {
      medidas: {
        web: "Menú de 240 px o rail de 64, cabecera de 56 y margen de 16 a 32. Bajo 1024, pestañas de 64 más el área segura.",
        app: "Las barras del sistema, con el área segura que pone el sistema. El margen de pantalla es `p-page`.",
      },
      tocar: {
        web: "Clic en el menú y Atrás del navegador. Bajo 1024, «Más» abre el menú y Clipper es la pestaña del centro.",
        app: "Tocar una pestaña y volver con el gesto del borde. Tocar la pestaña activa sube a su raíz.",
      },
      estados: {
        web: "Menú abierto, plegado en rail, cajón abierto y modo agente.",
        app: "Sin sesión, cambiando de rol, sin conexión y «Ver como». No hay menú que plegar.",
      },
      disposicion: {
        web: "Menú, columna y panel de trabajo en fila; el ancho lo fija `contentWidth`.",
        app: "Cabecera, pantalla y pestañas apiladas. Los paneles son pantallas de la pila o hojas.",
      },
      lector: {
        web: "`header`, `nav`, `main` y `footer` como regiones. La barra de abajo se llama «Navegación principal».",
        app: "El orden es cabecera, contenido y pestañas. Cada pestaña dice si está seleccionada.",
      },
      soloApp: {
        web: "No existen en la web: tocar la pestaña activa no vuelve a la raíz.",
        app: "Volver a la raíz tocando la pestaña y el atrás de Android, que lleva a la primera pestaña.",
      },
      soloWeb: {
        web: "`contentWidth`, el pie legal, el vapor de fondo y los tres slots del marco.",
        app: "No existen en la app: la pantalla ocupa el ancho y el pie legal vive en «Más».",
      },
    },
    references: [
      { system: "Apple HIG", how: "La barra de pestañas navega, siempre visible salvo bajo un modal; evita «Más».", url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars" },
      { system: "Material 3", how: "De tres a cinco destinos con icono y texto; 64 dp de alto en M3 Expressive.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md" },
      { system: "Expo Router", how: "Pestañas del sistema, cinco como máximo en Android; la activa vuelve a la raíz.", url: "https://docs.expo.dev/router/advanced/native-tabs/" },
      { system: "Polaris", how: "El marco guarda navegación, barra de arriba y avisos; en pantalla chica la navegación sale de arriba.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/frame.mdx" },
    ],
  },

  "agent-view": {
    aspects: {
      medidas: {
        web: "Saludo de 30 px (40 desde `lg`), caja de radio 22, campo de 48 y botones redondos de 40.",
        app: "No la pinta: usa `chat-screen`, con el compositor sobre el teclado y botones de 44.",
      },
      tocar: {
        web: "Clic en una idea la copia al campo; «Agregar» no hace nada.",
        app: "Tocar una idea en `chat-screen` la envía; el botón de enviar se toca en 44.",
      },
      estados: {
        web: "Vacío y con texto. No hay enviando: el campo se limpia y el marco decide.",
        app: "`chat-screen` tiene enviando, respuesta, error y sin conexión.",
      },
      disposicion: {
        web: "Columna centrada de 820 px dentro del marco, con las ideas en una, dos o cuatro columnas.",
        app: "Pantalla propia de la pila, a lo ancho, con las ideas en una columna.",
      },
      lector: {
        web: "`h1` con el saludo. El campo no tiene nombre y sus botones no pasan por `useT`.",
        app: "El campo de `chat-screen` lleva `accessibilityLabel` y las respuestas se anuncian.",
      },
      soloApp: {
        web: "No existe en la web: el modo agente vive dentro del marco.",
        app: "No existe la pieza: la app abre `chat-screen` desde la cabecera o su pestaña.",
      },
      soloWeb: {
        web: "El fondo de malla de IA, el título en degradado y la rejilla de cuatro ideas.",
        app: "No existen en la app: el saludo y las ideas son `ChatGreeting` y `ChatIdeas`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Di qué puede hacer, da ejemplos para empezar y avisa de que puede equivocarse.", url: "https://developer.apple.com/design/human-interface-guidelines/generative-ai" },
      { system: "Material 3", how: "Las tareas de varios pasos van en un diálogo a pantalla completa en el teléfono.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md" },
      { system: "Ant Design Mobile", how: "Una pantalla propia con su barra de título y su vuelta atrás.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md" },
    ],
  },

  "app-header": {
    aspects: {
      medidas: {
        web: "56 px de alto. En escritorio, botones de 32; por debajo de 1024 px, margen de 16 y botones de 44.",
        app: "La barra del sistema. Sus botones se tocan en 44 pt / 48 dp y el título usa la familia de Vaho.",
      },
      tocar: {
        web: "Clic abre los avisos en un popover y la cuenta en su menú. En pantalla chica, el avatar abre una hoja y el «⋯», otra.",
        app: "El avatar abre la cuenta, con la sucursal, los avisos y los comentarios. El «⋯» abre la hoja de la pantalla.",
      },
      estados: {
        web: "Popover abierto, avisos sin leer y cargando avisos.",
        app: "Título grande o plegado, y un punto en el avatar si hay avisos sin leer. No hay popover.",
      },
      disposicion: {
        web: "El hueco de la pantalla a la izquierda y cinco controles a la derecha. En pantalla chica: «Atrás» o avatar, título entero y «⋯».",
        app: "«Atrás» si toca, el título entero, el avatar y el «⋯». La acción principal va abajo, en el botón redondo.",
      },
      lector: {
        web: "`header` con `aria-label` en cada botón y `aria-description` para los avisos sin leer.",
        app: "El avatar dice «Tu cuenta» y si hay avisos sin leer. El título es encabezado de la pantalla.",
      },
      soloApp: {
        web: "No existen en la web: la cabecera es la misma en todas las pantallas.",
        app: "El título grande que se pliega y una cabecera propia en cada pantalla de la pila.",
      },
      soloWeb: {
        web: "El hueco `onSlotRef`, el popover de avisos y Novedades, solo en escritorio.",
        app: "No existen en la app: las pestañas navegan y los avisos salen de la cuenta.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iOS, solo lo más importante y un «Más»; título grande que se pliega con el scroll.", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Material 3", how: "Barra pequeña o flexible que se eleva al hacer scroll.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Polaris", how: "Búsqueda y menú de la cuenta arriba; la navegación global no va en la barra.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/top-bar.mdx" },
      { system: "Ant Design Mobile", how: "Atrás, título y zona derecha, con 45 px de alto por defecto.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md" },
    ],
  },

  "app-sidebar": {
    aspects: {
      medidas: {
        web: "240 px de ancho o rail de 64. Filas de 14 px y unos 36 de alto; hijos de 13 y unos 32.",
        app: "No hay menú: «Más» es una lista de `NavRow` de 44 pt / 48 dp con icono de 24.",
      },
      tocar: {
        web: "Clic en una fila o en la flecha de un nivel. Borrar una conversación solo aparece con hover.",
        app: "Tocar una fila de «Más» hace `push` a su pantalla; los niveles son pantallas de la pila.",
      },
      estados: {
        web: "Abierto, plegado en rail, cajón abierto bajo 1024 y nivel abierto.",
        app: "«Más» no se pliega ni se cierra. No marca la fila actual: la pestaña ya dice dónde estás.",
      },
      disposicion: {
        web: "Columna a la izquierda; bajo 1024, cajón fijo de 240 con velo.",
        app: "Pestañas abajo y «Más» como pantalla, con los grupos del menú como secciones.",
      },
      lector: {
        web: "`nav` con `aria-current=\"page\"`. El cajón no es diálogo: no atrapa el foco ni cierra con Escape.",
        app: "Las pestañas dicen «seleccionada» y las filas de «Más» son botones con su nombre.",
      },
      soloApp: {
        web: "No existe en la web: «Más» abre el mismo cajón lateral.",
        app: "No existe la pieza: la app usa `NativeTabs` y la lista de «Más».",
      },
      soloWeb: {
        web: "El rail plegado, el modo IA con conversaciones y el menú de sección.",
        app: "No existen en la app: las conversaciones viven en `chat-screen` y las secciones en «Más».",
      },
    },
    references: [
      { system: "Apple HIG", how: "Una barra lateral pide mucho espacio; con poco, una barra de pestañas navega mejor.", url: "https://developer.apple.com/design/human-interface-guidelines/sidebars" },
      { system: "Apple HIG", how: "En iPhone, pestañas abajo y «Más» con el resto en una lista.", url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars" },
      { system: "Material 3", how: "Cajón modal de 280 dp como máximo, con iconos de 24.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/NavigationDrawer.md" },
      { system: "Polaris", how: "En pantalla chica, la navegación sale de la barra de arriba.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/navigation.mdx" },
    ],
  },

  "company-menu": {
    aspects: {
      medidas: {
        web: "Disparador de 44 px a lo ancho, marca de 32 y nombre de 15. Menú de 264 y submenú de 272.",
        app: "No la pinta: la fila «Sucursal» de la cuenta mide 48 pt.",
      },
      tocar: {
        web: "Clic abre el menú y el submenú para cambiar de sucursal.",
        app: "Tocar una sucursal en la cuenta la elige y vuelve a montar la app.",
      },
      estados: {
        web: "Cerrado, abierto y submenú abierto.",
        app: "La cuenta marca la sucursal elegida; con una sola, el grupo no aparece.",
      },
      disposicion: {
        web: "Arriba del menú lateral o como chip en la cabecera.",
        app: "Un grupo de la hoja de cuenta, entre la persona y los roles.",
      },
      lector: {
        web: "El disparador dice la sucursal y «Abrir menú», escrito sin `useT`.",
        app: "Cada sucursal es `radio` con su `checked`.",
      },
      soloApp: {
        web: "No existe en la web: la sucursal se elige en un menú.",
        app: "No existe la pieza. `CompanyMark` sí sirve: la cuenta debería pintarlo en cada sucursal.",
      },
      soloWeb: {
        web: "Toda la pieza, que hoy solo vive en la doc.",
        app: "No existe en la app: sin uso en el producto, no se porta.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Submenús de un nivel y unos cinco elementos; una lista larga no cabe.", url: "https://developer.apple.com/design/human-interface-guidelines/menus" },
      { system: "Apple HIG", how: "El desplegable es para órdenes; para opciones que se excluyen, un botón emergente.", url: "https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons" },
      { system: "Material 3", how: "Dos variantes de menú, ambas en una superficie temporal y anclada.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md" },
      { system: "Ant Design Mobile", how: "En el teléfono, las opciones salen desde abajo en un panel.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md" },
    ],
  },

  "cover-hero": {
    aspects: {
      medidas: {
        web: "Foto de 192 px, 224 en oscuro y 288 con `wide`. El contenido sube 160 sobre ella.",
        app: "Foto de 192 pt más el área segura de arriba, porque pasa bajo la barra de estado.",
      },
      tocar: {
        web: "La foto no se pulsa; solo el contenido que va encima.",
        app: "Tirar hacia abajo estira la foto y subir la pliega bajo la cabecera, que se vuelve opaca.",
      },
      estados: {
        web: "Sin foto queda el hueco; claro con la foto entera y oscuro con velo.",
        app: "Los mismos. La foto entra con un fundido sobre un fondo neutro, y «Reducir movimiento» quita el estirón.",
      },
      disposicion: {
        web: "Foto arriba y la columna de la reserva montada encima.",
        app: "La foto es la cabecera del scroll, con la barra transparente encima y la pantalla debajo.",
      },
      lector: {
        web: "La foto lleva `aria-hidden` y el título de `CoverTitle` es un encabezado.",
        app: "La foto es decorativa con `accessible={false}` y el título lleva `role=\"header\"`.",
      },
      soloApp: {
        web: "No existen en la web: la foto no se estira ni se pliega.",
        app: "El estirón al tirar, el plegado bajo la cabecera y `expo-image` con caché.",
      },
      soloWeb: {
        web: "`wide` para monitor, `columnClassName` y el título en vidrio con `backdrop-filter`.",
        app: "No existen en la app: el título va sobre un velo de degradado, sin desenfoque.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Texto sobre foto con contraste, sombra o capa detrás; la imagen no se toca.", url: "https://developer.apple.com/design/human-interface-guidelines/image-views" },
      { system: "Material 3", how: "Barra grande que se pliega con la foto dentro y la barra transparente encima.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Ant Design Mobile", how: "`placeholder` al cargar, `fallback` si falla y carga diferida.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image/index.en.md" },
    ],
  },

  header: {
    aspects: {
      medidas: {
        web: "80 px de alto y margen de 32. Título de 24, buscador de 256 × 40 y campana de 40.",
        app: "No la pinta: la barra del sistema pone su alto y sus botones se tocan en 44 pt / 48 dp.",
      },
      tocar: {
        web: "La campana se pulsa sin hacer nada y el buscador es un `div` que no responde.",
        app: "La cabecera del sistema tiene atrás, búsqueda y acciones que sí funcionan.",
      },
      estados: {
        web: "Ninguno: es una franja fija de maqueta.",
        app: "`screen-header` pasa de título grande a plegado al hacer scroll.",
      },
      disposicion: {
        web: "Una fila a lo ancho, con las migas encima del título.",
        app: "Atrás y título. No hay migas: la pila ya recuerda el camino.",
      },
      lector: {
        web: "`header` con `h1`, pero la campana no tiene nombre para el lector.",
        app: "El título es encabezado y cada botón lleva `accessibilityLabel`.",
      },
      soloApp: {
        web: "No existe en la web: la cabecera real es `AppHeader`.",
        app: "No existe la pieza: la cabecera es del sistema, con `screen-header`.",
      },
      soloWeb: {
        web: "Las migas, el buscador de mentira y la descripción bajo el título.",
        app: "No existen en la app: el camino lo da la pila y la búsqueda es la del sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En iOS, título grande que se pliega y pocas acciones.", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Material 3", how: "Barra pequeña, o mediana y grande flexibles que se pliegan.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Polaris", how: "El buscador dice «Search», nunca con puntos suspensivos.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/top-bar.mdx" },
    ],
  },

  "info-card": {
    aspects: {
      medidas: {
        web: "Radio de 16, borde y `p-card` de 24 px. Con `accent`, título de 14 y barra de 3 px.",
        app: "Radio de 16 pt y `p-card` del tema, título de 17 y descripción de 15. Las acciones se tocan en 44.",
      },
      tocar: {
        web: "El bloque no se pulsa: solo sus acciones de la cabecera.",
        app: "Igual por defecto. Con `onPress`, la tarjeta entera se toca y se oscurece.",
      },
      estados: {
        web: "Normal, `accent` y cargando con `InfoCardSkeleton`.",
        app: "Normal, `accent`, cargando y pulsado cuando la tarjeta es tocable.",
      },
      disposicion: {
        web: "En rejillas de dos o tres columnas en la ficha y el tablero.",
        app: "Una columna a lo ancho. Una acción corta va a la derecha; más de una, bajo el título.",
      },
      lector: {
        web: "`section` con nombre solo en `accent`; sin él, el lector no la nombra.",
        app: "El título lleva `role=\"header\"` y la tarjeta tocable se lee como un botón.",
      },
      soloApp: {
        web: "No existe en la web: la tarjeta entera nunca es un botón.",
        app: "`onPress` en la tarjeta entera, con su estado pulsado.",
      },
      soloWeb: {
        web: "`className` para la rejilla del tablero y `testId`.",
        app: "No existen en la app: no hay rejilla y la prueba usa `testID`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un título breve ayuda a VoiceOver a prever el contenido; nada de cajas dentro de cajas.", url: "https://developer.apple.com/design/human-interface-guidelines/boxes" },
      { system: "Material 3", how: "Tarjeta con borde, rellena o elevada; 8 dp de margen entre tarjetas en el teléfono.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Polaris", how: "Radio de 8, relleno de 16 y `roundedAbove` para quitar el radio en pantalla chica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx" },
      { system: "Ant Design Mobile", how: "Cabecera con título, icono y `extra`; relleno de 12 y radio de 8.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/card/index.en.md" },
    ],
  },
};
