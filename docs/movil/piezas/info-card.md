# InfoCard en móvil

## Pieza web actual

`src/components/layout/InfoCard.tsx`. Un bloque de datos con título: radio de 16, borde, `p-card` (24 px
en densidad normal) y la sombra de tarjeta. El título lo pone `SectionHeader`; con `accent`, un `h3` de
14 con la barra de 3 px. Las acciones van a la derecha y bajan si no caben. Trae `InfoCardSkeleton` y
`Stat` (caja de radio 8 con relleno de 12, letra de 12 y 14).

No hay versión nativa con este nombre. La app tiene `Card` (`rounded-2xl`, `p-card`) en
`apps/mobile/src/vaho/data-display`.

**Fallo de la web:** sin `accent`, la `section` no tiene `aria-labelledby` y el lector no la nombra.

## Cómo lo resuelven otros

### Apple HIG · Boxes
<https://developer.apple.com/design/human-interface-guidelines/boxes>
- Un título breve ayuda a VoiceOver a prever lo que hay dentro. Nada de cajas dentro de cajas.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta con borde, rellena o elevada (1 dp); en el teléfono, 8 dp de margen entre tarjetas.

### Polaris · Card
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- Radio de 8 y relleno de 16; `roundedAbove` quita el radio por debajo de un ancho.

### Ant Design Mobile · Card
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/card/index.en.md>
- Cabecera con título, icono y `extra` a la derecha; relleno de 12 y radio de 8.

## Decisión para Vaho

La matriz acierta: el mismo bloque, sobre la `Card` nativa.

- **Medidas.** Web: radio 16 y relleno de 24. App: radio 16 pt y `p-card` del tema, título de 17 y
  descripción de 15. Las acciones de la cabecera se tocan en 44.
- **Al tocar.** Web: el bloque no se pulsa; solo sus acciones. App: igual por defecto, y con `onPress`
  la tarjeta entera se pulsa y se oscurece.
- **Estados.** Web: normal, `accent` y cargando con `InfoCardSkeleton`. App: los mismos más pulsado
  cuando es tocable.
- **Disposición.** Web: en rejillas de dos o tres columnas en la ficha y el tablero. App: una columna a
  lo ancho; una acción corta a la derecha, más de una debajo del título.
- **Lector.** Web: `section`, con nombre solo en `accent`. App: el título lleva `role="header"` y la
  tarjeta tocable se lee como un botón.
- **Solo en la app.** `onPress` en la tarjeta entera con su estado pulsado.
- **Solo en la web.** `className` para la rejilla del tablero y `testId`; en la app es `testID`.

## Diferencias con la matriz

Ninguna. Propongo que la web nombre siempre la `section` con su título, como ya hace `accent`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Con `onPress` no lleva `actions`: un botón dentro de otro no se alcanza con el lector.

## Dudas abiertas

- ¿Cuánto vale `p-card` en el teléfono con densidad normal? Sale del mismo token, pero no lo comprobé en
  un dispositivo.
- Material pide 8 dp entre tarjetas; Vaho usa `gap-stack`. No sé si coinciden.
