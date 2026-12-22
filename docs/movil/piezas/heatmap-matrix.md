# HeatmapMatrix en móvil

## Pieza web actual

`src/components/charts/HeatmapMatrix.tsx`. Tabla jerárquica con color por banda: la primera columna fija
de 152 px (240 desde 640), columnas de 88 px como mínimo, celdas de 36 px de alto con cifra de 12 en
negrita y radio de 5. Las filas con hijos se despliegan con un chevrón de 20 px. Cada celda lleva un globo
al pasar el ratón y, con `onCellClick`, es un botón. Dos usos: capacidad por día en Métricas y Seguimiento.

Es solo web.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Encabezados descriptivos en una tabla de varias columnas; el texto, mejor en filas cortas.

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- No depender solo del color y dar valores reales al lector.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Cada elemento que se toca, 48 × 48 dp. Una celda de 36 px no llega.

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- Desplazamiento lateral con la barra pegada y, en pantalla chica, fuera lo que no es esencial.

## Decisión para Vaho

La app no dibuja la tabla: la cuenta fila por fila.

- **Medidas.** Filas de 56 pt con el nombre a 17, el total a 15 y una chapa de la banda de 24. Los hijos
  van en la pantalla de la fila.
- **Al tocar.** Tocar una fila abre su pantalla: sus columnas como `bar-list` con el color de la banda.
- **Estados.** Cargando, vacío, fila sin dato («Sin datos», fuera de escala) y sin conexión.
- **Disposición.** Una columna; la leyenda de bandas va debajo, en filas.
- **Lector.** Cada fila: nombre, total y banda en palabra. En su pantalla, cada columna con su valor.
- **Solo en la app.** La pantalla por fila y la banda dicha con palabra en la lista.
- **Solo en la web.** La rejilla, filas desplegables, globos por celda y resaltar bandas o filas.

En la web de pantalla chica se conserva la tabla con desplazamiento lateral y la primera columna fija de
152 px. Con dedo, el globo de la celda se abre al tocar.

## Diferencias con la matriz

La matriz la deja solo web («tabla jerárquica ancha»). Propongo pasarla a **se transforma**, ola F,
esfuerzo M: sus tres usos (capacidad, seguimiento y cohortes) son cifras que el dueño mira en el teléfono.
La forma es la lista de arriba, no la tabla encogida.

## Dudas abiertas

- ¿La fila muestra el total o la peor celda, para ver de un vistazo qué falla?
