# ThemaIcon en móvil

## Pieza web actual

`src/icons/ThemaIcon.tsx`. El icono del sistema: concepto → Hugeicons por el registro. Cinco tallas: `xs`
14, `sm` 16, `md` 24, `lg` 32 y `xl` 40 px, trazo de 1,5 y ocho tonos de token. Es decorativo por
defecto; `sparkles` lo dibuja el orbe de Clipper.

La nativa existe: `apps/mobile/src/vaho/icons/ThemaIcon.tsx`. Mismo registro y tallas, color del tema
nativo y `label` → `accessibilityLabel`. `sparkles` todavía es el glifo, no el orbe.

**Fallo de la web:** con `decorative={false}` y sin `label`, el nombre es `` `${name} icon` ``. El lector
dice, por ejemplo, «calendar icon»: en inglés y con la palabra «icon», que Polaris prohíbe.

## Cómo lo resuelven otros

### Apple HIG · SF Symbols
<https://developer.apple.com/design/human-interface-guidelines/sf-symbols>
- Nueve pesos que casan con los de la letra y tres escalas relativas a la altura de mayúscula.

### Apple HIG · Icons
<https://developer.apple.com/design/human-interface-guidelines/icons>
- Mismo tamaño, detalle y grosor en todos los iconos de la app; peso parecido al del texto vecino.
- Los iconos propios llevan descripción para VoiceOver.

### Material Symbols (Google Fonts)
<https://developers.google.com/fonts/docs/material_symbols>
- Tamaño óptico de 20 a 48 dp y 24 como talla preferida. El eje «grade» iguala icono y texto.

### Polaris · Icon
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/icon.mdx>
- `accessibilityLabel` solo si el icono dice algo que el texto no dice; nunca «Circle plus icon».

## Decisión para Vaho

Igual, como dice la matriz. Lo que cambia es la escala con la letra y el cromo del sistema.

- **Medidas.** Las mismas cinco tallas en pt/dp. Dentro de botones y filas escala con la letra del
  sistema, con tope de 1,5 (`scaleWithText`, ola B).
- **Al tocar.** Nunca es el blanco: lo es el botón o la fila, con 44 pt / 48 dp.
- **Estados.** Web: tono y `transition-colors` al cambiar de color en un hover. App: tono, sin
  transición: no hay hover.
- **Disposición.** Igual en el contenido. En pestañas y cabecera la app usa SF Symbols y Material
  Symbols, porque es cromo del sistema.
- **Lector.** Web: `aria-hidden` o `role="img"` con `aria-label`. App: `accessible={false}` o
  `accessibilityLabel`. Sin `label`, los dos lo saltan.
- **Solo en la app.** `color` con un token ya resuelto y la escala con la letra.
- **Solo en la web.** `decorative`, `className` y el orbe de Clipper en `sparkles`.

## Diferencias con la matriz

Ninguna. Propongo quitar el nombre de respaldo en inglés de la web: sin `label`, que sea decorativo,
como ya hace la app.

## Dudas abiertas

- El tope de 1,5 de la escala viene de la ola B; no lo vi en Apple ni en Material.
- ¿Llega el orbe de Clipper a la app en la ola H o se queda el glifo?
