# ImageGrid en móvil

## Pieza web actual

`src/components/media/ImageGrid.tsx`. Rejilla de tarjetas con hueco de 24 px. Variantes `cards`
(`aspect-video` + cabecera con 16 px de relleno), `compact` (cuadrada) y `bento` (con `colSpan` y
`rowSpan`). Columnas: 1 bajo 640 px, 2 desde 640 y 3 o 4 desde 1024. Si es seleccionable, cada tarjeta
es `checkbox` con una marca redonda de 24 px.

No hay versión nativa ni uso en el producto.

## Cómo lo resuelven otros

### Apple HIG · Collections
<https://developer.apple.com/design/human-interface-guidelines/collections>
- Usa la rejilla estándar; evita disposiciones propias que confundan.
- Deja relleno suficiente para que el foco y el pulsado se vean.

### Android · LazyVerticalGrid
<https://developer.android.com/develop/ui/compose/lists>
- `GridCells.Fixed` o `Adaptive` según el ancho.

### Material 3 · Card (marcable)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Icono de marcado de 24 dp arriba a la derecha con 8 dp de margen. El ejemplo marca con pulsación larga.

### Ant Design Mobile · Grid
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/grid/index.en.md>
- `columns` fijo y `gap`.

## Decisión para Vaho

- **Medidas.** Miniaturas cuadradas, 2 pt de hueco, sin cabecera. La marca mide 24 pt y el blanco
  táctil es toda la miniatura.
- **Al tocar.** Tocar abre el visor. Mantener pulsado entra en selección y vibra; ahí cada toque marca.
- **Estados.** Reposo, pulsada, marcada y cargando la imagen. En selección la marca vacía siempre se ve.
- **Disposición.** Tres columnas fijas en teléfono, cinco en tablet. Sin `bento`.
- **Lector.** `imagebutton`; en selección, `checkbox` con su estado, y la cuenta se anuncia.
- **Solo en la app.** Selección con pulsación larga.
- **Solo en la web.** `bento`, insignia y metadatos en la tarjeta.

## Fallos de la web que vi

- La marca vacía solo aparece con `group-hover` (`opacity-0`). Con el dedo nunca se ve que la tarjeta
  se puede marcar.
- Bajo 640 px es una sola columna, no la rejilla de tres que dice la matriz.

## Diferencias con la matriz

Ninguna en clase ni ola. Igual que en `gallery`, la web compacta tiene que pasar a tres columnas.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- `selecting` enseña los círculos vacíos aunque no haya ninguna marcada.

## Dudas abiertas

- Cinco columnas en tablet es una propuesta; no lo saqué de una guía.
