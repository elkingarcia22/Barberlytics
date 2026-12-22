# Text en móvil

## Pieza web actual

`src/components/typography/Text.tsx`. Ejes `size` (12 · 14 · 16 · 18 · 20 px), `weight`, ocho `tone`,
`truncate` y `tabular`, más atajos `variant` (body, lead, muted, small, label, caption, code, eyebrow). Por
defecto mide 14 y es un `p`.

En la app: `apps/mobile/src/vaho/typography/Text.tsx`. La misma API con tamaños de teléfono: 13 · 15 · 17
· 20 · 22 pt, y por defecto 17, el cuerpo de iOS. El peso sale de la familia `Inter_*`. Lee la letra del
sistema (`useFontScale`) y la negrita (`useBoldText`); `TextClassContext` pasa el color de la caja.

## Cómo lo resuelven otros

### Apple HIG · Typography
<https://developer.apple.com/design/human-interface-guidelines/typography>
- 17 pt por defecto y 11 como mínimo en iOS. Mantén el truncado al mínimo cuando la letra crece.
- Con una letra propia fina, usa tamaños mayores que los recomendados.

### Material 3 · Typography (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Typography.md>
- *body* 16 · 14 · 12 sp y *label* 14 · 12 · 11 sp, en sp para que crezcan con la letra.

### Polaris · Text
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/typography/text.mdx>
- Variantes cerradas de tamaño, interlínea y peso; el cuerpo va de 11 a 14 px y no cambia por ancho.

## Decisión para Vaho

La matriz acierta: misma API, escala de teléfono.

- **Medidas.** Web: 12 a 20 px y 14 por defecto. App: 13 a 22 pt y 17 por defecto, sin tope en el cuerpo.
- **Al tocar.** Web: se selecciona con el ratón. App: no se selecciona salvo con `selectable`, para copiar
  un teléfono o un código.
- **Estados.** Web: ninguno; crece con el zoom. App: crece con la letra del sistema; `truncate` pasa de
  una a dos líneas desde ×1,35.
- **Disposición.** Web: en línea o en bloque según `as`. App: siempre un bloque de `Text` de React
  Native.
- **Lector.** Web: texto plano en su etiqueta. App: texto plano; `eyebrow` es mayúscula de estilo para que
  VoiceOver no deletree.
- **Solo en la app.** La negrita del sistema, `maxScale` y el color heredado de la caja.
- **Solo en la web.** `as` para elegir la etiqueta HTML.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- `caption` y `small` quedan en 13 pt en la app: por encima de los 11 mínimos de Apple, pero ¿se leen
  bien con luz de barbería? Falta probarlo.
