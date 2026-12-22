# DashboardSection en móvil

## Pieza web actual

`src/components/blocks/DashboardSection.tsx` (con `DashboardGrid`). Un grupo de gráficas que responden
lo mismo, con un `SectionHeader` liviano: título de 18 px, descripción de 14 y `actions` a la derecha
desde `sm`. 12 px entre título y tarjetas. `DashboardGrid` reparte 12 columnas desde `lg` y una debajo.
Es una `section` con `aria-label` e `id` para llegar con un ancla (`scroll-mt-24`). No es una tarjeta.

No hay versión nativa todavía. Está decidida en la ola F.

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Un titular o resumen ayuda a entender lo esencial de un vistazo, como «Probable lluvia en la próxima
  hora» en Tiempo.
- Las gráficas del mismo dato mantienen tipo, colores y textos entre versiones.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- En el teléfono, tarjetas con 8 dp de margen; la tarjeta agrupa, la sección no.

### Polaris · Layout
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/layout.mdx>
- Las columnas iguales y las de 2/3 + 1/3 se apilan en pantalla chica.

## Decisión para Vaho

Una columna; cada gráfica a todo el ancho, con el título de la sección encima.

- **Medidas.** Web: título de 18 px, descripción de 14 y 12 px hasta las tarjetas. App: título de 20
  pt, descripción de 15 y 12 pt hasta las tarjetas.
- **Al tocar.** Web: la sección no responde; solo sus `actions` y sus tarjetas. App: tampoco; la
  pantalla se actualiza al tirar hacia abajo.
- **Estados.** Web: cargando con siluetas y con datos. App: los mismos, más vacío con motivo y sin
  conexión con «Actualizado hace 2 h».
- **Disposición.** Web: rejilla de 12 columnas desde `lg`. App: una columna en el teléfono y dos en
  iPad; un filtro de `actions` baja como chip bajo el título.
- **Lector.** Web: `section` con `aria-label` y el título como encabezado. App: el título es
  encabezado y el rotor de VoiceOver salta entre secciones.
- **Solo en la app.** `onRefresh` de la pantalla y `sectionId` para llegar con un scroll programado.
- **Solo en la web.** `id` con ancla en la URL y varios controles en `actions`.

## Diferencias con la matriz

Ninguna.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Tirar para actualizar es de la pantalla, no de la sección: no hay `onRefresh`.
- `staleLabel` y `emptyLabel` se dicen una vez para todo el grupo.

## Dudas abiertas

- ¿Dos secciones seguidas sin gráfica cargada se funden en un solo vacío? Propongo que cada una diga el
  suyo.
