# DistributionBar en móvil

## Pieza web actual

`src/components/charts/DistributionBar.tsx`. Una barra de 6 px `rounded-full` partida en tramos que
ocupan lo que les toca, y debajo la leyenda: punto de 8, nombre de 12 y cifra de 14 con su porcentaje.
La leyenda va en columna por defecto (`legend="column"`) o en fila. No se toca: el tramo tiene `title`
y baja de opacidad al pasar. La barra se lee como imagen con todos los tramos. 10 usos en 6 archivos.

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Entre marcas apiladas, separadores para distinguirlas. El almacenamiento de Ajustes en iOS es esta
  barra con la leyenda debajo.

### Carbon · Legends
<https://carbondesignsystem.com/data-visualization/legends/>
- Leyenda debajo; tocar una categoría la aísla y baja el resto.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- Lo muy chico no se dibuja y se pierde; hay que darle cómo alcanzarlo.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Descripción por elemento y 48 dp de toque.

## Decisión para Vaho

La misma barra, un poco más gruesa, con un separador entre tramos y un mínimo para el tramo chico.

- **Medidas.** Barra de 8 pt con 2 de separación entre tramos; ningún tramo baja de 4. Filas de leyenda
  de 44 pt, nombre de 15 y cifra de 17.
- **Al tocar.** Tocar un tramo o su fila lo destaca y atenúa el resto al 40 %, con `selection`. Tocar
  fuera lo quita.
- **Estados.** Con tramos, todo en cero con `emptyLabel`, tramo chico y tramo destacado. La web solo
  tiene el encima.
- **Disposición.** La barra a lo ancho y la leyenda en columna, un tramo por fila. `legend="row"` no
  se usa en el teléfono.
- **Lector.** Web: la barra es imagen y la leyenda va oculta. App: la barra va oculta y la leyenda se
  lee tramo por tramo: «Tarde, 145 citas, 58 %».
- **Solo en la app.** Destacar al tocar, el mínimo de 4 pt y el separador entre tramos.
- **Solo en la web.** El `title` de cada tramo y la leyenda en fila con ancho.

## Diferencias con la matriz

Clase «igual» confirmada en datos y API. Sí cambia el tacto: en la web no se toca y en la app destaca.
Además reemplaza al embudo en el teléfono (ola F).

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se toca la fila y no la barra: 8 pt no es una zona de toque.
- `onSegmentPress` abre el detalle con el segundo toque.

## Dudas abiertas

- ¿Destacar sirve sin abrir nada? Si la pantalla tiene detalle, añadir `onSegmentPress`.
