# DualDateRangePicker en móvil

## Pieza web actual

`src/components/date/DualDateRangePicker.tsx`. Dos campos, «Inicio» y «Fin», de 40 px con letra de 13 y
`rounded-lg`; en dos columnas desde 640 px. Abren un panel flotante `rounded-2xl` con dos meses lado a
lado, una cabecera con el rango y un pie con «Borrar» (enlace de texto de 13) y «Aplicar» (píldora de
36). Pinta el rango provisional al pasar el puntero. No tiene ningún uso en `src/features` ni en `src/app`.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- El estilo compacto es un botón que abre un modal; se edita varias veces y se confirma tocando fuera.
- «Evita cambiar de vista para mostrar un selector»: va abajo o en un popover.

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- El rango modal se elige tocando inicio y fin, con los meses en scroll vertical. Hay tema a pantalla completa.

### Polaris · Date range
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/patterns/date-picking/variants/date-range.mdx>
- Atajos, campos «Since» y «Until» y calendario de dos meses en pantalla grande.
- En pantalla chica, el código lo apila, cambia los atajos por un `Select` y deja un solo mes.
- Pide confirmar: «Apply» y «Cancel».

### Ant Design Mobile · CalendarPicker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker/calendar-picker.en.md>
- `selectionMode="range"` en una ventana de abajo, con `confirmText` y `min`/`max`.

## Decisión para Vaho

Solo web, como dice la matriz. En la app y bajo 1024 px se usa `date-range-picker`.

- **Medidas.** Web: campos de 40, panel de dos meses, «Aplicar» de 36. App: un campo de 44 pt (48 dp) que
  abre la hoja de atajos con filas de 56.
- **Al tocar.** Web: clic en un campo abre el panel en ese paso; el hover pinta el rango. App: atajo cierra
  al elegir; «Desde» y «Hasta» abren el selector de fecha del sistema.
- **Estados.** Web: vacío, paso inicio, paso fin, provisional, error por campo, desactivado. App: sin rango,
  atajo, rango propio, error, desactivado. Sin provisional.
- **Disposición.** Web: dos columnas y panel flotante. App: un campo a lo ancho y hoja apilada.
- **Lector.** Web: cada campo es un `button` con `aria-label`. App: «Periodo, 1 al 7 de diciembre, botón».
- **Solo en la app.** Atajos y extremos en la misma hoja, con el selector del sistema.
- **Solo en la web.** Dos meses, rango provisional con el puntero y `autoCloseOnStartSelect`.

## Diferencias con la matriz

- La clase «web» está bien. Cambiaría el texto de `WEB_COMPACTA`: «Pasa a `DateRangePicker` a pantalla
  completa» ya no vale, porque la ola E dejó `date-range-picker` como hoja con atajos y Desde/Hasta. Propongo:
  «Pasa a `DateRangePicker`: hoja de abajo con atajos y Desde/Hasta».

## Dudas abiertas

- «Borrar» y «Aplicar» están escritos a mano en el código, sin `t()`. Si la pieza sigue, hay que traducirlos.
- «Borrar» es un `button` sin `data-slot`: con dedo no llega a 44 px.
- Sin usos: ¿se retira del sistema?
