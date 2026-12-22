# TicketCard en móvil

## Pieza web actual

`src/components/data-display/TicketCard.tsx`. Una entrada: talón de 80 px de ancho (relleno de marca o
gris), línea discontinua de 2 px y dos muescas de radio 8 recortadas con `mask-image`. Cuerpo con
`p-3.5` y `gap-2.5`, `rounded-2xl` y sombra en el envoltorio. 1 uso: la nota de cada parte de la
visita en la reserva.

## Cómo lo resuelven otros

### Apple HIG · Wallet
<https://developer.apple.com/design/human-interface-guidelines/wallet>
- La entrada de evento tiene zonas fijas: cabecera, principal, secundaria. El frente, sin ruido.
- Solo se ofrece «Añadir a Apple Wallet» cuando una acción crea un pase de verdad.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta con borde de 1 dp, forma media y 8 dp de margen en el teléfono.

### Ant Design Mobile · Card
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/card/index.en.md>
- Contenedor con cabecera y cuerpo que se tocan por separado.

### Polaris · Card
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- Radio de 8 y relleno de 16; el radio puede cambiar por tamaño de pantalla.

## Decisión para Vaho

Igual, como dice la matriz. Es la misma entrada; solo cambia cómo se dibuja la muesca.

- **Medidas.** Talón de 80 pt, muescas de radio 8, radio 16, cuerpo con 14 pt de relleno. Lo que se
  toca dentro mide 44 pt.
- **Al tocar.** La tarjeta no se toca; solo los botones del cuerpo.
- **Estados.** `brand` y `neutral`, en claro y en oscuro. Con letra grande el talón crece en alto.
- **Disposición.** A lo ancho en la columna de la reserva, con 16 pt a los lados.
- **Lector.** El talón se oculta; el cuerpo se lee como un grupo.
- **Solo en la app.** Nada por ahora. Wallet queda en dudas.
- **Solo en la web.** `className` y las props de `section`.

## Diferencias con la matriz

Ninguna.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La silueta es un trazo en SVG, con las muescas como arcos. No hace falta pintar el fondo encima.

## Dudas abiertas

- ¿Pasa a Apple Wallet o Google Wallet? La HIG lo pide solo para un pase real, no para una nota.
- La sombra en React Native se recorta con el SVG: hay que probarla en Android.
