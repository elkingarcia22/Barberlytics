# AlertDialog en móvil

## Pieza web actual

`src/components/ui/alert-dialog.tsx`, sobre Radix. Modal centrado de 320 px (384 desde `sm`), radio de
12, relleno de 24 y velo negro al 10 % con desenfoque. Título de 16, descripción de 14 y pie con fondo
apagado. Bajo 640 px los botones se apilan con el principal arriba (`flex-col-reverse`); desde 640 van en
fila a la derecha. `AlertDialogMedia` pone un icono en 40 px. Sin uso directo en el producto: es la base
de `ConfirmDialog`.

En la app: `apps/mobile/src/vaho/overlays/confirm.ts`. `confirm({ title, message, confirmLabel,
destructive })` abre `Alert.alert` del sistema y devuelve si la persona confirmó. Vibra con aviso antes
de algo destructivo. En la vista previa web de Expo cae a `window.confirm`.

## Cómo lo resuelven otros

### Apple HIG · Alerts
<https://developer.apple.com/design/human-interface-guidelines/alerts>
- Título, texto opcional y hasta tres botones. Botones con verbo; «OK» solo si informa.
- En fila, el principal al final; apilados, arriba. «Cancelar» al inicio o abajo, y nunca por defecto.
- No alertes por lo que se puede deshacer. Para elegir entre varias salidas, hoja de acciones.

### Material 3 · Dialogs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- Diálogo básico y a pantalla completa. Botones de texto neutro, negativo y positivo, al final.
- Icono y título al inicio, o centrados con `MaterialAlertDialog.Centered`.

### Ant Design Mobile · Dialog
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dialog/index.en.md>
- Capa en el centro con pocas opciones; `actions` admite varias filas y no se cierra al tocar el velo.

## Decisión para Vaho

La matriz acierta: alerta del sistema en la app.

- **Medidas.** Web: modal de 320 a 384 px, radio de 12 y botones de 32. App: la alerta del sistema, con
  sus medidas y su letra.
- **Al tocar.** Web: clic o teclado; Escape cancela y el foco queda atrapado. App: tocar un botón; en
  Android, atrás o tocar fuera cancela.
- **Estados.** Web: abierto, cerrado y con icono. App: abierto con vibración de aviso si es destructiva;
  no hay icono ni tamaños.
- **Disposición.** Web: centrado, con los botones apilados bajo 640 px y en fila desde ahí. App: centrada;
  iOS apila si no caben y Android pone tres como máximo.
- **Lector.** Web: `alertdialog` de Radix con título y descripción enlazados. App: el sistema lee título,
  mensaje y botones.
- **Solo en la app.** La vibración de aviso y la promesa que devuelve si se confirmó.
- **Solo en la web.** `AlertDialogMedia`, `size="sm"` y botones con cualquier variante de `Button`.

## Diferencias con la matriz

Ninguna en clase ni ola. Cambio `WEB_COMPACTA`, como ya propuso `confirm-dialog`: dice «hoja inferior
con los botones apilados», pero el código no lo hace y no debe. iOS y Android la centran. Propongo «el
diálogo centrado de hoy, con los botones apilados».

## Fallos de la web vistos

- Con dedo, los botones del pie miden 32 px; dependen del `::after` de `Button` para llegar a 44.

## Dudas abiertas

- La alerta de Android admite tres botones como mucho. Lo digo de memoria: Material solo nombra los tres
  tipos (neutro, negativo y positivo).
- En la vista previa web de Expo, `window.confirm` pierde el verbo del botón: dice «Aceptar».
