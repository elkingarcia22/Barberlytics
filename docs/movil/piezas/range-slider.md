# RangeSlider en móvil

## Pieza web actual

`src/components/range/RangeSlider.tsx` sobre `ui/slider`. Pista de 6 px (`h-1.5`) y dos pulgares de 16
(`size-4`) que crecen al pasar el puntero. Etiqueta y valores (letra de 12) encima. Cada pulgar se nombra
«Precio · mínimo» y «Precio · máximo». La regla de 44 px de `globals.css` no cubre `role="slider"`: con
dedo, el pulgar se toca en 16. Sin usos.

## Cómo lo resuelven otros

### Apple HIG · Sliders
<https://developer.apple.com/design/human-interface-guidelines/sliders>
- Para rangos amplios, un campo de texto con el valor exacto. No habla de dos pulgares.

### Material 3 · Slider (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Slider.md>
- `RangeSlider`: pista de 16 dp, pulgar de 4 × 44 dp y toque mínimo de 48 dp. Etiqueta flotante con el valor.

### Polaris · Range slider
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/range-slider.mdx>
- El de dos pulgares va siempre con dos campos: los lectores de pantalla móviles no lo soportan bien.

### Ant Design Mobile · Slider
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/slider/index.en.md>
- `range`, `popover` con el valor al arrastrar y `onAfterChange` al soltar.

## Decisión para Vaho

Se transforma (M), propio con Gesture Handler y Reanimated, porque Expo UI no da dos pulgares.

- **Medidas.** Pista de 6 pt, pulgares de 28 tocables en 44 (48 dp). Valores de 15.
- **Al tocar.** Arrastrar con vibración por paso; tocar los valores abre dos `number-field`.
- **Estados.** Reposo, arrastrando, pulgares juntos, error y desactivado.
- **Disposición.** Etiqueta arriba, pista a lo ancho, valores debajo en los extremos.
- **Lector.** Dos `adjustable`: «Mínimo, 20 000» y «Máximo, 80 000».
- **Solo en la app.** `onValueCommit`, vibración y los dos campos.
- **Solo en la web.** Hover, anillo de foco y `className`.

## Diferencias con la matriz

Ninguna en clase. Un arreglo para la web: sumar `[role="slider"]` a la regla de `pointer: coarse` en
`globals.css`, para que el pulgar llegue a 44 con dedo.

## Dudas abiertas

- La pista de 6 pt es decisión mía; Material usa 16 dp. Probar en el teléfono.
- ¿Los dos `number-field` van también en la web, como pide Polaris?
