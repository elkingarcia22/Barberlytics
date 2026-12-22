# TruncationTooltip en móvil

## Pieza web actual

`src/components/overlays/TruncationTooltip.tsx`. Se monta una vez y vigila el documento: si un texto
cortado con elipsis (`truncate`, `line-clamp-*`) recibe el puntero 300 ms o el foco de teclado, enseña el
texto entero en un `Tooltip` (letra de 12, `max-w-xs` de 320 px, `px-3 py-1.5`). Ignora el dedo a
propósito: `pointerType === "touch"` no hace nada. No tiene versión nativa ni la tendrá.

## Cómo lo resuelven otros

### Apple HIG · Typography
<https://developer.apple.com/design/human-interface-guidelines/typography>
- Pide recortar lo mínimo cuando crece la letra. En regiones con scroll no recortes, salvo que se pueda
  abrir otra vista con el resto. Propone apilar el texto sobre lo secundario y quitar columnas.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Textos cortos para no recortar; si hay mucho texto, solo el título en la fila y el resto en el detalle.
  La elipsis en medio ayuda a distinguir nombres que empiezan igual.

### Material 3 · Tooltips (Compose)
<https://developer.android.com/develop/ui/compose/components/tooltip>
- El tooltip simple es para botones de icono; en el teléfono sale con pulsación larga y dura cerca de
  un segundo. No es un sitio para leer un texto entero.

### Ant Design Mobile · Ellipsis
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/ellipsis/index.en.md>
- Para la web móvil no usan tooltip: `Ellipsis` corta en `rows` líneas y ofrece «expandir» y «recoger»
  en el mismo sitio (`expandText`, `collapseText`).

### Polaris · Tooltip
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/overlays/tooltip.mdx>
- El tooltip no lleva información crítica y se usa poco. Si hacen falta muchos, hay que aclarar el
  diseño.

## Decisión para Vaho

La matriz acierta: es solo web. La app no tiene tooltip para texto cortado; el texto se envuelve.

- **Medidas.** Web: el tooltip mide hasta 320 px, con letra de 12. App: no hay globo; `Text truncate`
  corta en una línea y en dos con letra grande. Las filas crecen en alto.
- **Al tocar.** Web: puntero 300 ms o foco de teclado; Escape lo cierra. App: tocar la fila abre su
  detalle, donde el texto va entero.
- **Estados.** Web: oculto, esperando y visible. App: no hay estado propio; el texto cortado o entero
  depende del espacio y de la letra.
- **Disposición.** Web: globo flotante sobre el texto. App: el texto se envuelve en dos o tres líneas, o
  se apila bajo lo secundario, como pide Apple.
- **Lector.** Web: el globo es `aria-hidden` en su ancla; el lector ya lee el texto entero del DOM. App:
  `Text` con `numberOfLines` sigue leyendo el texto completo.
- **Solo en la app.** La letra grande sube el recorte de una a dos líneas (`LARGE_TEXT_SCALE`).
- **Solo en la web.** Todo el detector: medir el desbordamiento y el ancla invisible.

## Diferencias con la matriz

Ninguna en clase. Un ajuste a `WEB_COMPACTA` («El texto se envuelve»): hoy eso no es cierto. Las piezas
siguen usando `truncate` bajo 1024 px y el tooltip se apaga con el dedo, así que el texto queda cortado
sin forma de leerlo.

## Fallos que vi en la web

- Con el dedo, un texto cortado no se puede leer entero: el tooltip descarta `touch` y nada lo envuelve.
  Afecta a `CardSelection` (título con `truncate`), `OptionTile` (título y descripción) y
  `ShiftWeekCompact` (solo el nombre de pila).

## Dudas abiertas

- ¿Quién envuelve en la web chica: cada pieza con `pointer-coarse:` o una regla global sobre
  `truncate`? Una regla global rompería filas que necesitan una línea.
