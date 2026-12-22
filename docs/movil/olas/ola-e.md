# Ola E · Fechas y agenda — investigación

21 dic 2026. Cubre las 17 piezas de la ola E de `docs/movil/MATRIZ.md`: los selectores de fecha y hora,
las barras para moverse en el tiempo, la tira de días y las franjas de la reserva, y la agenda del día
por barbero. Es la ola más difícil del producto: la agenda es lo que recepción y los barberos miran
todo el día, de pie y con una mano. Cada decisión vale para los dos alcances: la app nativa (Expo SDK
58) y la web por debajo de 1024 px.

**Fuentes.** Apple HIG (Pickers, Gestures, Segmented controls), leída desde su JSON público. Material 3
leída en la documentación de Material Components para Android (`DatePicker.md`, `TimePicker.md`), que
copia el texto de m3.material.io. Los nombres de props de Expo UI se comprobaron en los tipos
instalados (`apps/mobile/node_modules/@expo/ui`, 58.2.0): `swift-ui/DatePicker`,
`swift-ui/modifiers/datePickerStyle`, `jetpack-compose/DatePicker`. El «uso real» sale de buscar
`<Pieza` en `src/features` y `src/app` (sin pruebas ni doc); entre paréntesis, los usos dentro de otras
piezas de `src/components`.

**Referentes de terceros.** Igual que en la ola A: no pude abrir Fresha, Booksy, Square Appointments
ni Vagaro en un teléfono. No afirmo nada de ellas. Cito solo apps de Apple descritas por la HIG o cuyo
comportamiento es público (Calendario, Recordatorios, Reloj). Las capturas del sector quedan como tarea
antes de aprobar `resource-day-grid`.

**Qué hay instalado.** La app ya tiene lo necesario para esta ola; no hace falta ningún paquete nuevo:

| Necesidad | iOS | Android | Notas |
|---|---|---|---|
| Una fecha | `DatePicker` de `@expo/ui/swift-ui` con `datePickerStyle("compact" \| "graphical" \| "wheel")` | `DatePickerDialog` (modal) o `DateTimePicker` (en línea) de `@expo/ui/jetpack-compose` | iOS acepta `range: { start, end }`; Android, `selectableDates` |
| Una hora | El mismo `DatePicker` con `displayedComponents={["hourAndMinute"]}` | `TimePickerDialog` (esfera o teclado, `is24Hour`) | **Ninguno de los dos acepta un paso de minutos** (ver riesgos) |
| Un rango | No hay rango nativo en Expo UI | `DateRangePickerDialog` de Material | En iOS: dos filas «Desde» y «Hasta» |
| Gestos | `react-native-gesture-handler` 3.3 y Reanimated 4.7 | — | Para el arrastre de citas y el deslizar entre barberos |
| Fechas | `date-fns` 4.4 (el mismo de la web) | — | `periodRange`, `scheduleUtils` y `dateUtils` se comparten |

---

## Decisiones de la ola

