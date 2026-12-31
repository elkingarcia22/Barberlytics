import type { PieceSpecs, Reference } from "../spec";

/** picker-field, settings-drawer, task-panel, area-chart, bar-chart, bar-list, chart-card, chart-legend, chart-shell, composition-donut, distribution-bar. Investigación en `docs/movil/piezas/<id>.md`. */

const HIG_CHARTS = "https://developer.apple.com/design/human-interface-guidelines/charts";
const HIG_CHARTING = "https://developer.apple.com/design/human-interface-guidelines/charting-data";
const HIG_MODALITY = "https://developer.apple.com/design/human-interface-guidelines/modality";
const ANDROID_A11Y = "https://developer.android.com/guide/topics/ui/accessibility/apps";
const M3_DIALOG = "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md";
const M3_SHEET = "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md";
const M3_LIST = "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md";
const CARBON_ANATOMY = "https://carbondesignsystem.com/data-visualization/chart-anatomy/";
const CARBON_LEGENDS = "https://carbondesignsystem.com/data-visualization/legends/";

const ANDROID_TARGET: Reference = { system: "Android", how: "Todo lo que se toca mide 48 × 48 dp y cada elemento dice su propósito; Material 3 no tiene gráficas.", url: ANDROID_A11Y };

export const SPECS_LOTE07: PieceSpecs = {
  "picker-field": {
    aspects: {
      medidas: {
        web: "Campo de 64 px como mínimo, `rounded-xl`, foto de 40 y texto de 12 y 14. Las opciones de la lista miden 56.",
        app: "Fila de 64 pt como mínimo, foto de 40, nombre en 13 y lo elegido en 17. Las opciones son filas de 56.",
      },
      tocar: {
        web: "Clic abre la lista justo debajo. En la simple, elegir marca pero no cierra: lo cierra quien la monta.",
        app: "Tocar hace `push` a la pantalla de selección. En la simple, tocar elige, vibra `selection` y vuelve.",
      },
      estados: {
        web: "Sin elegir, elegido, abierto con el filo de marca, bloqueado con su porqué y sin resultados al buscar.",
        app: "Sin elegir, elegido y bloqueado con su motivo. No hay «abierto»: lo abierto es otra pantalla, con su propio vacío.",
      },
      disposicion: {
        web: "Los campos apilados en el panel y la lista abierta en su sitio, uno a la vez. Bajo 1024 px, en hoja grande.",
        app: "Las filas apiladas en la tarea y la lista en pantalla propia, con buscador fijo si hay más de 10.",
      },
      lector: {
        web: "Botón con `aria-expanded`; la lista es `radiogroup` o `group` y cada opción, `radio` o `checkbox`.",
        app: "Botón que se lee «Barbero: Julián. Cambiar». La pantalla anuncia su título y cada opción si está marcada.",
      },
      soloApp: {
        web: "No existe en la web: después de elegir, el foco sigue en el mismo panel y no se encadena.",
        app: "`next` abre el campo siguiente, el háptico al marcar, y volver con el gesto guarda en la múltiple.",
      },
      soloWeb: {
        web: "La lista abierta debajo del campo y `children` para abrir un calendario o unas notas en su sitio.",
        app: "No existen en la app: la lista no cabe debajo con el teclado, y el calendario abre su propio selector.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Las listas muy largas van en una lista o tabla que crece en alto, no en un picker.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Apple HIG", how: "Una subtarea dentro de un modal sigue un solo camino por la pila.", url: HIG_MODALITY },
      { system: "Material 3", how: "Filas con avatar delante y el blanco táctil como alto mínimo.", url: M3_LIST },
      { system: "Ionic", how: "La interfaz `modal` guarda lo elegido aunque se cierre con el gesto y sirve para buscar.", url: "https://ionicframework.com/docs/api/select" },
      { system: "Ant Design Mobile", how: "Separa `onSelect`, que va cambiando, de `onConfirm`, que confirma.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/picker/index.en.md" },
    ],
  },

  "settings-drawer": {
    aspects: {
      medidas: {
        web: "Cajón de 768 px (`size=\"3xl\"`). «Descartar» y «Guardar» miden 32 y las filas de regla, unos 56.",
        app: "Filas de regla de 56 pt con icono de 32 y título de 17. «Guardar» va a lo ancho, de 44 pt (48 dp en Android).",
      },
      tocar: {
        web: "Clic en una fila abre la página de la regla en el mismo cajón. Esc o la equis cierran y preguntan si hay cambios.",
        app: "Tocar una regla hace `push`; volver es el gesto. Con cambios, cerrar o deslizar pregunta «¿Descartar los cambios?».",
      },
      estados: {
        web: "Cargando, error al traer, todo guardado, con cambios, no válido y guardando, con los botones apagados sin cambios.",
        app: "Los mismos, más teclado abierto y guardado bien con vibración. No hay «Descartar» apagado: no está en el pie.",
      },
      disposicion: {
        web: "Cajón lateral con pestañas arriba y el pie con el estado y dos botones. Bajo 1024 px, hoja completa con «Cancelar» arriba y un solo «Guardar».",
        app: "Modal con su propia pila, en iOS y en Android. Pestañas como segmentado, hasta cinco, y reglas en lista agrupada.",
      },
      lector: {
        web: "El estado del borrador va en `role=\"status\"` y las pestañas son `tablist`.",
        app: "El estado se anuncia al cambiar. Cada regla se lee «Avisar a los 45 días, activa, botón».",
      },
      soloApp: {
        web: "No existe en la web: el cajón no bloquea el cierre, pregunta con un diálogo.",
        app: "Preguntar al deslizar con cambios, cerrar bloqueado mientras guarda y «Guardar» sobre el teclado.",
      },
      soloWeb: {
        web: "`size`, el botón «Descartar» visible en el pie y `page` dentro del mismo cajón.",
        app: "No existen en la app: el ancho es el del teléfono, cada regla es ruta hija y descartar va en «Cancelar».",
      },
    },
    references: [
      { system: "Apple HIG", how: "Si cerrar pierde cambios, explica y da salida con una hoja de acciones que incluye guardar.", url: HIG_MODALITY },
      { system: "Apple HIG", how: "Pocos ajustes, buenos valores por defecto y lo frecuente junto a su tarea.", url: "https://developer.apple.com/design/human-interface-guidelines/settings" },
      { system: "Android", how: "Resumen en lista con el estado en segunda línea, grupos con encabezado y subpantallas con el mismo título.", url: "https://developer.android.com/design/ui/mobile/guides/patterns/settings" },
      { system: "Material 3", how: "Diálogo a pantalla completa para tareas de varios pasos, con cerrar arriba.", url: M3_DIALOG },
      { system: "Polaris", how: "Con cambios sin guardar aparece una barra con «Save» y «Discard» que guarda todo junto.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/contextual-save-bar.mdx" },
    ],
  },

  "task-panel": {
    aspects: {
      medidas: {
        web: "Panel de unos 460 px. Lo que va quedando en grande, el total en 18 y un botón `lg` de 36 a lo ancho.",
        app: "Lo que va quedando en 28 pt, el total en 20 y un botón `lg` de 52 a lo ancho, en `KeyboardFooter`.",
      },
      tocar: {
        web: "Clic en cada pregunta y en el botón. Esc o la equis cierran el panel sin preguntar.",
        app: "Cada pregunta hace `push`. El botón confirma y vibra `success`; con datos puestos, «Cancelar» pregunta antes de cerrar.",
      },
      estados: {
        web: "Cargando, listo, falta algo con el botón apagado, en curso con `Spinner` y solo lectura sin botón.",
        app: "Los mismos, más teclado abierto, que pliega el resumen a una línea.",
      },
      disposicion: {
        web: "Panel al lado que empuja la agenda, con la tarjeta y el botón fijo al pie. Bajo 1024 px, sube desde abajo.",
        app: "Modal con su propia pila, en iOS y en Android. Tapa la agenda: es una tarea con principio y fin.",
      },
      lector: {
        web: "El panel es `dialog` con su título y el botón trae el dato de lo que hace.",
        app: "La cabecera es `header`, el total se anuncia al cambiar y el botón dice «Cobrar $45.000».",
      },
      soloApp: {
        web: "No existe en la web: el teclado no cambia la forma del panel y nada vibra.",
        app: "El resumen que se pliega con el teclado, el háptico del resultado y el cierre bloqueado a mitad de tarea.",
      },
      soloWeb: {
        web: "`size`, ver la agenda al lado mientras se hace la tarea y `subpage` en el mismo panel.",
        app: "No existen en la app: no cabe la agenda al lado y cada subpágina es una ruta hija.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Modal para una tarea corta y acotada, con un solo camino por sus subpantallas.", url: HIG_MODALITY },
      { system: "Material 3", how: "El diálogo a pantalla completa contiene acciones que piden una serie de pasos.", url: M3_DIALOG },
      { system: "Material 3", how: "La hoja modal se cierra al tocar fuera; por eso no sirve para un cobro a medias.", url: M3_SHEET },
      { system: "Ant Design Mobile", how: "Panel que sale de abajo, bloquea lo de atrás y no cierra al tocar la máscara.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popup/index.en.md" },
    ],
  },

  "area-chart": {
    aspects: {
      medidas: {
        web: "Lienzo de 300 px, línea suavizada con puntos de 4 y área al 15 %. Los rótulos los reparte ECharts.",
        app: "Lienzo de 200 pt a lo ancho (300 en iPad), trazo de 2, punto marcado de 8 y cuatro rótulos de 12.",
      },
      tocar: {
        web: "Pasar el cursor abre el globo con el valor del punto.",
        app: "Tocar y arrastrar mueve una guía; la línea fija de arriba dice «Mar 12 · 840.000». Vibra `selection` al cambiar.",
      },
      estados: {
        web: "Datos, cargando, vacío, error y el globo abierto.",
        app: "Datos, cargando, vacío, error, punto marcado y sin conexión con la hora de la cifra. No hay globo.",
      },
      disposicion: {
        web: "Dentro de su `ChartCard`, en la celda del tablero que le toque.",
        app: "Dentro de su `ChartCard`, a todo el ancho, con el titular encima del lienzo.",
      },
      lector: {
        web: "`role=\"img\"` con `ariaLabel` y un resumen oculto; los puntos no se recorren.",
        app: "Elemento ajustable: lee el titular y, al deslizar arriba o abajo, cada punto con fecha y valor.",
      },
      soloApp: {
        web: "No existe en la web: el valor solo se ve con el cursor encima.",
        app: "Arrastrar con la guía, el háptico por punto y el elemento ajustable para el lector.",
      },
      soloWeb: {
        web: "El globo flotante de ECharts, `onChartReady` y `className`.",
        app: "No existen en la app: el dibujo es SVG propio y no hay instancia de ECharts.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Bolsa deja arrastrar un indicador por la línea; con marcas chicas, todo el lienzo es zona de toque.", url: HIG_CHARTS },
      { system: "Apple HIG", how: "Un titular arriba resume la gráfica, como en Tiempo.", url: HIG_CHARTING },
      ANDROID_TARGET,
      { system: "AntV F2", how: "En móvil, el valor sale al tocar y sigue al dedo con una guía; se va al soltar.", url: "https://antv.gitbook.io/f2/api/chart/tooltip" },
      { system: "eBay Playbook", how: "Mantener y deslizar recorre los periodos; el valor va arriba, nunca bajo el dedo.", url: "https://playbook.ebay.com/design-system/components/graphs" },
    ],
  },

  "bar-chart": {
    aspects: {
      medidas: {
        web: "Lienzo de 300 px; el ancho de cada barra lo calcula ECharts según las categorías.",
        app: "Lienzo de 200 pt (300 en iPad), radio de 4 arriba y 4 de hueco mínimo. En horizontal, las filas de `BarList`.",
      },
      tocar: {
        web: "Pasar el cursor sobre una barra abre su globo.",
        app: "Todo el lienzo es la zona de toque: la barra marcada queda entera y el resto al 40 %. Arrastrar pasa de una a otra.",
      },
      estados: {
        web: "Datos, cargando, vacío, error y apiladas con `stacked`.",
        app: "Datos, cargando, vacío, error, barra marcada, negativos con la base en cero y sin conexión.",
      },
      disposicion: {
        web: "Vertical salvo que pidas `horizontal`; los rótulos se aprietan o se saltan solos.",
        app: "Vertical con nombres cortos; con largos, horizontal. Con más de siete se escriben cuatro rótulos; más de 12 las agrupa la pantalla.",
      },
      lector: {
        web: "Se lee como imagen con `ariaLabel`; las barras no se recorren.",
        app: "Elemento ajustable: el titular y luego «Martes, 23 citas» barra por barra.",
      },
      soloApp: {
        web: "No existe en la web: la orientación no cambia sola y nada se atenúa.",
        app: "El paso a horizontal cuando los nombres no caben, atenuar el resto al marcar y el háptico.",
      },
      soloWeb: {
        web: "El globo flotante, la animación de entrada de ECharts y `onChartReady`.",
        app: "No existen en la app: el valor va en la línea fija y las barras crecen una vez al aparecer.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Barras con base en cero; con marcas chicas, se desliza por todo el lienzo para ver valores.", url: HIG_CHARTS },
      ANDROID_TARGET,
      { system: "eBay Playbook", how: "Un toque muestra el valor del periodo y otro lo quita.", url: "https://playbook.ebay.com/design-system/components/graphs" },
      { system: "Carbon", how: "El globo repite los valores de los dos ejes y el título dice la conclusión.", url: CARBON_ANATOMY },
    ],
  },

  "bar-list": {
    aspects: {
      medidas: {
        web: "Filas de unos 24 px con 10 de hueco, etiqueta de 7,5 rem, barra de 6 y letra de 14.",
        app: "Filas de 44 pt cuando abren su detalle (48 dp en Android) y de 32 cuando solo se destacan. Letra de 15 y barra de 6.",
      },
      tocar: {
        web: "Con `onItemClick`, un botón cubre la fila; cambia el fondo al pasar y abre con clic o Intro.",
        app: "Con `onItemPress`, la fila lleva una flecha; tocarla oscurece el fondo y abre su detalle. No vibra: la pantalla ya responde.",
      },
      estados: {
        web: "Con filas, vacío con `emptyLabel`, cortada con `limit`, tono por fila y encima.",
        app: "Con filas, vacío, cortada con «Ver todos» y tono por fila. Sin `onItemPress`, tocar una fila la destaca y apaga las demás.",
      },
      disposicion: {
        web: "Etiqueta, barra y cifra en una línea. Bajo 1024 px la etiqueta va encima de la barra, entera.",
        app: "La etiqueta pasa arriba de la barra si no cabe, y con letra grande siempre. La cifra sigue a la derecha.",
      },
      lector: {
        web: "Cada fila lleva `title`; el botón se lee «Corte clásico: 42».",
        app: "Cada fila es un botón: «Corte clásico, 42 ventas, 1.º de 8». Dice si abre su detalle o si la destaca.",
      },
      soloApp: {
        web: "No existe en la web: el anuncio no dice el puesto ni la fila lleva flecha.",
        app: "El puesto en el anuncio y la flecha de la fila que se abre.",
      },
      soloWeb: {
        web: "El `title` al pasar el cursor, `className` y la etiqueta de ancho fijo.",
        app: "No existen en la app: no hay cursor y el ancho lo da el texto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "No todo dato pide gráfica: una lista que se recorre a veces se lee mejor.", url: HIG_CHARTING },
      { system: "Material 3", how: "Filas con el blanco táctil (`minTouchTargetSize`) como alto mínimo.", url: M3_LIST },
      { system: "Android", how: "Cada fila de una lista lleva una descripción distinta y 48 dp para tocar.", url: ANDROID_A11Y },
      { system: "Carbon", how: "Etiquetar directo sobre la gráfica evita leyendas largas.", url: CARBON_ANATOMY },
    ],
  },

  "chart-card": {
    aspects: {
      medidas: {
        web: "Relleno de 24, título de 16, antetítulo de 12 en mayúsculas y lienzo de 300 px.",
        app: "Relleno de 16, título de 17, titular de 15 y lienzo de 200 pt (300 en iPad). «Ver detalle» mide 44.",
      },
      tocar: {
        web: "El globo sale al pasar el cursor. Abrir el cajón al tocar lo cablea cada pantalla.",
        app: "Arrastrar sobre el lienzo lee valores. «Ver detalle» abre su pantalla; el lienzo nunca abre.",
      },
      estados: {
        web: "Datos, cargando con silueta, vacío y error con el mensaje dentro de la tarjeta.",
        app: "Datos, cargando, vacío con su motivo, error con «Intentar de nuevo», punto marcado y sin conexión.",
      },
      disposicion: {
        web: "Ocupa su celda del tablero; las acciones y `filters` van en la cabecera.",
        app: "Una por fila, a todo el ancho. Las acciones van en su fila y el periodo va arriba de la pantalla.",
      },
      lector: {
        web: "`section` con nombre y la gráfica como imagen; `summary` va oculto.",
        app: "Se lee título, titular y la gráfica ajustable. «Ver detalle» es un botón aparte.",
      },
      soloApp: {
        web: "No existen en la web: el resumen no se ve y el error no trae reintento.",
        app: "`spec` como `ChartSpec`, `onOpen`, `onRetry`, el titular visible y el aviso sin conexión.",
      },
      soloWeb: {
        web: "`option` de ECharts, `ariaLabel`, `className`, `onChartReady` y `filters`.",
        app: "No existen en la app: el nombre es el título y no hay ECharts que configurar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un titular resume arriba y la gráfica chica abre la grande con el mismo estilo.", url: HIG_CHARTING },
      { system: "Apple HIG", how: "En compacto, todo el ancho para el trazo; lo esencial no depende de tocar.", url: HIG_CHARTS },
      { system: "Material 3", how: "Hoja modal a media altura o completa, con asa de 48 dp, para el detalle.", url: M3_SHEET },
      { system: "Carbon", how: "El título es descriptivo y dice la conclusión.", url: CARBON_ANATOMY },
    ],
  },

  "chart-legend": {
    aspects: {
      medidas: {
        web: "En fila, botones de 32 px; en columna, filas de unos 40. Punto de 8, nombre de 12 y cifra de 14 o 18.",
        app: "Filas de 44 pt (48 dp en Android), punto de 10, nombre de 15 y cifra de 17.",
      },
      tocar: {
        web: "Pasar el cursor o enfocar destaca la parte; clic o Intro la abre o filtra.",
        app: "El primer toque destaca y atenúa el resto al 40 %, con `selection`. El segundo abre su detalle.",
      },
      estados: {
        web: "Reposo, destacada, filtrando con `aria-pressed`, parte en cero y foco de teclado.",
        app: "Reposo, destacada, filtrando y parte en cero que se lee pero no abre. No hay foco de teclado visible.",
      },
      disposicion: {
        web: "`inline` por defecto, en fila debajo de la gráfica; `stacked` en columna al lado.",
        app: "`stacked` siempre, debajo de la gráfica, una parte por fila.",
      },
      lector: {
        web: "Cada parte es un botón con nombre y cifra; con filtro, `aria-pressed`.",
        app: "«Satisfechos, 64 %, botón»; con filtro dice «seleccionado». Es lo único que se lee de la gráfica.",
      },
      soloApp: {
        web: "No existe en la web: destacar y abrir son dos gestos distintos, cursor y clic.",
        app: "Los dos toques, destacar y luego abrir, y el háptico al destacar.",
      },
      soloWeb: {
        web: "Destacar con el cursor o el foco, `layout=\"inline\"` y `align`.",
        app: "No existen en la app: no hay cursor y en el teléfono la fila no cabe.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La leyenda explica lo que no dice la posición y no se depende solo del color.", url: HIG_CHARTS },
      { system: "Carbon", how: "Clic aísla una categoría y en móvil la leyenda pasa a columna.", url: CARBON_LEGENDS },
      { system: "AntV F2", how: "La leyenda es tocable por defecto y filtra al tocar.", url: "https://antv.gitbook.io/f2/api/chart/legend" },
      ANDROID_TARGET,
    ],
  },

  "chart-shell": {
    aspects: {
      medidas: {
        web: "Región de 300 px por defecto, en número o texto CSS. El error es una caja `rounded-xl`.",
        app: "Alto en pt, 200 por defecto, que no baja de 160 con letra grande. «Intentar de nuevo» mide 44.",
      },
      tocar: {
        web: "El marco no reacciona: el puntero llega a la gráfica de dentro.",
        app: "El marco no reacciona salvo «Intentar de nuevo» en el error; el toque es de la gráfica.",
      },
      estados: {
        web: "Error, carga con silueta, vacío y datos, en ese orden de prioridad.",
        app: "El mismo orden, más sin conexión con la hora de la última cifra.",
      },
      disposicion: {
        web: "`section` con la región y la nota del pie debajo, en 12.",
        app: "Ocupa el ancho de su tarjeta, con la nota del pie debajo en 13.",
      },
      lector: {
        web: "`role=\"img\"` con `ariaLabel` y el resumen en texto oculto.",
        app: "Elemento ajustable: lee `summary` y luego cada punto. Error y vacío se anuncian al aparecer.",
      },
      soloApp: {
        web: "No existe en la web: error y vacío aparecen sin anuncio y no hay reintento.",
        app: "El elemento ajustable, el anuncio de error y vacío, y «Intentar de nuevo».",
      },
      soloWeb: {
        web: "`option`, `onChartReady` y el alto en texto CSS.",
        app: "No existen en la app: solo envuelve gráficas en SVG y el alto es un número.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Los cambios se avisan con algo más que la animación y los rótulos de ejes van ocultos al lector.", url: HIG_CHARTS },
      { system: "Android", how: "Lo decorativo se oculta al lector y lo que se toca mide 48 dp.", url: ANDROID_A11Y },
      { system: "Carbon", how: "Lo que no se dibuja no se alcanza; proponen una tabla de datos.", url: CARBON_ANATOMY },
    ],
  },

  "composition-donut": {
    aspects: {
      medidas: {
        web: "Anillo de 136 px en `canvas`, cifra del centro de 30 o 20 y filas de leyenda de unos 36.",
        app: "Anillo de 120 pt en SVG con grosor de 14, cifra del centro de 28 y filas de leyenda de 44.",
      },
      tocar: {
        web: "Con `onSliceClick`, clic en la porción o en su fila abre el detalle; pasar el cursor la resalta.",
        app: "El primer toque destaca la parte y el centro dice su cifra. El segundo, en su fila, abre el detalle.",
      },
      estados: {
        web: "Con partes, una sola, vacío con `emptyLabel`, cifra larga y porción resaltada.",
        app: "Con partes, una sola, vacío sin anillo gris, cifra larga y parte destacada, que se queda al soltar.",
      },
      disposicion: {
        web: "Leyenda al lado o debajo según quepa (`layout=\"auto\"`).",
        app: "Anillo arriba y leyenda debajo, siempre en una columna: en dos, a 375, el nombre y la cifra no caben.",
      },
      lector: {
        web: "El anillo es imagen con su etiqueta; con `onSliceClick`, la leyenda son botones.",
        app: "El anillo va oculto: se lee el centro («369 ventas») y luego cada parte con su porcentaje.",
      },
      soloApp: {
        web: "No existe en la web: el anillo se lee como imagen, sin el centro primero.",
        app: "El dibujo en SVG que anima una vez al aparecer y el anuncio del centro antes que las partes.",
      },
      soloWeb: {
        web: "`layout=\"side\"` y `auto`, que eligen según el ancho, y `variant=\"inset\"`.",
        app: "`layout` no existe en la app: al lado no cabe. `variant=\"inset\"` sí, para varios repartos en un panel.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Tipos conocidos; Actividad anima sus anillos para enseñar a leerlos.", url: HIG_CHARTING },
      { system: "Apple HIG", how: "Separadores entre marcas contiguas y no solo color.", url: HIG_CHARTS },
      { system: "Carbon", how: "La cifra grande del centro da el total o la porción tocada.", url: CARBON_ANATOMY },
      { system: "Carbon", how: "En móvil, la leyenda de al lado pasa a columna.", url: CARBON_LEGENDS },
    ],
  },

  "distribution-bar": {
    aspects: {
      medidas: {
        web: "Barra de 6 px `rounded-full`, punto de 8, nombre de 12 y cifra de 14. Un tramo mide su porcentaje exacto.",
        app: "Barra de 8 pt con 2 de separación y tramos de 4 como mínimo. Filas de leyenda de 44, nombre de 15 y cifra de 17.",
      },
      tocar: {
        web: "No se toca: el tramo baja de opacidad al pasar y muestra su `title`.",
        app: "Tocar su fila en la leyenda lo destaca y atenúa el resto al 40 %, con `selection`. Tocar un tramo de la barra hace lo mismo: responde también el aire de encima y de debajo.",
      },
      estados: {
        web: "Con tramos, todo en cero con `emptyLabel` y el encima de cada tramo.",
        app: "Con tramos, todo en cero, tramo chico con su mínimo y tramo destacado.",
      },
      disposicion: {
        web: "La barra a lo ancho y la leyenda en columna, o en fila con `legend=\"row\"`.",
        app: "La barra a lo ancho y la leyenda siempre en columna, un tramo por fila.",
      },
      lector: {
        web: "La barra es `role=\"img\"` con todos los tramos en su etiqueta; la leyenda va oculta.",
        app: "La barra va oculta y la leyenda se lee tramo por tramo: «Tarde, 145 citas, 58 %».",
      },
      soloApp: {
        web: "No existe en la web: un tramo diminuto casi no se ve y nada se destaca al tocar.",
        app: "Destacar al tocar, el mínimo de 4 pt por tramo y el separador entre tramos.",
      },
      soloWeb: {
        web: "El `title` de cada tramo y la leyenda en fila cuando hay ancho.",
        app: "No existen en la app: no hay cursor y la fila no cabe en el teléfono.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Entre marcas apiladas, separadores para distinguirlas.", url: HIG_CHARTS },
      { system: "Carbon", how: "Leyenda debajo; tocar una categoría la aísla y baja el resto.", url: CARBON_LEGENDS },
      { system: "Carbon", how: "Lo muy chico no se dibuja y se pierde: hay que darle cómo alcanzarlo.", url: CARBON_ANATOMY },
      ANDROID_TARGET,
    ],
  },
};
