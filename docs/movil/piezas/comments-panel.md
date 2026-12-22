# CommentsPanel en móvil

## Pieza web actual

`src/components/comments/CommentsPanel.tsx`. Panel lateral de 384 px (`md:w-96`) que empuja el
contenido. Arriba, «Comentar» y los filtros (pendientes, resueltos o todos; leídos o no). Debajo, los
hilos en filas de unos 64 px (`py-3`). Al elegir uno se abre la conversación con la caja para responder,
«Resolver» y «Marcar como no leído». Bajo 768 px pasa a `fixed inset-0`: ocupa la pantalla.

No hay versión nativa: la matriz la deja **solo web**.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Lista de títulos cortos y el detalle en otra vista. Es lo que hace la web en pantalla chica: hilo y
  conversación uno tras otro.

### Material 3 · Bottom sheets
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Hoja modal para una tarea breve encima de la pantalla; la estándar convive con el contenido.

### Figma · Guía de la app móvil
<https://help.figma.com/hc/en-us/articles/1500007537281>
- La lista de comentarios sale del menú «⋯» y cada uno se abre en una vista rápida para responder o
  resolver.

### Google Docs · Comentarios en Android
<https://workspaceupdates.googleblog.com/2020/06/new-comment-interface-android-google-docs-sheets-slides.html?hl=en>
- Interfaz de comentarios propia y más grande, con gestos para ir de uno al siguiente y responder.

## Decisión para Vaho

**Solo web**, como dice la matriz. El teléfono no tiene modo revisión; la opinión del equipo y de los
clientes entra por la hoja de opinión de «Más».

- **Medidas.** Web: 384 px de ancho, filas de 64 y la caja de respuesta de 64 de alto como mínimo.
  App: hoja de opinión a lo ancho, campo de 44 pt y botón de 44 (48 dp).
- **Al tocar.** Web: clic en un hilo, filtros con menú y `Esc`. App: un toque en «Contar algo» abre la
  hoja; deslizar hacia abajo la cierra.
- **Estados.** Web: lista, sin hilos, hilo abierto, sin leer y resuelto. App: la hoja tiene escribiendo,
  enviando, enviado y error.
- **Disposición.** Web: columna a la derecha que empuja; bajo 768, pantalla completa. App: hoja de abajo
  sobre la pantalla en curso.
- **Lector.** Web: `complementary` con `aria-label`; cada hilo es un botón. App: la hoja anuncia su
  título y el campo es lo primero.
- **Solo en la app.** La hoja se lleva la pantalla y la captura sin que nadie las elija.
- **Solo en la web.** Filtros, hilos, respuestas, resolver y `onNavigate` a otra vista.

## Diferencias con la matriz

Ninguna. `WEB_COMPACTA` («pantalla completa») coincide con lo que hace el código bajo 768 px.

## Dudas abiertas

- Entre 768 y 1024 px el panel sigue empujando con 384 px y deja poco para la pantalla. ¿Debería pasar
  a pantalla completa ya desde 1024, como el resto de Vaho en pantalla chica?
