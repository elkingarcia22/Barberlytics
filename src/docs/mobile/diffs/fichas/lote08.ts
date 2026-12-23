import type { PieceSpecs } from "../spec";

const HIG_CHARTS = "https://developer.apple.com/design/human-interface-guidelines/charts";
const HIG_CHARTING = "https://developer.apple.com/design/human-interface-guidelines/charting-data";
const ANDROID_A11Y = "https://developer.android.com/guide/topics/ui/accessibility/apps";
const M3_PROGRESS = "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md";
const M3_CARD = "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md";
const POLARIS_VIZ = "https://github.com/Shopify/polaris-viz";
const POLARIS_INDEX_TABLE = "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx";
const CARBON_ANATOMY = "https://carbondesignsystem.com/data-visualization/chart-anatomy/";
const F2_TOOLTIP = "https://antv.gitbook.io/f2/api/chart/tooltip";
const RN_A11Y = "https://reactnative.dev/docs/accessibility";

/** Lote 08 (gráficas y cifras): donut-chart, echart, heatmap-chart, heatmap-explorer, heatmap-matrix, kpi-card, line-chart, metric-card, segment-donut, sparkline-chart, waffle-chart. Investigación en `docs/movil/piezas/<id>.md`. */
export const SPECS_LOTE08: PieceSpecs = {
  "donut-chart": {
    aspects: {
      medidas: {
        web: "300 px de alto en `ChartCard`, anillo del 60 al 68 % del radio y rótulos de 12 con línea guía.",
        app: "Es `CompositionDonut`: anillo de 120 pt con grosor de 16, total de 22 en el centro y leyenda en filas de 44.",
      },
      tocar: {
        web: "Pasar el ratón por una porción la resalta y abre el globo con su valor.",
        app: "Tocar una porción o su fila la destaca y abre su detalle. Vibra «selección».",
      },
      estados: {
        web: "Cargando con silueta de anillo, vacío y con error. La porción resaltada solo dura mientras pasa el ratón.",
        app: "Cargando, vacío, una sola parte y porción destacada, que se queda al soltar. No hay globo.",
      },
      disposicion: {
        web: "Leyenda en columna a la izquierda y el anillo con rótulos alrededor.",
        app: "Siempre apilado: el anillo arriba y la leyenda debajo, a lo ancho de la tarjeta.",
      },
      lector: {
        web: "`ChartShell` le da `role=\"img\"` con `aria-label`; las porciones del canvas no se leen.",
        app: "El anillo va oculto. Se lee el centro y luego cada parte de la leyenda con su porcentaje.",
      },
      soloApp: {
        web: "No existe en la web: el detalle no se abre al tocar una porción.",
        app: "La vibración al destacar y la hoja de detalle de cada porción.",
      },
      soloWeb: {
        web: "La tarta con `variant=\"pie\"`, los rótulos con línea guía y la leyenda al lado.",
        app: "No existen en la app: a 375 pt los rótulos con línea no caben y la tarta se lee peor que el anillo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Separar las marcas contiguas y no distinguir los datos solo por color.", url: HIG_CHARTS },
      { system: "Material 3", how: "Sin gráficas propias; su indicador circular deja 4 dp de hueco entre tramos por contraste.", url: M3_PROGRESS },
      { system: "Polaris Viz", how: "`DonutChart` con leyenda a un lado o debajo, cifra en el centro y `maxSeries` para agrupar en «Otros».", url: POLARIS_VIZ },
      { system: "Carbon", how: "El número del centro dice el total o, al interactuar, la cifra de la porción.", url: CARBON_ANATOMY },
    ],
  },

  echart: {
    aspects: {
      medidas: {
        web: "Lienzo de canvas a todo el ancho y 300 px de alto por defecto, con rótulos de 12.",
        app: "No hay canvas: cada gráfica es SVG a todo el ancho y 200 pt de alto. Todo el lienzo es la zona de toque.",
      },
      tocar: {
        web: "El globo sigue al ratón. Con dedo, ECharts lo abre al tocar, y a veces se sale del lienzo sin `confine`.",
        app: "Tocar o arrastrar recorre los puntos. El valor va en una línea fija arriba y vibra en cada cambio.",
      },
      estados: {
        web: "Cargando con silueta por forma y vacío con «Sin datos disponibles». El error lo pinta `ChartShell`.",
        app: "Cargando, vacío, con error y sin conexión, que dice desde cuándo es la cifra.",
      },
      disposicion: {
        web: "Dentro de `ChartCard` o suelto; en el tablero, en rejilla de varias columnas.",
        app: "Dentro de `ChartCard`, en una columna. Nunca dos gráficas lado a lado.",
      },
      lector: {
        web: "El lienzo no se lee: el nombre sale del `role=\"img\"` de `ChartShell` y el resumen va en `sr-only`.",
        app: "Un solo elemento `adjustable`: lee el resumen y, al deslizar arriba o abajo, cada punto con su valor.",
      },
      soloApp: {
        web: "No existe en la web: con ratón no se arrastra por la gráfica ni vibra.",
        app: "Arrastrar con háptico y el elemento ajustable, porque el dedo tapa la marca y no hay globo.",
      },
      soloWeb: {
        web: "Cualquier `EChartsOption`: radar, dispersión, embudo y el globo al pasar el ratón.",
        app: "No existen en la app: ECharts no corre en React Native y la pantalla describe la gráfica con `ChartSpec`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Si las marcas son chicas, todo el área es la zona de toque y se arrastra para recorrer valores.", url: HIG_CHARTS },
      { system: "Android", how: "48 × 48 dp por control y descripciones que dicen el propósito, no el dibujo.", url: ANDROID_A11Y },
      { system: "AntV F2", how: "La librería móvil de Ant abre el valor con `touchstart` y `touchmove`, y lo esconde al soltar.", url: F2_TOOLTIP },
      { system: "React Native", how: "`adjustable` con `increment` y `decrement` para recorrer valores con VoiceOver y TalkBack.", url: RN_A11Y },
      { system: "Carbon", how: "Solo describe el globo al pasar el ratón; no resuelve el toque.", url: CARBON_ANATOMY },
    ],
  },

  "heatmap-chart": {
    aspects: {
      medidas: {
        web: "300 px de alto en `ChartCard`, celdas que reparten el ancho y rótulos de 12 en cinco niveles de un matiz.",
        app: "Siete columnas de unos 40 pt, filas de 40 y radio de 6. Rótulos de 13 que caben a 375 sin desplazar.",
      },
      tocar: {
        web: "Pasar el ratón por una celda abre el globo con «día × franja» y su valor.",
        app: "Tocar una celda la marca con borde, apaga las demás y escribe su valor arriba. Vibra «selección».",
      },
      estados: {
        web: "Cargando, vacío, con error y celda resaltada mientras pasa el ratón.",
        app: "Entra fila por fila. Cargando, vacío, celda sin dato (vacía, no cero) y celda marcada, que se queda al soltar.",
      },
      disposicion: {
        web: "A lo ancho de la tarjeta, sin barra de escala; la escala se lee en el globo.",
        app: "Días arriba y franjas a la izquierda. Con más de 7 columnas, la rejilla se gira sola. Debajo, la escala de menos a más.",
      },
      lector: {
        web: "Un `role=\"img\"` con el título; las celdas del canvas no se leen.",
        app: "Un elemento ajustable que recorre las celdas con valor: «Sáb, 8–10, Citas: 6».",
      },
      soloApp: {
        web: "No existe en la web: la rejilla no se gira y el valor solo vive en el globo.",
        app: "Girarse sola, la escala a la vista y la celda marcada, porque el dedo necesita un valor que no desaparezca.",
      },
      soloWeb: {
        web: "El globo al pasar el ratón y cualquier tamaño de rejilla dentro de 300 px.",
        app: "No existen en la app: no hay ratón y una rejilla más ancha de 7 se gira.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En pantalla compacta, todo el ancho para el área y rótulos cortos; nada solo por color.", url: HIG_CHARTS },
      { system: "Android", how: "48 dp para tocar: una rejilla de celdas de 40 pt sin huecos funciona si toda ella responde.", url: ANDROID_A11Y },
      { system: "React Native", how: "Un elemento `adjustable` para recorrer las celdas con deslizar arriba o abajo.", url: RN_A11Y },
      { system: "Carbon", how: "El globo repite los valores de los dos ejes del punto.", url: CARBON_ANATOMY },
    ],
  },

  "heatmap-explorer": {
    aspects: {
      medidas: {
        web: "Tarjeta `rounded-2xl` con título de 14, «Personalizar» en un popover de 320 px y el botón de pantalla completa de 28.",
        app: "No hay explorador: la lista de cohortes va en filas de 56 pt y los controles en botones de 44.",
      },
      tocar: {
        web: "Clic en «Personalizar», en «Restablecer» o en el botón que abre `ModalShell` a pantalla completa.",
        app: "Tocar una cohorte abre su pantalla con sus meses en `bar-list`. «Ver por» y filtros abren una hoja.",
      },
      estados: {
        web: "Vista normal, personalizada con la cuenta de ajustes, filas resaltadas, pantalla completa y vacío.",
        app: "Cargando, vacío, filtrado con la cuenta de filtros y sin conexión. No hay pantalla completa: ya lo es.",
      },
      disposicion: {
        web: "Cabecera, la matriz a todo el ancho y el pie con leyenda. Bajo 1024 px, desplazamiento lateral.",
        app: "Una columna en la pantalla del módulo, con una pantalla propia por cohorte.",
      },
      lector: {
        web: "`section` con `aria-label` del título; cada celda es un botón con su lectura completa.",
        app: "Cada fila se lee de una vez: «Cohorte de marzo, 42 clientes, vuelve el 38 %».",
      },
      soloApp: {
        web: "No existe en la web: la cohorte no tiene pantalla propia, se lee en su fila de la matriz.",
        app: "La pantalla por cohorte y la hoja de «Ver por», porque la rejilla de 12 × 12 no se toca con el dedo.",
      },
      soloWeb: {
        web: "La rejilla entera, «Personalizar» columnas y bandas, resaltar filas y la pantalla completa.",
        app: "No existen en la app: sin rejilla no hay columnas que esconder ni bandas que atenuar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La tabla de varias columnas es para productividad; en iOS se leen filas de una columna.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Apple HIG", how: "Gráfica simple y el detalle en capas, cuando la persona lo pide.", url: HIG_CHARTING },
      { system: "Android", how: "48 dp por control: las celdas de una cohorte no llegan.", url: ANDROID_A11Y },
      { system: "Polaris", how: "En pantalla chica condensa la tabla y deja la barra lateral pegada.", url: POLARIS_INDEX_TABLE },
    ],
  },

  "heatmap-matrix": {
    aspects: {
      medidas: {
        web: "Primera columna fija de 152 px (240 desde 640), columnas de 88 y celdas de 36 de alto con cifra de 12.",
        app: "No hay tabla: filas de 56 pt con el nombre a 17, el total a 15 y una chapa de banda de 24.",
      },
      tocar: {
        web: "El globo sale al pasar el ratón; con `onCellClick`, cada celda es un botón. El chevrón de 20 px despliega hijos.",
        app: "Tocar una fila abre su pantalla, con sus columnas en `bar-list` del color de la banda.",
      },
      estados: {
        web: "Filas desplegadas o plegadas, celda «No aplica», bandas y filas atenuadas, y foco de teclado.",
        app: "Cargando, vacío, fila sin dato y sin conexión. Los hijos no se despliegan: van en la pantalla de la fila.",
      },
      disposicion: {
        web: "Tabla con desplazamiento lateral y la primera columna fija; la leyenda de bandas debajo.",
        app: "Una columna de filas, con la leyenda de bandas en filas al final.",
      },
      lector: {
        web: "Tabla con `caption`; cada celda dice fila, columna, valor y banda en su `aria-label`.",
        app: "Cada fila lee nombre, total y banda en palabra; en su pantalla, cada columna con su valor.",
      },
      soloApp: {
        web: "No existe en la web: la fila no abre pantalla propia y la banda se ve solo en el color.",
        app: "La pantalla por fila y la banda dicha en palabra, porque una celda de 36 px no se toca.",
      },
      soloWeb: {
        web: "La rejilla, las filas desplegables, el globo por celda y resaltar bandas o filas.",
        app: "No existen en la app: sin columnas no hay rejilla que resaltar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Encabezados descriptivos en tablas de varias columnas; el texto, mejor en filas.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Apple HIG", how: "No depender solo del color y dar los valores reales al lector.", url: HIG_CHARTS },
      { system: "Android", how: "48 × 48 dp por elemento táctil.", url: ANDROID_A11Y },
      { system: "Polaris", how: "Desplazamiento lateral con la barra pegada y lo no esencial fuera en pantalla chica.", url: POLARIS_INDEX_TABLE },
    ],
  },

  "kpi-card": {
    aspects: {
      medidas: {
        web: "24 px de relleno, título de 14, cifra de 30 en negrita, variación de 14 y línea de 40.",
        app: "Es `MetricCard`: relleno de 16 pt, título de 15, cifra de 28 y la línea de 32 a sangre abajo.",
      },
      tocar: {
        web: "La tarjeta no se pulsa; la línea abre su globo al pasar el ratón.",
        app: "Toda la tarjeta abre su detalle, con estado pulsado. La línea no se toca.",
      },
      estados: {
        web: "Solo el estado lleno: no tiene carga ni «sin datos».",
        app: "Cargando con silueta, sin medición («Sin datos») y cifra larga que baja de tamaño.",
      },
      disposicion: {
        web: "Suelta en una rejilla de tarjetas, con `actions` arriba y `footer` abajo.",
        app: "Dos por fila; una por fila con letra grande o con la gráfica al lado.",
      },
      lector: {
        web: "La cifra lleva el título como `aria-label` y la línea, «Tendencia de {título}».",
        app: "Una sola lectura: título, cifra, si sube o baja y si es bueno.",
      },
      soloApp: {
        web: "No existe en la web: la tarjeta no abre detalle.",
        app: "La hoja de detalle al tocar, porque no hay globo que dé el dato.",
      },
      soloWeb: {
        web: "`actions` y `footer` libres, y el globo de la línea.",
        app: "No existen en la app: las acciones viven en la hoja de detalle.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La gráfica pequeña es un vistazo o la vista previa de una grande en otra vista.", url: HIG_CHARTING },
      { system: "Material 3", how: "Tarjeta con contorno y ripple al tocar cuando se puede pulsar.", url: M3_CARD },
      { system: "Polaris Viz", how: "Su paquete nativo solo trae la línea pequeña; la cifra la pone la tarjeta.", url: POLARIS_VIZ },
    ],
  },

  "line-chart": {
    aspects: {
      medidas: {
        web: "300 px de alto en `ChartCard`, curva suave, puntos de 4 px y rótulos de eje de 12.",
        app: "Es `CartesianChart`: 200 pt de alto a lo ancho, línea de 2, punto marcado de 8 y cuatro rótulos de 13.",
      },
      tocar: {
        web: "Pasar el ratón muestra el globo del tema con el valor del punto.",
        app: "Arrastrar recorre la línea con una guía vertical; el valor va arriba y vibra en cada punto.",
      },
      estados: {
        web: "Cargando con silueta de línea, vacío y con error.",
        app: "Cargando, vacío, error, punto marcado y día sin dato, que corta la línea en vez de bajarla a cero.",
      },
      disposicion: {
        web: "Dentro de `ChartCard`, en la rejilla del tablero.",
        app: "Dentro de `ChartCard`, en una columna y a todo el ancho.",
      },
      lector: {
        web: "`role=\"img\"` con el título; los puntos del canvas no se leen.",
        app: "Un elemento ajustable: lee el resumen y, al deslizar, cada punto con su valor.",
      },
      soloApp: {
        web: "No existe en la web: el punto no se queda marcado al soltar.",
        app: "Arrastrar con háptico y el punto marcado, porque el dedo tapa la línea.",
      },
      soloWeb: {
        web: "El globo al pasar el ratón y los ejes completos.",
        app: "No existen en la app: a 375 pt se dejan cuatro rótulos y el valor va arriba.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Bolsa: arrastrar un indicador vertical por la línea revela el valor de ese momento.", url: HIG_CHARTS },
      { system: "Android", how: "48 dp para tocar: un punto de 4 px no se acierta con el dedo.", url: ANDROID_A11Y },
      { system: "AntV F2", how: "En móvil, el valor sale al tocar y al mover el dedo, con cruz guía.", url: F2_TOOLTIP },
      { system: "Polaris Viz", how: "La línea grande no llegó a su paquete nativo; solo la pequeña.", url: POLARIS_VIZ },
    ],
  },

  "metric-card": {
    aspects: {
      medidas: {
        web: "24 px de relleno y `rounded-2xl`. Título de 14, cifra de 26, pie de 12 e icono de información de 14.",
        app: "16 pt de relleno y `rounded-2xl`. Título de 15, cifra de 28 y pie de 13. El icono de información se toca en 44.",
      },
      tocar: {
        web: "Con `onOpen`, clic, Intro o espacio abren su cajón. El icono de información abre su globo al pasar y, con el dedo, con un toque.",
        app: "Con `onOpen`, lleva una flecha y toda la tarjeta abre la hoja de detalle. El icono de información abre una alerta.",
      },
      estados: {
        web: "Cargando, con cifra, encima (anillo), foco de teclado y abrible.",
        app: "Cargando, sin medición («Sin datos», sin píldora), pulsada y cifra larga que baja de tamaño. Sin `onOpen`, tocar su línea pone el dato de ese punto en la cifra.",
      },
      disposicion: {
        web: "En `MetricRow`, de dos a cuatro por fila; la gráfica al lado o a sangre abajo.",
        app: "Dos por fila si las cifras son cortas. Con letra grande o gráfica al lado, una por fila.",
      },
      lector: {
        web: "Con `onOpen` es `role=\"button\"` con «Ver detalle: {label}»; la píldora se lee aparte.",
        app: "Una sola lectura: «Ventas de hoy, 840.000 pesos, 12 % más que ayer, bueno».",
      },
      soloApp: {
        web: "No existe en la web: el `hint` vive en un tooltip y el detalle es un cajón lateral.",
        app: "La alerta del `hint` y la hoja de detalle a media altura, porque no hay hover.",
      },
      soloWeb: {
        web: "El tooltip del `hint`, el anillo al pasar el ratón y el foco de teclado.",
        app: "No existen en la app: sin puntero no hay hover ni foco visible.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El dato importante se ve sin tocar; la gráfica dentro de un botón lleva una sola etiqueta.", url: HIG_CHARTS },
      { system: "Apple HIG", how: "Un titular que resume, como en Tiempo, y el detalle en otra vista.", url: HIG_CHARTING },
      { system: "Material 3", how: "Tarjeta pulsable con ripple al 20 %; el contenido cuida su accesibilidad.", url: M3_CARD },
      { system: "Android", how: "48 × 48 dp por control: el icono de información no puede medir 14.", url: ANDROID_A11Y },
      { system: "Polaris Viz", how: "La línea pequeña nativa va con `accessibilityRole=\"image\"` y su etiqueta.", url: POLARIS_VIZ },
    ],
  },

  "segment-donut": {
    aspects: {
      medidas: {
        web: "208 px de diámetro y 26 de grosor, 3 de aire entre porciones y la destacada 6 más gruesa.",
        app: "160 pt de diámetro y 20 de grosor a 375. La destacada crece 4 y el aire sigue en 3.",
      },
      tocar: {
        web: "Pasar el ratón destaca la porción y el clic la elige.",
        app: "Tocar una porción la destaca y cambia el centro. Tocar otra vez, o el centro, la suelta. Vibra «selección».",
      },
      estados: {
        web: "Porción destacada al pasar, porciones en cero que no se pintan y medio anillo.",
        app: "Porción destacada, que se queda al soltar, porciones en cero y medio anillo. No hay «encima».",
      },
      disposicion: {
        web: "Al lado o encima de la leyenda que pone la pantalla.",
        app: "Centrado, con su leyenda debajo en filas de 44.",
      },
      lector: {
        web: "El SVG va `aria-hidden`; el centro es `aria-live` y la leyenda es el control.",
        app: "Oculto al lector. La leyenda se lee parte por parte y el centro anuncia la porción destacada.",
      },
      soloApp: {
        web: "No existe en la web: la porción se suelta al sacar el ratón.",
        app: "La vibración al destacar y soltar al tocar otra vez, porque el dedo no sale de la porción.",
      },
      soloWeb: {
        web: "Destacar al pasar el ratón y colores con `color-mix` o `goldCss`.",
        app: "No existen en la app: RN no tiene `color-mix` y los colores llegan resueltos del tema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El medidor de capacidad se llena hasta el valor; etiquetas con el valor y los extremos.", url: "https://developer.apple.com/design/human-interface-guidelines/gauges" },
      { system: "Apple HIG", how: "Separadores entre marcas contiguas y nada solo por color.", url: HIG_CHARTS },
      { system: "Material 3", how: "Indicador circular con 4 dp de hueco entre tramo y pista y su `contentDescription`.", url: M3_PROGRESS },
      { system: "Carbon", how: "El centro dice el total o la cifra de la porción al interactuar.", url: CARBON_ANATOMY },
    ],
  },

  "sparkline-chart": {
    aspects: {
      medidas: {
        web: "32 px de alto por defecto, trazo de 1,5 y relleno que se desvanece, a lo ancho del contenedor.",
        app: "32 pt de alto, trazo de 2 y el mismo relleno al 22 %. Un `Path` de `d3-shape`, sin canvas.",
      },
      tocar: {
        web: "Con `showTooltip`, pasar el ratón abre el globo de cada punto.",
        app: "Tocar o arrastrar marca un punto; otro toque lo suelta. El dato lo escribe la `MetricCard` o quien use `onPointChange`. Si la tarjeta se abre, el toque es de la tarjeta.",
      },
      estados: {
        web: "Cargando, vacío con aviso en 32 px y días cerrados suavizados con `rolling`.",
        app: "Se dibuja al entrar. Cargando, punto marcado y días cerrados con `rolling`. Sin datos, no se pinta nada.",
      },
      disposicion: {
        web: "Al lado de la cifra o a sangre por abajo de `MetricCard`, y también en filas de tabla.",
        app: "A sangre por el borde de abajo de `MetricCard` o al lado de la cifra.",
      },
      lector: {
        web: "`role=\"img\"` con `ariaLabel`, que por defecto dice «Tendencia».",
        app: "Oculta si solo se mira. Con `onPointChange` es un control ajustable, «Mié, 21»; en una tarjeta, los puntos los recorre la tarjeta.",
      },
      soloApp: {
        web: "No existe en la web: la línea siempre se lee, aunque la tarjeta ya lo diga.",
        app: "`onPointChange`, `formatValue` y `label` para leer cada punto, y `width` para ir junto a la cifra.",
      },
      soloWeb: {
        web: "`showTooltip` y `empty`, que escribe un aviso en 32 px.",
        app: "No existen en la app: el dedo taparía un globo, así que el dato se escribe en la cifra de al lado.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La gráfica pequeña es un vistazo o una vista previa de la grande.", url: HIG_CHARTING },
      { system: "Apple HIG", how: "La gráfica pequeña dentro de un botón lleva una sola etiqueta breve.", url: HIG_CHARTS },
      { system: "Android", how: "Lo decorativo se oculta al lector; si se lee, dice el propósito.", url: ANDROID_A11Y },
      { system: "Polaris Viz", how: "`SparkLineChart` nativo: un `View` con `accessibilityRole=\"image\"` y etiqueta, sin toque.", url: POLARIS_VIZ },
    ],
  },

  "waffle-chart": {
    aspects: {
      medidas: {
        web: "Rejilla de 10 × 10 en 200 px, 4 de hueco y radio de 3: celdas de unos 16 px.",
        app: "160 pt de lado a 375, celdas de unos 13 con 3 de hueco y radio de 3.",
      },
      tocar: {
        web: "Pasar el ratón por una celda destaca su parte y el clic la elige.",
        app: "Tocar la cuadrícula destaca la parte de esa celda. La leyenda, en filas de 44, es el control real.",
      },
      estados: {
        web: "Parte destacada al pasar, con las demás al 25 %, y sin destacar.",
        app: "Parte destacada, que se queda al soltar, y sin destacar. Con letra grande solo crece la leyenda.",
      },
      disposicion: {
        web: "Al lado de su leyenda en tarjetas anchas; encima en las estrechas.",
        app: "La cuadrícula centrada y la leyenda debajo, a lo ancho.",
      },
      lector: {
        web: "La rejilla va `aria-hidden`; la leyenda de la pantalla es la que se lee.",
        app: "Oculta. La leyenda se lee parte por parte: «Completadas, 72 %».",
      },
      soloApp: {
        web: "No existe en la web: la parte se suelta al sacar el ratón.",
        app: "La vibración al destacar y soltar al tocar otra vez. La entrada, fila por fila, es la misma en las dos.",
      },
      soloWeb: {
        web: "Destacar al pasar el ratón y la leyenda al lado de la rejilla.",
        app: "No existen en la app: sin ratón no hay «encima» y a 375 pt no cabe nada al lado.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Si la forma es nueva, enseñar a leerla, como Actividad con sus anillos.", url: HIG_CHARTING },
      { system: "Apple HIG", how: "Las marcas chicas no se aciertan con el dedo: toda el área es la zona de toque.", url: HIG_CHARTS },
      { system: "Android", how: "48 dp por control: una celda de 13 pt no lo es, la leyenda sí.", url: ANDROID_A11Y },
      { system: "Carbon", how: "La leyenda explica cada color; mejor rótulos directos cuando caben.", url: CARBON_ANATOMY },
    ],
  },
};
