# Hoja inferior (bottom-sheet) en móvil

## Pieza web actual

No hay pieza con este nombre. Por debajo de 1024 px, `DrawerShell`, `ModalShell` y `SidePanelShell`
salen desde abajo: a lo ancho, `rounded-t-2xl` (16 px), alto máximo `100dvh - 4rem` y relleno de
`safe-area-inset-bottom`. Llevan asa (`ui/sheet-grip.tsx`): una barra de 36 × 4 en una zona de 24 px que
se arrastra; cierra pasando 96 px o con un tirón rápido. No hay alturas: la hoja mide lo que su
contenido.

En la app ya existe (`apps/mobile/src/vaho/overlays/sheet.ts`): una ruta con `presentation:
"formSheet"`, alturas `half` y `full` (o `fit`), asa visible y radio de 24. Falta probarla en un
teléfono.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- Alturas `medium` (la mitad) y `large`. Asa en toda hoja que cambia de tamaño; tocarla recorre las
  alturas. Deslizar para cerrar y, con cambios sin guardar, una hoja de acciones antes. Una hoja a la
  vez.

### Material 3 · Bottom sheet (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Modal con velo o estándar sin velo. Asa de 48 dp como mínimo que sirve a TalkBack: tocar alterna
  alturas y doble toque oculta. Ancho máximo 640 dp; estados expandida, media, plegada y oculta.

### Material 3 · Bottom sheets (Compose)
<https://developer.android.com/develop/ui/compose/components/bottom-sheets>
- `ModalBottomSheet` con `sheetState` para mostrar y ocultar desde el código.

### Ant Design Mobile · FloatingPanel
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/floating-panel/index.en.md>
- Panel con `anchors` en px; `handleDraggingOfContent` decide si se arrastra también desde el contenido.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Si un gesto cierra una vista, que también haya un botón.

## Decisión para Vaho

- **Medidas.** App: la del sistema, radio de 24, asa visible y ancho máximo de 640 dp en Android. Web
  chica: a lo ancho, radio de 16 y asa de 36 × 4 en una zona de 24 px.
- **Al tocar.** App: arrastrar entre alturas y hacia abajo para cerrar, desde cualquier parte. Web: solo
  desde el asa, para no pelear con el scroll; el botón «Cerrar» siempre está.
- **Estados.** App: `half`, `full`, `fit`, con teclado (sube sola en iOS) y con cambios sin guardar.
  Web: abierta y cerrada, sin alturas.
- **Disposición.** Desde abajo. En la app, una ruta de la pila con URL; en la web, sobre la pantalla con
  velo.
- **Lector.** Web: `dialog` de Radix con título; el asa es `aria-hidden` y el cierre es el botón. App:
  el sistema anuncia la hoja; el asa se ajusta con VoiceOver.
- **Solo en la app.** Alturas, cerrar desde el contenido, atrás de Android y la URL de la ruta.
- **Solo en la web.** Una sola altura según el contenido y el foco atrapado de Radix.

## Diferencias con la matriz

Ninguna en clase ni ola. `WEB_COMPACTA` dice «con alturas y gesto para cerrar»: el gesto existe, las
alturas no. Propongo dejar la web sin alturas: con una sola, el asa no engaña y el código es menos.

## Fallos vistos

- App: `dirty` («¿Descartar cambios?» al deslizar) está en la API de la ola A y no en `sheet.ts`.
- Web: el asa es `aria-hidden` y mide 24 px de alto; no es un problema porque el cierre accesible es el
  botón, pero en Android Material pide 48 para el asa.
- Web: no hay nada que suba el pie con el teclado dentro de la hoja (ver `keyboard-footer`).

## Dudas abiertas

- ¿Altura por defecto `half` o `fit`? La app usa `half` y `full`.
- ¿La hoja de la cita deja ver la agenda detrás? Lo decide la ola E.
- No probé la hoja de la app en un teléfono; `sheet.ts` lo dice.
