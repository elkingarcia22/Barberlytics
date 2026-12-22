# DateFilterBar en móvil

## Pieza web actual

`src/components/date/DateFilterBar.tsx`. Una barra en fila: un `Select` de modo (40 px de alto, 128 de
ancho) y, al lado, el control del modo (periodo, día o rango, de 180 px como mínimo). Cada uno con una
etiqueta de 10 px en versalitas. Pensada para escritorio. Sin usos en el producto.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- En iOS el sitio es poco: solo lo esencial a la vista y el resto en un menú «Más».

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- Un selector de un día y otro de rango, cada uno en su diálogo. No hay barra que los junte.

### Polaris · Date picker
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/date-picker.mdx>
- Un solo control: un toque fija el inicio y otro el fin; un día suelto cierra al elegirlo.

## Decisión para Vaho

Se absorbe en `date-range-picker`. Un chip con el periodo abre la hoja de atajos; «un día» es un atajo
que fija `from = to`.

- **Medidas.** En la app no hay barra. El chip de `date-range-picker` mide 36 pt y se toca en 44.
- **Al tocar.** No se toca: lo hace el chip de rango.
- **Estados.** Ninguno propio: el modo desaparece.
- **Disposición.** El chip va bajo el título del informe, con los demás filtros.
- **Lector.** El chip dice el periodo entero.
- **Solo en la app.** Nada: no se construye.
- **Solo en la web.** El `Select` de modo y los tres controles en fila.

## Diferencias con la matriz

Ninguna: la matriz ya la absorbe. Propongo retirarla también de la web, con una línea en `RETIRED`.

## Dudas abiertas

- ¿Se retira de la web? Cero usos y `DateRangePicker` con `presets` ya hace lo mismo.
