# Kanban en móvil

## Pieza web actual

`src/components/data-display/Kanban.tsx`. Columnas de 288 px (`columnWidth`) lado a lado con scroll
lateral, `rounded-2xl`, cabecera con punto de tono, título de 14 y cuenta. Tarjetas `rounded-xl` con
12 px de relleno. Se arrastran con el puntero; con teclado se levantan y las flechas las mueven dentro
de la columna (↑ ↓) o a otra (← →). Ninguna pantalla del producto lo usa hoy.

## Cómo lo resuelven otros

### Apple HIG · Drag and drop
<https://developer.apple.com/design/human-interface-guidelines/drag-and-drop>
- Siempre una forma de hacer lo mismo sin arrastrar, como una orden de menú. Feedback continuo y solo
  marcar el destino que acepta.

### Material 3 · Carousel (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Carousel.md>
- Contenido en páginas que se pasan con el dedo, con un ítem a todo el ancho.

### Atlassian · Pragmatic drag and drop
<https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines>
- Las acciones de mover van en el menú «⋯» del elemento; si no hay menú, el asa se vuelve botón de
  menú con las opciones de mover.

### Trello en el teléfono (comunidad de Atlassian)
<https://community.atlassian.com/forums/Trello-questions/In-Trello-on-IOS-how-do-I-move-a-card-within-a-list/qaq-p/795048>
- En iOS se mantiene pulsada la tarjeta para arrastrarla. Lo que funciona en todos es «Mover tarjeta»
  desde el menú «⋯» de la tarjeta abierta.

## Decisión para Vaho

**Solo web** hasta que una pantalla lo pida. Lo que la app hace cuando llegue:

- **Medidas.** Una columna por página, a todo el ancho menos 16 pt por lado. Tarjetas de 64 pt como
  mínimo, título de 17 y «⋯» de 44 (48 dp).
- **Al tocar.** Deslizar de lado pasa de columna. Tocar la tarjeta abre su ficha; «Mover a…» en su menú
  la cambia de etapa.
- **Estados.** Columna vacía, sobre el límite (WIP), moviendo y si falla, de vuelta con aviso. Sin
  «encima».
- **Disposición.** Páginas horizontales con el nombre y la cuenta de cada columna arriba; las tarjetas
  en una lista vertical.
- **Lector.** Cada página se anuncia «Entrevista, 4 de 6, 3 tarjetas». «Mover a…» es una acción de la
  tarjeta.
- **Solo en la app.** «Mover a…» en el menú y vibración al cambiar de columna.
- **Solo en la web.** Arrastrar entre columnas, flechas del teclado y `columnWidth`.

## Diferencias con la matriz

Ninguna en clase. `WEB_COMPACTA` dice «mover con el menú de la tarjeta», pero la web no tiene ese menú.
Hace falta sumarlo: Atlassian lo pide para quien no puede arrastrar.

## Dudas abiertas

- Si una pantalla de barbería lo pide (estados de un pedido, por ejemplo), ¿es tablero o basta una
  lista con filtro por estado?
