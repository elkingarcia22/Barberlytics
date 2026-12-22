# DonutChart en móvil

## Pieza web actual

`src/components/charts/DonutChart.tsx`. Un atajo de ECharts (canvas) para un reparto en anillo o en
tarta, dentro de `ChartCard`. Mide 300 px de alto por defecto, el anillo va del 60 al 68 % del radio,
la leyenda en columna a la izquierda y cada porción con su rótulo de 12 px y una línea guía. El valor sale
en un globo al pasar el ratón. Cero usos en el producto: lo que se usa es `CompositionDonut` (13 usos).

No hay versión nativa. La matriz la absorbe en `composition-donut` (ola F).

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- No depender solo del color para distinguir datos; separar las marcas contiguas.
- Lo importante no puede depender de tocar: tiene que verse sin interactuar.

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Material no trae gráficas. Su anillo más cercano es el indicador circular: 40 dp, pista de 4 dp y un
  hueco de 4 dp entre tramos por contraste. Vaho toma el hueco entre porciones.

### Polaris Viz · DonutChart
<https://github.com/Shopify/polaris-viz>
- La leyenda puede ir a un lado o debajo (`legendPosition`), el centro lleva la cifra
  (`renderInnerValueContent`) y `maxSeries` agrupa el resto en «Otros». Su paquete nativo ni siquiera
  trae anillo: solo líneas y barras pequeñas. El repo se archivó en julio de 2026.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- El número grande del centro dice el total o, al interactuar, la cifra de una porción. Mejor rótulos
  directos que una leyenda larga.

## Decisión para Vaho

En la app no hay `DonutChart`. El reparto en anillo es `CompositionDonut`, dibujado en SVG con el anillo
de `SegmentDonut`.

- **Medidas.** Anillo de 120 pt con grosor de 16, el total en el centro a 22 pt. La leyenda va debajo,
  en filas de 44 pt con letra de 15.
- **Al tocar.** Tocar una porción o su fila la destaca y abre su detalle. Vibra «selección». No hay globo.
- **Estados.** Cargando, vacío, una sola parte y porción destacada. Sin rótulos con línea guía: no caben a 375.
- **Disposición.** Siempre apilado: el anillo arriba y la leyenda debajo, a lo ancho.
- **Lector.** El anillo va oculto; se lee el centro y luego la leyenda, parte por parte con su porcentaje.
- **Solo en la app.** La vibración al destacar y la hoja de detalle al tocar.
- **Solo en la web.** La tarta (`variant="pie"`), los rótulos con línea y la leyenda al lado.

## Diferencias con la matriz

Ninguna en clase: se absorbe en `composition-donut`, como dice la ola F. Propongo además retirarla de la
web o dejarla como alias de `CompositionDonut`: con cero usos, mantener dos anillos solo trae diferencias.

## Dudas abiertas

- ¿Hace falta `maxSeries` (agrupar en «Otros») en `CompositionDonut` para la app, con más de 5 partes?
