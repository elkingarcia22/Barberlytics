# ThemaCarousel en móvil

## Pieza web actual

`src/components/media/ThemaCarousel.tsx`. Envuelve el `Carousel` de shadcn (Embla) con `SectionHeader`,
flechas (ocultas bajo 768 px, no bajo 1024) y puntos opcionales: botones de 6 px de alto, 24 de ancho el
actual y 6 los demás. Admite `loop` y `orientation` vertical. Cero usos en el producto.

## Cómo lo resuelven otros

### Apple HIG · Page controls
<https://developer.apple.com/design/human-interface-guidelines/page-controls>
- Puntos centrados abajo; más de unos diez ya no se cuentan.
- Tocar a un lado del punto actual pasa de página; arrastrar sobre los puntos recorre.

### Material 3 · Carousel
<https://github.com/material-components/material-components-android/blob/master/docs/components/Carousel.md>
- Multi-browse, uncontained, hero y pantalla completa, con `CarouselSnapHelper`.

### Ant Design Mobile · Swiper y PageIndicator
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/swiper/index.en.md>
- `autoplay` apagado por defecto, `slideSize` para ver la siguiente asomando y un indicador aparte.

## Decisión para Vaho

Confirmo la ola G: en la app **se absorbe en `carousel`**. La cabecera ya es `SectionHeader`.

- **Medidas.** Página a lo ancho con 16 pt de margen; puntos de 8 pt en una franja tocable de 44.
- **Al tocar.** Deslizar con `pagingEnabled`; tocar a un lado de los puntos avanza o retrocede.
- **Estados.** Una página (sin puntos) o varias. Con «Reducir movimiento», sin autoavance.
- **Disposición.** `SectionHeader` y debajo el `carousel`.
- **Lector.** `adjustable`, «Foto 2 de 5».
- **Solo en la app.** Nada propio: es `carousel`.
- **Solo en la web.** `showControls`, vertical y `loop`.

## Fallos de la web que vi

- Los puntos miden 6 px y no reciben el `::after` de 44 (son `button` sin `data-slot`). Con el dedo son
  casi imposibles de acertar.
- Las flechas se esconden bajo 768 px, no bajo 1024 como pide la ola G.

## Diferencias con la matriz

Ninguna: «se absorbe en `carousel`» es correcto.

## Dudas abiertas

- Los 8 pt de los puntos son una propuesta; la HIG no publica la medida del punto.
