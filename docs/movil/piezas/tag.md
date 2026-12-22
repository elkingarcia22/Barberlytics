# Tag en móvil

## Pieza web actual

`src/components/utility/Tag.tsx`. Etiqueta de categoría, no de estado. Mide unos 22 px de alto:
`px-2 py-0.5`, letra de 12, `rounded-md` y borde. Cinco tonos. Con `removable` lleva una equis de 12 px
con `aria-label` «Eliminar {label}». Es un `div`, sin rol.

La nativa existe: `apps/mobile/src/vaho/data-display/Tag.tsx`, de 28 pt, letra de 15 y equis de 20 que
se toca en 44/48.

## Cómo lo resuelven otros

### Material 3 · Chips (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- El chip de entrada mide 32 dp como mínimo y se toca en 48 dp, con un inset invisible.
- La equis mide 18 dp y trae su descripción por defecto. TalkBack lee el texto sin más etiquetas.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- El control mide 44 × 44 pt por defecto y 28 × 28 como mínimo. El tono no basta solo con color.

### Polaris · Tag
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/tag.mdx>
- La equis lleva el nombre de la etiqueta en su `aria-label`. Tras quitarla, el foco pasa a lo siguiente.
- Las etiquetas van junto al campo con que se agregan. El estado es `Badge`, no `Tag`.

### Atlassian · Tag
<https://atlassian.design/components/tag/usage>
- Metadatos de baja prioridad. Ancho máximo de 200 px y el texto se corta. El estado es un lozenge.

### Ant Design Mobile · Tag
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tag/index.en.md>
- Solo color, relleno y esquina redonda. No trae quitar: en móvil la etiqueta suele ser de lectura.

## Decisión para Vaho

La matriz acierta: es la misma etiqueta. La app ya resuelve el toque; la web no.

- **Medidas.** App: 28 pt de alto, letra de 15, `rounded-md`. La equis mide 20 y se toca en 44/48 con
  `hitSlop`. La letra crece hasta 1,5 veces (`MAX_SCALE.chrome`).
- **Al tocar.** La etiqueta no reacciona. Solo la equis: un toque la quita, sin vibrar.
- **Estados.** App: reposo y equis pulsada (opacidad). La web tiene encima en la equis y le falta un foco
  visible.
- **Disposición.** En una fila que salta de línea. En una ficha, bajo el nombre. Si son muchas, las que
  sobran se resumen en «+3».
- **Lector.** Se lee el texto. La equis es un botón «Quitar {label}».
- **Solo en la app.** El tamaño de la equis según la plataforma.
- **Solo en la web.** `removable` como prop aparte de `onRemove`, y los atributos HTML.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo.

Fallos de la web que no arreglé:
- **Área táctil.** La equis mide 12 px y no se agranda con dedo. La regla de `pointer: coarse` de
  `globals.css` no la alcanza: no lleva `data-slot="button"` ni rol que la regla mire.
- **Texto.** La web dice «Eliminar {label}» y la app «Quitar {label}». Quitar una etiqueta no borra
  nada: «Quitar» es lo correcto.
- **Foco.** La equis no tiene anillo de foco. Tras quitarla, el foco se pierde.
- El comentario de la pieza está en inglés.

## Dudas abiertas

- Al quitar, ¿el foco va a la etiqueta siguiente, como en Polaris? Hoy ninguna de las dos lo mueve.
- ¿Ancho máximo con corte, como Atlassian (200 px)? Ni la web ni la app lo ponen.
