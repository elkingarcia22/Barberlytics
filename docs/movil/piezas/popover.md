# Popover en móvil

## Pieza web actual

`src/components/ui/popover.tsx`. Globo de Radix de 288 px de ancho, 10 px de relleno, letra de 14 y
`rounded-lg`, a 4 px del disparador y a 16 del borde. Abre con escala y fundido, o con el recorte
circular `liquid` en los paneles de la cabecera. 28 archivos de producto (filtros, selectores, menús en
línea).

Nativa: `sheetScreenOptions` de `apps/mobile/src/vaho/overlays/sheet.ts`. Ruta con `formSheet`, altura
`fitToContents`, asa y radio 24. En iPad, globo real.

## Cómo lo resuelven otros

### Apple HIG · Popovers
<https://developer.apple.com/design/human-interface-guidelines/popovers>
- En anchos compactos no van globos: el contenido va en una hoja. Un globo a la vez, nunca uno sobre otro.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- La hoja de abajo lleva el contenido secundario en el teléfono.

### Polaris · Popover
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/overlays/popover.mdx>
- Para información y acciones secundarias. El foco entra al abrir y vuelve al disparador al cerrar.

### Ant Design Mobile · Popover
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popover/index.en.md>
- Globo al tocar, pensado para pocas acciones de la barra. Vaho no lo copia: Apple pide hoja.

## Decisión para Vaho

La matriz y la ola A aciertan: hoja `fit` en el teléfono, globo en iPad.

- **Medidas.** Web: 288 px, relleno 10. App: hoja a la medida, radio 24, asa.
- **Al tocar.** Web: clic, Esc o clic fuera. App: toque; deslizar abajo, tocar fuera o «Atrás».
- **Estados.** Web: cerrado, abierto, `liquid`. App: cerrada, abierta, con teclado.
- **Disposición.** Web: anclado. App: hoja de abajo como ruta de la pila.
- **Lector.** Web: `aria-expanded`. App: pantalla con título.
- **Solo en la app.** Asa, deslizar, «Atrás» y URL.
- **Solo en la web.** `align`, `side`, `sideOffset`, `PopoverAnchor` y `liquid`.

## Diferencias con la matriz

Ninguna.

## Fallos de la web vistos

- `popover.tsx` no tiene rama de pantalla chica: bajo 1024 px sigue siendo un globo de 288 px. La
  regla de la matriz (la web chica hace lo que la app) no se cumple en la pieza base.
- `PopoverTitle` es un `div`: el lector no lo encuentra como encabezado.

## Dudas abiertas

- No revisé los 28 usos. Puede que algunos ya cambien a hoja por su cuenta bajo 1024 px.
