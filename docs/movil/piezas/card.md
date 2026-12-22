# Card en móvil

## Pieza web actual

`src/components/ui/card.tsx`. Un `div` con radio de 16 px (`rounded-2xl`), borde al 60 %, `bg-surface`,
sombra suave (`shadow-card`) y 24 px por dentro (`p-card`). Subpiezas: `CardHeader`, `CardTitle` (18,
negrita), `CardDescription` (14), `CardContent` y `CardFooter` (con raya arriba). No se toca.

Nativa: `apps/mobile/src/vaho/data-display/Card.tsx`. Radio 16, mismo borde, `bg-card`, `p-card`, sin
sombra. Con `onPress`, la tarjeta entera es un botón que se oscurece (`active:bg-muted`). No trae
subpiezas.

## Cómo lo resuelven otros

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tres tipos: elevada, rellena y con contorno (la de por defecto, sin elevación). 8 dp de margen en
  móvil. Puede ser marcable y arrastrable.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- iOS no tiene tarjeta: agrupa con la lista agrupada, con cabeceras y espacio entre grupos.

### Ant Design Mobile · Card
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/card/index.en.md>
- Título, `extra` a la derecha, `onClick` en la tarjeta y en la cabecera, radio de 8 px.

## Decisión para Vaho

La matriz acierta: misma superficie. La nativa ya está y la confirmo.

- **Medidas.** Radio 16, borde, sin sombra (Material usa contorno sin elevación por defecto).
- **Al tocar.** Con `onPress`, toda la tarjeta; sin escala, solo el oscurecido.
- **Estados.** Reposo; con `onPress`, pulsado y desactivado.
- **Disposición.** Una columna a lo ancho, con 16 pt de margen.
- **Lector.** Pulsable: `button` con un `accessibilityLabel` que resume; no lee cada hijo.
- **Solo en la app.** `onPress`.
- **Solo en la web.** La sombra y las subpiezas; en la app el contenido va con `Heading` y `Text`.

## Diferencias con la matriz

Ninguna en clase ni ola. La ola B pedía «mismas subpiezas»; la nativa no las tiene y no hacen falta.
También pedía escala 0,98 y ripple; hoy se oscurece. Me quedo con lo que hay.

## Fallos de la web vistos

- `CardTitle` es un `div`: el lector no lo trata como encabezado.

## Dudas abiertas

- ¿24 pt por dentro en un teléfono de 375 es mucho? Recuerdo 16 en Material, pero no lo vi en la
  página: pruébalo en pantalla.
