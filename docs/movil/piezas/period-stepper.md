# PeriodStepper en móvil

## Pieza web actual

`src/components/date/PeriodStepper.tsx`. Flechas y rótulo del periodo. `chip`: flechas `icon-sm` de 28 y
rótulo de 14 en negrita dentro de un borde `rounded-lg`. `toolbar`: flechas `outline` de 32 y «Hoy» de 32.
`spread`: a lo ancho. Con `picker`, el rótulo abre un calendario en popover. Con dedo, la regla de
`globals.css` lleva cada botón a 44. Usos: barra del calendario, cajón de cobros, horario de trabajo y
dentro de `PeriodNavigator`.

## Cómo lo resuelven otros

### Apple HIG · Gestures
<https://developer.apple.com/design/human-interface-guidelines/gestures>
- Los atajos con gesto complementan al botón; no deben chocar con los del sistema.

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- Deslizar de lado pasa de mes: el gesto entre páginas hermanas.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Blanco táctil de 48 × 48 dp.

### Ant Design Mobile · CalendarPicker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker/calendar-picker.en.md>
- `jumpToToday` vuelve a hoy desde cualquier página.

## Decisión para Vaho

Se transforma (M), como corrigió la ola E. Una forma, a lo ancho, con deslizar sobre el contenido.

- **Medidas.** Flechas de 44 pt (48 dp), rótulo de 17, «Hoy» de 36 tocable en 44.
- **Al tocar.** Flechas o deslizar con umbral del 25 %; vibra «selección» en cada paso.
- **Estados.** Hoy, otro día con «Hoy», avance frenado (rebote), y festivo.
- **Disposición.** En la cabecera del contenido, flechas en los extremos.
- **Lector.** Flechas con su periodo; el rótulo es botón si hay `picker`; cada paso se anuncia.
- **Solo en la app.** `PeriodSwipe`, que envuelve el contenido y empieza a 24 pt del borde para no pisar el «atrás».
- **Solo en la web.** `variant` y el calendario en popover.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Con `picker`, la web no anuncia el cambio de periodo: el rótulo está dentro del botón, sin `aria-live`.
  Conviene arreglarlo en la web.
- El 25 % y los 24 pt salen de la ola E; no los vi en una guía. Son de memoria de iOS.
