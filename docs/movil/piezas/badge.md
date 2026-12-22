# Badge en móvil

## Pieza web actual

`src/components/ui/badge.tsx`. Etiqueta de 20 px de alto, letra de 12 en `medium`, radio de 6
(`rounded-md`) y relleno de 8 a los lados. Doce variantes: `default`, `secondary`, `destructive`,
`outline`, `ghost`, `link`, `neutral` y cinco de estado (`positive`, `caution`, `warning`, `negative`,
`info`). Con `asChild` puede ser un enlace con hover.

En la app: `apps/mobile/src/vaho/data-display/Badge.tsx`. Píldora (`rounded-full`) con letra de 13,
relleno de 10 y 4, alto según la letra. Diez variantes, sin `ghost` ni `link`, y tope de letra grande de
×1,5. Un icono opcional antes del texto. No se pulsa.

## Cómo lo resuelven otros

### Apple HIG · Tab bars
<https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- La insignia de Apple es un óvalo rojo con número sobre una pestaña. Resérvala para lo crítico.

### Material 3 · Badges (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BadgeDrawable.md>
- Dos tamaños, punto y con número, sobre iconos de navegación. `maxNumber` acota la cifra.

### Polaris · Badge
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/badge.mdx>
- Etiqueta del tono de un objeto: una palabra, dos si el estado es complejo, y en pasado («Pagado»).

### Ant Design Mobile · Badge
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/badge/index.en.md>
- Número, texto o punto rojo arriba a la derecha de lo que marca.

## Decisión para Vaho

La matriz acierta: misma etiqueta. No es la insignia de Apple ni la de Material; esa la pone la barra de
pestañas del sistema.

- **Medidas.** Web: 20 px fijos, letra de 12 y radio de 6. App: alto según la letra, mínimo unos 24 pt,
  letra de 13 y píldora.
- **Al tocar.** Web: no se toca, salvo con `asChild` como enlace. App: nunca se toca; para filtrar está
  `Chip`.
- **Estados.** Web: reposo, encima y foco si es enlace. App: solo reposo; a lo grande crece hasta ×1,5.
- **Disposición.** Web: en línea junto al texto o en una celda. App: al final de la fila o bajo el título,
  sin partirse en dos líneas.
- **Lector.** Web: texto dentro de un `span`, leído con su fila. App: texto plano, leído con la fila que
  lo contiene.
- **Solo en la app.** El tope de letra grande de ×1,5.
- **Solo en la web.** `asChild`, las variantes `ghost` y `link`, y el hover.

## Diferencias con la matriz

Ninguna en clase ni ola. El radio no casa: 6 px en la web y píldora en la app. Hay que elegir uno.

## Fallos de la web vistos

- El alto fijo de 20 px corta la letra cuando el navegador la agranda: `h-5` no deja crecer.

## Dudas abiertas

- El alto mínimo de 24 pt de la app sale de su relleno y su interlínea (4 + 16 + 4); no lo medí en un
  teléfono.
