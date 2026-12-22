# TemplateCatalogDrawer en móvil

## Pieza web actual

`src/components/templates/TemplateCatalogDrawer.tsx`. Catálogo de plantillas en un `DrawerShell`
`size="6xl"` (1152 px). Arriba, un segmentado `sm` (tarjetas o filas) y un buscador de 280 px; luego
la recomendada en una tarjeta con escenario de 188 px y dos botones, y los estantes en rejilla de 1,
2 o 4 columnas. Tocar una plantilla abre su ficha en el mismo cajón, con «Atrás» y «Usar plantilla».
Se usa una vez, en Inicio.

No hay versión nativa. La ola G la deja al final de la ola.

## Cómo lo resuelven otros

### Apple HIG · Collections
<https://developer.apple.com/design/human-interface-guidelines/collections>
- Fila horizontal o rejilla para elegir por imagen. Tocar elige, mantener edita, deslizar recorre.
- Para texto, mejor una lista.

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Si la tarea modal tiene subvistas, un solo camino y nada que se confunda con cerrar.

### Material 3 · Dialogs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- A pantalla completa para tareas de varios pasos.

### Ant Design Mobile · Popup
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popup/index.en.md>
- Panel que sube desde abajo para elegir, con cierre al deslizar (`closeOnSwipe`).

## Decisión para Vaho

La matriz acierta: en la app es una pantalla modal a altura completa con su pila (galería y ficha).

- **Medidas.** Web: cajón de 1152 px, buscador de 280, escenario de 188 y rejilla de hasta cuatro
  columnas. App: buscador de 44 pt en la cabecera, tarjetas de unos 160 de ancho y botón de 48.
- **Al tocar.** Web: clic en una tarjeta abre la ficha y «Atrás» vuelve. App: tocar abre la ficha con
  `push`; los estantes se deslizan de lado.
- **Estados.** Web: galería, buscando, sin resultados y ficha. App: los mismos, más cargando. No hay
  «vista de filas»: en el teléfono solo hay una forma.
- **Disposición.** Web: rejilla por estantes. App: un estante por sección con scroll de lado, y la
  recomendada arriba a lo ancho.
- **Lector.** Web: cada estante es `section` con su título; el buscador tiene `aria-label`. App: cada
  tarjeta se lee de una vez con nombre y lo que trae; el estante es encabezado.
- **Solo en la app.** La ficha como pantalla de la pila y el buscador en la cabecera del sistema.
- **Solo en la web.** El segmentado de tarjetas o filas y la rejilla de cuatro columnas.

## Diferencias con la matriz

Ninguna en clase ni ola. Confirmo bajarla de prioridad: elegir el tablero se hace rara vez desde el
teléfono.

## Fallos de la web vistos

- La equis para limpiar la búsqueda mide 20 px y no tiene `data-slot="button"`: con dedo no llega a 44.
- La recomendada pone un escenario de 188 px y dos botones en fila: a 375 px el texto queda apretado.
- Los textos de 11 px de la ficha (meta, «Para qué sirve») son chicos en el teléfono.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se usa con `useTemplateCatalog(props)`: `open` abre la galería y `openTemplate` cae en una ficha.
- El buscador va dentro de la pantalla, igual en iOS y Android.

## Dudas abiertas

- ¿Inicio con plantillas llega al teléfono? Si no, se queda solo web (pregunta de la ola G).
- Las medidas de la tarjeta en la app (160 de ancho) son propuesta mía, no salen de una página.
