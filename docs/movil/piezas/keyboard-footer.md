# Pie sobre el teclado (keyboard-footer) en móvil

## Pieza web actual

No hay pieza con este nombre. En la web, `PanelFooter` (`src/components/overlays/PanelFooter.tsx`)
lleva la acción principal al pie del panel: `border-t`, `px-5 py-4`, hueco de 12 entre botones. El pie
queda fijo abajo de la hoja, pero nada lo sube con el teclado: no hay `visualViewport` ni
`interactive-widget` en el viewport de `index.html`.

En la app ya existe (`apps/mobile/src/vaho/overlays/KeyboardFooter.tsx`): `KeyboardStickyView` de
react-native-keyboard-controller, con el área segura abajo, `border-t` y `px-4 pt-3`.

## Cómo lo resuelven otros

### Apple HIG · Virtual keyboards
<https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards>
- Controles sobre el teclado solo si sirven a la tarea. Con la guía de diseño del teclado, lo importante
  sigue a la vista; sin ella, el teclado puede tapar un botón.

### Android · Window insets (Compose)
<https://developer.android.com/develop/ui/compose/layouts/insets>
- De borde a borde, la app debe apartar lo tocable de la interfaz del sistema. `WindowInsets.ime` da lo
  que ocupa el teclado y se anima con él.

### Expo · Keyboard handling
<https://docs.expo.dev/guides/keyboard-handling/>
- En Android la ventana ya no cambia de tamaño con el teclado. `KeyboardToolbar` de keyboard-controller
  para formularios; la guía dice que no viene en Expo Go.

### Chrome · Viewport resize behavior
<https://developer.chrome.com/blog/viewport-resize-behavior>
- Desde Chrome 108 el teclado solo achica el viewport visual. `interactive-widget=resizes-content`
  achica también el de diseño. Safari de iOS no lo admite.

## Decisión para Vaho

- **Medidas.** App: pie con `px-4 pt-3` y botón principal de 48 a lo ancho; con el teclado cerrado,
  sobre el área segura. Web: el pie de `PanelFooter`, `px-5 py-4`, con botones de 32 px que se tocan en
  44.
- **Al tocar.** El botón se toca sin cerrar el teclado. Tocar fuera de un campo baja el teclado.
- **Estados.** App: teclado cerrado, abierto y letra grande. Web: un solo estado; con el teclado
  abierto el pie queda tapado.
- **Disposición.** Pegado al teclado, a lo ancho, con el principal arriba si hay dos. Dentro de una
  `formSheet` de iOS no hace falta: el sistema sube la hoja.
- **Lector.** Web: el pie va después del formulario en el orden del foco. App: igual, y el botón no se
  esconde mientras se escribe.
- **Solo en la app.** Seguir al teclado cuadro a cuadro y `offset` para la barra de pestañas.
- **Solo en la web.** El portal de `PanelFooter`, que lleva el pie al hueco del panel aunque se declare
  dentro del cuerpo.

## Diferencias con la matriz

Ninguna en clase ni ola. `WEB_COMPACTA` dice «Pie fijo que sube con el teclado (visualViewport)», pero
no está hecho. Propongo construirlo en `PanelFooter` por debajo de 1024 px, con `visualViewport` para
Safari y `interactive-widget=resizes-content` para Chrome.

## Fallos vistos

- Web: en un teléfono el teclado tapa «Guardar» en las hojas de formulario. Lo deduzco del código; no lo
  probé en un dispositivo.
- App: la guía de Expo dice que keyboard-controller no viene en Expo Go; la ficha nativa dice que sí
  desde el SDK 58. Hay que comprobarlo.

## Dudas abiertas

- `hideWhileTyping` de la ola A no está construido. ¿Hace falta?
- El botón de 48 sale de la decisión de `button` (lote 01), no de una guía del pie.
