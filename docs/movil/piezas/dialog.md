# Dialog en móvil

## Pieza web actual

`src/components/ui/dialog.tsx`. Radix: ventana centrada, `max-w-[calc(100%-2rem)]` y 384 px desde
640 (`sm:max-w-sm`), radio de 12, 16 px por dentro, letra de 14. Equis `icon-sm` (28) arriba a la
derecha. El pie apila los botones bajo 640 px. Velo con desenfoque; zoom al abrir, quieto con
«Reducir movimiento». Usos directos: `GalleryViewer` y `BookingOverlay` (reserva), `ModalShell`,
`GlobalSearch`, `FeedbackDialog`, `ImageCropDialog` y una figura de la ayuda.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- Alturas media y grande, asa, «Cancelar» a la izquierda y «Listo» a la derecha. Una hoja a la vez.
  Para fotos o tareas largas, pantalla completa.

### Material 3 · Dialogs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- Diálogo básico y de pantalla completa; 24 dp de margen a los lados.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Modal con velo, asa por accesibilidad, mitad del alto y 640 dp de ancho máximo.

### Ant Design Mobile · Dialog
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dialog/index.en.md>
- Centrado solo para decisiones cortas; lo demás va en `Popup` desde abajo.

## Decisión para Vaho

La matriz acierta: en la app no hay `Dialog`. Según lo que lleve:

- **Contenido o formulario corto** → `bottom-sheet` («fit»), radio 24, asa, deslizar para cerrar.
- **Fotos (`GalleryViewer`) o la reserva entera (`BookingOverlay`)** → modal a pantalla completa.
- **Confirmar** → `confirm()`, la alerta del sistema.

Lector: el sistema anuncia la hoja y el foco va al título. Solo en la app: alturas, gesto, atrás de
Android y URL. Solo en la web: ventana centrada, Esc y clic fuera.

## Diferencias con la matriz

Ninguna en clase ni ola. Sumo la dependencia de `modal-shell` (`full`) para la galería y la reserva.

## Fallos de la web vistos

- La equis dice «Close» en el lector (`sr-only`), en inglés.
- La ola A decía que `DialogContent` se dibuja como hoja bajo 1024 px; el código sigue centrado. Solo
  `ModalShell` cae a hoja (DECISIONES).

## Dudas abiertas

- ¿Los usos directos que quedan (`FeedbackDialog`, `ImageCropDialog`) pasan a `ModalShell` para heredar
  la hoja en pantalla chica?
