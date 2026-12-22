# SidePanelShell en móvil

## Pieza web actual

`src/components/overlays/SidePanelShell.tsx`. Panel de trabajo que se abre al lado de la página y
la empuja, sin velo ni foco atrapado. Desde 1024 px mide el mayor entre `min(400px, 45vw)` y
`min(460px, 42vw)`, separado 12 px del borde, `rounded-2xl`. Título de 16, equis de 28 px y cuerpo con
relleno de 20. Esc cierra. Bajo 1024 px cae a `DrawerShell` abajo, hasta el alto menos 64 px. Se usa
en 12 archivos, casi todos del calendario.

No hay pieza nativa propia: la ola A decidió una pantalla de la pila.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- En iOS la hoja puede ser no modal: se trabaja la vista de atrás sin cerrarla, como el formato de
  Notas. Una sola a la vez.

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Si una tarea modal tiene subvistas, un solo camino. El panel de la cita tiene páginas: mejor la pila.

### Material 3 · Side sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/SideSheet.md>
- La hoja lateral estándar convive con la vista (`coplanarSiblingViewId`) y la modal va sobre un velo.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- La hoja estándar convive con la pantalla principal para ver las dos a la vez.

## Decisión para Vaho

La matriz acierta en la app: pantalla de la pila. En el teléfono no hay ancho para ver la agenda y la
cita a la vez, y las páginas del panel son un `push` cada una.

- **Medidas.** Web: de 400 a 460 px desde 1024, equis de 28 y relleno de 20. App: la pantalla entera,
  cabecera del sistema y el botón principal de 48 pt en el pie.
- **Al tocar.** Web: equis o Esc cierra; la página de atrás se sigue usando. App: «Atrás» o el gesto
  desde el borde vuelve a la agenda.
- **Estados.** Web: cerrado, abierto al lado, cargando y la hoja de abajo bajo 1024 px. App: cargando,
  cita cambiada por otra persona y sin conexión. No hay «al lado».
- **Disposición.** Web: columna a la derecha que estrecha la página. App: pantalla propia; cada
  página interna (reagendar, enviar recibo) es otra pantalla.
- **Lector.** Web: `complementary` con el título como nombre y el foco entra al abrir. App: el título
  es el cliente y la hora, y «Atrás» es el estándar.
- **Solo en la app.** Las páginas internas como pantallas de la pila, con su gesto de volver.
- **Solo en la web.** Trabajar la agenda con el panel abierto y la animación que empuja la página.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo.

## Fallos de la web vistos

- Bajo 1024 px cae a la hoja de abajo, que sí es modal: la agenda de atrás ya no se toca. Es lo
  esperado, pero la ficha web no lo dice.

## Dudas abiertas

- iPad: ¿el panel va al lado de la agenda? La HIG permite la hoja no modal; queda para la ola E.
