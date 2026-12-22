# TableHeaderControls en móvil

## Pieza web actual

`src/components/data-display/TableHeaderControls.tsx`. Tres controles de encabezado de tabla, en celdas
de 32 px de alto. `SelectionHeaderMenu`: casilla de 16 y, si la tabla pagina, un menú de al menos
288 px («Seleccionar esta página», «Seleccionar todos»). `FilterSortHeader`: título que ordena, flecha
de 12 y embudo de 24 × 24 con menú de 224. `SortOnlyHeader`: solo ordena. Lo usa `DataListBlock`.

La versión nativa existe: es `DataList` (`apps/mobile/src/vaho/lists/DataList.tsx`).

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- En iOS hay que entrar en modo edición para seleccionar filas de una lista.

### Material 3 · Top app bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- La barra de arriba se vuelve barra de acción contextual: título con lo marcado y sus acciones.

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- Acciones en lote, selección entre páginas y orden. En pantalla chica, versión condensada.

## Decisión para Vaho

La matriz acierta: los tres controles salen de la fila de encabezados y van a la cabecera de la pantalla.

- **Medidas.** «Seleccionar», «Todos» y «Listo» son texto de la cabecera, con 44 pt de toque (48 dp en
  Android). Ordenar va en el «⋯»; filtrar, en la hoja de filtros.
- **Al tocar.** «Seleccionar» entra en el modo y vibra con `selection`. En Android, también la pulsación
  larga sobre una fila.
- **Estados.** Normal, en selección y todo seleccionado. No hay «esta página»: la lista carga al bajar.
- **Disposición.** En selección, «Todos» a la izquierda, «3 seleccionados» en el título y «Listo» a la
  derecha. Las acciones bajan a la barra de abajo.
- **Lector.** Entrar y salir del modo se anuncia, y el título dice cuántos van.
- **Solo en la app.** La pulsación larga en Android y el háptico al entrar.
- **Solo en la web.** Filtrar desde el encabezado, «Seleccionar esta página» y `labelStyle`.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Con lista de servidor, «Todos» marca solo «Los N cargados». ¿Hace falta «Seleccionar los 240»?
