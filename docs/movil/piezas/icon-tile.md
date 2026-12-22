# IconTile en móvil

## Pieza web actual

`src/components/utility/IconTile.tsx`. Un icono sobre una baldosa tintada al 10 % del tono, con el glifo
en color pleno. Cuatro tamaños: `sm` 28, `md` 36, `lg` 48 y `xl` 64 px, con iconos de 14, 18, 24 y 28.
Radio según el tamaño (`rounded-sm` a `rounded-xl`) o `circle`. Con `src` pone una foto encima y, si
falla, recuerda el fallo por URL. Siempre `aria-hidden`.

La nativa existe: `apps/mobile/src/vaho/data-display/IconTile.tsx`, con 28/36/48/64 pt y el degradado de
`ai` en `react-native-svg`.

## Cómo lo resuelven otros

### Apple HIG · Icons
<https://developer.apple.com/design/human-interface-guidelines/icons>
- Todos los iconos con el mismo tamaño, detalle y grosor. El peso del icono sigue al del texto vecino.
- Los iconos propios llevan etiqueta para VoiceOver. No habla de baldosas de fondo.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- La información no va solo en el color: suma forma o icono. El tono de la baldosa nunca es el único dato.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- El icono que abre una fila mide 20 dp y la imagen, 56 dp. La baldosa de Vaho ocupa ese hueco.

### Atlassian · Icon tile
<https://atlassian.design/components/icon/icon-tile/usage>
- Cinco tamaños: 20, 24, 32, 40 y 48 px. La baldosa no es más chica que el contenido de al lado.
- Nada de colores propios. No la pongas junto a una sola línea de texto: ahí va el icono suelto.

## Decisión para Vaho

La matriz acierta: es la misma baldosa.

- **Medidas.** 28, 36, 48 y 64 pt, como la web. En una fila de lista de 56 va `md` (36). En la cabecera de
  una ficha, `xl`. No se toca, así que no necesita blanco táctil: lo pone la fila.
- **Al tocar.** No reacciona. Si la fila se toca, el pulsado es de la fila.
- **Estados.** Icono, foto y foto fallida. La app no tiene carga diferida; la web sí (`loading="lazy"`).
- **Disposición.** A la izquierda de la fila o arriba de una tarjeta. Nunca junto a una sola línea de
  texto corto, como dice Atlassian.
- **Lector.** Oculta en las dos. Lo que dice el tono se escribe en el texto de la fila.
- **Solo en la app.** El degradado de `ai` como SVG con su propio id.
- **Solo en la web.** Los atributos HTML que pasan (`title`, `data-*`) y el reintento por URL.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo.

Dos diferencias de la nativa con la web, para corregir en la app:
- Los iconos de la app miden 16 en `md` y 24 en `xl`; en la web son 18 y 28. `ThemaIcon` no tiene 18 ni
  28. Propongo pasar el tamaño en número o aceptar la diferencia y anotarla.
- La app guarda el fallo de la foto en un booleano y no lo borra si cambia `src`. La web lo recuerda por
  URL. En una lista reciclada (FlashList) la fila nueva se quedaría sin foto.

## Dudas abiertas

- ¿La baldosa crece con la letra grande? Hoy no escala. Apple pide que el icono acompañe al texto.
- Atlassian no la usa en listas compactas con tono fuerte. ¿`ai` en filas de 56 es demasiado?
