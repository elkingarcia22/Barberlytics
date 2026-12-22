# MetricRow en móvil

## Pieza web actual

`src/components/blocks/MetricRow.tsx`. La fila de cifras de una pantalla, hecha de `MetricCard`: 24 px
de relleno, título de 14 en negrita y la cifra de 26 en extranegrita con cifras tabulares, 12 px entre
tarjetas. Las columnas salen de cuántas hay: una bajo 640 px; dos, tres o cuatro según el ancho; desde
cinco, filas de cuatro. Las que no tocan (`false`) se saltan. Es una `section` con `aria-label`.

No hay versión nativa todavía. Está decidida en la ola F.

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Un número de un vistazo, y el detalle cuando la persona lo pida, en otra vista.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjetas con 8 dp de margen en el teléfono y ripple al tocar.

### Ant Design Mobile · Grid
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/grid/index.en.md>
- Rejilla de columnas fijas con `span` por elemento: una celda puede ocupar la fila.

### Polaris · Layout
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/layout.mdx>
- Las columnas iguales se apilan en pantalla chica.

## Decisión para Vaho

Rejilla de dos; una por fila si la tarjeta lleva gráfica o la letra es grande. Sin carrusel.

- **Medidas.** Web: tarjetas con 24 px de relleno, cifra de 26 y 12 px entre ellas. App: 24 pt de
  relleno (el mismo token), cifra de 28 que baja sola si no cabe y 12 pt entre ellas. La que abre
  detalle se toca entera.
- **Al tocar.** Web: clic en la tarjeta que abre su detalle. App: pulsar oscurece el fondo y abre su
  hoja.
- **Estados.** Web: cargando con la cifra en silueta y con datos. App: los mismos, más una por fila con
  letra grande.
- **Disposición.** Web: de una a cuatro columnas según el ancho. App: dos por fila; con tres, la
  primera ocupa la fila entera.
- **Lector.** Web: `section` con `aria-label`; cada tarjeta se lee por partes. App: la fila es un grupo
  y cada tarjeta se lee de una vez, con su cifra y su tendencia.
- **Solo en la app.** La primera a lo ancho con tres cifras y el cambio a una por fila con letra
  grande.
- **Solo en la web.** Tres y cuatro columnas, `className` y `testId`.

## Diferencias con la matriz

Ninguna en la app. En la web chica propongo dos columnas también bajo 640 px, como en la app: hoy son
una y obligan a bajar mucho para leer cuatro cifras.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Relleno de 16, el de `metric-card`, y no 24: a 375 dos cifras caben mejor.
- «$ 12.480.000» a media pantalla baja a 15; con una cifra así conviene ponerla la primera, a lo ancho.

## Dudas abiertas

- ¿Caben dos cifras de dinero largas («$ 12.480.000») a 375? Hay que probarlo con datos reales; si no,
  la cifra baja de tamaño sola.
