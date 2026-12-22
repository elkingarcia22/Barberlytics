# TaskPanel en móvil

## Pieza web actual

`src/components/blocks/TaskPanel.tsx`. Un `SidePanelShell` de unos 460 px que empuja la página, con
una `TaskCard`: cabecera con antetítulo, lo que va quedando en grande (la hora, el total) y una línea de
qué falta. Abajo, el `PanelFooter` con el total (`summary`, letra de 18) y un solo botón `lg` de 36 px a
lo ancho que dice lo que va a pasar. `subpage` cambia el contenido dentro del panel. Bajo 1024 px sube
desde abajo. Lo usan la venta sin cita, la venta rápida, los huecos y la fila.

## Cómo lo resuelven otros

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Modal para una tarea corta y acotada; con subpantallas, un solo camino. Pantalla completa para una
  tarea de varios pasos.

### Material 3 · Dialogs (pantalla completa)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- El diálogo a pantalla completa contiene acciones que piden una serie de pasos, con cerrar arriba.

### Material 3 · Bottom sheets
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- La hoja modal bloquea el resto y se cierra al tocar fuera. Vaho no la usa aquí: tocar fuera en mitad de
  un cobro pierde la tarea.

### Ant Design Mobile · Popup
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popup/index.en.md>
- Panel que sale de abajo, bloquea el desplazamiento de atrás y no cierra al tocar la máscara por
  defecto. Es la forma de la web chica.

## Decisión para Vaho

Es un modal, no un panel empujado: tiene principio y fin. Se conserva la tarjeta y el botón único.

- **Medidas.** Lo que va quedando en 28 pt, antetítulo en 13 y la línea de qué falta en 15. El botón es
  `lg` de 52 pt a lo ancho, en `KeyboardFooter`. El total del pie va en 20.
- **Al tocar.** Cada pregunta es una fila que hace `push`. El botón confirma y vibra `success` si sale
  bien. «Cancelar» arriba a la izquierda; con datos puestos, pregunta antes de cerrar.
- **Estados.** Cargando, listo para confirmar, falta algo (el botón dice qué), en curso y error. La app
  suma teclado abierto: el resumen de arriba se pliega a una línea.
- **Disposición.** iOS: hoja grande con su pila. Android: pantalla completa. La tarjeta en una columna y
  el botón fijo abajo, encima del teclado.
- **Lector.** Web: el panel es `dialog` con su título y el botón trae el dato. App: la cabecera es
  `header`, el total cambia con anuncio y el botón dice «Cobrar $45.000».
- **Solo en la app.** El resumen plegable con teclado, el háptico del resultado y bloquear el gesto de
  cerrar a mitad de tarea.
- **Solo en la web.** `size`, empujar la agenda sin taparla y `subpage` en el mismo panel.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. La matriz dice «pantalla modal de pasos»; preciso que no hay
pasos numerados: es una tarjeta con preguntas, y cada pregunta abierta es un `push`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se usa con `useTaskPanel(props)`. Comparte ruta y pila con `settings-drawer`.
- El error de cobro sale en el aviso; el panel no tiene un estado propio de error.

## Dudas abiertas

- ¿El botón `lg` de 52 o el `default` de 44? Uso 52: es la acción de dinero de la pantalla.
- En iPad, ¿hoja de formulario centrada en vez de hoja grande?
