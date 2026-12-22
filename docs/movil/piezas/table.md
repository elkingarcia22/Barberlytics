# Table en móvil

## Pieza web actual

`src/components/ui/table.tsx`: la tabla HTML con estilo. Cabecera de 40 px (`h-10`), celdas con 8 px de
relleno, letra de 14 y sin cortes de línea (`whitespace-nowrap`). La envuelve un `div` con
`overflow-x-auto`: si no cabe, desplaza de lado. Filas con hover y estado `selected`. Se usa a mano en
unas nueve pantallas (Nómina, Equipo, Métricas, Facturación…); las listas grandes van por `DataListBlock`.

No hay versión nativa ni la habrá: la matriz la deja solo en la web.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- En iOS, «tabla» es una lista de una columna. Las tablas de varias columnas son de productividad, en pantallas grandes.
- Texto corto en cada fila; la flecha entra al detalle.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de una a tres líneas con el blanco táctil como alto mínimo.

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- Tiene versión «pantalla chica» (`condensed`): cada fila pasa a un bloque apilado y las acciones en lote se ocultan bajo 490 px.

### Ant Design Mobile · List
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md>
- No tiene tabla. Lo tabular va en `List.Item` con título, descripción y un valor a la derecha.

## Decisión para Vaho

La matriz acierta: solo web. En el teléfono, lo de una tabla se lee como lista.

- **Medidas.** Web: cabecera de 40, celdas de 8 de relleno y letra de 14. App: filas de 56 pt
  (`list-item`), título de 17 y valor de 15 a la derecha.
- **Al tocar.** Web: hover de fila y clic en lo que haya dentro. App: la fila entera abre el detalle;
  mantener abre sus acciones.
- **Estados.** Web: reposo, encima, seleccionada y pie de totales. App: reposo, pulsada, seleccionada y
  cargando con `SkeletonRow`.
- **Disposición.** Web: columnas; si no caben, desplaza de lado. App: una columna; dos datos por fila y el
  resto en la pantalla del detalle.
- **Lector.** Web: la semántica de tabla, con cabeceras por columna. App: cada fila se lee como una frase
  («Juan, 12 citas, 480 000»).
- **Solo en la app.** `ListSection` con cabecera de grupo y totales en la cabecera de la pantalla.
- **Solo en la web.** Varias columnas a la vista, `TableFooter` y `TableCaption`.

## Diferencias con la matriz

Ninguna en clase. Una en la web chica: `WEB_COMPACTA` dice «pasa a lista con `DataListBlock`», pero
eso solo vale si la pantalla usa el bloque. Las nueve pantallas que montan `Table` a mano desplazan de
lado en un teléfono. Hay que pasarlas al bloque o darles su vista de lista.

## Dudas abiertas

- ¿Qué pantallas de esas nueve llegan a la app? Nómina y Equipo, seguro; Facturación quizá no.
- Una tabla de cifras pequeña (dos o tres columnas), ¿puede quedarse como tabla en la app?
