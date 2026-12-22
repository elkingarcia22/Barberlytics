# GlassIcon en móvil

## Pieza web actual

`src/icons/GlassIcon.tsx`. Una ilustración de cristal: un squircle con degradado, un segundo blob más
claro desenfocado y el glifo del registro en blanco. Tallas fijas de 48, 64 y 96 px; el glifo ocupa 26
de las 64 unidades del lienzo, con trazo de 1,75. Ocho tonos (`violet`…`brand`). Sin `label` es
decorativa (`aria-hidden`). La usan `EmptyState`, `ProcessCenter` y el diálogo de comentarios.

No hay versión nativa todavía. El `EmptyState` de la app usa hoy un `ThemaIcon` en una caja de 56 pt.

## Cómo lo resuelven otros

### Apple HIG · Icons
<https://developer.apple.com/design/human-interface-guidelines/icons>
- Separa los iconos de interfaz (formas simples) de los de app (sombras, texturas, brillos).
  GlassIcon es del segundo tipo: ilustración, no icono de control.
- Pide vector (PDF o SVG) para que escale, y texto alternativo en los iconos propios.

### Material Symbols (Google Fonts)
<https://developers.google.com/fonts/docs/material_symbols>
- Tamaño óptico de 20 a 48 dp: el trazo se ajusta al tamaño. Más allá de 48 ya no es un símbolo.

### Polaris · Icon
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/icon.mdx>
- El texto alternativo no describe el dibujo ni dice «icono», y no repite el texto de al lado.

## Decisión para Vaho

La matriz acierta: es la misma pieza, en `react-native-svg`.

- **Medidas.** Las mismas tres tallas, en pt: 48, 64 y 96. No escala con la letra: es ilustración y
  su texto de al lado ya crece.
- **Al tocar.** No se toca nunca. Si va en un atajo, el blanco es la tarjeta o la fila entera.
- **Estados.** Web: solo el tono. App: el tono y, con «Reducir transparencia», el blob sin desenfoque.
- **Disposición.** Centrada sobre el título de un vacío (64) o a la izquierda de un atajo (48). La de 96
  solo en pantallas de bienvenida.
- **Lector.** Decorativa por defecto en los dos. En la app, sin `label`, `accessible={false}`.
- **Solo en la app.** El blob plano con «Reducir transparencia» y, si los filtros cuestan en Android de
  gama baja, una imagen ya pintada por tono y talla.
- **Solo en la web.** `className` para colocarla y el tono `brand`, que lee variables CSS. En la app el
  degradado de marca sale de los tokens resueltos del tema.

## Diferencias con la matriz

Ninguna en clase ni ola. Un ajuste: el `EmptyState` nativo debería usar GlassIcon y no un `ThemaIcon` en
caja, para que el vacío se vea igual en los dos lados.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La mancha de atrás es un degradado radial, no un desenfoque: no hace falta otra versión para «Reducir transparencia» ni una imagen para Android.
- La web y la app leen los mismos números y tonos (`src/icons/glass.ts`).
- `EmptyState` ya la usa, como en la web.

## Dudas abiertas

- El coste de `feGaussianBlur` en Android de gama baja no está medido. Lo dice la ola B; sin medir, no
  hay cifra.
- Que `react-native-svg` implemente los dos filtros viene de la ola B; no abrí su documentación.
