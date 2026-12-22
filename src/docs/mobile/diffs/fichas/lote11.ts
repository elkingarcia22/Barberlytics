import type { PieceSpecs } from "../spec";

/** dual-date-range-picker, event-calendar, month-picker, period-navigator, period-selector, period-stepper, quarter-selector, range-slider, time-picker, attention-strip, empty-state. */
export const SPECS_LOTE11: PieceSpecs = {
  "dual-date-range-picker": {
    aspects: {
      medidas: {
        web: "Dos campos de 40 px con letra de 13 y `rounded-lg`. El panel tiene dos meses, `rounded-2xl`, y «Aplicar» es una píldora de 36.",
        app: "No existe en la app. Usa `date-range-picker`: un campo de 44 pt (48 dp en Android) que abre la hoja de atajos.",
      },
      tocar: {
        web: "Clic en «Inicio» o «Fin» abre el panel en ese paso. Pasar el puntero sobre un día pinta el rango provisional.",
        app: "Un toque en el campo abre la hoja. Un atajo cierra al elegir; «Desde» y «Hasta» abren el selector del sistema.",
      },
      estados: {
        web: "Vacío, paso «inicio», paso «fin», rango provisional al pasar el puntero, con error por campo y desactivado.",
        app: "Sin rango, con atajo, con rango propio, con error y desactivado. No hay rango provisional: el dedo no flota.",
      },
      disposicion: {
        web: "Los dos campos en dos columnas desde 640 px y el panel flotante debajo, con dos meses lado a lado.",
        app: "Un solo campo a lo ancho. La hoja apila atajos arriba y «Desde» y «Hasta» debajo, en una columna.",
      },
      lector: {
        web: "Cada campo es un `button` con `aria-label` «Inicio» o «Fin». Los días son los de `Calendar`, con su rejilla.",
        app: "El campo se lee «Periodo, 1 al 7 de diciembre, botón». Cada atajo es una fila con «seleccionado».",
      },
      soloApp: {
        web: "No existe en la web: los atajos van en `date-range-picker` o en `period-selector`.",
        app: "Los atajos en la misma hoja y el selector de fecha del sistema para cada extremo.",
      },
      soloWeb: {
        web: "Dos meses a la vez, el rango provisional al pasar el puntero y `autoCloseOnStartSelect`.",
        app: "No existen en la app: dos meses no caben en 375 pt y el hover no existe con el dedo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El selector compacto abre un modal y deja editar antes de confirmar; no cambia de pantalla.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Material 3", how: "El rango modal se elige tocando inicio y fin, con meses en scroll vertical.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Polaris", how: "En pantalla chica el rango se apila, los atajos pasan a un `Select` y queda un solo mes.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/patterns/date-picking/variants/date-range.mdx" },
      { system: "Ant Design Mobile", how: "`CalendarPicker` con `selectionMode=\"range\"` en una ventana de abajo y botón de confirmar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker/calendar-picker.en.md" },
    ],
  },

  "event-calendar": {
    aspects: {
      medidas: {
        web: "Cabecera con flechas de 28 px, «Hoy» de 28 y título de 16. Las celdas del mes miden 112 de alto y cada hora, 56.",
        app: "No existe en la app. La vista Agenda del calendario usa filas de 56 pt, letra de 17 y cabeceras de día de 15.",
      },
      tocar: {
        web: "Clic en un evento o en un hueco. Con teclado, flechas por la rejilla del mes e Intro para abrir el día.",
        app: "Tocar una fila abre la cita. Deslizar de lado cambia de día, como `period-stepper`.",
      },
      estados: {
        web: "Vista mes, semana o día, periodo vacío con `EmptyState`, «ver N más» en el día y la línea de ahora.",
        app: "Día con citas, día vacío, cargando con skeleton y sin conexión. No hay vista mes ni semana en el teléfono.",
      },
      disposicion: {
        web: "Rejilla de siete columnas en mes y semana, y columna de horas en día. Bajo 1024 px conviene la vista día.",
        app: "Una lista vertical agrupada por día, a lo ancho de la pantalla.",
      },
      lector: {
        web: "`section` con `aria-label`, rejilla `role=\"grid\"` y cada día dice cuántos eventos tiene. El periodo se anuncia con `aria-live`.",
        app: "Cada fila se lee «10:30, Corte, Juan Pérez, con Andrés». El cambio de día se anuncia en voz.",
      },
      soloApp: {
        web: "No existe en la web: la agenda en lista es `CalendarAgendaView`, una vista del módulo y no esta pieza.",
        app: "Deslizar de lado entre días y la lista continua por días, que cabe en 375 pt.",
      },
      soloWeb: {
        web: "Las vistas mes y semana, la navegación con flechas por la rejilla y `onSlotClick` en un hueco.",
        app: "No existen en la app: siete columnas no caben en el teléfono y la pieza no tiene uso en el producto.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El estilo en línea muestra un calendario; para una lista larga, mejor una lista o tabla.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Material 3", how: "En el teléfono los meses se recorren deslizando de lado, uno a la vez.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Ant Design Mobile", how: "El calendario móvil pinta información por día con `renderBottom`, no eventos con hora.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker/calendar-picker.en.md" },
      { system: "Polaris", how: "Teclado en el calendario: flechas entre días e Intro para elegir.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/date-picker.mdx" },
    ],
  },

  "month-picker": {
    aspects: {
      medidas: {
        web: "Campo de 40 px. El panel mide 256 de ancho, con flechas de año de 28 y meses de 36 en tres columnas, letra de 12.",
        app: "Campo de 44 pt (48 dp en Android). La hoja trae flechas de año de 44 y meses de 48 en tres columnas, letra de 17.",
      },
      tocar: {
        web: "Clic en el campo abre el panel; clic en un mes elige y cierra. Las flechas cambian de año.",
        app: "Un toque abre la hoja; tocar un mes elige, vibra «selección» y cierra. Deslizar abajo cierra sin cambiar.",
      },
      estados: {
        web: "Sin valor, con valor, abierto, años acotados con `minYear` y `maxYear`, con error y desactivado.",
        app: "Sin valor, con valor, años acotados, con error y desactivado. No hay foco visible: no hay teclado.",
      },
      disposicion: {
        web: "Campo en el formulario y panel flotante debajo, alineado al inicio.",
        app: "Campo en la columna del formulario. La hoja de abajo se ajusta al contenido: año arriba, rejilla de 3 × 4 debajo.",
      },
      lector: {
        web: "El campo tiene `role=\"combobox\"` y `aria-expanded`. Las flechas de año dicen «Año anterior» y «Año siguiente».",
        app: "Cada mes es un botón y el elegido dice «seleccionado». El año se anuncia al cambiarlo.",
      },
      soloApp: {
        web: "No existe en la web: el panel se cierra con Esc o con clic fuera.",
        app: "La hoja que se cierra deslizando y la vibración al elegir.",
      },
      soloWeb: {
        web: "`placeholder` y `className` para el campo, y el hover sobre cada mes.",
        app: "No existen en la app: el texto vacío lo pone el campo de Vaho y el estilo no se pasa por clase.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Mostrar el selector en contexto, abajo o en un popover, sin cambiar de vista.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Material 3", how: "El selector modal tiene una vista de años aparte; no trae un selector de mes solo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Expo UI", how: "El selector del sistema solo ofrece fecha, hora o las dos: no hay modo de mes.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/ui/drop-in-replacements/datetimepicker/" },
      { system: "Ant Design Mobile", how: "`DatePicker` con precisión `month`: ruedas de año y mes en una ventana de abajo.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/date-picker/date-picker-date-utils.ts" },
    ],
  },

  "period-navigator": {
    aspects: {
      medidas: {
        web: "Segmentado `sm` con letra de 11 y el `period-stepper` en chip con flechas de 28. Con dedo, cada parte llega a 44.",
        app: "Segmentado del sistema de 36 pt de alto, que se toca en 44. Debajo, el `period-stepper` con flechas de 44 y rótulo de 17.",
      },
      tocar: {
        web: "Clic en Día, Semana o Mes, o flechas del teclado dentro del segmentado. Las flechas del periodo dan un paso.",
        app: "Tocar un grano cambia la vista y vibra «selección». Deslizar de lado el contenido da un paso de periodo.",
      },
      estados: {
        web: "Grano elegido, periodo de hoy sin «Hoy», otro periodo con «Hoy» y avance frenado por `clampToToday`.",
        app: "Los mismos, más cargando el periodo con skeleton debajo. El deslizar rebota cuando el avance está frenado.",
      },
      disposicion: {
        web: "Una sola línea: grano, flechas y «Hoy». En un teléfono el periodo baja a una segunda línea.",
        app: "Siempre en dos filas a lo ancho: el segmentado arriba y el periodo con flechas debajo.",
      },
      lector: {
        web: "`role=\"group\"` con `aria-label`. El segmentado es un `radiogroup` y el periodo se anuncia con `aria-live`.",
        app: "El segmentado se lee «Semana, 2 de 3, seleccionado». Al cambiar de periodo se anuncia el nuevo.",
      },
      soloApp: {
        web: "No existe en la web: el paso se da solo con las flechas.",
        app: "Deslizar de lado el contenido para cambiar de periodo, con vibración en cada paso.",
      },
      soloWeb: {
        web: "Todo en una línea desde 640 px y `className` para colocarlo en la barra de filtros.",
        app: "No existen en la app: el ancho no da para una línea y la pieza no recibe clases.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El segmentado cambia entre vistas del mismo contenido; en iPhone, cinco partes como mucho.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Los botones segmentados pasan a grupo de botones conectados en M3 Expressive.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ToggleButtonGroup.md" },
      { system: "Fluent 2 iOS", how: "El segmentado llena su contenedor, nunca baja a dos líneas y elige una sola opción.", url: "https://fluent2.microsoft.design/components/ios/core/segmentedcontrol/usage" },
      { system: "Apple HIG", how: "Un gesto de atajo complementa al botón visible, no lo sustituye.", url: "https://developer.apple.com/design/human-interface-guidelines/gestures" },
    ],
  },

  "period-selector": {
    aspects: {
      medidas: {
        web: "Campo de 40 px de alto, a lo ancho. Las opciones son las de `Select`, con descripción de 10 px.",
        app: "No tiene pieza propia. Los atajos son filas de 56 pt en la hoja de `date-range-picker`, con letra de 17.",
      },
      tocar: {
        web: "Clic abre la lista; flechas, escribir para saltar e Intro para elegir.",
        app: "Tocar el campo abre la hoja de atajos; tocar un atajo elige, vibra «selección» y cierra.",
      },
      estados: {
        web: "Sin elegir, elegido, abierto, con error y desactivado. «Personalizado» no abre nada por sí solo.",
        app: "Sin elegir, atajo elegido y rango propio. «Personalizado» abre «Desde» y «Hasta» en la misma hoja.",
      },
      disposicion: {
        web: "Campo con su `label` encima, dentro de `DateFilterBar` o de un formulario.",
        app: "Un campo a lo ancho que abre la hoja de abajo con los atajos en una columna.",
      },
      lector: {
        web: "El `label` está unido al campo con `htmlFor` y el error se pinta en rojo debajo.",
        app: "El campo se lee «Periodo, Últimos 7 días, botón». El atajo elegido dice «seleccionado».",
      },
      soloApp: {
        web: "No existe en la web: elegir «Personalizado» no lleva a escoger las fechas.",
        app: "«Personalizado» lleva a las fechas sin salir de la hoja.",
      },
      soloWeb: {
        web: "La pieza suelta, con `placeholder`, `description` y una descripción por opción.",
        app: "No existen en la app: los atajos viven en `date-range-picker` o en un `select` de la ola C.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Para listas cortas, un botón desplegable; la rueda es para listas medianas y largas.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Material 3", how: "El rango modal de fechas es donde Material resuelve un periodo propio.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Polaris", how: "La lista de fechas: atajos en un popover, primero días sueltos y luego rangos de menor a mayor.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/patterns/date-picking/variants/date-list.mdx" },
      { system: "Polaris", how: "En pantalla chica, los atajos del rango pasan a un `Select` encima del calendario.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/patterns/date-picking/variants/date-range.mdx" },
    ],
  },

  "period-stepper": {
    aspects: {
      medidas: {
        web: "`chip`: flechas de 28 y rótulo de 14 en negrita. `toolbar`: flechas de 32 y «Hoy» de 32. Con dedo, todo llega a 44.",
        app: "Flechas de 44 pt (48 dp en Android), rótulo de 17 en negrita y «Hoy» de 36 que se toca en 44.",
      },
      tocar: {
        web: "Clic en las flechas da un paso. Con `picker`, clic en el periodo abre el calendario en un popover.",
        app: "Flechas, o deslizar de lado el contenido con umbral de 25 % del ancho. Vibra «selección» en cada paso.",
      },
      estados: {
        web: "Hoy sin «Hoy», otro día con «Hoy», avance frenado con la flecha apagada y con marca de festivo.",
        app: "Los mismos, más cargando el día con skeleton. El deslizar rebota si el avance está frenado.",
      },
      disposicion: {
        web: "Tres formas: `chip` en una barra, `toolbar` en la cabecera del calendario y `spread` a lo ancho.",
        app: "Una sola forma: a lo ancho, en la cabecera del contenido, con las flechas en los extremos.",
      },
      lector: {
        web: "Las flechas dicen su periodo. Sin `picker`, el rótulo tiene `aria-live`; con `picker`, el cambio no se anuncia.",
        app: "Las flechas dicen «Día siguiente». El rótulo es botón si hay `picker` y cada paso se anuncia en voz.",
      },
      soloApp: {
        web: "No existe en la web: el paso se da solo con clic en las flechas.",
        app: "`swipe`, activo por defecto. El gesto empieza a 24 pt del borde para no pisar el «atrás» del sistema.",
      },
      soloWeb: {
        web: "`variant` con tres formas y el calendario de `picker` en un popover.",
        app: "No existen en la app: hay una forma, y `picker` abre el selector de fecha del sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un gesto de atajo no sustituye al botón y no debe chocar con los del sistema.", url: "https://developer.apple.com/design/human-interface-guidelines/gestures" },
      { system: "Material 3", how: "En el selector modal, deslizar de lado pasa de mes: es el gesto de páginas hermanas.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md" },
      { system: "Android", how: "Todo lo que se toca mide al menos 48 × 48 dp.", url: "https://developer.android.com/guide/topics/ui/accessibility/apps" },
      { system: "Ant Design Mobile", how: "`CalendarPicker` expone `jumpToToday` para volver a hoy desde cualquier página.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker/calendar-picker.en.md" },
    ],
  },

  "quarter-selector": {
    aspects: {
      medidas: {
        web: "Campo de 40 px. El panel mide 224 de ancho, con flechas de año de 28 y cuatro botones de 40 en dos columnas.",
        app: "Campo de 44 pt (48 dp en Android). En la hoja, flechas de año de 44 y un segmentado de cuatro partes de 36.",
      },
      tocar: {
        web: "Clic en el campo abre el panel; clic en un trimestre elige y cierra.",
        app: "Un toque abre la hoja; tocar T1 a T4 elige, vibra «selección» y cierra.",
      },
      estados: {
        web: "Sin valor, con valor, abierto, años acotados, con error y desactivado.",
        app: "Sin valor, con valor, años acotados, con error y desactivado. No hay hover sobre cada trimestre.",
      },
      disposicion: {
        web: "Campo en el formulario y panel flotante con rejilla de 2 × 2.",
        app: "Campo en la columna del formulario. La hoja se ajusta al contenido: año arriba y los cuatro trimestres en una fila.",
      },
      lector: {
        web: "El campo tiene `role=\"combobox\"` y `aria-expanded`. Las flechas de año llevan su `aria-label`.",
        app: "El segmentado se lee «T2, 2 de 4, seleccionado». El año se anuncia al cambiarlo.",
      },
      soloApp: {
        web: "No existe en la web: el panel se cierra con Esc o con clic fuera.",
        app: "La hoja que se cierra deslizando y la vibración al elegir.",
      },
      soloWeb: {
        web: "`placeholder`, `className` y la rejilla de 2 × 2.",
        app: "No existen en la app: cuatro partes caben en una fila del segmentado y el estilo no se pasa por clase.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Segmentado para opciones muy relacionadas; en iPhone, cinco partes como mucho.", url: "https://developer.apple.com/design/human-interface-guidelines/segmented-controls" },
      { system: "Material 3", how: "Grupo de botones conectados con selección única, el reemplazo de los segmentados.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ToggleButtonGroup.md" },
      { system: "Ant Design Mobile", how: "`DatePicker` con precisión `quarter`: ruedas de año y trimestre.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/date-picker/date-picker-quarter-utils.ts" },
      { system: "Fluent 2 iOS", how: "El segmentado llena el ancho y nunca baja a dos líneas.", url: "https://fluent2.microsoft.design/components/ios/core/segmentedcontrol/usage" },
    ],
  },

  "range-slider": {
    aspects: {
      medidas: {
        web: "Pista de 6 px y pulgares de 16, con los valores en letra de 12. Con dedo, el pulgar no crece: se toca en 16.",
        app: "Pista de 6 pt y pulgares de 28 que se tocan en 44 (48 dp en Android). Valores de 15 y etiqueta de 17.",
      },
      tocar: {
        web: "Arrastrar un pulgar, o Tab hasta él y flechas. Inicio y Fin llevan al extremo.",
        app: "Arrastrar un pulgar, con vibración «selección» en cada paso. Tocar los valores abre dos `number-field`.",
      },
      estados: {
        web: "Reposo, encima con el pulgar crecido, foco con anillo, arrastrando, con error y desactivado.",
        app: "Reposo, arrastrando con el pulgar levantado, pulgares juntos, con error y desactivado. No hay encima ni foco visible.",
      },
      disposicion: {
        web: "Etiqueta y valores en una fila encima de la pista, a lo ancho del campo.",
        app: "Etiqueta arriba, la pista a lo ancho y los dos valores debajo, uno en cada extremo.",
      },
      lector: {
        web: "Cada pulgar es un `slider` con nombre propio: «Precio · mínimo» y «Precio · máximo».",
        app: "Cada pulgar es `adjustable`: se desliza arriba o abajo para cambiar. «Mínimo, 20 000» y «Máximo, 80 000».",
      },
      soloApp: {
        web: "No existe en la web: el valor se cambia con el teclado y no hay campos para escribirlo.",
        app: "`onValueCommit` al soltar, la vibración por paso y los dos `number-field` como alternativa al gesto.",
      },
      soloWeb: {
        web: "El hover que agranda el pulgar, el anillo de foco y `className`.",
        app: "No existen en la app: el dedo no flota y el foco lo pinta el lector del sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Para rangos amplios, acompaña el control con un campo de texto para el valor exacto.", url: "https://developer.apple.com/design/human-interface-guidelines/sliders" },
      { system: "Material 3", how: "`RangeSlider` de dos pulgares: pista de 16 dp, pulgar de 4 × 44 y toque mínimo de 48.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Slider.md" },
      { system: "Polaris", how: "El de dos pulgares va siempre con dos campos: los lectores móviles no lo soportan bien.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/range-slider.mdx" },
      { system: "Ant Design Mobile", how: "`range` para dos pulgares, `popover` con el valor al arrastrar y `onAfterChange` al soltar.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/slider/index.en.md" },
    ],
  },

  "time-picker": {
    aspects: {
      medidas: {
        web: "Campo de 40 px, letra de 16 bajo 1024 y de 13 encima. La lista mide 240 de alto; con dedo, cada hora llega a 44.",
        app: "Campo de 44 pt (48 dp en Android) con letra de 17. En la hoja, cada hora es una fila de 48 con cifras tabulares.",
      },
      tocar: {
        web: "Escribir la hora, o clic en el reloj para abrir la lista. Flechas para moverse e Intro para elegir.",
        app: "Un toque abre la hoja, ya situada en la hora actual. Tocar una hora elige, vibra «selección» y cierra.",
      },
      estados: {
        web: "Vacío, escrito, abierto, hora bloqueada tachada, fuera de `min` y `max`, sin horas y desactivado.",
        app: "Vacío, con hora, hora bloqueada apagada con su motivo, sin horas y desactivado. No hay texto a medio escribir.",
      },
      disposicion: {
        web: "Campo en el formulario y lista flotante debajo, del ancho del campo.",
        app: "Campo en la columna del formulario. La lista va en la hoja de abajo, a media altura.",
      },
      lector: {
        web: "`combobox` con `aria-activedescendant` sobre una `listbox`. Las horas bloqueadas llevan `aria-disabled`.",
        app: "El campo se lee «Apertura, 9:00, botón». Cada fila dice su hora y «no disponible» si está bloqueada.",
      },
      soloApp: {
        web: "No existe en la web: la lista se cierra con Esc o con clic fuera.",
        app: "La hoja situada en la hora actual y la vibración al elegir. El formato de 12 o 24 horas sigue al teléfono.",
      },
      soloWeb: {
        web: "Escribir la hora a mano, `size=\"sm\"` y `placeholder`.",
        app: "No existen en la app: sin teclado no se escribe la hora y el campo tiene una sola medida.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Menos detalle en los minutos: intervalos que dividan 60, como de 15 en 15.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Material 3", how: "Esfera o entrada con teclado; el formato de 12 o 24 horas sigue al sistema.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TimePicker.md" },
      { system: "Expo UI", how: "El selector del sistema en Expo no admite `minuteInterval` y en iOS siempre va en línea.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/ui/drop-in-replacements/datetimepicker/" },
      { system: "Ant Design Mobile", how: "Ruedas con precisión `minute` y `filter` para quitar las horas que no valen.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/date-picker/date-picker-date-utils.ts" },
    ],
  },

  "attention-strip": {
    aspects: {
      medidas: {
        web: "Franja de unos 52 px con `rounded-2xl`, disco de 32 y letra de 12,5 y 11. Cada motivo es un botón de 32 que no crece con dedo.",
        app: "Franja de 64 pt como mínimo, disco de 36 y letra de 15 y 13. Cada motivo es un chip de 36 que se toca en 44.",
      },
      tocar: {
        web: "Clic en un motivo filtra o lleva a la lista. Al pasar el puntero, un tooltip explica qué significa.",
        app: "Tocar un motivo filtra o hace `push` a la lista. Los motivos que no caben se ven deslizando la fila de lado.",
      },
      estados: {
        web: "Cinco tonos, motivo encendido con `active`, encima y foco con anillo.",
        app: "Cinco tonos, motivo encendido, pulsado y letra grande. No hay encima ni tooltip.",
      },
      disposicion: {
        web: "Una fila: cifra y detalle a la izquierda, motivos a la derecha. Si no cabe, los motivos bajan a otra línea.",
        app: "Dos filas a lo ancho: cifra y detalle arriba, motivos debajo en un scroll horizontal de una línea.",
      },
      lector: {
        web: "`role=\"group\"` con `aria-label`. Cada motivo es un botón con `aria-pressed`; el tono solo se ve en color.",
        app: "Cada motivo se lee «Sin confirmar, 4, botón». El `hint` va como pista y el tono se dice con palabra.",
      },
      soloApp: {
        web: "No existe en la web: la explicación de cada motivo vive en el tooltip.",
        app: "El `hint` como pista del lector, porque sin puntero no hay tooltip.",
      },
      soloWeb: {
        web: "El tooltip con `hint`, la flecha que se mueve al pasar el puntero y `className`.",
        app: "No existen en la app: el dedo no flota y la flecha queda quieta.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El estado se muestra de forma pasiva y no solo con color.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
      { system: "Material 3", how: "Chips de 32 dp con toque de 48; en una sola línea, el grupo va en scroll horizontal.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md" },
      { system: "Fluent 2 iOS", how: "La tarjeta de aviso va arriba del contenido, bajo la barra, y lleva una acción corta.", url: "https://fluent2.microsoft.design/components/ios/core/cardnudge/usage" },
      { system: "Polaris", how: "Lo crítico primero y con cómo se resuelve; en pantallas chicas el icono puede irse.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx" },
    ],
  },

  "empty-state": {
    aspects: {
      medidas: {
        web: "`default`: tarjeta punteada con 48 px de relleno, ilustración de 64, título de 18 y texto de 14. `filtered` e `inline` van en letra de 14.",
        app: "Icono en baldosa de 56 pt con `rounded-2xl`, título de 20 y texto de 15. Relleno de 24 a los lados y 40 arriba y abajo.",
      },
      tocar: {
        web: "Clic en la acción, que suele ser un `Button` o un `EmptyStateActionButton`.",
        app: "Un toque en la acción, un `Button` nativo de 44 pt. No hay gesto propio.",
      },
      estados: {
        web: "Tres variantes: pantalla vacía, filtros sin resultados y hueco en línea dentro de una tarjeta.",
        app: "Pantalla vacía hoy. Se suman `filtered`, sin icono y con «Quitar filtros», e `inline`, con línea punteada.",
      },
      disposicion: {
        web: "`default` ocupa la sección con su tarjeta. `inline` pone el texto y la acción en una fila.",
        app: "Centrado en el hueco que deja la lista, sin tarjeta alrededor: nada de caja dentro de caja.",
      },
      lector: {
        web: "El título es un `h3` y la ilustración lleva `aria-hidden`. Las otras variantes usan párrafos.",
        app: "El título tiene `role=\"heading\"` y el icono no se anuncia. Se lee título, frase y acción, en ese orden.",
      },
      soloApp: {
        web: "No existe en la web: el vacío siempre lleva su tarjeta o su línea punteada.",
        app: "Ocupar el hueco de la lista sin borde y la baldosa de icono en lugar del cristal.",
      },
      soloWeb: {
        web: "`iconTone` con la ilustración de cristal y el borde punteado de dos píxeles.",
        app: "No existen en la app: el cristal pesa en el teléfono y el borde sería caja dentro de caja.",
      },
    },
    references: [
      { system: "Apple HIG", how: "`ContentUnavailableView`: título con icono, descripción y acciones, también para búsquedas sin resultados.", url: "https://developer.apple.com/documentation/swiftui/contentunavailableview" },
      { system: "Ant Design Mobile", how: "`ErrorBlock` con imagen de 100 px, o de 200 a página completa, y estados vacío y sin conexión.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/error-block/index.en.md" },
      { system: "Polaris", how: "Una sola acción principal, con verbo y nombre; la ilustración es decorativa.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/empty-state.mdx" },
      { system: "Atlassian", how: "Ilustración opcional y fuera si no cabe; tono según el caso, de bienvenida o sin resultados.", url: "https://atlassian.design/components/empty-state/usage" },
    ],
  },
};
