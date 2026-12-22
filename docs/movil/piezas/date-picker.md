# DatePicker en móvil

## Pieza web actual

`src/components/date/DatePicker.tsx`. Un botón con la altura de un campo (40 px), icono de 16 y letra
de 14, que abre un `Popover` con el calendario de un mes (celdas de 40 px, `p-4`). Con `label`,
`description`, `error`, `minDate` y `maxDate`. Se cierra al elegir. 8 usos en 6 archivos.

Sin versión nativa todavía. Está decidida en la ola E.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- El estilo compacto es un botón que muestra el valor y abre el calendario en una vista modal.
- Los valores y su orden dependen de la región del teléfono.

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- Diálogo modal: los meses pasan de lado y los años en vertical. También hay entrada con teclado.
- El título se lee al abrir: debe nombrar la tarea.

### Ant Design Mobile · DatePicker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/picker/index.en.md>
- Ruedas en una hoja de abajo, con `min`, `max` y `precision` del año al segundo.

## Decisión para Vaho

Nativa, como dice la matriz. Vaho pone la etiqueta, la ayuda y el error; el calendario es del sistema.

- **Medidas.** Una fila de `Field` de 44 pt (48 dp en Android). El calendario mide lo que diga el
  sistema.
- **Al tocar.** iOS abre el globo compacto. Android abre el diálogo con «Listo» y «Cancelar».
- **Estados.** Sin valor («Elegir»), con valor, error y desactivado. No hay texto de ejemplo libre.
- **Disposición.** Etiqueta a la izquierda y valor a la derecha; con letra grande, la etiqueta sube.
- **Lector.** «Fecha del bloqueo, 23 de diciembre, botón». En Android, el título del diálogo dice la tarea.
- **Solo en la app.** `clearable`, `dialogTitle` y escribir la fecha con teclado en Android.
- **Solo en la web.** `placeholder`, `locale` y `className`.

## Diferencias con la matriz

Ninguna. En la web por debajo de 1024 px, `<input type="date">`, como dice `WEB_COMPACTA`.

## Dudas abiertas

- ¿Aceptas que el orden día y mes lo ponga el teléfono? Es lo que pide Apple.
- El diálogo de Material devuelve la fecha en UTC; hay que pasarla al día local.
