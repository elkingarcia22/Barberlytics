import type { PieceSpecs } from "../spec";

/** toggle, toggle-group, tooltip, attachment-list, file-preview, file-upload, image-cropper, import-csv-panel, upload-progress, upload-zone, action-tile. */
export const SPECS_LOTE24: PieceSpecs = {
  toggle: {
    aspects: {
      medidas: {
        web: "`sm` 28 · `default` 32 · `lg` 36 px, letra de 14, icono de 16 y `rounded-lg`. Con dedo, el `::after` da 44 px de toque.",
        app: "Botón de icono de 36 × 36 pt con icono de 16 y `rounded-lg`. El toque llega a 44 pt en iOS y 48 dp en Android.",
      },
      tocar: {
        web: "Clic o espacio con el teclado cambia el estado. Encima pinta `bg-muted`.",
        app: "Un toque cambia el estado y vibra `tap`. No hay mantener ni deslizar.",
      },
      estados: {
        web: "Activo, inactivo, encima, foco, desactivado y con error (`aria-invalid`).",
        app: "Activo, inactivo y desactivado. No hay encima ni error: un botón de dos estados no se equivoca.",
      },
      disposicion: {
        web: "Suelto en una barra o dentro de un `ToggleGroup`, con texto o con icono.",
        app: "Solo de icono, en una barra o en la cabecera, junto a otros botones de icono.",
      },
      lector: {
        web: "Radix le da `aria-pressed`; el nombre sale del texto o de `aria-label`.",
        app: "`accessibilityRole=\"togglebutton\"` con `checked`. `aria-label` es obligatorio porque no hay texto.",
      },
      soloApp: {
        web: "No existe en la web: el clic no vibra.",
        app: "El háptico `tap` al cambiar, para sentir el estado sin mirar.",
      },
      soloWeb: {
        web: "Texto dentro, `size`, `variant` (`outline`, `segmented`) y `aria-invalid`.",
        app: "No existen en la app: Apple pide solo icono fuera de una lista y la medida es una.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Fuera de una lista, un botón que cambia el fondo detrás del símbolo, sin etiqueta que lo explique.", url: "https://developer.apple.com/design/human-interface-guidelines/toggles" },
      { system: "Apple HIG", how: "Zona de toque de 44 × 44 pt como mínimo.", url: "https://developer.apple.com/design/human-interface-guidelines/buttons" },
      { system: "Material 3", how: "Botón de icono `checkable` cuya forma cambia al elegirlo, con blanco de 48 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/IconButton.md" },
      { system: "Ant Design Mobile", how: "Las opciones con texto se marcan con check en un `Selector`, no con toggles sueltos.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md" },
    ],
  },

  "toggle-group": {
    aspects: {
      medidas: {
        web: "Ítems de 28, 32 o 36 px con letra de 14; `segmented` con pista de `p-1` y letra de 11 en `sm`. Los de `multiple` no llegan a 44.",
        app: "`single`: segmentos de 36 pt a lo ancho, letra de 15 y toque de 44. `multiple`: chips de 32 pt con toque de 44. Los siete días, casillas de 44 de alto.",
      },
      tocar: {
        web: "Clic en un ítem; flechas para moverse y espacio para elegir. En `single`, tocar el activo lo apaga.",
        app: "`single` vibra «selección» y tocar el activo no lo apaga. `multiple` alterna cada chip.",
      },
      estados: {
        web: "Elegido, sin elegir, encima, foco y desactivado. En `single` se puede quedar sin nada.",
        app: "Elegido, sin elegir y desactivado. En `single` no existe «ninguno elegido».",
      },
      disposicion: {
        web: "Ítems pegados en fila (`w-fit`), o en rejilla de tres con más de cuatro opciones.",
        app: "El segmentado ocupa el ancho, hasta cinco opciones. Los chips pasan a otra línea y los siete días caben en una fila: no se esconde ninguna.",
      },
      lector: {
        web: "`single` es un grupo de `radio`; `multiple`, botones con `aria-pressed`.",
        app: "Segmentado: `tablist` con «2 de 3» como pista. Chips: `checkbox` con `checked`.",
      },
      soloApp: {
        web: "No existen en la web: el control es dibujado y no vibra.",
        app: "El segmentado del sistema en iOS y Android, y el háptico de selección.",
      },
      soloWeb: {
        web: "`variant`, `size` y la barra de formato pegada con `outline`.",
        app: "No existen en la app: el sistema da una sola forma y la medida la pone el blanco táctil.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Cinco segmentos como mucho en iPhone, del mismo ancho; la elección múltiple solo existe en macOS.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "`singleSelection` y `selectionRequired`, botones de 48 dp; el segmentado pasa al grupo de botones conectados.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ToggleButtonGroup.md" },
      { system: "Ant Design Mobile", how: "`Selector` con `multiple` y check en la opción elegida.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md" },
    ],
  },

  tooltip: {
    aspects: {
      medidas: {
        web: "Burbuja de 320 px como máximo, `px-3 py-1.5`, letra de 12, `rounded-md` y flecha de 10.",
        app: "No hay burbuja. La ayuda va escrita debajo del control, con letra de 15.",
      },
      tocar: {
        web: "Abre a los 200 ms de posar el puntero, o con el foco del teclado. Al tocar no abre.",
        app: "Mantener no muestra nada. Si la ayuda es larga, un icono de información abre una hoja.",
      },
      estados: {
        web: "Cerrado, esperando el retraso y abierto, con fundido y escala al entrar.",
        app: "No tiene estados: el texto de ayuda siempre está a la vista.",
      },
      disposicion: {
        web: "Flota junto al control, arriba, abajo o a un lado, en un portal.",
        app: "En el sitio: debajo del campo o en la fila, como parte de la pantalla.",
      },
      lector: {
        web: "Radix enlaza el contenido con `aria-describedby` del disparador.",
        app: "El botón de icono lleva `aria-label`; la ayuda va en `accessibilityHint`.",
      },
      soloApp: {
        web: "No existe en la web: la ayuda escrita se pone a mano con `Text`.",
        app: "La ayuda escrita y, con letra grande, la etiqueta bajo el icono, porque no hay hover.",
      },
      soloWeb: {
        web: "El tooltip entero: el retraso, la flecha y el `Kbd` con el atajo.",
        app: "No existe en la app: iOS no tiene tooltip y Vaho no usa el de Android al mantener.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El tooltip solo aparece con puntero; en iPhone se enseña con tips en popover o en línea.", url: "https://developer.apple.com/design/human-interface-guidelines/offering-help" },
      { system: "Android", how: "En el teléfono el tooltip de Compose se abre al mantener pulsado y dura un segundo.", url: "https://developer.android.com/develop/ui/compose/components/tooltip" },
      { system: "Atlassian", how: "Lo crítico nunca va en un tooltip: sin hover cuesta encontrarlo.", url: "https://atlassian.design/components/tooltip/usage" },
      { system: "Fluent 2 iOS", how: "Se muestra por programa o tras una señal, y se cierra al tocar fuera.", url: "https://fluent2.microsoft.design/components/ios/core/tooltip/usage" },
    ],
  },

  "attachment-list": {
    aspects: {
      medidas: {
        web: "`FilePreview` con `gap-4`: filas, tarjetas en 1 a 3 columnas o píldoras. Vacía, `EmptyState` con `py-8`.",
        app: "Filas de 56 pt y miniaturas de foto en 3 columnas. La equis se toca en 44 pt.",
      },
      tocar: {
        web: "Clic en la equis quita el archivo. El resto de la ficha no se pulsa.",
        app: "Tocar abre el archivo. Mantener abre la hoja de acciones: abrir, compartir y quitar.",
      },
      estados: {
        web: "Vacía, con archivos, un archivo con error y desactivada.",
        app: "Vacía, con archivos, con error, desactivada y subiendo, con la barra en cada fila.",
      },
      disposicion: {
        web: "`list` en columna, `grid` en rejilla según el ancho y `compact` en píldoras que se envuelven.",
        app: "`list` en una columna, `grid` solo para fotos y `compact` en fila con scroll lateral.",
      },
      lector: {
        web: "Un `div` sin rol de lista; cada equis dice «Quitar» y el nombre.",
        app: "Lista que dice cuántos archivos hay; cada uno se lee con nombre, tamaño y tipo.",
      },
      soloApp: {
        web: "No existen en la web: no hay mantener ni hoja de compartir.",
        app: "Mantener para la hoja de acciones y compartir con la hoja del sistema.",
      },
      soloWeb: {
        web: "La rejilla de 3 columnas para documentos y las píldoras que se envuelven.",
        app: "No existen en la app: en 375 pt los documentos se leen mejor en filas.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Rejilla para lo que se reconoce por imagen y lista para el texto; mantener edita.", url: "https://developer.apple.com/design/human-interface-guidelines/collections" },
      { system: "Material 3", how: "Filas de dos líneas con icono delante y acción detrás.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "Fotos en rejilla con `columns`, `deletable` en cada una y `showFailed` para la que falló.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-uploader/index.en.md" },
    ],
  },

  "file-preview": {
    aspects: {
      medidas: {
        web: "`card` con `p-4` e icono de 24; `row` con `p-3` e icono de 20; tamaño y tipo en 10 px. La equis mide 16 o 28.",
        app: "Fila de 56 pt con icono de 24, nombre de 17 y detalle de 13. La equis mide 24 y se toca en 44.",
      },
      tocar: {
        web: "Solo la equis se pulsa. La tarjeta cambia de borde con el puntero encima.",
        app: "Una foto abre el visor de pantalla completa. Un documento abre la hoja de compartir.",
      },
      estados: {
        web: "Normal, encima, con error y desactivada.",
        app: "Normal, con error, desactivada y subiendo. No hay encima.",
      },
      disposicion: {
        web: "`card` en rejilla, `row` a lo ancho y `compact` como píldora de 12 px.",
        app: "`row` a lo ancho, `compact` en fila con scroll y `card` en rejilla: una foto la llena, un documento enseña nombre y peso.",
      },
      lector: {
        web: "El lector lee el texto suelto; el tipo sale en inglés (`image`, `pdf`).",
        app: "Se lee «Recibo.pdf, 1,2 MB, PDF». La equis dice «Quitar Recibo.pdf».",
      },
      soloApp: {
        web: "No existen en la web: el archivo no se abre desde la ficha.",
        app: "Abrir con el sistema, porque el teléfono ya sabe mostrar cada tipo.",
      },
      soloWeb: {
        web: "El borde de hover y el `title` con el nombre entero.",
        app: "No existen en la app: no hay puntero, y el nombre largo se lee al abrir el archivo.",
      },
    },
    references: [
      { system: "Apple", how: "Quick Look es la vista previa del sistema para documentos, imágenes y PDF.", url: "https://developer.apple.com/documentation/quicklook" },
      { system: "Expo", how: "`expo-sharing` abre la hoja de compartir con el archivo y ofrece abrirlo en otra app.", url: "https://docs.expo.dev/versions/latest/sdk/sharing/" },
      { system: "Material 3", how: "Fila con icono delante, dos líneas y la acción detrás.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "`onPreview` al tocar la miniatura y `deletable` para la equis.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-uploader/index.en.md" },
    ],
  },

  "file-upload": {
    aspects: {
      medidas: {
        web: "Botón `outline` de 40 px; filas de archivo con letra de 12 y equis de 20 px, sin toque de 44.",
        app: "Botón de 44 pt (48 dp en Android) con letra de 17. La lista es `AttachmentList`, con la equis tocable en 44.",
      },
      tocar: {
        web: "Clic abre el diálogo de archivos del navegador. Clic en la equis quita uno.",
        app: "Con `allowCamera`, una hoja con «Tomar foto» y «Elegir de Fotos». Si no, el selector directo.",
      },
      estados: {
        web: "Vacío, elegido, archivo con error y desactivado. No tiene subiendo.",
        app: "Vacío, elegido, rechazado con el motivo, lleno y desactivado. Una foto pesada se reduce sola. Cancelar no es error.",
      },
      disposicion: {
        web: "Botón de ancho justo (`w-fit`) y la lista de archivos debajo.",
        app: "El botón a lo ancho y la lista debajo, en una columna.",
      },
      lector: {
        web: "El `label` no está ligado al botón; el texto por defecto dice «Elegir archivo».",
        app: "El botón dice qué elige («Elegir foto del corte»). Cada archivo dice su nombre.",
      },
      soloApp: {
        web: "No existen en la web: el archivo llega como `File` y la cámara la decide `capture`.",
        app: "El selector del sistema, la hoja de cámara o galería y el archivo como `uri`.",
      },
      soloWeb: {
        web: "El `<input type=\"file\">` oculto con `accept`, que filtra en el diálogo del navegador.",
        app: "No existe en la app: `expo-image-picker` y `expo-document-picker` hacen ese papel.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pedir permiso solo cuando hace falta y en el momento en que se usa.", url: "https://developer.apple.com/design/human-interface-guidelines/privacy" },
      { system: "Android", how: "El selector de fotos es una hoja del sistema que da acceso solo a lo elegido.", url: "https://developer.android.com/training/data-storage/shared/photo-picker" },
      { system: "Expo", how: "Abrir la galería no pide permiso; la selección múltiple y el recorte se excluyen.", url: "https://docs.expo.dev/versions/latest/sdk/imagepicker/" },
      { system: "Ant Design Mobile", how: "`capture` abre la cámara y `maxCount` esconde el botón al llegar al tope.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-uploader/index.en.md" },
    ],
  },

  "image-cropper": {
    aspects: {
      medidas: {
        web: "Lienzo cuadrado a lo ancho con damero de 16 px y `rounded-xl`. Debajo, botones de icono y dos `Slider`.",
        app: "Lienzo cuadrado a lo ancho con `rounded-2xl`. Debajo, botones de icono de 44 pt y el porcentaje; sin `Slider`.",
      },
      tocar: {
        web: "Arrastrar o flechas mueven; rueda, pellizco, `+` y `-` acercan; dos botones giran 90°.",
        app: "Arrastrar mueve y pellizcar acerca. Los botones hacen lo mismo y giran 90°.",
      },
      estados: {
        web: "Editando, encajada entera y restablecida. La ventana suma aplicando y error.",
        app: "Editando, cargando la foto y restablecida. El botón de guardar suma aplicando y error.",
      },
      disposicion: {
        web: "Dentro de `ImageCropDialog`, con las vistas de 96, 48 y 32 px al lado o debajo.",
        app: "Dentro de la pantalla o de una hoja, con la vista final debajo.",
      },
      lector: {
        web: "El área tiene `aria-label` y una pista; el giro se anuncia con `aria-live`.",
        app: "El área tiene nombre y se ajusta con los botones, que dicen lo que hacen.",
      },
      soloApp: {
        web: "No existe en la web: ahí siempre es esta pieza.",
        app: "Para una foto suelta, `crop` en FileUpload abre el recorte del teléfono.",
      },
      soloWeb: {
        web: "«Encajar entera» con transparencia, giro fino y vistas en sus tamaños.",
        app: "No existen en la app: con el dedo basta mover, acercar y girar de 90 en 90.",
      },
    },
    references: [
      { system: "Expo", how: "`allowsEditing` muestra el recorte del sistema: en iOS siempre cuadrado, en Android con `aspect` y óvalo.", url: "https://docs.expo.dev/versions/latest/sdk/imagepicker/" },
      { system: "Expo", how: "`expo-image-manipulator` recorta, gira y comprime en el teléfono.", url: "https://docs.expo.dev/versions/latest/sdk/imagemanipulator/" },
      { system: "Android", how: "El selector es del sistema; el recorte viene después, del que lo pide.", url: "https://developer.android.com/training/data-storage/shared/photo-picker" },
      { system: "Apple HIG", how: "Las imágenes se dan con la resolución que pide cada pantalla.", url: "https://developer.apple.com/design/human-interface-guidelines/images" },
    ],
  },

  "import-csv-panel": {
    aspects: {
      medidas: {
        web: "`Card` con `p-6`, título de 18, zona de 160 px y tabla con letra de 12 y cabecera de 10.",
        app: "No lo pinta: solo un aviso de texto de 15 que manda a la web.",
      },
      tocar: {
        web: "Arrastrar el CSV o hacer clic en la zona; clic en la equis lo quita.",
        app: "No hay importación: el aviso «Importa desde la web» no se toca.",
      },
      estados: {
        web: "Sin archivo, cargando, validando, procesado, con error y sin vista previa.",
        app: "Solo el aviso. Los estados de carga y validación viven en la web.",
      },
      disposicion: {
        web: "Apilado en la tarjeta: zona o archivo, progreso, tabla y pie de acciones.",
        app: "El aviso va en la pantalla del módulo, donde la web tendría el botón de importar.",
      },
      lector: {
        web: "Encabezados `h3` y `h4`, y la tabla con sus `th`. La zona dice «Arrastra un archivo o haz clic para elegirlo».",
        app: "Lee el aviso como texto normal, sin rol propio.",
      },
      soloApp: {
        web: "No existe en la web: allí se importa en el sitio.",
        app: "El aviso que manda a la web, porque revisar columnas no cabe en 375 pt.",
      },
      soloWeb: {
        web: "Todo el flujo: zona, progreso, vista previa en tabla y acciones.",
        app: "No existe en la app: importar un CSV es trabajo de escritorio.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Usar el navegador de archivos del sistema salvo que haya un motivo fuerte.", url: "https://developer.apple.com/design/human-interface-guidelines/file-management" },
      { system: "Polaris", how: "Arrastrar o pulsar «Agregar archivo», y validar tipo y tamaño antes de soltar.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/drop-zone.mdx" },
      { system: "Material 3", how: "Barra determinada mientras se sabe cuánto va.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md" },
      { system: "Expo", how: "Selector de Archivos del sistema por tipo, si algún día se importa desde el teléfono.", url: "https://docs.expo.dev/versions/latest/sdk/document-picker/" },
    ],
  },

  "upload-progress": {
    aspects: {
      medidas: {
        web: "Título de 14, descripción de 12, icono de 16, porcentaje de 14 y barra de 8 px.",
        app: "Barra de 8 pt, título de 17, texto de 15 y porcentaje de 17 en cifras tabulares.",
      },
      tocar: {
        web: "No se pulsa: solo informa.",
        app: "No se toca. Con error, «Intentar de nuevo» va debajo y se toca en 44.",
      },
      estados: {
        web: "Quieto, validando, subiendo, éxito y error.",
        app: "Validando, subiendo, éxito, error y en pausa sin conexión. No hay quieto.",
      },
      disposicion: {
        web: "Bloque a lo ancho: texto e icono en fila y la barra debajo.",
        app: "A lo ancho, en la fila del archivo o debajo del botón de subir.",
      },
      lector: {
        web: "Todo el bloque es `progressbar`; el nombre por defecto es «Avance de la carga» y el final no se anuncia.",
        app: "`role=\"progressbar\"` con `accessibilityValue`; anuncia solo el final, no cada paso.",
      },
      soloApp: {
        web: "No existen en la web: no vibra ni sabe si hay conexión.",
        app: "Háptico `success` o `error` al terminar y la pausa sin conexión.",
      },
      soloWeb: {
        web: "`idle` con la barra vacía y el icono que gira.",
        app: "No existen en la app: la barra aparece al empezar la subida.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Determinada si se conoce la duración; si no, indeterminada.", url: "https://developer.apple.com/design/human-interface-guidelines/progress-indicators" },
      { system: "Material 3", how: "Lineal con pista; la gruesa mide 8 dp con radio de 4 dp.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md" },
      { system: "Ant Design Mobile", how: "Pista de 8 px y el porcentaje como texto opcional al lado.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/progress-bar/index.en.md" },
    ],
  },

  "upload-zone": {
    aspects: {
      medidas: {
        web: "Zona de 160 px de alto como mínimo, borde punteado de 2 px, `rounded-xl`, icono de 24 y texto de 14.",
        app: "No hay zona: el botón de 44 pt de `file-upload`, a lo ancho.",
      },
      tocar: {
        web: "Arrastrar y soltar, o clic, Intro y espacio para abrir el diálogo de archivos.",
        app: "Tocar abre el selector o la hoja «Tomar foto o elegir». No hay arrastrar.",
      },
      estados: {
        web: "Quieta, arrastrando encima, con error y desactivada.",
        app: "Los de `file-upload`: vacío, elegido, con error y subiendo. No hay arrastrando.",
      },
      disposicion: {
        web: "Bloque grande a lo ancho, con las píldoras de lo elegido debajo.",
        app: "El botón a lo ancho y la lista de archivos debajo.",
      },
      lector: {
        web: "`role=\"button\"` con `aria-label`; por debajo de 1024 px dice «Toca para elegir un archivo».",
        app: "El botón dice qué elige; no hay zona que anunciar.",
      },
      soloApp: {
        web: "No existe en la web: la cámara solo se abre si el `input` la pide.",
        app: "La cámara y el selector del sistema desde el mismo botón.",
      },
      soloWeb: {
        web: "Arrastrar y soltar, el barrido de hover y el estilo de IA.",
        app: "No existen en la app: en el teléfono no hay de dónde arrastrar un archivo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Siempre hay que dar otra forma de hacer lo que se arrastra.", url: "https://developer.apple.com/design/human-interface-guidelines/drag-and-drop" },
      { system: "Polaris", how: "Se arrastra o se pulsa «Agregar archivo» en cualquier punto de la zona.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/drop-zone.mdx" },
      { system: "Ant Design Mobile", how: "En móvil, un cuadro «+» que se toca, sin zona de soltar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-uploader/index.en.md" },
      { system: "Android", how: "En el teléfono, el camino es el selector de fotos del sistema.", url: "https://developer.android.com/training/data-storage/shared/photo-picker" },
    ],
  },

  "action-tile": {
    aspects: {
      medidas: {
        web: "Tarjeta `rounded-2xl` con `p-3`, título de 14, pista de 12 y flecha de 16.",
        app: "56 pt de alto como mínimo, título de 17, pista de 15, `rounded-2xl` y flecha de 16.",
      },
      tocar: {
        web: "Clic, Intro o espacio. Encima cambia el borde y la flecha se mueve un poco.",
        app: "Pulsado en el fondo en iOS y ripple en Android. Sin escala ni háptico.",
      },
      estados: {
        web: "Reposo, encima, foco y desactivado.",
        app: "Reposo, pulsado y desactivado. No hay encima: la flecha se queda quieta.",
      },
      disposicion: {
        web: "`row` en una columna, o `stacked` en rejilla de dos o tres.",
        app: "`row` a lo ancho, una debajo de otra; `stacked` en rejilla de dos columnas.",
      },
      lector: {
        web: "Es un `button` o un `a`; el nombre junta título y pista en una frase larga.",
        app: "Botón con el título como nombre y la pista como `accessibilityHint`.",
      },
      soloApp: {
        web: "No existe en la web: el pulsado es el `focus-visible` y el hover.",
        app: "El ripple de Android y `href` como enlace de Expo Router (`asChild`).",
      },
      soloWeb: {
        web: "El hover del borde, la flecha que se mueve y `type=\"submit\"`.",
        app: "No existen en la app: no hay puntero ni formularios HTML.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Zona de toque de 44 × 44 pt y estado pulsado visible.", url: "https://developer.apple.com/design/human-interface-guidelines/buttons" },
      { system: "Apple HIG", how: "La flecha a la derecha dice que la fila lleva a otro sitio.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Tarjeta pulsable con ripple; `outlined` con borde de 1 dp y radio medio.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md" },
      { system: "Polaris", how: "La tarjeta agrupa conceptos y tareas; la acción va en la cabecera, una sección o el pie.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx" },
    ],
  },
};
