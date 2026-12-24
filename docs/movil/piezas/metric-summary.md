# MetricSummary en móvil

## Pieza web actual

`src/components/blocks/MetricSummary.tsx`. Las cifras que acompañan a una lista. En computador es `MetricRow`; por debajo de 1024 px, una línea que se
toca y abre las tarjetas en una hoja.

No hay versión nativa. Las pantallas que la usan (Métricas, Fidelización, Seguimiento) no existen en la app. Se construye con
la primera que llegue allí; lo de abajo es la propuesta.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Un número de un vistazo y el detalle en otra vista, cuando se pida.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjetas con 8 dp de margen en el teléfono y ripple al tocar.

### Ant Design Mobile
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/grid/index.en.md>
- Rejilla de columnas fijas con `span`: una celda puede ocupar la fila.

Referencias tomadas de la investigación de `metric-row`, que resuelve lo mismo.

## Decisión para Vaho

Una línea con hasta tres cifras y, al tocarla, una hoja con las tarjetas. La lista empieza en la primera pantalla.

- **Medidas.** Web: Tarjetas en computador. En el teléfono, una línea con la cifra en 16 y su nombre en 12.
  App: Cifra de 17 y nombre de 13 en una fila de al menos 60 pt.
- **Al tocar.** Web: En el teléfono se toca la línea entera y abre una hoja con las tarjetas. App: Pulsar
  oscurece la línea y sube la hoja, sin vibrar.
- **Estados.** Web: Cargando con la cifra en silueta y con datos. Las que no tocan se saltan. App: Los mismos,
  y con letra grande cada cifra en su fila.
- **Disposición.** Web: Hasta tres cifras en una línea; con cuatro, dos y dos. App: Tres en una línea; con
  letra grande, una debajo de otra.
- **Lector.** Web: Un botón que lee el título y cada cifra con su nombre. App: Un solo elemento con todas las
  cifras y la pista «abre el detalle».
- **Solo en la app.** Web: La web no cambia con el tamaño de letra del sistema. App: Una cifra por fila cuando
  la letra del teléfono es grande.
- **Solo en la web.** Web: La fila de tarjetas a partir de 1024 px, `className` y `testId`. App: No aplica: en
  el teléfono siempre es la línea, y la prueba usa `testID`.

## Diferencias con la matriz

Ninguna.
