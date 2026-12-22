# Carousel en móvil

## Pieza web actual

`src/components/ui/carousel.tsx`. Embla: cada `CarouselItem` a lo ancho. Flechas `icon-sm` (28 px)
redondas, a 48 px fuera del carrusel (`-left-12`, `-right-12`). Flechas del teclado.
`aria-roledescription` «carousel» y «slide». Tres usos, todos en la reserva: visor de fotos, tira de
fotos y reseñas. No hay versión nativa (ola G).

## Cómo lo resuelven otros

### Apple HIG · Page controls
<https://developer.apple.com/design/human-interface-guidelines/page-controls>
- Puntos centrados abajo. Tocar a un lado del punto actual pasa de página; arrastrar sobre ellos
  recorre. Más de unos diez puntos ya no se cuentan.

### Material 3 · Carousel (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Carousel.md>
- Multi-browse, sin contenedor, hero y pantalla completa. Se recomienda ajustar al elemento más
  cercano (`CarouselSnapHelper`).

### Ant Design Mobile · Swiper
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/swiper/index.en.md>
- Gesto, `autoplay`, `loop` opcional e indicador de página propio.

## Decisión para Vaho

Confirmo la ola G: `ScrollView` horizontal con `pagingEnabled` y puntos propios.

- **Medidas.** Página a lo ancho con 16 pt de margen; puntos de 8 pt en una franja de 44.
- **Al tocar.** Deslizar; tocar a un lado de los puntos pasa de página. Vibra «selección» si lo hizo
  el dedo.
- **Estados.** Una página sin puntos; varias con puntos; más de diez con contador «2 de 14».
- **Disposición.** Puntos centrados debajo. El visor de fotos va en un modal a pantalla completa
  (la forma «pantalla completa» de Material).
- **Lector.** Ajustable: «Foto 2 de 5»; deslizar arriba o abajo cambia de página.
- **Solo en la app.** Vibración y acciones del lector.
- **Solo en la web.** Flechas, teclado, vertical y `loop`.

## Diferencias con la matriz

Ninguna en clase ni ola. Sumo la regla de los diez puntos (Apple) y el contador.

## Fallos de la web vistos

- Las flechas viven 48 px fuera del carrusel: a 375 px salen de la pantalla. Los usos de la reserva
  las recolocan a mano (`static`, `left-8`).
- Sin nombre propio, las flechas dicen «Previous slide» y «Next slide», en inglés. La reserva les da
  nombre en español.
- `aria-roledescription` dice «carousel» y «slide» en inglés.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Tocar la mitad izquierda de los puntos vuelve y la derecha avanza.

## Dudas abiertas

- Los puntos de 8 pt vienen de la ficha de `thema-carousel`, no de Apple: el sistema no da la medida.
