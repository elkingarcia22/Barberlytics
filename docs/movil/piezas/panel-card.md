# PanelCard en móvil

## Pieza web actual

`src/components/panel/PanelCard.tsx`. La tarjeta teñida que lleva lo principal del panel: `section`
con `rounded-2xl` (16 px), degradado del tono (15 % arriba, 5 % en medio, transparente abajo), relleno
de 12 (16 desde 640 px) y `gap-4`. Bajo 640 px se sale 4 px a cada lado (`-mx-1`). `PanelCardHead`:
rótulo de 12 en mayúsculas, título `Heading` 2 (30 px) con cifras tabulares, línea de 14 y un `aside`.

No hay versión nativa. La ola G la decide «igual».

## Cómo lo resuelven otros

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tres estilos (*elevated*, *filled*, *outlined*). La *filled* usa un color de contenedor, sin borde ni
  sombra: es lo más cerca del tinte plano.

### Apple HIG · Boxes
<https://developer.apple.com/design/human-interface-guidelines/boxes>
- Una caja separa con fondo o borde; los subgrupos van con relleno, no con otra caja.

### Polaris · Card
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- Lo que más importa primero, un título que diga para qué es y una sola acción principal.

### Ant Design Mobile · Card
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/card/index.en.md>
- Cabecera con título a la izquierda y `extra` a la derecha; el cuerpo debajo.

## Decisión para Vaho

Igual en estructura y props. Cambia el tinte: en la app es un fondo plano del tono al 10 %, sin
degradado. Es lo que recomienda la ola G y lo que hace la *filled card* de Material.

- **Medidas.** Web: radio 16, relleno 12 o 16, título de 30, rótulo de 12. App: radio 16, relleno 16,
  título de 28 (`Heading` 2), rótulo de 13 y línea de 15.
- **Al tocar.** Web: la tarjeta no se toca; se tocan sus campos y botones. App: tampoco; el `aside` se
  toca en 44 pt aunque se vea más chico.
- **Estados.** Web: cinco tonos según el momento. App: los cinco tonos, más cargando con `Skeleton` y
  letra grande, donde el `aside` baja bajo el título.
- **Disposición.** Web: arriba del panel, sangrando 4 px bajo 640. App: arriba de la pantalla, a lo
  ancho con el margen de página, sin sangrar.
- **Lector.** Web: `section` sin nombre y título `h2`. App: el título es encabezado y se lee rótulo,
  título y línea en ese orden; el tono se dice con palabra, no solo con color.
- **Solo en la app.** El fondo plano y el tono dicho al lector, porque el degradado no aporta en una
  pantalla chica.
- **Solo en la web.** El degradado y el sangrado de 4 px, que necesitan CSS.

## Diferencias con la matriz

Ninguna en clase ni ola. Bajaría el esfuerzo de M a S: sin `expo-linear-gradient` no hay paquete que
sumar.

## Fallos de la web vistos

- El tono solo se ve en el color: el lector no sabe que la cita va tarde si el texto no lo dice.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- No tiene estado de carga propio.

## Dudas abiertas

- ¿El 10 % plano se lee bien en oscuro? Hay que probarlo con los diez temas.
