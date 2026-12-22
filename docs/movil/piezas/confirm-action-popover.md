# ConfirmActionPopover en móvil

## Pieza web actual

`src/components/action-rail/ConfirmActionPopover.tsx`. Un botón de la barra (40 px) que, al tocarlo,
abre un globo anclado de 288 px con título de 13, texto de 12 y dos botones de unos 28 px. `tone` pinta
el de confirmar en primario, aviso o peligro. Sin usos en el producto.

## Cómo lo resuelven otros

### Apple HIG · Popovers
<https://developer.apple.com/design/human-interface-guidelines/popovers>
- Evita los globos en vistas compactas; en el teléfono usa una hoja o la pantalla entera. No uses un
  globo para advertir: se cierra sin querer.

### Apple HIG · Alerts
<https://developer.apple.com/design/human-interface-guidelines/alerts>
- Alerta solo para lo destructivo que no se deshace. Título, texto opcional y hasta tres botones.

### Apple HIG · Action sheets
<https://developer.apple.com/design/human-interface-guidelines/action-sheets>
- Para elegir dentro de una acción ya empezada. Lo destructivo arriba, «Cancelar» abajo, cuatro
  botones como máximo.

### Material 3 · Dialogs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- Diálogo de confirmación con las acciones de texto abajo a la derecha.

### Ant Design Mobile · Dialog y Popover
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dialog/index.en.md>
- `Dialog.confirm` en el centro para confirmar; `Popover` solo como menú corto.

## Decisión para Vaho

No se construye. Lo hace `confirm()` de la app.

- **Medidas.** Alerta del sistema (270 pt en iOS) o diálogo de 280 dp como mínimo; botones de 44 o 48.
- **Al tocar.** Abre la alerta modal; «Cancelar» o volver la cierran.
- **Estados.** Abierta o cerrada; solo lo destructivo cambia de color.
- **Disposición.** Centrada; con varias salidas, hoja de acciones abajo.
- **Lector.** Título, mensaje y el botón destructivo marcado, todo del sistema.
- **Solo en la app.** La alerta modal y el rojo destructivo del sistema.
- **Solo en la web.** El globo anclado, `side` y los tonos de aviso y primario.

## Diferencias con la matriz

Ninguna. Está bien absorbida en `alert-dialog` y `action-sheet`. Propongo además retirarla de la
web: no tiene usos y Apple desaconseja el patrón en ancho compacto.

## Dudas abiertas

- ¿Se suma a `RETIRED`? Lo decides tú.
