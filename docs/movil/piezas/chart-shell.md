# ChartShell en móvil

## Pieza web actual

`src/components/charts/ChartShell.tsx`. El marco de toda gráfica: `section` con un nombre oculto, un
resumen solo para el lector y la región `role="img"` de 300 px. Decide entre error (caja roja
`rounded-xl`), carga (silueta de barras, línea o dona), vacío y datos, en ese orden. Pinta una `option`
de ECharts o el hijo que reciba. No se usa suelta: vive en `ChartCard` y `EChart`.

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Lo que cambia se avisa con algo más que la animación, para VoiceOver y para quien la apaga. Los
  rótulos de ejes van ocultos al lector.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Lo decorativo se oculta al lector; lo que se toca mide 48 dp como mínimo.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- Lo que no se dibuja no se alcanza con teclado ni globo; proponen una tabla de datos.

## Decisión para Vaho

Los mismos cuatro estados y el mismo orden. Además pone el elemento ajustable alrededor de la gráfica.

- **Medidas.** Alto en pt, 200 por defecto; con letra grande no baja de 160. El error trae «Reintentar»
  de 44 pt. La silueta mide lo mismo que la gráfica.
- **Al tocar.** El marco no reacciona; solo el botón «Reintentar» del error. El toque de la gráfica es
  de la gráfica.
- **Estados.** Error, cargando, vacío y datos, en ese orden. La app suma sin conexión con la hora de la
  última cifra.
- **Disposición.** Ocupa el ancho de su tarjeta. La nota del pie va debajo, en 13.
- **Lector.** Web: `role="img"` con `ariaLabel` y el resumen oculto. App: un elemento ajustable que lee
  `summary` y luego cada punto; error y vacío se anuncian al aparecer.
- **Solo en la app.** El elemento ajustable, el anuncio de error y vacío, y «Reintentar».
- **Solo en la web.** `option`, `onChartReady` y el alto en texto CSS.

## Diferencias con la matriz

Ninguna. «Igual» es correcto en estados; el lector cambia mucho, y por eso esta pieza lo concentra.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El elemento ajustable vive en cada gráfica (`ChartReader`) y no en el marco: el marco no conoce los puntos.
- Sin «Ver como tabla»: con el lector ya se recorre punto por punto.

## Dudas abiertas

- ¿Un botón «Ver como tabla» en el detalle, como propone Carbon, para quien no lee gráficas?
