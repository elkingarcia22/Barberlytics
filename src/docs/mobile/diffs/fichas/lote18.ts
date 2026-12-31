import type { PieceSpecs } from "../spec";

const HIG = "https://developer.apple.com/design/human-interface-guidelines";
const M3 = "https://github.com/material-components/material-components-android/blob/master/docs/components";
const ADM = "https://github.com/ant-design/ant-design-mobile/blob/master/src/components";

/** truncation-tooltip, day-strip, month-occupancy-grid, resource-day-grid, shift-week-compact, time-slot-groups, time-slot-picker, card-selection, checkbox-card-group, inline-list, option-tile. */
export const SPECS_LOTE18: PieceSpecs = {
  "truncation-tooltip": {
    aspects: {
      medidas: {
        web: "El globo mide hasta 320 px (`max-w-xs`), con letra de 12 y relleno de 12 × 6.",
        app: "No hay globo. `Text truncate` corta en una línea, o en dos con letra grande, y la fila crece en alto.",
      },
      tocar: {
        web: "Sale tras 300 ms de puntero encima o con el foco de teclado. Escape lo cierra; el dedo no lo abre.",
        app: "Tocar la fila abre su detalle, donde el texto va entero. No hay pulsación larga para leerlo.",
      },
      estados: {
        web: "Oculto, esperando y visible. No sale si la pieza ya tiene tooltip, `title` o es un campo.",
        app: "No tiene estados propios: el texto va cortado o entero según el espacio y la letra.",
      },
      disposicion: {
        web: "Globo flotante sobre el texto cortado, colocado con un ancla invisible.",
        app: "El texto se envuelve en dos o tres líneas, o se apila bajo lo secundario.",
      },
      lector: {
        web: "El ancla es `aria-hidden`; el lector ya lee el texto entero del DOM.",
        app: "Un `Text` con `numberOfLines` se sigue leyendo completo con VoiceOver y TalkBack.",
      },
      soloApp: {
        web: "No existe en la web: el recorte no cambia con el tamaño de letra del sistema.",
        app: "Con letra grande, el recorte pasa de una a dos líneas (`LARGE_TEXT_SCALE`).",
      },
      soloWeb: {
        web: "Todo el detector: medir el desbordamiento, vigilar el documento y `data-truncation-tooltip=\"off\"`.",
        app: "No existe en la app: sin puntero que se pose, no hay cuándo enseñarlo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Recorta lo mínimo con letra grande y no recortes en regiones con scroll sin una vista con el resto.", url: `${HIG}/typography` },
      { system: "Apple HIG", how: "Textos cortos en las filas; si hay mucho, el título en la fila y el resto en el detalle.", url: `${HIG}/lists-and-tables` },
      { system: "Material 3", how: "El tooltip simple es para botones de icono y en el teléfono sale con pulsación larga.", url: "https://developer.android.com/develop/ui/compose/components/tooltip" },
      { system: "Ant Design Mobile", how: "`Ellipsis` corta en `rows` líneas y se expande en su sitio, sin tooltip.", url: `${ADM}/ellipsis/index.en.md` },
      { system: "Polaris", how: "El tooltip no lleva información crítica y se usa poco.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/overlays/tooltip.mdx" },
    ],
  },

  "day-strip": {
    aspects: {
      medidas: {
        web: "Cada día mide 56 × 64 px, o 64 × 80 con `lg`, con `rounded-2xl`. El día corto va en 12 y el número en `xl`.",
        app: "Siempre 64 × 80 pt, con el día en 13 y el número en 22. Con letra grande el número llega a 28.",
      },
      tocar: {
        web: "Clic, flechas del teclado dentro del grupo y arrastre lateral con ratón, rueda o dedo.",
        app: "Tocar elige con háptico `selection`. La lista horizontal se ajusta día a día y centra el elegido al abrir.",
      },
      estados: {
        web: "Elegido, hoy, con punto, encima y foco. No tiene días cerrados.",
        app: "Elegido, hoy, con punto y cerrado (`isDayDisabled`), atenuado y sin respuesta. No hay «encima».",
      },
      disposicion: {
        web: "Una fila con scroll lateral sobre lo que cambia con el día, con 8 px entre días.",
        app: "Una fila a lo ancho de la pantalla, con 8 pt entre días y el scroll del sistema.",
      },
      lector: {
        web: "`radiogroup` «Elige el día» y cada día con su nombre largo. El punto no se anuncia.",
        app: "El mismo grupo; cada día dice su nombre, «con citas» si lleva punto y «seleccionado».",
      },
      soloApp: {
        web: "No existen en la web: el día cerrado se resuelve fuera y no hay háptico.",
        app: "Días cerrados, el háptico al elegir y el ajuste día a día al soltar.",
      },
      soloWeb: {
        web: "`size`, `className` y el arrastre con ratón (`useDragScroll`).",
        app: "No existen en la app: el tamaño es siempre el grande y el scroll lo da el sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Controles de 44 × 44 pt y unos 12 pt de aire entre los que tienen borde.", url: `${HIG}/accessibility` },
      { system: "Apple HIG", how: "La fila horizontal es una disposición esperada: tocar elige y deslizar recorre.", url: `${HIG}/collections` },
      { system: "Material 3", how: "Estilo propio para hoy y para el elegido; el mes cambia deslizando de lado.", url: `${M3}/DatePicker.md` },
      { system: "Ant Design Mobile", how: "`shouldDisableDate` apaga días y `renderBottom` pinta una marca bajo el número.", url: `${ADM}/calendar-picker-view/calendar-picker-view.en.md` },
    ],
  },

  "month-occupancy-grid": {
    aspects: {
      medidas: {
        web: "Celdas de 104 px de alto como mínimo, número en círculo de 24, porcentaje en 18 y barra de 6. Bajo 480 px mide unos 48 de ancho.",
        app: "Celdas de unos 48 × 56 pt con número en círculo de 28 y porcentaje en 13. Barra y conteo van en la franja.",
      },
      tocar: {
        web: "Clic en un día lleva a la vista Día. Los días de otro mes no responden.",
        app: "Tocar elige el día con háptico `selection` y abre su franja con «Ver el día». Deslizar de lado cambia de mes.",
      },
      estados: {
        web: "Sin jornada, lleno en naranja desde el 80 %, hoy, elegido, encima y fuera del mes.",
        app: "Sin jornada, lleno, hoy, elegido y cargando. Con letra grande se quita el porcentaje y la franja lo dice.",
      },
      disposicion: {
        web: "Rejilla de siete columnas y seis semanas que se ajusta a su contenedor.",
        app: "El mes arriba y la franja del día elegido debajo, a lo ancho, en una pantalla.",
      },
      lector: {
        web: "`role=\"grid\"` con encabezados y cada día con su frase, pero las flechas no recorren la rejilla.",
        app: "Cada día dice «martes, 15 de diciembre, 82 % ocupado, casi lleno, 12 citas». «Lleno» va con palabra.",
      },
      soloApp: {
        web: "No existen en la web: un toque salta directo a la vista Día.",
        app: "La franja del día con lo que no cupo y deslizar entre meses.",
      },
      soloWeb: {
        web: "Barra y conteo dentro de la celda, la marca con su tooltip y el hover.",
        app: "No existen en la app: a 48 pt de ancho no caben y no hay puntero.",
      },
    },
    references: [
      { system: "Apple", how: "En la vista Mes del Calendario, la lista muestra los eventos del día debajo del mes.", url: "https://support.apple.com/en-asia/guide/iphone/iphfd1054569/13.0/ios" },
      { system: "Apple HIG", how: "Blancos de 44 pt y el estado no solo con color.", url: `${HIG}/accessibility` },
      { system: "Material 3", how: "El mes se cambia deslizando de lado y hoy tiene estilo propio.", url: `${M3}/DatePicker.md` },
      { system: "Ant Design Mobile", how: "Un dato chico arriba y abajo del número con `renderTop` y `renderBottom`.", url: `${ADM}/calendar-picker-view/calendar-picker-view.en.md` },
    ],
  },

  "resource-day-grid": {
    aspects: {
      medidas: {
        web: "Columnas de 176 px por defecto y 96 como mínimo, horas de 72 a la izquierda y franjas de 56 (40 o 72).",
        app: "Una persona por página en el teléfono y de dos a cuatro en tableta. Horas en 60 pt, franjas de 56 y blanco de 44.",
      },
      tocar: {
        web: "Clic en un hueco agenda; arrastrar mueve o estira con el ratón; clic derecho abre el menú.",
        app: "Deslizar de lado pasa de día; la persona se elige en la tira. Mantener y soltar abre las acciones; mantener y mover arrastra, con háptico cada 15 minutos.",
      },
      estados: {
        web: "Sin jornada, ahora, pasado, enlazadas, propuesta, tarde, filtrada, arrastrando y destino rechazado.",
        app: "Los mismos, más sin conexión, que deja la rejilla de solo lectura y sin arrastre.",
      },
      disposicion: {
        web: "Rejilla con scroll en los dos ejes, cabecera de barberos y columna de horas fijas.",
        app: "Pantalla propia: tira de caras arriba, columna de horas y todos lado a lado (`presets`) o un barbero a lo ancho.",
      },
      lector: {
        web: "`section` con nombre y cada hueco como botón «agendar a las 4 con Emilio».",
        app: "Se recorre cita a cita por hora; cada hueco libre dice «Libre de 4:00 a 4:30 con Emilio, agendar».",
      },
      soloApp: {
        web: "No existen en la web: todas las columnas se ven a la vez y el menú sale con clic derecho.",
        app: "Páginas por persona, la tira de caras, «Mover» dentro de las acciones y los hápticos.",
      },
      soloWeb: {
        web: "Ensanchar columnas, flechas de scroll lateral, densidad a mano y mover a otra columna arrastrando.",
        app: "No existen en la app: el ancho lo da la pantalla, y ni la duración ni la persona se cambian arrastrando.",
      },
    },
    references: [
      { system: "Apple HIG", how: "No uses un gesto conocido para algo propio y avisa cuando un gesto no está disponible.", url: `${HIG}/gestures` },
      { system: "Apple HIG", how: "Menú contextual al mantener, con pocas acciones y todas también en la interfaz.", url: `${HIG}/context-menus` },
      { system: "Apple HIG", how: "Ancho compacto en iPhone y regular en iPad: diseña para los dos.", url: `${HIG}/layout` },
      { system: "Material 3", how: "La tarjeta tiene estado arrastrada con más elevación y se activa con pulsación larga.", url: `${M3}/Card.md` },
    ],
  },

  "shift-week-compact": {
    aspects: {
      medidas: {
        web: "Nombre en 96 px como máximo y siete cuadros de 32 px de alto con letra de 12 y `rounded-md`.",
        app: "Tira de días de 64 × 80 pt y una fila de 56 por persona. Foto de 40, nombre en 17 y horas en 15.",
      },
      tocar: {
        web: "Clic en un cuadro abre el turno de esa persona y ese día.",
        app: "Tocar un día cambia la lista con háptico `selection`. Tocar a una persona abre su turno.",
      },
      estados: {
        web: "Con turno, libre, cambiado ese día, hoy, cierre o festivo y persona no editable.",
        app: "Los mismos, más cargando. Lo cambiado se escribe bajo las horas. El cierre va como aviso sobre la lista.",
      },
      disposicion: {
        web: "La semana entera en una tabla angosta, pensada para un cajón.",
        app: "Tira de días arriba y la lista del día en una columna, en pantalla propia o en hoja grande.",
      },
      lector: {
        web: "Cada cuadro lleva la frase de `cellLabel`. El cierre solo está en el `title` del encabezado.",
        app: "Cada fila dice «Emilio Rojas, sábado, 19 de diciembre, 9:00 a. m. a 6:00 p. m.».",
      },
      soloApp: {
        web: "No existen en la web: la semana va completa y la foto es pequeña.",
        app: "La tira de días y la foto a tamaño de lista en cada fila.",
      },
      soloWeb: {
        web: "La semana de todos de un vistazo y el `title` en cada cuadro.",
        app: "No existen en la app: siete cuadros de 44 y un nombre no caben en 375 pt.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Controles de 44 × 44 pt; siete cuadros y un nombre no caben a ese tamaño.", url: `${HIG}/accessibility` },
      { system: "Apple HIG", how: "Con letra grande, menos columnas y el texto apilado.", url: `${HIG}/typography` },
      { system: "Material 3", how: "Filas de una a tres líneas con el blanco táctil como alto mínimo.", url: `${M3}/List.md` },
      { system: "Ant Design Mobile", how: "Siete columnas solo admiten un número por día.", url: `${ADM}/calendar-picker-view/calendar-picker-view.en.md` },
    ],
  },

  "time-slot-groups": {
    aspects: {
      medidas: {
        web: "Pastillas de 36 × 76 px, o 44 × 88 con `lg`, `rounded-full`, letra de 14 y 8 px de aire.",
        app: "Siempre 44 × 88 pt, con letra de 15 y 8 pt de aire. Con letra grande caben 3 o 2 por fila.",
      },
      tocar: {
        web: "Clic o Intro sobre la hora. La elegida no responde porque va con `disabled`.",
        app: "Tocar elige con háptico `selection`. Volver a tocar la elegida no hace nada.",
      },
      estados: {
        web: "Elegida con check, apagada, encima y foco. Una franja sin horas no se dibuja.",
        app: "Elegida con check, apagada y pulsada. No hay «encima»; el motivo de la apagada va al lector.",
      },
      disposicion: {
        web: "Una sección por franja con su título y las pastillas envueltas en filas.",
        app: "Igual por franjas, en una columna con scroll bajo la tira de días.",
      },
      lector: {
        web: "Cada franja es `section` con nombre; cada hora, un botón con `aria-pressed`.",
        app: "Cada hora es un radio que dice «10:30 a. m. con Emilio, seleccionado».",
      },
      soloApp: {
        web: "No existen en la web: no hay háptico ni motivo de la hora apagada.",
        app: "El háptico y el motivo de la hora apagada en la pista del lector.",
      },
      soloWeb: {
        web: "`size` para elegir el tamaño y el hover de cada pastilla.",
        app: "No existen en la app: el tamaño es siempre el del dedo y no hay puntero.",
      },
    },
    references: [
      { system: "Material 3", how: "Chip de 32 dp con blanco de 48 dp y grupo de selección única.", url: `${M3}/Chip.md` },
      { system: "Apple HIG", how: "44 × 44 pt y unos 12 pt de aire entre controles con borde.", url: `${HIG}/accessibility` },
      { system: "Apple HIG", how: "Menos precisión en los minutos: intervalos que dividen la hora.", url: `${HIG}/pickers` },
      { system: "Ant Design Mobile", how: "Opciones en rejilla con `columns` y marca de elegida.", url: `${ADM}/selector/index.en.md` },
    ],
  },

  "time-slot-picker": {
    aspects: {
      medidas: {
        web: "Flechas de 28 px, siete días por página y chips de unos 26 px con letra de 12. Con `lg`, unos 36 con letra de 14.",
        app: "Los días de `DayStrip` (64 × 80 pt) y las horas de `TimeSlotGroups` (44 × 88). Sin flechas de semana.",
      },
      tocar: {
        web: "Flechas para cambiar de semana, clic en el día y en la hora, y flechas del teclado en cada grupo.",
        app: "Deslizar la tira, tocar un día y tocar una hora, con háptico `selection` en cada toque.",
      },
      estados: {
        web: "Cargando con chips de carga, día sin horas (`emptyDay`), día cerrado y hora tachada.",
        app: "Los mismos. La hora ya elegida sigue a la vista aunque se ocupe.",
      },
      disposicion: {
        web: "El mes con flechas, la rejilla de siete días y las franjas debajo.",
        app: "La tira arriba a lo ancho y las franjas debajo, en una columna con scroll.",
      },
      lector: {
        web: "Dos `radiogroup` con nombre y `aria-busy` mientras carga. No anuncia cuántas horas hay.",
        app: "Al cambiar de día anuncia «12 horas libres», o que no hay ninguna.",
      },
      soloApp: {
        web: "No existen en la web: no se anuncia el número de horas ni hay modo sin conexión.",
        app: "El anuncio de las horas libres al cambiar de día.",
      },
      soloWeb: {
        web: "Páginas de siete días con flechas, `size` y `locale` propio.",
        app: "No existen en la app: la tira se desliza y el idioma es el de la app.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El selector va en contexto, cerca de lo que se edita.", url: `${HIG}/pickers` },
      { system: "Material 3", how: "Chips de 32 dp con blanco de 48 dp y selección única.", url: `${M3}/Chip.md` },
      { system: "Material 3", how: "Deslizar de lado cambia de mes; las flechas son la alternativa visible.", url: `${M3}/DatePicker.md` },
      { system: "Ant Design Mobile", how: "`shouldDisableDate` para los días que no se pueden elegir.", url: `${ADM}/calendar-picker-view/calendar-picker-view.en.md` },
    ],
  },

  "card-selection": {
    aspects: {
      medidas: {
        web: "Tarjeta con 20 px de relleno y `rounded-xl`, icono de 40, título en 14, descripción en 12 y etiqueta de 10.",
        app: "Filas de 56 pt mínimo y `rounded-xl`, título en 17, descripción en 15 y marca de 24 a la derecha.",
      },
      tocar: {
        web: "Clic en la tarjeta o espacio con el teclado.",
        app: "Toda la fila es el blanco, con háptico `selection` al tocar.",
      },
      estados: {
        web: "Elegida con check en la esquina, apagada, error, encima y foco.",
        app: "Elegida, apagada, error, pulsada y letra grande. No hay «encima».",
      },
      disposicion: {
        web: "Rejilla de una columna, dos desde `sm` y tres o cuatro desde `lg`. En una columna, la tarjeta va en fila.",
        app: "Una columna con 8 pt entre filas; `columns` se ignora bajo 600 pt de ancho.",
      },
      lector: {
        web: "Cada tarjeta es `role=\"radio\"`, pero el contenedor no es `radiogroup`.",
        app: "`radiogroup` con nombre y cada fila dice título, descripción y si está elegida.",
      },
      soloApp: {
        web: "No existen en la web: la foto va como icono y la múltiple es otra pieza.",
        app: "El háptico, `leading` para una foto y `mode=\"multiple\"`.",
      },
      soloWeb: {
        web: "`eyebrow`, `badge`, `columns` y el hover del icono.",
        app: "No existen en la app: la fila no tiene sitio para la etiqueta ni el antetítulo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En una lista de opciones, la fila se resalta y luego aparece la marca.", url: `${HIG}/lists-and-tables` },
      { system: "Material 3", how: "La tarjeta marcable lleva un icono de 24 dp arriba a la derecha.", url: `${M3}/Card.md` },
      { system: "Material 3", how: "El radio mide al menos el blanco táctil y lleva su texto al lado.", url: `${M3}/RadioButton.md` },
      { system: "Polaris", how: "Un título que dice qué elegir y opciones con nombres claros.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/choice-list.mdx" },
    ],
  },

  "checkbox-card-group": {
    aspects: {
      medidas: {
        web: "Las tarjetas de `CardSelection` con una casilla de 20 px en la esquina y dos columnas desde `sm`.",
        app: "Filas de 56 pt mínimo, título en 17, descripción en 15 y marca cuadrada de 24 al final.",
      },
      tocar: {
        web: "Clic en la tarjeta para marcar o desmarcar.",
        app: "Cada toque marca o desmarca, con háptico `selection`.",
      },
      estados: {
        web: "Marcada, sin marcar, apagada y error. La casilla vacía solo se ve con hover si hay icono.",
        app: "Marcada, sin marcar, apagada, error y pulsada. La casilla vacía se ve siempre.",
      },
      disposicion: {
        web: "Rejilla de una a cuatro columnas con 16 px de aire.",
        app: "Una columna con 8 pt entre filas, como `CardSelection`.",
      },
      lector: {
        web: "Hay un `Checkbox` invisible y un botón sin rol ni estado por tarjeta: el lector encuentra dos controles.",
        app: "Cada fila es un `checkbox` con su estado y el grupo tiene nombre.",
      },
      soloApp: {
        web: "No existe en la web: la casilla vacía depende del hover.",
        app: "La casilla vacía siempre visible y el háptico. Es `CardSelection` con `mode=\"multiple\"`.",
      },
      soloWeb: {
        web: "`columns`, `badge`, `eyebrow` y la casilla que aparece con hover.",
        app: "No existen en la app: no hay pieza aparte ni sitio para la etiqueta.",
      },
    },
    references: [
      { system: "Apple HIG", how: "iOS no tiene casilla y el estado se ve por algo más que el color.", url: `${HIG}/toggles` },
      { system: "Apple HIG", how: "La marca de elegido aparece en la fila tocada.", url: `${HIG}/lists-and-tables` },
      { system: "Material 3", how: "Marcada, sin marcar e indeterminada, con el blanco táctil como mínimo.", url: `${M3}/Checkbox.md` },
      { system: "Ant Design Mobile", how: "`CheckList` con `multiple`: la lista con marca sobre `List`.", url: `${ADM}/check-list/index.en.md` },
    ],
  },

  "inline-list": {
    aspects: {
      medidas: {
        web: "Caja `rounded-2xl` bajo su campo, cabecera con equis de 28 px y cuerpo de 416 px como máximo.",
        app: "Pantalla propia con el título en la cabecera, filas de 56 pt y buscador desde 11 opciones.",
      },
      tocar: {
        web: "Clic en una fila para elegir y en la equis para cerrar.",
        app: "Tocar elige y vuelve sola. En la múltiple, «Listo (3)» o el gesto de atrás.",
      },
      estados: {
        web: "Abierta, con buscador, con pie y lista larga con scroll propio.",
        app: "Con buscador, lista larga, cargando y sin coincidencias. No hay «abierta»: es una pantalla.",
      },
      disposicion: {
        web: "En su sitio, bajo el campo, dentro del panel o de la hoja de abajo.",
        app: "`push` en la pila a pantalla entera; vuelve al panel al elegir.",
      },
      lector: {
        web: "`section` con el título como nombre y la equis «Cerrar».",
        app: "La cabecera dice el título y cada fila «seleccionado». Atrás es el del sistema.",
      },
      soloApp: {
        web: "No existe en la web: cerrar es solo la equis.",
        app: "El gesto de atrás, que también guarda, y el háptico al elegir.",
      },
      soloWeb: {
        web: "La caja en su sitio, el pie con acciones y la equis.",
        app: "No existen en la app: la pantalla tiene cabecera y atrás.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Ajustes usa una jerarquía de listas para elegir opciones.", url: `${HIG}/lists-and-tables` },
      { system: "Apple HIG", how: "El selector va en contexto; con muchas opciones, mejor una lista.", url: `${HIG}/pickers` },
      { system: "Material 3", how: "Filas de una a tres líneas con el blanco táctil como alto mínimo.", url: `${M3}/List.md` },
      { system: "Ant Design Mobile", how: "Lista con marca para elegir una o varias.", url: `${ADM}/check-list/index.en.md` },
    ],
  },

  "option-tile": {
    aspects: {
      medidas: {
        web: "Unos 58 px de alto con 12 de relleno, icono de 34, título en 14, descripción en 12 y radio de 16.",
        app: "56 pt mínimo, o 48 con `size=\"sm\"`, título en 17, descripción en 15 y marca de 24.",
      },
      tocar: {
        web: "Clic en la fila o espacio con el teclado.",
        app: "Toda la fila es el blanco, con háptico `selection`.",
      },
      estados: {
        web: "Elegida, apagada, compacta, encima y foco.",
        app: "Elegida, apagada, compacta y pulsada. No hay «encima».",
      },
      disposicion: {
        web: "En fila, o `stacked` con el icono arriba para poner pocas lado a lado.",
        app: "Siempre en fila, apiladas en una columna con 8 pt de aire.",
      },
      lector: {
        web: "`role=\"radio\"` con `aria-checked`; el `radiogroup` lo pone quien la contiene.",
        app: "Radio con título y descripción en el nombre; el grupo lo pone `CardSelection`.",
      },
      soloApp: {
        web: "No existe en la web: título y descripción se cortan en una línea.",
        app: "El háptico y que la descripción se envuelve en vez de cortarse.",
      },
      soloWeb: {
        web: "`layout=\"stacked\"`, la etiqueta (`badge`) y el hover del icono.",
        app: "No existen en la app: en una columna no hace falta la forma apilada.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Textos cortos en la fila y la marca tras tocar.", url: `${HIG}/lists-and-tables` },
      { system: "Apple HIG", how: "44 × 44 pt por control y aire entre ellos.", url: `${HIG}/accessibility` },
      { system: "Material 3", how: "El radio lleva su texto al lado y mide al menos el blanco táctil.", url: `${M3}/RadioButton.md` },
      { system: "Ant Design Mobile", how: "Opciones con marca en rejilla; `columns` decide cuántas por fila.", url: `${ADM}/selector/index.en.md` },
    ],
  },
};
