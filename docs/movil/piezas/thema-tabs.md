# ThemaTabs en móvil

## Pieza web actual

`src/components/navigation/ThemaTabs.tsx`, sobre `ui/tabs`. Dos niveles: `view` (pista hundida de
36 px, `rounded-lg`, la activa en superficie) y `page` (40 px, la activa rellena en primario). Letra
de 13, contador apagado (`count`) y aviso de 18 px con número de 11 (`badge`, con tono opcional).
`fitContent` ajusta al texto y `scrollable` desliza la tira. Se usa en 27 archivos.

La nativa existe: `apps/mobile/src/vaho/navigation/ThemaTabs.tsx`. Hasta cinco pestañas es el
segmentado del sistema; con más, con letra grande o con aviso, una tira deslizable con raya abajo.

## Cómo lo resuelven otros

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Unos cinco segmentos en iPhone, del mismo ancho. O todo texto o todo icono, nunca mezclados.
- Sustantivos como etiqueta; para secciones distintas de la app, la barra de pestañas.

### Material 3 · Tabs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md>
- Primarias bajo la barra y secundarias dentro del contenido. 48 dp de alto (72 con icono encima),
  raya de 2 dp, modo fijo o deslizable con 72 dp de mínimo, y aviso en la pestaña.

### Ant Design Mobile · Tabs
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tabs/index.en.md>
- Raya de 2 px en primario; `stretch` reparte el ancho y, si no cabe, la tira se desliza.

### Polaris · Tabs
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/tabs.mdx>
- Por defecto, con más de tres pestañas; «fitted» para dos o tres en una columna estrecha.

## Decisión para Vaho

La matriz y la nativa aciertan. Lo que falta está en la web chica.

- **Medidas.** Web: pista de 36 (`view`) o 40 px (`page`), letra de 13 y aviso de 18. Con dedo, cada
  pestaña llega a 44. App: segmentado de 36 pt visibles y blanco de 44; la tira mide 48 con letra de 17.
- **Al tocar.** Web: clic, o flechas con el teclado. App: tocar cambia y vibra «selección»; en la tira
  se desliza de lado para ver las que no caben.
- **Estados.** Web: activa, encima, foco, desactivada, con contador y con aviso de color. App: activa,
  con contador y con punto. No hay «encima» ni aviso con número.
- **Disposición.** Web: rejilla a lo ancho, al texto o deslizable, según la prop. App: lo decide sola
  por número, letra y ancho; `fitContent` y `scrollable` no existen.
- **Lector.** Web: Radix da `tablist`, `tab` y `aria-selected`. App: «Ventas, pestaña, seleccionada,
  2 de 4»; el punto se dice «hay novedades».
- **Solo en la app.** El paso automático a tira deslizable y el háptico al cambiar.
- **Solo en la web.** `variant="page"`, `icon`, `badgeTone`, `fitContent` y `scrollable`.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Un pendiente: la ola A decidió que en la web chica `ThemaTabs`
fuera deslizable por defecto bajo 1024 px. El código aún no lo hace: con `isGrid`, seis pestañas se
aprietan en 343 px.

## Fallos de la web vistos

- Bajo 1024 px no pasa a tira deslizable sola (ver arriba).
- Letra de 13 en la pestaña: en el teléfono queda chica junto a los 16 de los campos.

## Dudas abiertas

- `variant="page"` (cambia la pantalla entera): ¿en la app debería ser una pila hermana y no un
  segmentado? Lo dejo en segmentado hasta ver un caso real.
