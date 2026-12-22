# FormDrawer en móvil

## Pieza web actual

`src/components/blocks/FormDrawer.tsx`. Una tarea corta con su formulario: `DrawerShell` de 448 px
(`size="md"`) o `ModalShell` (`as="modal"`), campos con 20 px entre ellos y el pie con «Cancelar» y el
verbo (botones de 32 px). Enter en un campo envía, salvo con `tone="danger"`. Con `pending`, el
principal gira y no se cierra. Bajo 1024 px, el cajón sube como hoja de abajo.

La versión nativa existe: `apps/mobile/src/vaho/forms/FormSheet.tsx` (beta).

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- «Cancelar» a la izquierda de la barra de arriba y «OK» a la derecha. En flujos de pasos, «Atrás»
  sustituye a «Cancelar».
- Con cambios sin guardar, si se desliza para cerrar, una hoja de acciones confirma.

### Material 3 · Dialogs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- El diálogo a pantalla completa es para tareas con varios datos, como un evento del calendario.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- La hoja modal se cierra al tocar fuera, al arrastrar o con el gesto de volver.

### Ant Design Mobile · Popup
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popup/index.en.md>
- Panel que sube desde abajo, con equis opcional y sin cerrar al tocar fuera por defecto.

## Decisión para Vaho

Una ruta en hoja: «Cancelar» arriba y el verbo en el pie, sobre el teclado.

- **Medidas.** Web: cajón de 448 px con botones de 32. App: hoja a la altura del contenido (1–2
  campos) o completa; campos y botón de 44 pt a lo ancho.
- **Al tocar.** Web: Enter envía; la equis, Esc o un toque fuera cierran. App: el retorno pasa de campo
  y en el último envía; arrastrar abajo cierra y el resultado vibra.
- **Estados.** Web: abierta, desactivada y guardando. App: los mismos, más con cambios: cerrar pide
  «¿Descartar los cambios?»; si falla, lo escrito se queda.
- **Disposición.** Web: cancelar y verbo juntos en el pie. App: «Cancelar» arriba a la izquierda (la
  equis en Android) y el verbo en el pie.
- **Lector.** Web: diálogo con su título y el foco dentro. App: el foco va al título y luego al primer
  campo; al cerrar vuelve a quien la abrió.
- **Solo en la app.** `dirty`, `onBack` para los pasos, `header` para el `Stepper` y la vibración.
- **Solo en la web.** `as="modal"`, `size`, `formId` y `submitIcon`: en la app no hay `form` de HTML.

## Diferencias con la matriz

Ninguna. Una nota: Apple pone el verbo arriba a la derecha y Vaho lo deja en el pie. Lo mantengo, porque
queda al alcance del pulgar y cabe el verbo entero.

## Dudas abiertas

- ¿El verbo debe repetirse arriba a la derecha en iOS cuando el teclado tapa el pie? Hoy el pie sube con
  el teclado, así que no hace falta.
