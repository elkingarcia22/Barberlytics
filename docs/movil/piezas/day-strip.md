# DayStrip en móvil

## Pieza web actual

`src/components/scheduling/DayStrip.tsx`. Tira de días en fila con scroll lateral (dedo, arrastre con
ratón o rueda). Cada día es un botón `role="radio"` de 56 × 64 px (`lg`: 64 × 80), `rounded-2xl` (16 px),
con el día corto en 12 y el número en `xl`. Hoy se llama «Hoy»; un punto marca los días con algo. No
tiene días apagados. Aún no tiene versión nativa.

## Cómo lo resuelven otros

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Controles de 44 × 44 pt (28 como mínimo) y unos 12 pt de aire entre controles con borde.

### Apple HIG · Collections
<https://developer.apple.com/design/human-interface-guidelines/collections>
- La fila horizontal es una disposición que la gente espera: tocar elige, deslizar recorre.

### Material 3 · Date picker (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- El día de hoy y el elegido tienen estilo propio (`dayTodayStyle`, `daySelectedStyle`). Se cambia de
  mes deslizando de lado.

### Ant Design Mobile · CalendarPickerView
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker-view/calendar-picker-view.en.md>
- `shouldDisableDate` apaga días y `renderBottom` pinta una marca bajo el número. Es lo que le falta a la
  tira: días cerrados.

## Decisión para Vaho

La matriz acierta: igual. Ya es una pieza del dedo.

- **Medidas.** Web: 56 × 64 px, o 64 × 80 con `lg`. App: siempre 64 × 80 pt, con el día en 13 y el número
  en 22; el número no pasa de 28 con letra grande.
- **Al tocar.** Web: clic, flechas del teclado y arrastre lateral. App: tocar elige con háptico
  `selection`; la `FlatList` horizontal se ajusta día a día y centra el elegido al abrir.
- **Estados.** Web: elegido, hoy, con punto, encima y foco. App: elegido, hoy, con punto y cerrado
  (`isDayDisabled`), sin «encima».
- **Disposición.** Una fila a lo ancho, sobre lo que cambia con el día. En la app, con 8 pt entre días.
- **Lector.** Web: `radiogroup` con «Elige el día», cada día con su nombre largo. App: el mismo grupo y
  cada día dice «con citas» si lleva punto.
- **Solo en la app.** Días cerrados, el háptico y el ajuste día a día al soltar.
- **Solo en la web.** `size`, `className` y el arrastre con ratón.

## Diferencias con la matriz

Ninguna. Sumo `isDayDisabled` a las dos versiones: `TimeSlotPicker` ya lo tiene y la tira no.

## Fallos que vi en la web

- El punto de «con citas» es `aria-hidden` y el nombre no lo menciona: el lector no sabe qué días tienen
  algo.
- Cada día lleva `role="radio"` con `aria-checked` y además `aria-pressed`; sobra el segundo.

## Dudas abiertas

- Medidas de la app tomadas de la ola E; no las he visto en un teléfono real.
