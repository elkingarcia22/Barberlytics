# KpiCard en móvil

## Pieza web actual

`src/components/charts/KpiCard.tsx`. Tarjeta de indicador con 24 px de relleno: título de 14, cifra de 30
en negrita, variación de 14 teñida por `trend`, descripción de 12 y una `SparklineChart` de 40 px con globo.
Cero usos: el producto usa `MetricCard` (59 usos), que hace lo mismo con acento, icono y detalle.

No hay versión nativa. La matriz la absorbe en `metric-card` (ola F).

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- La gráfica pequeña sirve de vistazo o de vista previa de una grande en otra vista.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta con contorno por defecto, esquina media y ripple al tocar si se puede pulsar.

### Polaris Viz
<https://github.com/Shopify/polaris-viz>
- Su paquete nativo solo trae líneas y barras pequeñas para tarjetas; la cifra la pone la tarjeta.

## Decisión para Vaho

En la app no existe `KpiCard`. La cifra con su tendencia es `MetricCard` con `chart` y
`chartPlacement="bottom"`.

- **Medidas.** Las de `MetricCard`: relleno de 16 pt, título de 15, cifra de 28 y la línea de 32 pt.
- **Al tocar.** Toda la tarjeta abre su hoja de detalle, con estado pulsado. La línea no se toca.
- **Estados.** Cargando con silueta, sin medición («Sin datos»), cifra larga que baja de tamaño.
- **Disposición.** Dos por fila; una por fila con letra grande.
- **Lector.** Una lectura: título, cifra y si sube o baja, con si es bueno.
- **Solo en la app.** Abrir la hoja de detalle al tocar la tarjeta.
- **Solo en la web.** `actions` y `footer` libres, y el globo de la línea.

## Diferencias con la matriz

Ninguna: se absorbe en `metric-card`. Propongo retirarla también de la web (`RETIRED` en
`changes.ts`) y pasar su ficha a `MetricCard`.

## Dudas abiertas

- ¿Alguien fuera de este repo usa `KpiCard` por el MCP? Antes de retirarla, revisar `ver_cambios`.
