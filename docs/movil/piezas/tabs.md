# Tabs en móvil

## Pieza web actual

`src/components/ui/tabs.tsx`, sobre Radix, con un fondo que se desliza (framer-motion, resorte). La
pista mide 36 px (`h-9`, variante `view`) o 40 (`page`); cada pestaña, el alto de la pista menos 8, con
letra de 13. La activa va en `surface` con sombra, o en primario en `page`. Con dedo, `[role="tab"]`
llega a 44 por la regla de `globals.css`. Se compone a mano: `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`.

En la app no hay pieza aparte: es `ThemaTabs` (`apps/mobile/src/vaho/navigation/ThemaTabs.tsx`).

## Cómo lo resuelven otros

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- No más de unos cinco segmentos en iPhone, de igual ancho, con sustantivos cortos.
- Sirve para cambiar entre vistas muy relacionadas, como en la hoja de nuevo evento de Calendario.

### Apple HIG · Tab bars
<https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- La barra de pestañas de abajo es para las secciones de la app, no para vistas de una pantalla.

### Material 3 · Tabs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md>
- Primarias bajo la barra superior y secundarias dentro del contenido. Alto de 48 dp, raya de 2 dp,
  modo fijo o con scroll.

### Ant Design Mobile · Tabs
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tabs/index.en.md>
- Raya activa de 2 px, letra de 17 y cabecera estirada a lo ancho por defecto.

### Polaris · Tabs
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/tabs.mdx>
- Mismo tipo de contenido en cada pestaña, nombres de una palabra; ajustadas con dos o tres en columna estrecha.

## Decisión para Vaho

La matriz acierta: se transforma. Hasta cinco, control segmentado; con más, tira con raya.

- **Medidas.** Web: pista de 36 o 40, letra de 13 y toque de 44 con dedo. App: segmentado del sistema;
  la tira mide 48 de alto, con letra de 17 y raya de 2.
- **Al tocar.** Web: clic o flechas del teclado. App: tocar cambia y vibra «selección»; la tira se desliza de lado.
- **Estados.** Web: activa, encima, foco y desactivada. App: activa, pulsada y con punto de novedades;
  no hay desactivada.
- **Disposición.** Web: en fila, el contenido debajo. App: bajo la cabecera, a lo ancho; con letra
  grande, tres segmentos como mucho.
- **Lector.** Web: `tablist`, `tab` y `aria-selected` de Radix. App: el segmentado dice «1 de 3»; en la
  tira, «Citas, hay novedades».
- **Solo en la app.** El cambio solo entre segmentado y tira y el punto de `badge`.
- **Solo en la web.** `orientation="vertical"`, la variante `page` y el fondo con resorte.

## Diferencias con la matriz

Ninguna. La API cambia: la app pide un arreglo `tabs` y la pantalla pinta el contenido. No hay
`TabsContent` en el teléfono.

## Dudas abiertas

- El alto del segmentado de iOS no sale en la página de Apple. No lo pongo.
- ¿Deslizar el contenido de lado para cambiar de pestaña? Material lo hace; hoy la app no.
