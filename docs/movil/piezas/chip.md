# Chip en móvil

## Pieza web actual

`src/components/ai-interaction/Chip.tsx`. Píldora `sm` 24 o `md` 32 px, letra de 12 o 14, ocho tonos,
`selected`, `count`, `icon` y `removable` con una equis de 16 px. Con `onClick` es botón con
`aria-pressed`; la equis se llama `Remove {label}`, en inglés. La nativa ya existe:
`apps/mobile/src/vaho/data-display/Chip.tsx` (32 de alto, toque de 44/48, vibra «selección»).

## Cómo lo resuelven otros

### Material 3 · Chips (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- Alto mínimo de 32 dp y blanco de 48 dp por defecto. Filtro, entrada, sugerencia y asistencia. La equis
  solo en los de entrada.

### Apple HIG · Buttons
<https://developer.apple.com/design/human-interface-guidelines/buttons>
- Todo lo que se toca mide 44 × 44 pt.

### Polaris · Tag
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/tag.mdx>
- Quitar es un botón con nombre propio; al quitar, el foco pasa a la siguiente.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Filtros de una o varias opciones, con marca al elegir.

## Decisión para Vaho

- **Medidas.** 32 pt, letra de 15, toque de 44/48 con `hitSlop`.
- **Al tocar.** Prende o apaga y vibra «selección».
- **Estados.** Reposo, pulsado y elegido. Sin encima ni foco visible.
- **Disposición.** Una fila con desplazamiento lateral.
- **Lector.** `checkbox` o `radio` con estado; la cifra en el nombre.
- **Solo en la app.** `role="radio"` y la vibración.
- **Solo en la web.** `removable`, los tonos y `sm`. Quitar va en `Tag`, como hace Material con el chip
  de entrada.

## Diferencias con la matriz

La matriz dice «igual», pero la nativa ya quitó `removable`, `tone` y `size`. Es más honesto «se
transforma» (S). La ola B pedía `removable` con su propio blanco; lo dejo en `Tag`.

## Dudas abiertas

- La web nombra la equis en inglés («Remove»): hay que pasarlo a `i18n`.
