# Rating en móvil

## Pieza web actual

`src/components/forms/Rating.tsx`. Estrellas de 20 px (14 en `sm`, 28 en `lg`) separadas 4, con la cifra
escrita al lado. Editable es un `radiogroup` con un botón por estrella; con `allowHalf`, dos botones por
estrella de media anchura (10 px en el tamaño normal). Solo lectura es un `img` con «4 de 5».

Nativa: `apps/mobile/src/vaho/selection/Rating.tsx` (beta). Para calificar, cajas de 44 pt con estrella de
32 que se recorren deslizando, con vibración «selección» por estrella. Para leer, 16 pt. Es `adjustable`.

## Cómo lo resuelven otros

### Apple HIG · Rating indicators
<https://developer.apple.com/design/human-interface-guidelines/rating-indicators>
- Redondea a estrellas completas y no estira los símbolos. Solo existe en macOS: iOS no lo trae.

### Android · RatingBar
<https://developer.android.com/reference/android/widget/RatingBar>
- Se toca o se arrastra. Los estilos chico e indicador no admiten interacción.
- Desaconseja poner otros controles a los lados de un `RatingBar` editable.

### Ant Design Mobile · Rate
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/rate/index.en.md>
- Estrellas de 24 px, `allowHalf`, `allowClear` y `readOnly`.

## Decisión para Vaho

La matriz acierta: las mismas estrellas, más grandes, con háptico.

- **Medidas.** Calificar: 44 pt por estrella, icono de 32. Leer: 16 con la cifra.
- **Al tocar.** Tocar o deslizar; cada estrella vibra.
- **Estados.** Vacía, elegida, solo lectura y apagada. Sin medias para calificar.
- **Disposición.** Al calificar, sola en su fila, como pide Android.
- **Lector.** `adjustable` con «3 de 5 estrellas».
- **Solo en la app.** Deslizar y vibrar.
- **Solo en la web.** `allowHalf`, `icon` propio y tres tamaños.

## Diferencias con la matriz

Ninguna. La ola C dice «estrellas de 32 con blanco de 44»: lo construido coincide.

## Fallos de la web vistos

- Área táctil: estrellas de 20 px y mitades de 10 con `allowHalf`; no crecen con dedo.
- La ola C pide «estrellas grandes» en la web chica; hoy el tamaño no cambia con el ancho.

## Dudas abiertas

- La lectura en la app redondea al dibujar (`Math.round`): un 4,5 se ve como 5. ¿Se pinta la media?
