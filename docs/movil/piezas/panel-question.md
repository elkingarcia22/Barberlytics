# PanelQuestion en móvil

## Pieza web actual

`src/components/panel/PanelQuestion.tsx`. Una `section` con `aria-labelledby`: arriba una fila de
32 px como mínimo (`min-h-8`) con el título de 14 en peso medio, truncado, y un `aside` a la derecha;
debajo, su contenido con 8 px de hueco. Es el título de sección de los paneles («¿Quién viene?»).

No hay versión nativa. La ola G la decide «igual».

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Las listas agrupadas llevan un encabezado de sección corto sobre cada grupo.

### Apple HIG · Boxes
<https://developer.apple.com/design/human-interface-guidelines/boxes>
- El título breve ayuda a VoiceOver a prever lo que viene; capitalización de frase.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Los grupos de filas se separan con encabezado y divisor opcional.

### Polaris · Card
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- Las acciones opcionales y persistentes («Editar») van arriba a la derecha; la siguiente, abajo.

## Decisión para Vaho

Igual: título y `aside` en una fila, contenido debajo. Cambian dos cosas: el título es encabezado de
verdad y no se trunca.

- **Medidas.** Web: fila de 32 px, título de 14, hueco de 8. App: fila de 44 pt si el `aside` se
  toca, título de 15 en seminegrita, hueco de 8.
- **Al tocar.** Web: el título no se toca; el `aside` es un botón o enlace con clic. App: lo mismo,
  con el `aside` tocable en 44 pt.
- **Estados.** Web: uno solo; el título largo se corta con puntos. App: con letra grande, el título
  pasa a dos líneas y el `aside` baja debajo.
- **Disposición.** Web: en fila, título a la izquierda y `aside` a la derecha, apiladas en la columna
  del panel. App: igual en fila; a 375 pt o con letra grande, título arriba y `aside` debajo.
- **Lector.** Web: `section` con nombre, pero el título es texto y no encabezado. App: el título lleva
  `accessibilityRole="header"`, así se salta de pregunta en pregunta con el rotor.
- **Solo en la app.** El salto del `aside` debajo del título con letra grande.
- **Solo en la web.** El título truncado con `truncate`, que en la web cabe por el ancho del cajón.

## Diferencias con la matriz

Ninguna. Igual, ola G, esfuerzo S.

## Fallos de la web vistos

- El título no es encabezado (`h3` o `role="heading"`): el lector no puede saltar entre preguntas.
- Truncar una pregunta a 375 px corta su sentido («¿Qué se va a ha…»).

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Como en la decisión. La fila mide 44 pt solo si lleva `aside`.

## Dudas abiertas

- ¿Qué nivel de encabezado toma en la web? Depende de dónde vive: cajón, ficha o página.
