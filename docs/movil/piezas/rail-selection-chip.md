# RailSelectionChip en móvil

## Pieza web actual

`src/components/action-rail/RailSelectionChip.tsx`. «3 seleccionadas» en texto de 13 y una ✕ de
32 × 32 px que limpia la selección. En vertical, la cifra va en una insignia de 32 y la frase en tooltip.
`gender` elige la terminación.

Nativa hecha: no es pieza, la resuelve `DataList` en el título de la cabecera.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- En un modo, la barra muestra los controles del contexto; al salir vuelven los de siempre.

### Material 3 · Top app bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- La barra superior pasa a «contextual action bar» con las acciones de lo marcado.

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- La cabecera dice cuántos hay marcados y deja soltarlos.

## Decisión para Vaho

- **Medidas.** Título de 17 pt en negrita; «Listo» se toca en 44.
- **Al tocar.** «Listo» o volver sale del modo.
- **Estados.** En modo selección con la cifra; fuera, el título normal.
- **Disposición.** En el título de la cabecera.
- **Lector.** «2 clientes seleccionados» al cambiar, con `noun`.
- **Solo en la app.** Ese anuncio y la salida con el gesto de volver.
- **Solo en la web.** `gender` y la insignia en vertical.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- El título dice siempre «seleccionados». ¿Se lleva `gender` a la app para «3 citas seleccionadas»?
