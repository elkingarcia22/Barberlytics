# MonthPicker en móvil

## Pieza web actual

`src/components/date/MonthPicker.tsx`. Campo de 40 px (`role="combobox"`) que abre un popover de 256 px
de ancho: año con flechas de 28 y una rejilla de 3 × 4 meses, botones de 36 con letra de 12. Props:
`value` (`{ year, month }`), `minYear`, `maxYear`, `label`, `description`, `error`. Sin usos: la nómina usa
`PeriodNavigator` con grano «mes».

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- El selector va en contexto, abajo o en un popover. Apple no tiene selector de solo mes.

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- El modal tiene una vista de años al tocar el año. Tampoco hay selector de mes solo.

### Expo UI · DateTimePicker
<https://docs.expo.dev/versions/v58.0.0/sdk/ui/drop-in-replacements/datetimepicker/>
- `mode` acepta `date`, `time` y `datetime`. No hay mes y año solos: la «rueda nativa» no existe en Expo.

### Ant Design Mobile · DatePicker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/date-picker/date-picker-date-utils.ts>
- Precisión `month`: ruedas de año y mes en una ventana de abajo.

## Decisión para Vaho

Se transforma, sin construir. Hoja de abajo ajustada al contenido con la misma rejilla de la web.

- **Medidas.** Campo de 44 pt (48 dp). Flechas de año de 44, meses de 48 en tres columnas, letra de 17.
- **Al tocar.** Un toque abre; tocar un mes elige, vibra «selección» y cierra.
- **Estados.** Sin valor, con valor, años acotados, error y desactivado.
- **Disposición.** Campo en la columna; en la hoja, año arriba y rejilla 3 × 4.
- **Lector.** Cada mes es un botón con «seleccionado»; el año se anuncia al cambiar.
- **Solo en la app.** Cerrar deslizando y la vibración.
- **Solo en la web.** `placeholder`, `className` y hover.

## Diferencias con la matriz

La nota de la matriz dice «Rueda nativa de mes y año». La ola E ya decidió rejilla de 12 meses en hoja, y
Expo no da modo de mes. Propongo cambiar la nota a «Rejilla de 12 meses en hoja; sin construir hasta que una
pantalla la pida». Clase, ola y esfuerzo, sin cambio.

## Dudas abiertas

- 48 pt por mes es decisión mía: tres columnas de unos 110 pt caben en 375 sin apretar, pero no lo probé.
