# DataListBlock en móvil

## Pieza web actual

`src/components/blocks/DataListBlock.tsx`. La lista de datos de 16 pantallas: título, buscador,
vistas, filtros, acciones y columnas en una línea de controles de 32 px; debajo, una tabla (cabecera de
40 px, celdas con 8 px de relleno) o, si hay `renderListItem`, una lista. Por debajo de 1024 px pasa a
lista, carga al bajar y la selección se enciende con «Seleccionar».

La versión nativa existe: `DataList` en `apps/mobile/src/vaho/lists/DataList.tsx` (beta), sobre
FlashList.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Las filas son el mejor formato para leer texto. En iOS hay que entrar en modo edición para
  seleccionar. La flecha (*disclosure indicator*) es para entrar a un nivel, no para ver detalles.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de una, dos o tres líneas, con el blanco táctil como alto mínimo.

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- Tiene una versión para pantalla chica que deja la tabla como lista de filas. Con `condensed` se pueden
  quitar las acciones en lote bajo 490 px, solo si no son esenciales.

### Ant Design Mobile · SwipeAction
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/swipe-action/index.en.md>
- Deslizar la fila descubre acciones a cada lado y se cierra al tocar fuera.

## Decisión para Vaho

- **Medidas.** Filas de `ListItem`: 56 de alto (44 en `sm`), título de 17 y detalle de 15. Las acciones
  al deslizar miden 80 de ancho. La barra de selección va abajo con botones de 44.
- **Al tocar.** Tocar abre la ficha. Deslizar actúa. Mantener pulsado abre el menú en iOS y entra en
  selección en Android. La web usa clic, el «más» de la fila y el clic derecho.
- **Estados.** Los dos: cargando, vacío, sin resultados, error y seleccionando. La app suma «tirando
  para actualizar». La web suma paginado con «Página 1 de 4» en escritorio.
- **Disposición.** Una tarjeta por registro a 16 del borde y 10 entre ellas, igual con 3 que con 300. En la app la búsqueda
  va en la cabecera del sistema y los filtros en una hoja. La web elige entre tabla y lista según el ancho;
  bajo 1024 px deja una línea: buscador y «Filtros» con su cifra. Vistas, orden y «Seleccionar» van en la hoja.
- **Lector.** La fila se lee de una vez, juntando título, detalle y cifra. La selección y el total se
  anuncian. Las acciones de deslizar llegan como acciones del lector.
- **Solo en la app.** `onRefresh`, `onRowPress`, filas deslizables y la pulsación larga.
- **Solo en la web.** Columnas configurables, cambiar su ancho, paginado con números y detalle
  desplegable en la fila.

## Diferencias con la matriz

Ninguna en clase y ola. Coincide con Polaris: la acción en lote se conserva en el teléfono, detrás de
«Seleccionar», porque Campañas y Servicios la necesitan.

## Dudas abiertas

- Las columnas solo se eligen cuando se ve la tabla: en lista no cambian nada y su botón no sale.
- ¿El detalle desplegable de la web (`renderDetail`) es en la app una hoja o la ficha? Hoy la ficha.
- Con tableta horizontal, ¿lista y ficha lado a lado? Depende de la vista dividida de la ola A.
