# PreviewCard en móvil

## Pieza web actual

`src/components/media/PreviewCard.tsx`. Tarjeta con imagen `aspect-video`, insignia, título de 14,
datos de 10 y descripción de 12 en dos líneas. Con `onSelect` es `checkbox` y tiene marca de 24 px
arriba a la derecha. `actions` va en un pie que no propaga el clic.

No hay versión nativa ni uso en el producto.

## Cómo lo resuelven otros

### Material 3 · Card
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Marcable con icono de 24 dp arriba a la derecha. Recomienda 8 dp de margen en móvil.

### Apple HIG · Image views
<https://developer.apple.com/design/human-interface-guidelines/image-views>
- Una imagen tocable es un botón con imagen, no una vista de imagen con comportamiento de botón.

### Ant Design Mobile · Card
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/card/index.en.md>
- Cabecera, cuerpo y `onClick` para toda la tarjeta.

## Decisión para Vaho

Confirmo «igual»: la tarjeta es la misma, con la letra de la app.

- **Medidas.** Imagen 16:9, título de 17, datos de 13. La marca mide 24 pt; el blanco es toda la tarjeta.
- **Al tocar.** Tocar la marca o la abre. Mantener pulsado abre el menú contextual.
- **Estados.** Reposo, pulsada, marcada, desactivada y cargando la imagen.
- **Disposición.** A lo ancho en una columna; dos por fila en tablet.
- **Lector.** Un solo elemento con título y datos; con selección, `checkbox`.
- **Solo en la app.** Menú contextual que repite las acciones del pie.
- **Solo en la web.** Realce del borde con el puntero.

## Fallos de la web que vi

- La marca vacía solo se ve con `group-hover`: con el dedo no se sabe que se puede marcar.
- Los datos van a 10 px: por debajo de lo legible en un teléfono.

## Diferencias con la matriz

Ninguna.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El «⋯» va al lado de la tarjeta y no dentro. Mantener pulsado repite sus acciones.

## Dudas abiertas

- Dos por fila en tablet es propuesta mía; no viene de una guía.
