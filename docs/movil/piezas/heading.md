# Heading en móvil

## Pieza web actual

`src/components/typography/Heading.tsx`. Seis niveles: 36 · 30 · 24 · 20 · 18 · 16 px, con el 1 a 48 px
desde `lg`. Peso `semibold` por defecto, `tone` y `truncate`. La etiqueta sale del nivel (`h2` para
`level={2}`) salvo que `as` diga otra.

En la app: `apps/mobile/src/vaho/typography/Heading.tsx`. Niveles 34 · 28 · 22 · 20 · 18 · 17 pt, en
`bold` hasta el 2. Cada nivel tiene un tope de letra grande (`MAX_SCALE`: 1,75 el 1, 2 el 2, 2,3 el 3…)
para que los títulos crezcan menos que el cuerpo. Lleva `role="heading"`.

## Cómo lo resuelven otros

### Apple HIG · Typography
<https://developer.apple.com/design/human-interface-guidelines/typography>
- Cuerpo de 17 pt por defecto y 11 como mínimo en iOS. Los estilos de texto crecen con la letra del
  sistema.
- Que la letra grande trunque lo mínimo posible.

### Apple HIG · VoiceOver
<https://developer.apple.com/design/human-interface-guidelines/voiceover>
- Títulos y encabezados para recorrer la jerarquía; el rotor salta por encabezados.

### Material 3 · Typography (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Typography.md>
- Escala con *headline* 32 · 28 · 24 sp y *title* 22 · 16 · 14 sp. Los sp crecen con la letra.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/principles>
- `heading()` en la semántica: TalkBack puede saltar de encabezado en encabezado.

### Polaris · Text
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/typography/text.mdx>
- Los títulos grandes (36, 30, 24, 20) son *responsive*: cambian de tamaño por ancho; los chicos no.

## Decisión para Vaho

La matriz acierta: misma pieza, otra escala.

- **Medidas.** Web: 36 a 16 px, el 1 sube a 48 desde `lg`. App: 34 a 17 pt, con tope de letra grande por
  nivel.
- **Al tocar.** No se toca en ningún lado; solo se lee.
- **Estados.** Web: ninguno; el zoom del navegador lo agranda todo igual. App: crece con la letra del
  sistema hasta su tope, y `truncate` pasa a dos líneas a lo grande.
- **Disposición.** Web: el 1 es el título de la página. App: casi todo es 2 a 4; el 1 lo pone la
  cabecera grande del sistema.
- **Lector.** Web: `h1`–`h6`, con su nivel. App: `role="heading"` sin nivel, porque React Native no lo
  anuncia.
- **Solo en la app.** El tope de letra grande y la negrita del sistema, que sube un peso.
- **Solo en la web.** `as` para cambiar la etiqueta y el salto de tamaño en `lg`.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- ¿Se usa `level={1}` en la app, o lo pone siempre la cabecera nativa? Sigue abierta desde la ola B.
- Cómo aplica Android 14 su curva no lineal a React Native: hay que medirlo en el emulador.
