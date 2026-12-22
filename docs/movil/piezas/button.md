# Button en móvil

## Pieza web actual

`src/components/ui/button.tsx`. El botón de shadcn con seis variantes (`default`, `outline`,
`secondary`, `ghost`, `destructive`, `link`) y ocho tamaños. Mide 24, 28, 32 y 36 px de alto, con
radio `rounded-lg` y letra de 14 px (12 en `xs`). Con dedo (`pointer: coarse`), un `::after` invisible
lleva la zona de toque a 44 px sin cambiar el dibujo (`globals.css`).

La versión nativa existe: `apps/mobile/src/vaho/primitives/Button.tsx` (beta).

## Cómo lo resuelven otros

### Apple HIG · Buttons
<https://developer.apple.com/design/human-interface-guidelines/buttons>
- Zona de toque de 44 × 44 pt como mínimo, se toque con el dedo o con el puntero.
- Todo botón propio necesita estado pulsado; sin él, parece que no responde.
- El preferido se distingue por estilo, no por tamaño.
- En iOS, el botón puede mostrar un indicador de actividad dentro y cambiar la etiqueta
  («Checkout» → «Checking out…»).

### Material 3 · Common buttons (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/CommonButton.md>
- M3 Expressive trae cinco tamaños (extra pequeño a extra grande), forma redonda o cuadrada y la forma
  cambia al pulsar.
- Android pide 48 × 48 dp de blanco táctil
  (<https://developer.android.com/guide/topics/ui/accessibility/apps>); los botones de Compose ya lo
  imponen.

### Ant Design Mobile · Button
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/button/index.en.md>
- Cuatro tamaños (`mini`, `small`, `middle`, `large`), `block` para el ancho completo y `loading` con
  `loadingText`. `loading="auto"` sigue la promesa de `onClick`.

### Polaris · Button
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/actions/button.mdx>
- `fullWidth` para columnas estrechas o botones apilados; estado de carga propio.

## Decisión para Vaho

- **Medidas.** Se conservan los nombres de tamaño; cambia lo que miden. `xs` 28, `sm` 36, `default` 44
  (iOS) o 48 (Android), `lg` 52. Los de 28 y 36 completan el blanco con `hitSlop`. Letra de 17 en
  `default` y `lg`, 15 en `sm` y 13 en `xs`. Radio `rounded-xl` en los grandes. En la web bajo 1024 px
  el dibujo no cambia: el `::after` da los 44 px.
- **Al tocar.** `onPress` en vez de `onClick`. iOS oscurece el fondo; Android pinta el ripple. Sin
  háptico por defecto (ola B, decisión 4): el resultado vibra desde el aviso, no desde el botón.
- **Estados.** La app no tiene «encima» (hover). Gana «cargando», que la web no tiene en el botón.
- **Disposición.** En la web van en fila, el principal al final. En la app, en el pie de una hoja o un
  formulario, se apilan a lo ancho con el principal arriba; las secundarias de pantalla van a la
  cabecera o al menú «Más».
- **Lector.** El nombre es el texto. En los de solo icono, `aria-label` es obligatorio en las dos; la
  web suma tooltip y la app no lo tiene.
- **Solo en la app.** `loading` + `loadingLabel`, `haptic` y `fullWidth`.
- **Solo en la web.** `asChild` (un enlace con forma de botón), `type="submit"` y `form`, hover.

## Diferencias con la matriz

La matriz decía «háptico ligero». Lo corrigió la ola B y lo mantengo: el botón no vibra por defecto.
La clase «igual» se queda: mismas variantes y nombres de tamaño.

## Dudas abiertas

- ¿La web suma `loading` al `Button`? Hoy solo lo tiene `AIButton` y la app lo trae de serie.
- ¿Adoptamos el cambio de forma al pulsar de M3 Expressive en Android? Hoy solo cambia el color.