1. **Fecha y hora son las del sistema.** Ya estaba decidido (`DECISIONES.md`). En iOS, el estilo
   compacto: una fila que muestra el valor y abre el calendario o la rueda del sistema. En Android, el
   diálogo de Material. La pieza de Vaho solo pone la etiqueta, la ayuda y el error (el `Field`).
   [HIG · Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers) ·
   [M3 · Date pickers](https://m3.material.io/components/date-pickers/overview)
2. **Un rango no es un calendario a pantalla completa.** En el producto, los rangos son filtros de
   informes (Fidelización, Clientes, ausencias). Se resuelven con una hoja: los atajos arriba
   («Este mes», «Últimos 90 días») y, debajo, «Desde» y «Hasta» con el selector del sistema. En
   Android, «Elegir fechas» abre el rango nativo de Material. Corrige la nota de la matriz.
3. **Moverse en el tiempo es deslizar y una flecha.** `PeriodStepper` y `PeriodNavigator` son una sola
   pieza en el teléfono: el periodo en el centro, flechas a los lados y deslizar de lado sobre el
   contenido. El grano (día, semana, mes) va en un control segmentado. Deslizar siempre tiene la flecha
   como alternativa visible.
4. **La agenda del día es una columna por página.** En un iPhone caben, como mucho, una columna de
   barbero y la de horas. `ResourceDayGrid` pasa a una página por barbero con deslizar de lado, y una
   tira de caras arriba para saltar a otro. En iPad y en tabletas Android, dos a cuatro columnas a la
   vez, como en la web.
5. **Mover una cita pide pulsación larga.** Con el dedo, arrastrar en vertical es hacer scroll. La
   tarjeta se levanta tras una pulsación larga (háptico `press`), se mueve por franjas (`selection` en
   cada paso) y al soltar dice `success` o `error`. Siempre hay alternativa: «Reagendar» en el panel de
   la cita.
6. **La hoja de la cita sigue tapando la agenda en el teléfono.** Era la pregunta pendiente de la ola A.
   Recomiendo mantenerlo: el panel de la cita es una pantalla de la pila (ola A). Para mirar sin abrir,
   la pulsación larga sobre la tarjeta muestra el menú contextual con vista previa (`row-context-menu`,
   ola D). En iPad, el panel va al lado de la agenda (ver riesgos).
7. **Nada de hover ni de clic derecho.** El menú de clic derecho de la tarjeta (`eventActions`) pasa al
   menú contextual del sistema por pulsación larga. El menú del nombre del barbero
   (`resourceActions`) pasa a un «⋯» en la tira de caras.
8. **Las piezas de la reserva ya son del dedo.** `DayStrip`, `TimeSlotGroups` y `TimeSlotPicker` se
   portan igual, con hápticos y blancos de 44 pt / 48 dp. Son las mismas en la plataforma y en la
   reserva del cliente.
9. **Seis piezas sin uso no se construyen ahora.** `date-filter-bar`, `event-calendar`, `month-picker`,
   `period-selector`, `quarter-selector` y `calendar` no tienen ningún `<Pieza` en `src/features` ni en
   `src/app`. Queda su ficha móvil escrita; se construyen cuando una pantalla las pida. Abajo, la
   propuesta de clase de cada una.
10. **La web en pantalla chica copia la forma, no la técnica.** Fecha: `<input type="date">` (abre el
    selector del teléfono). Hora: el `TimePicker` de hoy con su lista en la hoja inferior (no
    `<input type="time">`: su ficha lo prohíbe). Agenda: columnas con `scroll-snap` a todo el ancho y
    la misma tira de caras. Sin nuevas dependencias.

### Propuesta de cambios en la matriz

| Pieza | Hoy | Propongo | Por qué |
|---|---|---|---|
| `date-range-picker` | Transforma, L, «calendario a pantalla completa» | Transforma, **M**, «hoja con atajos y Desde/Hasta del sistema; Android, rango de Material» | Los usos son filtros con atajos; Android trae el rango nativo; iOS no lo necesita |
| `calendar` | Transforma, M | **Se absorbe** (esfuerzo 0 en la app) | Cero usos directos; en la app lo dibuja el sistema dentro de `date-picker` |
| `event-calendar` | Transforma, L | **Solo web** | Cero usos; la agenda del producto es `resource-day-grid` y la vista Agenda (`CalendarAgendaView`) |
| `date-filter-bar` | Transforma, M | **Se absorbe** en `date-range-picker` | Cero usos; `DateRangePicker` ya trae `presets`; un solo chip resuelve los tres modos |
| `period-selector` | Transforma, S | **Se absorbe** en `date-range-picker` (atajos) o en el `select` de la ola C | Cero usos fuera de `DateFilterBar` |
| `month-picker` | Transforma, S | Transforma, S, **sin construir** | Cero usos; ficha escrita |
| `quarter-selector` | Igual, S | Igual, S, **sin construir** | Cero usos; ficha escrita |
| `period-stepper` | Igual, S | **Transforma**, M; absorbe a `period-navigator` | En el teléfono son la misma barra; deslizar no es «igual» |
| `period-navigator` | Transforma, M | Transforma, **S** (es `period-stepper` + segmentado) | Ver arriba |
| `resource-day-grid` | Transforma, L | Igual clase y esfuerzo; **se parte en dos**: lectura (M) y arrastre (M) | El arrastre necesita gestos propios y puede llegar después |
| `time-picker` | Nativa, M, web «input time o TimePicker en hoja» | Nativa, M, web **«TimePicker de hoy con su lista en la hoja inferior»** | Su ficha dice «No vuelvas a `<input type="time">`» |

---

## Elegir una fecha o una hora

### date-picker · DatePicker

- **Uso real hoy:** 6 archivos, 8 usos (más 1 dentro de `DateFilterBar`). Lista de espera, venta sin
  cita, bloqueos de agenda, cierres y planes de horario del equipo, campañas.
- **Tarea en el teléfono:** recepción pone el día de un bloqueo o de la lista de espera. El dueño fija
  desde cuándo vale un horario nuevo o un cierre de la sucursal.
- **Qué dicen:** Apple: el estilo compacto es «un botón que muestra el valor y abre una vista modal»,
  para cuando falta espacio; el estilo en línea es un calendario; las ruedas admiten teclado. Los
  valores y su orden dependen de la región del teléfono.
  [HIG · Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers). Material:
  selector modal para una fecha elegida mirando el calendario; entrada modal para quien ya sabe la
  fecha y la escribe; el título se lee al abrir, así que debe nombrar la tarea.
  [M3 · Date pickers](https://m3.material.io/components/date-pickers/overview) ·
  [MDC DatePicker](https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md)
- **Referentes:** Calendario de Apple, al crear un evento: filas «Empieza» y «Termina» con el
  selector compacto. Sector: sin verificar.
- **Clase:** nativa del sistema. Confirmada.
- **API móvil:** se mantienen `value`, `onChange`, `label`, `description`, `error`, `minDate`,
  `maxDate`, `disabled`. Se van `placeholder` (el sistema siempre muestra un valor: sin valor, la fila
  dice «Elegir» como botón), `locale` (manda el idioma de la app; el orden lo pone el teléfono) y
  `className`. Nuevo: `title` del diálogo en Android.

```ts
interface DatePickerProps {
  value: Date | null;
  onChange: (date: Date | undefined) => void;
  label: string;              // obligatorio: es el nombre de la fila y del diálogo
  description?: string;
  error?: string;
  minDate?: Date;             // iOS: range.start · Android: selectableDates.start
  maxDate?: Date;
  disabled?: boolean;
  clearable?: boolean;        // nuevo: «Quitar fecha» cuando el dato es opcional
  dialogTitle?: string;       // Android: el título que lee TalkBack («Elige el día del bloqueo»)
}
```

- **Estados:** sin valor (fila con «Elegir»), con error (texto bajo la fila y borde destructivo),
  deshabilitado (atenuado), fecha fuera de rango que llega por props (se muestra vacía, como hoy),
  letra grande (la fila crece; la etiqueta pasa arriba del valor), oscuro (lo pinta el sistema), iPad
  (el compacto abre un globo).
- **Accesibilidad:** la fila se anuncia «Fecha del bloqueo, 23 de diciembre, botón». El calendario del
  sistema ya es accesible en los dos. Blanco táctil de 44 pt / 48 dp.
- **Tacto:** tocar abre. Sin háptico propio; el sistema ya vibra en las ruedas.
- **iOS vs Android:** iOS: `DatePicker` con `datePickerStyle("compact")` y el color primario del tema
  (`tint`). Android: una fila de Vaho que abre `DatePickerDialog` con `color` del tema,
  `confirmButtonLabel` y `dismissButtonLabel` de Vaho («Listo», «Cancelar»).
- **Web en pantalla chica:** `<input type="date">` con `min` y `max`; el navegador abre el selector
  del teléfono. Lo envuelve el mismo `Field`. El valor se escribe con el formato de Vaho al lado.
- **Preguntas abiertas:** ¿se acepta que el orden día/mes lo ponga el teléfono y no la app? Es lo que
  pide Apple.

### time-picker · TimePicker

- **Uso real hoy:** 9 archivos, 11 usos. Horario de la sucursal, ajustes del negocio, lista de espera,
  venta sin cita, bloqueos, horario fijo y turnos del equipo, cierres, campañas.
- **Tarea en el teléfono:** el dueño cambia la hora de apertura de un sábado. Recepción pone de 2 a 3
  un bloqueo del barbero.
- **Qué dicen:** Apple: hora con ruedas; dar menos detalle en los minutos («intervalos que dividan
  60, como de 15 en 15»).
  [HIG · Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers). Material:
  esfera (para alarmas y eventos) o entrada con teclado, siempre a un toque; el formato de 12 o 24 horas
  sigue al teléfono.
  [M3 · Time pickers](https://m3.material.io/components/time-pickers/overview) ·
  [MDC TimePicker](https://github.com/material-components/material-components-android/blob/master/docs/components/TimePicker.md)
- **Referentes:** Reloj de Apple, al crear una alarma (ruedas). Sector: sin verificar.
- **Clase:** nativa del sistema. Confirmada, con una limitación seria: los selectores de Expo UI no
  admiten paso de minutos ni horas deshabilitadas.
- **API móvil:** se mantienen `value` («HH:mm»), `onChange`, `min`, `max`, `clearable`, `disabled`.
  Cambian: `step` ya no ordena una lista; **redondea** al soltar (9:10 con paso 15 → 9:15) y lo
  dice debajo. `isTimeDisabled` se valida al elegir: si la hora no vale, la fila muestra el error y
  vibra `error`. Se van `size`, `placeholder` y `className`.

```ts
interface TimePickerProps {
  value: string | null;       // «HH:mm», 24 h por dentro
  onChange: (value: string) => void;
  label: string;
  step?: number;              // redondea al elegir; por defecto 15 en la app (30 en web)
  min?: string;
  max?: string;
  isTimeDisabled?: (value: string) => string | null; // cambia: devuelve el motivo, no un booleano
  clearable?: boolean;
  disabled?: boolean;
  error?: string;
}
```

- **Estados:** sin hora («Elegir»), redondeada (línea de ayuda «Se ajustó a 9:15»), hora que no vale
  (error con el motivo), fuera de `min`/`max` (iOS no deja girar fuera de `range`; Android la valida
  al confirmar), 12 o 24 horas (el teléfono), letra grande, oscuro.
- **Accesibilidad:** la fila se anuncia con la hora en palabras del idioma («nueve y media de la
  mañana»). El error se anuncia al aparecer.
- **Tacto:** el sistema. `error` si la hora elegida no vale.
- **iOS vs Android:** iOS: `DatePicker` con `displayedComponents={["hourAndMinute"]}`, compacto.
  Android: fila de Vaho que abre `TimePickerDialog` (`is24Hour` del teléfono, `showVariantToggle` para
  pasar a teclado).
- **Web en pantalla chica:** el `TimePicker` de hoy (escribir o elegir de la lista) con la lista en la
  hoja inferior. Así se conservan `step` e `isTimeDisabled`. Cambia la nota de la matriz.
- **Preguntas abiertas:** ¿se acepta redondear en vez de una lista de 15 en 15? Si no, la alternativa
  es `@react-native-community/datetimepicker`, que viene en Expo Go y tiene `minuteInterval` en iOS
  ([repo](https://github.com/react-native-datetimepicker/datetimepicker)); en Android hay que
  comprobarlo. Sería una dependencia más para una sola prop.

### calendar · Calendar

- **Uso real hoy:** ninguno directo. Está dentro de 4 piezas: `DatePicker`, `DateRangePicker`,
  `PeriodStepper` y `DualDateRangePicker`.
- **Tarea en el teléfono:** ninguna propia: es el mes que se ve al elegir.
- **Qué dicen:** Apple: el estilo en línea de la fecha es un calendario (`graphical`).
  [HIG · Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)
- **Referentes:** —
- **Clase:** **corrijo:** de «se transforma» a **se absorbe**. En la app el mes lo dibuja el sistema
  (`datePickerStyle("graphical")` en iOS, `DateTimePicker` en línea en Android). Esfuerzo 0.
- **API móvil:** ninguna propia. Si una pantalla necesita el mes en línea (saltar a una fecha desde la
  agenda), usa `DatePicker` con `inline`.
- **Estados / Accesibilidad / Tacto / iOS vs Android:** los del sistema.
- **Web en pantalla chica:** el `Calendar` de hoy, con celdas de 44 px cuando hay dedo
  (`pointer: coarse`), dentro de la hoja inferior.
- **Preguntas abiertas:** ninguna.

### date-range-picker · DateRangePicker

- **Uso real hoy:** 6 archivos, 6 usos (más 1 en `DateFilterBar`). Ausencias del equipo, filtro del
  resumen de Fidelización, filtros de Seguimiento, Retención, visitas y métricas de la ficha del
  cliente. Casi todos con `presets`.
- **Tarea en el teléfono:** el dueño mira la retención de los últimos 90 días. Recepción pone las
  vacaciones de un barbero del 2 al 9.
- **Qué dicen:** Material: el selector modal admite rangos, «para reservar un vuelo o un hotel»; en el
  rango se tocan inicio y fin y los meses bajan en vertical.
  [M3 · Date pickers](https://m3.material.io/components/date-pickers/overview). Apple no tiene
  selector de rango: Calendario usa dos filas con el selector compacto.
  [HIG · Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)
- **Referentes:** Calendario de Apple (Empieza / Termina). Sector: sin verificar.
- **Clase:** se transforma. Confirmada. **Ajusto** la forma y el esfuerzo (de L a M): no es un
  calendario a pantalla completa propio.
- **API móvil:** se mantienen `value`, `onChange`, `minDate`, `maxDate`, `presets`, `preset`,
  `onPresetChange`, `presetsLabel`, `label`, `description`, `error`, `disabled`. Se van `size`,
  `locale`, `placeholder` y `className`.

```ts
interface DateRangePickerProps {
  value: { from?: Date; to?: Date } | null;
  onChange: (range: { from?: Date; to?: Date } | undefined) => void;
  label: string;                 // el chip dice el atajo o «2 – 9 dic»
  presets?: readonly { id: string; label: string }[];
  preset?: string | null;
  onPresetChange?: (id: string) => void;
  minDate?: Date;
  maxDate?: Date;
  error?: string;
  disabled?: boolean;
  variant?: "chip" | "field";    // nuevo: «chip» en la cabecera de un filtro, «field» en un formulario
}
```

- **Estados:** atajo puesto (el chip dice «Últimos 90 días»), rango a mano («2 – 9 dic»), fin antes
  que inicio (el sistema no lo deja en Android; en iOS, «Hasta» se limita con `range.start = from`),
  sin rango, error, letra grande (la hoja pasa a «full»), oscuro.
- **Accesibilidad:** los atajos son una lista de opciones con «seleccionada». «Desde» y «Hasta» son
  dos filas con su nombre. Al cerrar, el chip se anuncia con el rango completo («del 2 al 9 de
  diciembre»).
- **Tacto:** tocar el chip abre la hoja «fit»; elegir un atajo la cierra con `selection`.
- **iOS vs Android:** iOS: hoja con la lista de atajos y dos `DatePicker` compactos. Android: la misma
  hoja; «Elegir fechas» abre `DateRangePickerDialog` (Material, con `selectableDates`).
- **Web en pantalla chica:** el `DateRangePicker` de hoy en la hoja inferior: los atajos arriba (ya lo
  hace «arriba en móvil») y un solo mes, no dos.
- **Preguntas abiertas:** ¿Android usa su rango nativo (distinto de iOS) o las dos filas como iOS, por
  igualdad? Recomiendo el nativo: es lo que la gente de Android conoce.

### month-picker · MonthPicker

- **Uso real hoy:** ninguno.
- **Tarea en el teléfono:** elegir el mes de una nómina o de un cierre.
- **Qué dicen:** Apple no tiene selector de mes; una rueda de dos columnas es lo que más se le parece.
  Material tampoco.
- **Referentes:** —
- **Clase:** se transforma. Confirmada, **sin construir** hasta que una pantalla lo pida. Hoy la nómina
  usa `PeriodNavigator` con grano «mes».
- **API móvil:** `value` (`{ year, month }`), `onChange`, `minYear`, `maxYear`, `label`, `error`.
  Forma: una fila que abre una hoja «fit» con una rejilla de 12 meses (3 × 4) y el año arriba con
  flechas. Es lo mismo que la web y cabe a 375 px.
- **Estados:** sin valor, error, años acotados.
- **Accesibilidad:** cada mes es un botón con «seleccionado».
- **Tacto:** `selection` al elegir.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** el `MonthPicker` de hoy en la hoja inferior.
- **Preguntas abiertas:** ninguna.

### quarter-selector · QuarterSelector

- **Uso real hoy:** ninguno.
- **Tarea en el teléfono:** elegir el trimestre de un objetivo.
- **Qué dicen:** —
- **Referentes:** —
- **Clase:** igual. Confirmada, **sin construir**.
- **API móvil:** la de la web sin `className` ni `placeholder`. Cuatro botones en un control
  segmentado (`segmented-control`) y el año con flechas.
- **Estados / Accesibilidad / Tacto:** los del segmentado (ola A).
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se retira? Barberlytics no trabaja por trimestres hoy.

---

## Moverse en el tiempo

### period-stepper · PeriodStepper

- **Uso real hoy:** 3 archivos (la barra del calendario, el cajón de cobros y el de horario de
  trabajo) y dentro de `PeriodNavigator`.
- **Tarea en el teléfono:** recepción pasa a mañana para ver quién viene. El barbero vuelve a hoy.
- **Qué dicen:** Apple: los gestos tienen que tener alternativa visible y no chocar con los del
  sistema (el borde izquierdo es «atrás»).
  [HIG · Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures). Material:
  deslizar entre páginas hermanas es su gesto de pestañas.
  [M3 · Tabs](https://m3.material.io/components/tabs/overview)
- **Referentes:** Calendario de Apple: deslizar de lado cambia de día; «Hoy» abajo. Sector: sin
  verificar.
- **Clase:** **corrijo:** de «igual» a **se transforma** (M). El deslizar sobre el contenido es nuevo,
  y absorbe a `period-navigator`.
- **API móvil:** se mantienen `label`, `onStep`, `previousLabel`, `nextLabel`, `nextDisabled`,
  `today`, `caption`, `badge`. Cambian: `picker` abre el `DatePicker` del sistema; `variant` se va
  (en el teléfono hay una sola forma, en la cabecera del contenido). Nuevo: `swipeTarget`.

```ts
interface PeriodStepperProps {
  label: string;                       // «mié 25 nov»
  onStep: (direction: 1 | -1) => void;
  previousLabel: string;               // «Día anterior»
  nextLabel: string;
  nextDisabled?: boolean;
  today?: { label: string; onSelect: () => void }; // solo si no se mira hoy
  picker?: { selected: Date; onSelect: (d: Date) => void; title: string }; // el periodo abre el selector
  caption?: string;
  badge?: React.ReactNode;             // festivo, día pesado
  swipe?: boolean;                     // por defecto true: deslizar de lado el contenido de debajo da un paso
}
```

- **Estados:** hoy (sin «Hoy»), otro día («Hoy» visible), avance frenado (flecha atenuada y el
  deslizar rebota), festivo (badge), cargando el día (el contenido en skeleton; la barra no se mueve),
  letra grande (el rótulo baja a dos líneas; las flechas no se encogen).
- **Accesibilidad:** las flechas dicen su periodo («Día siguiente»). El rótulo es un botón si hay
  `picker`. Al cambiar de periodo se anuncia el nuevo («jueves 26 de noviembre»): el deslizar no se ve
  con VoiceOver.
- **Tacto:** deslizar de lado con umbral de 25 % del ancho o tirón rápido; háptico `selection` en cada
  paso; el contenido entra desde el lado con `--duration-normal` y sin movimiento con «Reducir
  movimiento». El deslizar empieza a 24 pt del borde para no pisar el «atrás» de iOS.
- **iOS vs Android:** igual en los dos. En Android, el gesto atrás del borde también se respeta.
- **Web en pantalla chica:** la `PeriodStepper` de hoy con flechas de 44 px; deslizar con eventos de
  puntero sobre el contenido, solo con `pointer: coarse`.
- **Preguntas abiertas:** ¿el deslizar de lado cambia de día también en la vista de un barbero por
  página? Chocaría con pasar de barbero (ver `resource-day-grid`). Propongo: en la vista Día, de lado
  cambia de **barbero** y el día se cambia con las flechas.

### period-navigator · PeriodNavigator

- **Uso real hoy:** 4 archivos: filtros de Métricas, Transacciones, Nómina y «Mi pago».
- **Tarea en el teléfono:** el barbero mira cuánto lleva esta semana y la anterior. El dueño cambia de
  semana a mes en Métricas.
- **Qué dicen:** Apple: control segmentado para cambiar de vista del mismo contenido.
  [HIG · Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)
- **Referentes:** Salud de Apple: D · S · M · 6M · A arriba de la gráfica y el periodo debajo.
  Sector: sin verificar.
- **Clase:** se transforma. Confirmada. **Ajusto** el esfuerzo de M a S: es `period-stepper` con un
  `segmented-control` encima.
- **API móvil:** la de la web sin cambios (`granularity`, `onGranularityChange`, `date`,
  `onDateChange`, `labels`, `locale`, `clampToToday`). `periodRange` y `previousPeriodRange` se
  comparten tal cual (`date-utils`, núcleo).
- **Estados:** los de `period-stepper` más el grano.
- **Accesibilidad:** el segmentado se anuncia «Semana, pestaña, 2 de 3».
- **Tacto:** `selection` al cambiar de grano y en cada paso.
- **iOS vs Android:** el segmentado del sistema en los dos (ola A).
- **Web en pantalla chica:** el de hoy a ancho completo: el segmentado arriba y el periodo con flechas
  debajo, en dos filas.
- **Preguntas abiertas:** ninguna.

### period-selector · PeriodSelector

- **Uso real hoy:** ninguno fuera de `DateFilterBar`.
- **Tarea en el teléfono:** elegir «Últimos 7 días».
- **Qué dicen:** ver `select` (ola C): hasta 7 opciones cortas, menú del sistema.
- **Referentes:** —
- **Clase:** **corrijo:** de «se transforma» a **se absorbe**. Sus opciones son los `presets` de
  `date-range-picker`, o un `select` de la ola C si no hay rango a mano.
- **API móvil:** ninguna propia.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

### date-filter-bar · DateFilterBar

- **Uso real hoy:** ninguno.
- **Tarea en el teléfono:** filtrar un informe por periodo, día o rango.
- **Qué dicen:** Apple: una acción visible arriba y el resto en un menú u hoja.
  [HIG · Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- **Referentes:** —
- **Clase:** **corrijo:** de «se transforma» a **se absorbe** en `date-range-picker`. En el teléfono
  no cabe una barra con un select de modo y tres controles. Un chip con el periodo abre la hoja de
  atajos; «un día» es un atajo más que fija `from = to`.
- **API móvil:** ninguna propia.
- **Web en pantalla chica:** la barra se apila (lo dice su ficha: no cabe en menos de 420 px). Si
  alguna pantalla la usa, que use `DateRangePicker` con `presets` en su lugar.
- **Preguntas abiertas:** ¿se retira también de la web?

---

## Agendar: el día y la hora

### day-strip · DayStrip

- **Uso real hoy:** 4 archivos, 5 usos: crear cita (paso de la hora), cajón de horario de trabajo,
  agenda y paso de la hora en la reserva del cliente.
- **Tarea en el teléfono:** el cliente elige el sábado para su corte. Recepción mira qué días tiene
  libres un barbero.
- **Qué dicen:** Apple: controles de 44 × 44 pt y espacio entre ellos.
  [HIG · Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- **Referentes:** Calendario de Apple en iPhone: la semana en una fila sobre el día. Sector: sin
  verificar.
- **Clase:** igual. Confirmada.
- **API móvil:** la misma (`first`, `count`, `value`, `onChange`, `marked`, `size`, `ariaLabel`), sin
  `className`. `size` se va: en la app siempre mide lo de `lg` en web (64 × 80).
- **Estados:** día elegido, hoy («Hoy»), con punto, día cerrado (nuevo: `isDayDisabled`, atenuado y
  sin respuesta, como en `TimeSlotPicker`), letra grande (el número no pasa de 28 pt; la fila crece en
  alto), oscuro.
- **Accesibilidad:** grupo de radio («Elige el día»), cada día dice el nombre largo y «seleccionado»;
  el punto se anuncia («con citas»). Hoy no se anuncia el punto: hay que añadirlo también en la web.
- **Tacto:** `FlatList` horizontal con `snapToInterval` al ancho de un día; el elegido se centra al
  abrir. `selection` al tocar. Escala 0,97 al pulsar, quieta con «Reducir movimiento».
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio; ya se desliza con el dedo.
- **Preguntas abiertas:** ninguna.

### time-slot-groups · TimeSlotGroups

- **Uso real hoy:** 2 archivos: crear cita y las franjas de la reserva en lista.
- **Tarea en el teléfono:** tocar «10:30» con el barbero que puede.
- **Qué dicen:** —
- **Referentes:** sin verificar.
- **Clase:** igual. Confirmada.
- **API móvil:** la misma (`groups`, `onPick`), sin `size` (siempre la grande). `trailing` sigue
  siendo para caras o iconos.
- **Estados:** hora elegida (con su marca), hora deshabilitada (tachada, y se anuncia el motivo),
  franja vacía (no se dibuja), letra grande (las pastillas pasan de 4 a 3 o 2 por fila), oscuro.
- **Accesibilidad:** cada franja es un grupo con su nombre («Tarde»); cada hora, una opción con su
  `ariaLabel` («10:30 a. m. con Emilio»).
- **Tacto:** `selection` al tocar.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

### time-slot-picker · TimeSlotPicker

- **Uso real hoy:** 4 archivos: próxima visita y campos de la cita (panel de la cita), paso de la hora
  de la reserva, reagendar desde la reserva.
- **Tarea en el teléfono:** recepción reagenda a la misma hora del jueves. El cliente cambia su cita.
- **Qué dicen:** —
- **Referentes:** sin verificar.
- **Clase:** igual. Confirmada; es `day-strip` + `time-slot-groups`.
- **API móvil:** la misma, sin `size` ni `locale` (manda el de la app).
- **Estados:** cargando las horas del día (`loading`, chips de skeleton; la tira no se bloquea), día
  sin horas (`emptyDay`), sin conexión (el día se queda con lo último que llegó y un aviso), letra
  grande, oscuro.
- **Accesibilidad:** al cambiar de día se anuncia cuántas horas hay («12 horas libres»).
- **Tacto:** el de sus dos piezas.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

---

## La agenda

### resource-day-grid · ResourceDayGrid

- **Uso real hoy:** 2 archivos: la vista Día del calendario (una columna por barbero) y la Semana de un
  barbero (una columna por día). Es la pantalla más usada por recepción.
- **Tarea en el teléfono:** recepción mira quién está libre a las 4 y agenda en el hueco. El barbero
  ve su día. Alguien mueve una cita media hora.
- **Qué dicen:** Apple: no inventar gestos que choquen con los del sistema; dar siempre una forma
  visible de hacer lo mismo; la pulsación larga abre menús contextuales.
  [HIG · Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures) ·
  [HIG · Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus).
  Material: blancos de 48 dp y las acciones de arrastre con alternativa accesible.
  [M3 · Accessible design](https://m3.material.io/foundations/accessible-design/overview)
- **Referentes:** Calendario de Apple, vista Día: una sola columna de horas, deslizar de lado cambia
  de día, mantener pulsado un evento para moverlo. Sector (Fresha, Booksy, Square): sin verificar;
  es lo primero que hay que mirar en un teléfono antes de aprobar esta ficha.
- **Clase:** se transforma. Confirmada, L. **Propongo partirla en dos entregas:** lectura y agendar
  (M) y arrastre (M).
- **API móvil:** se mantienen `date`, `resources`, `events` (con todo su `ScheduleEvent`),
  `startHour`, `endHour`, `slotMinutes`, `now`, `onSlotClick`, `onEventClick`, `onEventMove`,
  `onEventResize`, `validateDrop`, `onDropRejected`, `slotHeight`. Cambian: `eventActions` pasa al
  menú contextual de pulsación larga; `resourceActions`, al «⋯» de la tira de caras. Se van
  `columnWidths`, `onColumnResize`, `height` y `fill` (lo da la pantalla). Nuevos: `page`,
  `onPageChange`, `columnsPerPage`.

```ts
interface ResourceDayGridProps {
  date: Date;
  resources: ScheduleResource[];
  events: ScheduleEvent[];
  startHour?: number; endHour?: number; slotMinutes?: number; now?: Date;
  /** Qué recurso se mira primero en el teléfono; se desliza de lado entre recursos. */
  page?: string;                         // id del recurso
  onPageChange?: (resourceId: string) => void;
  columnsPerPage?: 1 | 2 | 3 | 4;        // por defecto: 1 en compacto, 2–4 en ancho regular (iPad)
  onSlotClick?: (slot: { resourceId: string; start: Date; isWorking: boolean }) => void;
  onEventClick?: (event: ScheduleEvent) => void;
  eventActions?: (event: ScheduleEvent) => RowAction[]; // menú contextual
  resourceActions?: (resource: ScheduleResource) => ScheduleResourceAction[];
  onEventMove?: (event: ScheduleEvent, drop: ScheduleDrop) => void; // segunda entrega
  onEventResize?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  validateDrop?: (event: ScheduleEvent, drop: ScheduleDrop) => string | null;
  onDropRejected?: (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => void;
  slotHeight?: number;                   // la densidad; en el teléfono, «normal» por defecto
}
```

- **Estados:** carga (`AgendaGridSkeleton` de una columna), día sin nadie trabajando (vacío con el
  motivo, como hoy), barbero sin jornada (columna sombreada, no oculta), ahora (línea roja; lo pasado
  se atenúa), citas enlazadas (`group`), propuesta (`ghost`), tarde (`urgent`), filtrada (`faded`),
  sin conexión (la rejilla queda de solo lectura, sin arrastre, con aviso), letra grande (tarjetas de
  una línea con título; el resto, al lector), oscuro, iPhone SE (la columna de horas se estrecha a la
  hora sola), iPad (varias columnas).
- **Accesibilidad:** la rejilla no se recorre celda a celda: se recorre por **citas en orden de
  hora**, y cada hueco libre es un botón «Libre de 4:00 a 4:30 con Emilio, agendar». Cada tarjeta
  dice cliente, servicio, hora y estado. El arrastre tiene alternativa en el menú contextual
  («Mover 30 min antes», «Mover a otro barbero…», «Reagendar»). Blanco de 44 pt aunque la tarjeta sea
  corta (las de 15 min crecen en su blanco, no en su dibujo).
- **Tacto:** deslizar de lado cambia de barbero (con «paging» y `selection`); el scroll vertical es el
  día. Tocar un hueco abre «Arma la cita» con barbero y hora puestos. Tocar una tarjeta abre el panel
  de la cita (pantalla de la pila). Pulsación larga sin mover: menú contextual con vista previa.
  Pulsación larga y mover (segunda entrega): la tarjeta se levanta (`press`), sigue al dedo por
  franjas de `slotMinutes` (`selection` en cada una), el borde inferior o superior hace scroll solo, y
  al soltar el servidor responde: bien `success`, rechazo `error` con el motivo de `validateDrop` y la
  tarjeta vuelve a su sitio. Mover a otro barbero arrastrando no: chocaría con el deslizar de lado; va
  en el menú.
- **iOS vs Android:** igual en los dos. Lo hace React Native (`FlashList` o `ScrollView` por columna,
  `react-native-gesture-handler` para la pulsación larga y el arrastre, Reanimated para seguir al
  dedo). El menú contextual es el del sistema en iOS y la hoja de acciones en Android (ola D).
- **Web en pantalla chica:** la rejilla de hoy con cada columna a todo el ancho menos la de horas, y
  `scroll-snap-type: x mandatory` para que pase barbero a barbero. Encima, la misma tira de caras. El
  arrastre con el dedo pide pulsación larga (300 ms) antes de mover. El asa para ensanchar columnas se
  oculta.
- **Preguntas abiertas:**
  1. ¿La vista por defecto en el teléfono es «Día» (un barbero por página) o «Agenda» (la lista de
     `CalendarAgendaView`, que ya existe)? Propongo: el barbero entra en **Agenda** (su día en
     lista); recepción y dueño en **Día**.
  2. ¿Se acepta que mover a otro barbero sea solo desde el menú y no arrastrando?
  3. En iPad, ¿panel de la cita al lado de la rejilla (dos columnas) desde ya, o después?

### month-occupancy-grid · MonthOccupancyGrid

- **Uso real hoy:** 1 archivo: la vista Mes del calendario.
- **Tarea en el teléfono:** el dueño mira qué días del mes están llenos y abre uno.
- **Qué dicen:** Apple: no depender solo del color.
  [HIG · Color](https://developer.apple.com/design/human-interface-guidelines/color)
- **Referentes:** Calendario de Apple, vista Mes en iPhone: puntos por día y la lista del día debajo.
- **Clase:** se transforma. Confirmada.
- **API móvil:** la misma (`month`, `days`, `selected`, `onSelectDay`, `today`), sin `locale`. A 375 px
  cada día mide unos 48 pt: cabe el número y el porcentaje, no la barra ni el conteo. Por eso: el día
  muestra número y porcentaje (en naranja desde el 80 %); al tocarlo, debajo del mes aparece una franja
  con lo que no cupo (barra, «12 citas», el marcador de «día pesado») y el botón «Ver el día». Así no
  se salta a la vista Día sin querer.
- **Estados:** día sin jornada (atenuado con «—»), lleno (naranja y la palabra en la franja), hoy
  (círculo), elegido, carga, letra grande (se esconde el porcentaje; la franja lo dice), oscuro.
- **Accesibilidad:** cada día se anuncia «Martes 15, 82 % ocupado, 12 citas». Rejilla con encabezado
  de días de la semana.
- **Tacto:** `selection` al tocar un día; deslizar de lado cambia de mes (como `period-stepper`).
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** ya cambia con `@container (max-width: 30rem)`; se añade la franja del día
  elegido debajo, en vez de saltar directo a la vista Día.
- **Preguntas abiertas:** ¿se acepta el toque en dos pasos (elegir, luego «Ver el día»)?

### shift-week-compact · ShiftWeekCompact

- **Uso real hoy:** 1 archivo: el cajón de horario de trabajo del calendario.
- **Tarea en el teléfono:** el dueño ve quién trabaja el sábado y cambia un turno.
- **Qué dicen:** —
- **Referentes:** sin verificar.
- **Clase:** se transforma. Confirmada.
- **API móvil:** la misma (`days`, `rows`, `cellValue`, `cellLabel`, `onSelect`, `isDisabled`,
  `dayNote`, `today`). Siete cuadros de 40 pt más el nombre no caben a 375 px. Propongo **dos
  formas**: una fila por persona con la semana deslizable de lado (la columna del nombre fija) o, mejor
  para el pulgar, la tira de días (`day-strip`) arriba y debajo la lista de personas con sus horas ese
  día. Recomiendo la segunda: es la misma idea que la agenda.
- **Estados:** sin turno («Libre»), cambiado solo ese día (punto), cierre o festivo (aviso sobre la
  lista), persona no editable (sin flecha), carga, letra grande.
- **Accesibilidad:** cada fila dice la frase de `cellLabel` («Emilio, sábado, de 9 a 6»).
- **Tacto:** `selection` al cambiar de día; tocar una persona abre su turno.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** la misma de hoy (ya es angosta, pensada para un cajón), con cuadros de 44
  px; si no caben, scroll de lado con la columna del nombre fija.
- **Preguntas abiertas:** ¿día por día (recomendado) o la semana en una fila deslizable?

### event-calendar · EventCalendar

- **Uso real hoy:** ninguno. Su ficha habla de formación y vacantes: es de otro producto.
- **Tarea en el teléfono:** ninguna hoy.
- **Qué dicen:** —
- **Referentes:** —
- **Clase:** **corrijo:** de «se transforma» (L) a **solo web**. La agenda del producto es
  `resource-day-grid`, `CalendarAgendaView` y `month-occupancy-grid`. Si un día hace falta una agenda
  de eventos sin barberos, será la vista Agenda en lista.
- **API móvil:** ninguna.
- **Web en pantalla chica:** sin cambio; si se usa, la vista «día».
- **Preguntas abiertas:** ¿se retira del sistema?

---

## Orden de construcción

0. **Prueba de gestos (1 día, antes que la agenda).** Una columna de horas con scroll vertical, paginada
   de lado entre tres barberos, con pulsación larga que levanta una tarjeta. En Expo Go. Decide si el
   arrastre convive con el scroll y el «atrás» de iOS.
1. **Núcleo compartido:** `periodRange`, `scheduleUtils`, `dateUtils` y `timeUtils` a `src/lib` (sin
   DOM), usados por web y app. Es la condición para que la app y la web cuenten igual.
2. **Selectores del sistema:** `date-picker` → `time-picker` (con el redondeo) → `date-range-picker`
   (hoja con atajos).
3. **Moverse en el tiempo:** `period-stepper` (con deslizar) → `period-navigator`.
4. **Agendar:** `day-strip` → `time-slot-groups` → `time-slot-picker`. Con esto ya se puede reagendar
   desde el panel de la cita, la alternativa del arrastre.
5. **La agenda, lectura:** `resource-day-grid` (páginas, huecos, tarjetas, menú contextual) →
   `month-occupancy-grid` → `shift-week-compact`.
6. **La agenda, arrastre:** `onEventMove` y `onEventResize` con pulsación larga.
7. **Sin construir (ficha escrita):** `month-picker`, `quarter-selector`.
8. **Se absorben o son solo web:** `calendar`, `date-filter-bar`, `period-selector`, `event-calendar`.

## Riesgos

- **Sin paso de minutos.** Ni el `DatePicker` de SwiftUI en Expo UI ni el `TimePickerDialog` de Compose
  tienen un paso. Una hora puede quedar en 9:07. El redondeo con aviso lo resuelve, pero es una
  sorpresa. La salida es `@react-native-community/datetimepicker` en iOS.
- **Horas que no se pueden elegir.** El sistema no apaga horas sueltas. `isTimeDisabled` solo se puede
  validar después de elegir. Para agendar citas no importa: se usa `time-slot-picker`, que sí apaga.
- **Gestos que chocan.** Scroll vertical del día, deslizar de lado entre barberos, «atrás» desde el
  borde en iOS y gesto atrás de Android, más el arrastre de la tarjeta. Si la prueba del punto 0 sale
  mal, el arrastre se queda solo en iPad y el teléfono mueve citas desde el menú.
- **Rendimiento de la rejilla.** Un día con 10 barberos y 120 citas. Una columna por página ayuda:
  solo se pintan la visible y sus vecinas. Hay que medir en un Android de gama media, que es lo que hay
  en muchas barberías.
- **Expo UI cambia rápido.** El `DatePicker` de Compose cambió de forma entre versiones (`DateTimePicker`,
  `DatePickerDialog`). Va siempre detrás de la pieza de Vaho.
- **El idioma del selector.** El calendario del sistema habla el idioma del teléfono, no el de la app.
  Si la app está en inglés y el teléfono en español, se mezclan. Se acepta (Apple lo pide así).
- **iPad.** El panel de la cita al lado de la agenda necesita una vista dividida que la ola A no hizo.
  Sin simulador no se puede probar.
- **Referentes sin capturas.** La agenda es donde más pesa no haber visto Fresha, Booksy y Square en un
  teléfono. Recomiendo no aprobar `resource-day-grid` sin esas capturas.
- **Web: `scroll-snap` y arrastre.** En Safari de iPhone, la pulsación larga sobre una tarjeta también
  abre el menú de selección de texto. Hay que apagarlo (`-webkit-touch-callout: none`,
  `user-select: none`) solo en las tarjetas.
