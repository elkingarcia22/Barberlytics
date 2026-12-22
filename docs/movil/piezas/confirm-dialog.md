# ConfirmDialog en móvil

## Pieza web actual

`src/components/overlays/ConfirmDialog.tsx`, sobre `ui/alert-dialog`. Diálogo centrado de 320 px
(384 desde 640), `rounded-xl`, relleno de 24 y título de 16. Los botones van apilados con el
principal arriba bajo 640 px y en fila a la derecha desde ahí. Tiene `variant` (`destructive` pinta el
título en rojo), `loading` con giro, un tercer botón (`secondaryLabel`) y `confirmationText` para
escribir el nombre antes de borrar. Se usa en 33 archivos.

La nativa existe: `apps/mobile/src/vaho/overlays/confirm.ts`. Es la alerta del sistema
(`Alert.alert`) y devuelve si la persona confirmó.

## Cómo lo resuelven otros

### Apple HIG · Alerts
<https://developer.apple.com/design/human-interface-guidelines/alerts>
- Título, texto opcional y hasta tres botones. Botón con verbo («Borrar»), nunca «OK»; «Cancelar»
  siempre, abajo en una pila.
- No alertes por algo común que se puede deshacer.
- El estilo destructivo solo si la persona no eligió ya destruir.
- Para elegir entre salidas de una acción, hoja de acciones, no alerta.

### Apple HIG · Action sheets
<https://developer.apple.com/design/human-interface-guidelines/action-sheets>
- Varias salidas de una acción: la destructiva arriba y «Cancelar» abajo.

### Material 3 · Dialogs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- El diálogo básico es para alertas y confirmar, centrado, con botones de texto al final (neutro,
  negativo y positivo).

### Ant Design Mobile · Dialog
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dialog/index.en.md>
- `Dialog.confirm` devuelve `Promise<boolean>`, como `confirm()` de Vaho. Botones apilados a lo
  ancho y centrado en la pantalla.

## Decisión para Vaho

La matriz acierta en la app: la alerta del sistema. Se equivoca en la web chica.

- **Medidas.** Web: 320 px de ancho, relleno de 24, título de 16 y botones de 32 que con dedo llegan
  a 44. App: lo que mide la alerta del sistema; Vaho solo pone los textos.
- **Al tocar.** Web: clic, Intro y Esc; con `loading` se queda abierto y gira. App: tocar un botón
  cierra al instante; si es destructiva, vibra «aviso» al abrir.
- **Estados.** Web: normal, aviso, destructiva, cargando, desactivada y a la espera del texto. App:
  normal y destructiva. No hay cargando: el progreso se ve en la pantalla de atrás.
- **Disposición.** Web: centrado, apilado bajo 640 px y en fila desde ahí. App: centrado, del
  sistema; tres salidas o escribir el nombre pasan a la hoja de acciones o a una hoja.
- **Lector.** Web: `alertdialog` con título y foco en el primer botón. App: la alerta la anuncia el
  sistema; el botón dice su verbo.
- **Solo en la app.** La promesa (`await confirm(...)`) y el háptico de aviso.
- **Solo en la web.** `loading`, `variant="warning"`, `confirmationText`, `trigger` y el título en rojo.

## Diferencias con la matriz

Ninguna en la clase. Cambio `WEB_COMPACTA`: dice «Hoja inferior con los botones apilados», pero el
código no lo hace y no debería. En iOS y Android la alerta va centrada. Propongo «El diálogo centrado
de hoy, con los botones apilados».

## Fallos de la web vistos

- `confirmLabel` vale «Confirmar» por defecto: Apple pide el verbo de lo que pasa.
- La nativa aún no tiene las dos salidas de la ola A: `confirmationText` y tres botones con uno
  destructivo.

## Dudas abiertas

- ¿Se revisan los 33 usos para quitar los que confirman algo que se puede deshacer (Apple)?
