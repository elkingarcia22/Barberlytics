# TimeSlotPicker en móvil

## Pieza web actual

`src/components/scheduling/TimeSlotPicker.tsx`. Elegir cuándo: el mes con dos flechas de 28 px, una
rejilla de siete días por página y debajo las horas en mañana, tarde y noche. Las horas son chips de unos
26 px de alto con letra de 12 (`lg`: unos 36 con letra de 14). Apaga días (`isDayDisabled`) y horas
(`isSlotDisabled`), y tiene `loading` y `emptyDay`. Sin versión nativa.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- El selector va en contexto, cerca de lo que se edita, sin cambiar de vista.

### Material 3 · Chip (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- Chips de 32 dp con blanco de 48 dp; grupo con selección única.

### Material 3 · Date picker (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- Se cambia de mes deslizando de lado; las flechas son la alternativa visible.

### Ant Design Mobile · CalendarPickerView
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker-view/calendar-picker-view.en.md>
- `shouldDisableDate` para días que no se pueden elegir.

## Decisión para Vaho

La matriz acierta: igual, y en la app es `DayStrip` más `TimeSlotGroups`.

- **Medidas.** App: los días de `DayStrip` (64 × 80 pt) y las horas de `TimeSlotGroups` (44 × 88). Sin
  flechas de semana: la tira se desliza.
- **Al tocar.** Tocar un día carga sus horas sin bloquear la tira; tocar una hora la elige con háptico.
- **Estados.** Los dos: cargando, día sin horas, día cerrado y hora apagada. En la app, la hora
  elegida sigue a la vista aunque se ocupe. Sin conexión lo avisa la pantalla (`offline-banner`), no la pieza.
- **Disposición.** La tira arriba a lo ancho y las franjas debajo, en una columna con scroll.
- **Lector.** Web: dos `radiogroup` y `aria-busy` al cargar. App: al cambiar de día anuncia «12 horas
  libres».
- **Solo en la app.** El anuncio del número de horas.
- **Solo en la web.** Páginas de siete días con flechas, `size` y `locale`.

## Diferencias con la matriz

Ninguna. Propongo que la web también use `DayStrip` y `TimeSlotGroups` por dentro: hoy pinta su propia
tira y sus propios chips, con medidas distintas.

## Fallos que vi en la web

- Los chips miden unos 26 px. El `::after` de 44 los salva con el dedo, pero con 6 px de aire los blancos
  se pisan.
- Al cambiar de día no se anuncia cuántas horas quedaron.

## Dudas abiertas

- Los 26 y 36 px los calculé de las clases; no los medí en pantalla.
