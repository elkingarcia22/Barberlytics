# PeriodSelector en móvil

## Pieza web actual

`src/components/date/PeriodSelector.tsx`. Un `Select` de 40 px a lo ancho con nueve periodos por
defecto (Hoy, Ayer, Últimos 7 días… Personalizado). Cada opción puede llevar descripción de 10 px. Tiene
`label`, `description` y `error`. «Personalizado» no abre nada: lo resuelve quien monta. Sin usos fuera de
`DateFilterBar`.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Para listas cortas, un botón desplegable; la rueda es para listas medianas o largas.

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- El periodo propio lo resuelve el rango modal; no hay un selector de atajos aparte.

### Polaris · Date list
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/patterns/date-picking/variants/date-list.mdx>
- Atajos en un popover: primero días sueltos y luego rangos de menor a mayor.

### Polaris · Date range
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/patterns/date-picking/variants/date-range.mdx>
- En pantalla chica los atajos pasan a un `Select` encima del calendario.

## Decisión para Vaho

Se absorbe, como dice la ola E: sus atajos son los `presets` de `date-range-picker`.

- **Medidas.** Web: campo de 40. App: filas de atajo de 56 pt en la hoja.
- **Al tocar.** Un toque en un atajo elige y cierra; «Personalizado» abre Desde y Hasta en la misma hoja.
- **Estados.** Sin elegir, atajo, rango propio.
- **Disposición.** Campo a lo ancho y hoja de abajo en una columna.
- **Lector.** «Periodo, Últimos 7 días, botón».
- **Solo en la app.** «Personalizado» lleva a las fechas.
- **Solo en la web.** La pieza suelta con descripción por opción.

## Diferencias con la matriz

La matriz dice «transforma, E, S» con la nota «se absorbe». Propongo que la clase diga lo que es: sin pieza
propia en la app, esfuerzo cero. Si el esquema no admite «se absorbe», que quede `transforma` con esfuerzo vacío.

## Dudas abiertas

- La descripción de 10 px no se lee bien en un teléfono web: no la medí con letra grande.
- Nueve opciones superan las siete del `select` de la ola C; en la hoja de atajos no es problema.
