# Calendar en móvil

## Pieza web actual

`src/components/ui/calendar.tsx`. El mes de react-day-picker dibujado por Vaho: celdas de 40 px
(`--cell-size: 2.5rem`), letra de 14, radio `rounded-md`, flechas de mes de 28 px. Hoy no lo usa
ninguna pantalla directamente: vive dentro de `PeriodStepper` y `DualDateRangePicker`. Con dedo, cada
día es un `Button` y el `::after` lleva su zona de toque a 44 px.

No hay versión nativa ni se construye: en la app el mes lo dibuja el sistema dentro de `date-picker`.

## Cómo lo resuelven otros

### Apple HIG · Pickers (fecha)
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- El selector de fecha tiene estilo compacto (botón que abre un popover), en línea (un calendario) y
  ruedas. Se muestra en contexto, cerca del campo.

### Material 3 · Date picker (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- Tres formas: acoplado (el calendario cae bajo el campo), modal y entrada escrita en un modal. El modal
  admite rangos.

### Ant Design Mobile · CalendarPickerView
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker-view/calendar-picker-view.en.md>
- El mes propio para la web móvil: un día o un rango, días desactivados y texto arriba o abajo de cada
  día (`renderTop`, `renderBottom`).

## Decisión para Vaho

- **Medidas.** Web: celdas de 40 px y toque de 44 con dedo. App: las del selector del sistema (estilo
  `graphical` en iOS y el calendario en línea de Material en Android).
- **Al tocar.** Web: puntero o flechas del teclado, con Re Pág para cambiar de mes. App: toque y
  deslizar entre meses, con el háptico del sistema.
- **Estados.** Los dos: hoy, elegido, rango, fuera del mes y desactivado. La web suma el foco del
  teclado con anillo y el hover.
- **Disposición.** Web: suelto o dentro de un `Popover`, y en pantalla chica dentro de la hoja de
  abajo. App: dentro del `DatePicker`, en línea con `inline` o en la hoja del sistema.
- **Lector.** Web: rejilla de react-day-picker con el nombre completo de cada día. App: lo que trae el
  control del sistema.
- **Solo en la app.** Nada propio: es lo del sistema.
- **Solo en la web.** Dos meses lado a lado, marcas propias por día y el estilo de Vaho.

## Diferencias con la matriz

Ninguna: «se absorbe en `date-picker`» es lo bueno. El producto no usa `Calendar` suelto y el sistema ya
resuelve el mes para el dedo. Corrijo un dato de la ficha anterior: las celdas miden 40 px, no 28.

## Dudas abiertas

- Si la reserva necesita marcar los días con hueco, el selector de Material no lo permite. iOS sí, con
  `UICalendarView` y sus decoraciones. Entonces habría que dibujar el mes, como Ant Design Mobile.
