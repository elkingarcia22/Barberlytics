# TableConfig en móvil

## Pieza web actual

`src/components/data-display/table-config/`. «Configurar», un botón de 32 × 32 px con icono de 16 y un
punto de 6 px si cambió algo. Abre un panel de 330 px: ocultar, fijar (botones de 24) y reordenar
columnas (asa de 20 × 16), vista Rejilla o Lista y filas con scroll infinito o por páginas. También
se arrastra el encabezado. Lo usa `DataListBlock`.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Los encabezados de columna y ordenar por columna son de macOS. En iOS, texto en lista y el detalle en
  otra vista.

### Material 3 · Data tables (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DataTable.md>
- La tabla de datos de Material para Android está sin terminar: no hay pieza que configurar.

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- Ejemplos propios para pantalla chica: la tabla pasa a filas condensadas y puede quitar las acciones
  en lote bajo 490 px.

### Polaris · Data table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/data-table.mdx>
- Fijar la primera columna, con cuidado de que el resto se vea en pantallas chicas.

## Decisión para Vaho

Solo web. La lista del teléfono no tiene columnas: cada fila trae lo que importa y el resto va en la
ficha.

- **Medidas.** En la app no hay botón ni panel. La fila es `ListItem` de 56 pt.
- **Al tocar.** Nada que tocar. El orden se elige en «Ordenar» del menú de la cabecera.
- **Estados.** Ninguno propio. La carga al llegar al final es de `DataList`.
- **Disposición.** El hueco del botón lo ocupa el «⋯» de la cabecera.
- **Lector.** Nada que anunciar: no se pinta.
- **Solo en la app.** Nada: la lista carga al bajar sin preguntar.
- **Solo en la web.** Todo: columnas, vista y modo de filas, y el arrastre del encabezado.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Bajo 1024 px la web oculta el botón. ¿Se guarda la vista elegida en escritorio o la lista manda?
