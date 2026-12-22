# DateRangePicker en móvil

## Pieza web actual

`src/components/date/DateRangePicker.tsx`. Botón de 40 px (32 con `size="sm"`) que abre un `Popover`
con dos meses (celdas de 40 px). Con `presets`, una columna de atajos de 160 px a la izquierda; en
pantalla chica pasa arriba, en fila con scroll. Se cierra al tener inicio y fin. 6 usos, casi todos
filtros con atajos.

Sin versión nativa todavía. Está decidida en la ola E.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- No hay selector de rango. Lo más cercano son dos selectores compactos, como «Empieza» y «Termina».

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- Selector de rango propio: se tocan inicio y fin y los meses bajan en vertical.

### Ant Design Mobile · CalendarPicker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker/calendar-picker.en.md>
- Calendario en una hoja con `selectionMode="range"`, `min`, `max` y botón de confirmar.

### Polaris · Date picker
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/date-picker.mdx>
- El primer toque fija el inicio y el segundo el fin; hay versión de dos meses.

## Decisión para Vaho

Se transforma, como dice la matriz. Una hoja con los atajos arriba y «Desde» y «Hasta» debajo.

- **Medidas.** Chip de 32 pt (44 de toque), como los demás chips, o fila de campo de 44. Atajos en filas de 56 con marca.
- **Al tocar.** El chip abre la hoja. Un atajo la cierra con `selection`. «Desde» y «Hasta» abren
  cada una el selector del sistema.
- **Estados.** Atajo puesto, rango a mano, sin rango, error y desactivado. Puede quedar un solo lado («Desde 2 dic»).
- **Disposición.** Hoja de abajo de altura justa; con letra grande, alta.
- **Lector.** Los atajos son opciones con «seleccionada». Al cerrar, el chip dice «del 2 al 9 de diciembre».
- **Solo en la app.** `variant` (`chip` o `field`) y quitar un solo lado.
- **Solo en la web.** Dos meses a la vista, `size="sm"`, `locale` y `placeholder`.

## Diferencias con la matriz

Ninguna. En la web chica, el `DateRangePicker` de hoy en la hoja de abajo y con un solo mes.

## Al construirla (22 dic 2026)

- Android usa las dos filas, como iOS, y no el rango de Material: un solo camino, con «quitar» en cada lado.
  Si en el teléfono se siente lento, se cambia solo ahí.
