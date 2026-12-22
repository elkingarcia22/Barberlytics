# Slider en móvil

## Pieza web actual

`src/components/ui/slider.tsx`, sobre Radix. Pista de 6 px (`h-1.5`) y pulgar de 16 (`size-4`) que
crece al pasar el puntero. Admite varios pulgares con `thumbLabels` y orientación vertical. La regla de
44 px de `globals.css` no incluye `[role="slider"]`: con dedo, el pulgar se toca en 16. Un uso: el zoom
de `ImageCropper`.

No hay versión nativa todavía. Está decidida en la ola C: el `Slider` universal de Expo UI.

## Cómo lo resuelven otros

### Apple HIG · Sliders
<https://developer.apple.com/design/human-interface-guidelines/sliders>
- Mínimo al inicio y máximo al final. Iconos opcionales en los extremos.
- Para rangos amplios, añade un campo con el valor exacto y un *stepper*.

### Material 3 · Slider (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Slider.md>
- Pista de 16 dp, pulgar de 4 × 44 dp y hueco de 6 dp. El blanco táctil del pulgar es de 48 dp.
- Avisa al empezar y al soltar el arrastre (`onStartTrackingTouch`, `onStopTrackingTouch`).

### Ant Design Mobile · Slider
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/slider/index.en.md>
- `popover` con el valor mientras arrastras, `ticks` y `onAfterChange` al levantar el dedo.

### Polaris · Range slider
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/range-slider.mdx>
- El patrón de dos pulgares no lo soportan bien los lectores en móvil.

## Decisión para Vaho

La matriz acierta: nativa. Un pulgar en la app; el rango es `range-slider`.

- **Medidas.** Web: pista de 6 y pulgar de 16. App: las del sistema; en Android, pista de 16 dp, pulgar de
  4 × 44 y toque de 48.
- **Al tocar.** Web: arrastrar, clic en la pista o flechas. App: arrastrar o tocar la pista; el sistema
  da el háptico por paso.
- **Estados.** Web: reposo, encima, foco y desactivado. App: reposo, arrastrando, en un extremo y desactivado.
- **Disposición.** Etiqueta arriba y valor a la derecha, en las dos. En la app, la pista a lo ancho.
- **Lector.** Web: el `role="slider"` va en el pulgar, con su nombre. App: control ajustable; se cambia
  deslizando arriba o abajo.
- **Solo en la app.** `onValueCommit` al soltar y `formatValue` para que el lector diga «20 %».
- **Solo en la web.** Varios pulgares, `thumbLabels`, orientación vertical y el hover.

## Diferencias con la matriz

Ninguna en clase. El mismo arreglo de `range-slider` para la web: sumar `[role="slider"]` a la regla de
`pointer: coarse`, para que el pulgar se toque en 44 con dedo.

## Dudas abiertas

- Las medidas del `UISlider` de iOS no salen en la página de Apple; no las pongo.
- El único uso es recortar una foto. ¿En la app lo hace el recorte del selector de fotos del sistema?
