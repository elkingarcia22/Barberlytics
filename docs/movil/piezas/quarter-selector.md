# QuarterSelector en móvil

## Pieza web actual

`src/components/date/QuarterSelector.tsx`. Campo de 40 px (`role="combobox"`) que abre un popover de 224
px: año con flechas de 28 y cuatro botones de 40 en una rejilla de 2 × 2, letra de 12. Props: `value`
(`{ year, quarter }`), `minYear`, `maxYear`, `label`, `error`. Sin usos.

## Cómo lo resuelven otros

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Para opciones muy relacionadas; en iPhone, unas cinco partes.

### Material 3 · Toggle button group (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ToggleButtonGroup.md>
- Grupo de botones conectados con `singleSelection`.

### Ant Design Mobile · DatePicker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/date-picker/date-picker-quarter-utils.ts>
- Precisión `quarter`: ruedas de año y trimestre.

### Fluent 2 iOS · Segmented control
<https://fluent2.microsoft.design/components/ios/core/segmentedcontrol/usage>
- Llena el ancho y nunca baja a dos líneas.

## Decisión para Vaho

Sin construir. Campo que abre una hoja ajustada: año con flechas y un segmentado T1 a T4.

- **Medidas.** Campo de 44 pt (48 dp), flechas de 44, segmentado de 36 tocable en 44.
- **Al tocar.** Tocar un trimestre elige, vibra «selección» y cierra.
- **Estados.** Sin valor, con valor, años acotados, error y desactivado.
- **Disposición.** Año arriba, cuatro trimestres en una fila.
- **Lector.** «T2, 2 de 4, seleccionado».
- **Solo en la app.** Cerrar deslizando y vibración.
- **Solo en la web.** `placeholder`, `className` y la rejilla de 2 × 2.

## Diferencias con la matriz

La matriz dice «igual: mismos cuatro botones». No es igual: la web es una rejilla de 2 × 2 en popover y la
app es un segmentado en hoja. Propongo «transforma», S, sin construir. La ola G además la manda a una hoja
de acciones; la descarto, porque el año también hay que poder cambiarlo.

## Dudas abiertas

- Barberlytics no trabaja por trimestres: ¿se retira?
