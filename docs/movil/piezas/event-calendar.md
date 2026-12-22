# EventCalendar en móvil

## Pieza web actual

`src/components/date/EventCalendar.tsx` y `eventCalendarViews.tsx`. Calendario de eventos con vistas mes,
semana y día. Cabecera con flechas `icon-sm` de 28 px, «Hoy» `sm` de 28, título de 16 y un segmentado `sm`.
Las celdas del mes miden 112 px como mínimo (`min-h-[7rem]`) y cada hora, 56 (`h-14`). Rejilla con
`role="grid"` y flechas de teclado. Sin usos en el producto: su ficha habla de formación y vacantes.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- El calendario en línea es para elegir fechas. Para listas grandes, la guía manda a listas y tablas.

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- En el teléfono se pasa de mes deslizando de lado, uno a la vez.

### Ant Design Mobile · CalendarPicker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker/calendar-picker.en.md>
- El calendario móvil pinta datos por día con `renderTop` y `renderBottom`. No pinta eventos con hora.

### Polaris · Date picker
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/date-picker.mdx>
- Teclado: Tab entre flechas y calendario, flechas entre días, Intro para elegir.

## Decisión para Vaho

Solo web. En la app, la agenda del producto es `resource-day-grid` y la vista Agenda
(`CalendarAgendaView`) en lista, que es lo que hace Calendario de Apple en el teléfono.

- **Medidas.** Web: flechas de 28, celdas de 112, horas de 56. App: filas de 56 pt agrupadas por día.
- **Al tocar.** Web: clic en evento o hueco; flechas en la rejilla. App: tocar la fila abre la cita;
  deslizar de lado cambia de día.
- **Estados.** Web: mes, semana, día, vacío, «ver N más» y línea de ahora. App: día con citas, vacío,
  cargando y sin conexión.
- **Disposición.** Web: rejilla de siete columnas. App: lista vertical.
- **Lector.** Web: `grid` con días que cuentan sus eventos y `aria-live` del periodo. App: cada fila dice
  hora, servicio, cliente y barbero.
- **Solo en la app.** Deslizar entre días y la lista continua.
- **Solo en la web.** Mes, semana, rejilla con teclado y `onSlotClick`.

## Diferencias con la matriz

Ninguna: la clase «web» y la nota de `WEB_COMPACTA` («en pantalla chica, la vista Agenda») son correctas.

## Dudas abiertas

- ¿Se retira del sistema? No es del producto de barbería.
- La rejilla del mes en un teléfono web de 375 px deja celdas de unos 53 px de ancho: no la medí en pantalla.
