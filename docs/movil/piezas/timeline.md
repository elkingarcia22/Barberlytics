# Timeline en móvil

## Pieza web actual

`src/components/data-display/Timeline.tsx`. Lista ordenada (`ol`) sobre una línea de 1 px. Cada punto
mide 24 px, con icono de 12 y cinco tonos. Título de 14 medio, hora de 12 en cifras tabulares a la
derecha y descripción de 12. 24 px entre eventos. `align="alternate"` los reparte a los dos lados. 3
usos: historial de la cita, caso de Seguimiento y conducta del cliente.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Texto corto por fila; si hay mucho, el título en la lista y el resto en otra vista.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Fila con texto de apoyo y dato al final; sin pieza de línea de tiempo propia.

### Ant Design Mobile · Steps
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/steps/index.en.md>
- Pasos en vertical con icono de 18, título de 13 y descripción de 12.

## Decisión para Vaho

Igual, como dice la matriz. Solo la versión a la izquierda.

- **Medidas.** Punto de 24 pt con icono de 12 y línea de 1. Título de 17 medio, descripción de 15 y hora
  de 13 tabular. 24 pt entre eventos.
- **Al tocar.** No se toca. Lo que lleva dentro (una tarjeta, un enlace) se toca a 44 pt.
- **Estados.** Los cinco tonos. Con letra grande, el punto baja con la primera línea del título.
- **Disposición.** Siempre a la izquierda. La hora pasa bajo el título si no cabe.
- **Lector.** Es una lista; cada entrada se lee «hora, título, descripción». El tono se dice con palabra.
- **Solo en la app.** El tono dicho en palabra, porque VoiceOver no ve el color.
- **Solo en la web.** `align="alternate"`.

## Diferencias con la matriz

Ninguna.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El tono se dice en palabra solo cuando es noticia: bien, mal o pide atención.

## Dudas abiertas

- El tamaño de letra sale de la escala nativa (`base` 17, `sm` 15, `xs` 13). No lo vi en otro sistema.
