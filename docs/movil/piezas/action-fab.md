# ActionFab en móvil

> **Desde el 30 dic 2026 solo lo usa la agenda** (`roundPrimary`). En las demás pantallas la acción principal va en la fila de acciones:
> [compact-actions-row.md](compact-actions-row.md).

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> botón redondo de 56 abajo a la derecha con la acción principal, igual en iOS, Android y web chica. No se extiende, no se encoge y no
> despliega nada. Se esconde con el teclado, con una hoja abierta y al marcar filas. Las dudas del final están resueltas.

## Pieza web actual

`src/components/action-rail/ActionFab.tsx`. La barra de acciones cuando no cabe: un botón redondo de
56 px abajo a la derecha que despliega todas las acciones hacia arriba. Abierta, la principal mide 48 px
con texto de 14 y cada acción es una pastilla de 44 con etiqueta de 12, sobre un velo negro. Cerrado
muestra el icono principal o la cifra de marcadas. Lo monta `DataListActionRail` bajo 1024 px.

Sin versión nativa. Decidida en la ola G.

## Cómo lo resuelven otros

### Material 3 · FAB (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingActionButton.md>
- El FAB es la acción principal de la pantalla: 56 dp; el grande, 96. El extendido lleva texto y ese
  texto llega solo a TalkBack. Se aparta del Snackbar y se esconde con la hoja de abajo.

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- iOS no tiene botón flotante. Las acciones de la vista van en la barra de herramientas o en la
  cabecera, con lo menos usado en un menú «Más».

### Ant Design Mobile · FloatingBubble
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/floating-bubble/index.en.md>
- Burbuja que flota en el borde y se arrastra, para «funciones extra» de la página. Vaho no la copia:
  un sitio fijo se aprende, uno móvil no.

## Decisión para Vaho

- **Medidas.** Solo Android: FAB extendido de 56 dp, radio de 16 y texto de 14. Al bajar se encoge a
  56 × 56 con el icono.
- **Al tocar.** Hace la acción de crear; no despliega nada. Sin háptico propio: vibra el resultado.
- **Estados.** Extendido, encogido, oculto con el teclado y oculto en modo selección.
- **Disposición.** Abajo a la derecha, a 16 dp, sobre las pestañas. En iOS, crear va en la cabecera.
- **Lector.** TalkBack lee el texto («Nueva cita»); encogido conserva el nombre.
- **Solo en la app.** Encogerse al bajar y esconderse con el teclado.
- **Solo en la web.** El abanico con todas las acciones, el velo y la cifra en el botón.

## Diferencias con la matriz

Ninguna en clase ni ola. Confirmo el ajuste de la ola G: en la app no es un menú, es el botón de crear de
Android. El «menú del FAB» de Material (2 a 6 acciones) no lo uso en la app: esas acciones ya están en el
«⋯» de la cabecera.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Solo lo pinta `ModuleScreen` (y `DataList`) con la acción marcada `create`. Una pantalla no lo pone a mano.
- Se encoge con el desplazamiento de la lista, con 8 pt de holgura para que no parpadee.

## Dudas abiertas

- ¿Te sirve que el botón de crear cambie de sitio entre iOS (arriba) y Android (abajo)?
- En la web chica, ¿el abanico pasa a píldoras con texto, como el menú del FAB de Material?
