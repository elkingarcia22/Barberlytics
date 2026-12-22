# FluidHighlight en móvil

## Pieza web actual

`src/components/ui/fluid-highlight.tsx`. Una sola píldora absoluta (`bg-accent`, `aria-hidden`) que se
desliza al ítem activo de `DropdownMenu`, `ContextMenu` y `Command`. Copia el alto, el ancho y el radio
del ítem (unos 32 px en un menú; 44 con dedo por la regla `pointer: coarse`). Desliza en 300 ms con un
rebote corto; con «reducir movimiento» solo funde (`globals.css`).

No hay versión nativa ni la habrá: la clase es «solo web».

## Cómo lo resuelven otros

### Apple HIG · Pointing devices
<https://developer.apple.com/design/human-interface-guidelines/pointing-devices>
- En iPad, el efecto *highlight* lo pone el sistema en barras, pestañas, controles segmentados y menús.
  Es una forma que sigue al puntero, no al dedo.

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- El control segmentado muestra la elección y agrupa opciones; en iPhone, cinco como mucho.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- El menú de Android pinta su fila activa y su elevación (3 dp) él solo.

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- Evita sumar movimiento a interacciones frecuentes: el sistema ya da el suyo.

## Decisión para Vaho

Solo web, como dice la matriz. En el teléfono no hay puntero que seguir y los menús son del sistema.

- **Medidas.** Web: lo que mida el ítem. App: no existe; la fila nativa mide 44 pt o 48 dp.
- **Al tocar.** Web: puntero y flechas. App: nada que seguir; el sistema resalta la fila pisada.
- **Estados.** Web: oculta, apareciendo, deslizando y teñida en destructivo. App: los del menú nativo.
- **Disposición.** Web: primer hijo absoluto del scroller. App: no hay capa propia.
- **Lector.** Web: `aria-hidden`. App: no aplica; el lector lee la fila nativa.
- **Solo en la app.** El resaltado de `UIMenu` y del menú de Compose.
- **Solo en la web.** La píldora, su medición y su rebote.

## Diferencias con la matriz

Ninguna en clase. Un ajuste a `WEB_COMPACTA`: dice «igual que en escritorio», pero la ola B pidió
apagarla con `(hover: none)`. En el código no hay esa consulta.

## Fallos de la web vistos

- La píldora sigue a `pointermove`; en una tableta táctil puede saltar con el toque. No hay
  `@media (hover: none)` que la apague, como pedía la ola B.
- Anima `width` y `height` además de `transform`; la regla web pide solo propiedades del compositor.

## Dudas abiertas

- ¿Por debajo de 1024 px los menús web ya son hoja de acciones? Si lo son, la píldora casi no se ve allí
  y el punto anterior pesa poco.
