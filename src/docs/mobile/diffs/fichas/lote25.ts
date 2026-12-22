import type { PieceSpecs } from "../spec";

/** icon-tile, page-header, section-header, tag. */
export const SPECS_LOTE25: PieceSpecs = {
  "icon-tile": {
    aspects: {
      medidas: {
        web: "`sm` 28 · `md` 36 · `lg` 48 · `xl` 64 px, con iconos de 14, 18, 24 y 28. Radio de `rounded-sm` a `rounded-xl`, o `circle`.",
        app: "28 · 36 · 48 · 64 pt, con iconos de 14, 16, 24 y 24. En una fila de 56 va `md`; el blanco táctil lo pone la fila.",
      },
      tocar: {
        web: "No responde al puntero ni al teclado: es un `span` decorativo.",
        app: "No responde al dedo. Si la fila que la lleva se toca, el pulsado es de la fila.",
      },
      estados: {
        web: "Icono, foto cargando en diferido y foto fallida, que se recuerda por URL.",
        app: "Icono, foto y foto fallida. No hay carga diferida: la lista ya monta solo lo visible.",
      },
      disposicion: {
        web: "A la izquierda de una fila o arriba de una tarjeta, junto a texto de dos líneas o más.",
        app: "Al inicio de un `ListItem` o arriba de una ficha con `xl`. Nunca junto a una sola línea corta.",
      },
      lector: {
        web: "`aria-hidden` siempre. Lo que dice el tono se escribe en el texto de al lado.",
        app: "`accessibilityElementsHidden` en iOS y `no-hide-descendants` en Android. El lector salta la baldosa.",
      },
      soloApp: {
        web: "No existe en la web: el degradado de `ai` es una clase CSS de fondo.",
        app: "El degradado de `ai` como SVG con un id propio por baldosa, porque React Native no tiene degradados CSS.",
      },
      soloWeb: {
        web: "Pasa los atributos HTML (`title`, `data-*`) y reintenta la foto si cambia la URL.",
        app: "No existen en la app: las props son cerradas y el fallo de la foto no se borra al cambiar `src`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Iconos con el mismo tamaño y grosor, que siguen el peso del texto vecino.", url: "https://developer.apple.com/design/human-interface-guidelines/icons" },
      { system: "Apple HIG", how: "La información no va solo en el color: el tono de la baldosa nunca es el único dato.", url: "https://developer.apple.com/design/human-interface-guidelines/accessibility" },
      { system: "Material 3", how: "El icono al inicio de una fila mide 20 dp y la imagen, 56 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Atlassian", how: "Baldosa de 20 a 48 px, nunca más chica que el contenido vecino ni junto a una sola línea.", url: "https://atlassian.design/components/icon/icon-tile/usage" },
    ],
  },

  "page-header": {
    aspects: {
      medidas: {
        web: "Título `h1` de 24 en negrita y descripción de 16 en una línea. Separación de 16 y 24 px abajo.",
        app: "El título lo pinta la cabecera del sistema, grande en iOS. Descripción de 15; la acción se toca en 44/48.",
      },
      tocar: {
        web: "Clic en las migas y en los botones de acción. Con teclado, Tab entre ellos.",
        app: "Un toque en la acción de la cabecera o en el «⋯», que abre el menú. Volver es el gesto del sistema.",
      },
      estados: {
        web: "Con o sin migas, acciones, `extras` y `meta`. La descripción cortada muestra su tooltip con el puntero.",
        app: "Normal, sin permiso con `forbidden` y título plegado al hacer scroll. No hay tooltip: el texto se ve entero.",
      },
      disposicion: {
        web: "Título y acciones en fila desde 768 px; debajo, apilados. Las migas van arriba y `meta` abajo.",
        app: "El título en la barra, una acción a la derecha y el resto en el «⋯». Descripción y `meta` arriba del contenido.",
      },
      lector: {
        web: "El título es `h1`. La descripción se lee entera aunque se corte, porque el corte es CSS.",
        app: "La cabecera del sistema anuncia el título como encabezado. La acción lee su texto.",
      },
      soloApp: {
        web: "No existen en la web: el título no se pliega y el permiso lo resuelve la página.",
        app: "El título grande que se pliega con el scroll y `forbidden`, que deja solo el motivo.",
      },
      soloWeb: {
        web: "Migas, `extras` con el agente de IA y varias acciones en fila.",
        app: "No existen en la app: las migas las hace «Atrás» y el agente de IA espera a la ola H.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Título grande que se pliega al hacer scroll, de menos de 15 letras, y una sola acción principal.", url: "https://developer.apple.com/design/human-interface-guidelines/toolbars" },
      { system: "Material 3", how: "Barra pequeña o «flexible» que se pliega, con subtítulo; lo que no cabe va al desborde.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md" },
      { system: "Polaris", how: "Título corto y sin cortar; en pantalla chica los grupos de acciones se juntan en uno.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx" },
      { system: "Ant Design Mobile", how: "Barra de 45 px con volver, título y acciones a la derecha.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md" },
    ],
  },

  "section-header": {
    aspects: {
      medidas: {
        web: "Antetítulo de 12, título `h3` de 18 y descripción de 14. Raya abajo y 16 px de aire.",
        app: "Antetítulo de 13, título de 20 y descripción de 15, con 8 pt abajo. La acción `sm` se toca en 44/48.",
      },
      tocar: {
        web: "La cabecera no reacciona. Solo sus botones, con clic o con Tab e Intro.",
        app: "La cabecera no reacciona. Solo su acción («Ver todo»), que hace `push` a la lista completa.",
      },
      estados: {
        web: "Con o sin antetítulo, descripción y acciones. No tiene estados de interacción propios.",
        app: "Con o sin antetítulo, descripción y acción. La letra grande la frena `MAX_SCALE.h4`.",
      },
      disposicion: {
        web: "Fila con el texto a la izquierda y varias acciones a la derecha, alineadas abajo.",
        app: "Una sola acción corta a la derecha. Si hay más, van al «⋯» de la pantalla.",
      },
      lector: {
        web: "El título es un `h3` fijo, aunque la sección esté dentro de un cajón.",
        app: "El título lleva `role=\"heading\"` sin nivel, porque React Native no anuncia el nivel.",
      },
      soloApp: {
        web: "No existe en la web: el título crece con el zoom del navegador sin tope.",
        app: "El tope de crecimiento del título con la letra grande del sistema.",
      },
      soloWeb: {
        web: "La raya de abajo y `actions` con varios botones.",
        app: "No existen en la app: la lista que sigue ya marca el corte y caben pocas acciones.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El estilo agrupado separa con cabeceras y espacio; títulos con sustantivos cortos.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Las listas con secciones agrupan filas por sección; no hay subtítulo aparte.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "`header` sobre la lista, con letra de 15 frente a 17 de las filas.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md" },
      { system: "Polaris", how: "En pantalla chica las acciones se juntan en una sola para no saltar de línea.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx" },
    ],
  },

  tag: {
    aspects: {
      medidas: {
        web: "Unos 22 px de alto, letra de 12 y `rounded-md`. La equis mide 12 y no crece con dedo.",
        app: "28 pt de alto, letra de 15 y `rounded-md`. La equis mide 20 y se toca en 44/48 con `hitSlop`.",
      },
      tocar: {
        web: "La etiqueta no reacciona. La equis se quita con clic, o con Tab e Intro.",
        app: "La etiqueta no reacciona. Un toque en la equis la quita, sin vibrar.",
      },
      estados: {
        web: "Reposo y equis con encima. La equis no tiene foco visible.",
        app: "Reposo y equis pulsada, que baja la opacidad. No hay encima: el dedo no flota.",
      },
      disposicion: {
        web: "En fila que salta de línea, junto al nombre o dentro de una celda.",
        app: "En fila que salta de línea bajo el nombre. Si son muchas, las que sobran se resumen en «+3».",
      },
      lector: {
        web: "Es un `div` y se lee su texto. La equis es un botón «Eliminar {label}».",
        app: "Se lee el texto. La equis es un botón «Quitar {label}», que es el verbo correcto.",
      },
      soloApp: {
        web: "No existe en la web: la equis mide lo mismo con ratón y con dedo.",
        app: "El área de la equis según la plataforma: 44 en iOS y 48 en Android.",
      },
      soloWeb: {
        web: "`removable` aparte de `onRemove`, y los atributos HTML que pasan al `div`.",
        app: "No existen en la app: la equis sale cuando hay `onRemove` y las props son cerradas.",
      },
    },
    references: [
      { system: "Material 3", how: "Chip de 32 dp que se toca en 48 dp; la equis de 18 dp trae su descripción.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md" },
      { system: "Apple HIG", how: "Controles de 44 × 44 pt por defecto y 28 × 28 como mínimo.", url: "https://developer.apple.com/design/human-interface-guidelines/accessibility" },
      { system: "Polaris", how: "La equis lleva el nombre de la etiqueta y, al quitarla, el foco pasa a lo siguiente.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/tag.mdx" },
      { system: "Atlassian", how: "Metadatos de baja prioridad, con 200 px de ancho máximo; el estado es otra pieza.", url: "https://atlassian.design/components/tag/usage" },
      { system: "Ant Design Mobile", how: "Solo color, relleno y esquina redonda, sin quitar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tag/index.en.md" },
    ],
  },
};
