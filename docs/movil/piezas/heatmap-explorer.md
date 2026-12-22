# HeatmapExplorer en móvil

## Pieza web actual

`src/components/charts/HeatmapExplorer.tsx`. Una tarjeta (`rounded-2xl`) que envuelve `HeatmapMatrix` con
cabecera (título de 14), los controles de la pantalla («Ver por», «Filtros»), «Personalizar» en un popover
de 320 px (columnas y bandas a la vista), el botón de pantalla completa (28 px, abre `ModalShell` a todo el
tamaño), la leyenda y «Restablecer». Un uso: las cohortes de Retención.

Es solo web.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- La tabla de varias columnas es para tareas de productividad; en iOS, `UITableView` es una sola columna.
  El texto se lee mejor en filas.

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Gráfica simple y el detalle cuando la persona lo pida, en capas o por partes.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- 48 dp por control: una rejilla de 12 meses por 12 cohortes no se toca con el dedo.

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- En pantalla chica condensa la tabla y quita lo que no es esencial; la barra de desplazamiento lateral
  queda pegada.

## Decisión para Vaho

En la app no hay explorador. Lo que cuenta la matriz se lee como lista de filas, y lo que la personaliza
se va a una hoja.

- **Medidas.** Filas de 56 pt: la cohorte a 17 y su cifra clave a 15. Los controles, en botones de 44.
- **Al tocar.** Tocar una cohorte abre su pantalla, con sus meses como `bar-list`. «Ver por» y los filtros
  abren una hoja.
- **Estados.** Cargando, vacío, filtrado con la cuenta de filtros y sin conexión.
- **Disposición.** Una columna, en la pantalla del módulo. La pantalla completa sobra: ya lo es.
- **Lector.** Cada fila se lee de una vez: «Cohorte de marzo, 42 clientes, vuelve el 38 %».
- **Solo en la app.** La pantalla por cohorte y la hoja de «Ver por».
- **Solo en la web.** La rejilla entera, «Personalizar», resaltar filas y la pantalla completa.

En la web de pantalla chica sigue la matriz con desplazamiento lateral y la primera columna fija.

## Diferencias con la matriz

La matriz la deja solo web porque es «exploración de escritorio». Estoy de acuerdo con la pieza, pero las
cohortes las mira el dueño en el teléfono. Propongo que la app tenga la lista por cohorte descrita arriba,
como parte de `heatmap-matrix` (ver su ficha), no como explorador propio.

## Dudas abiertas

- ¿Qué cifra resume cada cohorte en la fila: el último mes o el promedio?
