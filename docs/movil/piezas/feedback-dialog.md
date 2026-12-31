# FeedbackDialog en móvil

## Pieza web actual

`src/components/feedback-loop/FeedbackDialog.tsx`. El único sitio donde se deja un comentario; lo abren
el menú lateral y la campaña. `Dialog` de hasta 576 px de ancho (`sm:max-w-xl`) y 736 de alto,
`rounded-2xl`, relleno de 24 a los lados. Pide tipo (tres opciones en `ToggleGroup`), sección (solo si
hay más de una), comentario (mínimo 5 y máximo 1000 caracteres, 96 px de alto) y adjuntos: recortar un
área, grabar hasta 60 s o subir JPG o PNG de 5 MB. Pie con nota, «Cancelar» y «Enviar comentario».
Mientras captura se aparta. Al acertar, agradece y deja escribir otro.

No hay versión nativa. Está decidida en la ola I.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- Una hoja para una tarea corta y volver. «Cancelar» arriba a la izquierda; la acción, arriba a la
  derecha. Altos fijos (*detents*) y asa para agrandarla.

### Material 3 · Dialogs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- El diálogo a pantalla completa es para tareas de varios campos, como crear un evento.

### Expo · captureRef y ScreenCapture
<https://docs.expo.dev/versions/v58.0.0/sdk/captureRef/>
- `captureRef` saca una imagen de una vista, en iOS, Android y la web; viene en Expo Go.
<https://docs.expo.dev/versions/v58.0.0/sdk/screen-capture/>
- `addScreenshotListener` avisa cuando la persona hace una captura del sistema; viene en Expo Go.

### Polaris · Text field
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx>
- La etiqueta se muestra casi siempre; ocultarla es la excepción. Vale para el campo de comentario.

## Decisión para Vaho

La matriz acierta: hoja con la captura de la propia app.

- **Medidas.** Web: diálogo de hasta 576 × 736 px y comentario de 96. App: hoja grande con cabecera de
  44 pt, filas de 44 y la miniatura de la captura de 88 de alto.
- **Al tocar.** Web: clic en los tipos, recortar arrastrando, grabar con el sistema. App: tocar, la
  captura ya viene puesta al abrir y el video se elige de Fotos.
- **Estados.** Web: escribiendo, capturando, grabando, enviando, error y enviado. App: lo mismo, salvo
  capturando y grabando; suma sin conexión, que deja el envío en cola.
- **Disposición.** Web: diálogo centrado con pie fijo. App: hoja de abajo; «Cancelar» y «Enviar» en la
  cabecera en iOS, y en `keyboard-footer` en Android.
- **Lector.** Web: tipos como `ToggleGroup`, error con `role="alert"` y el contador visible. App: tipos en
  `segmented-control` y miniatura «Captura de la pantalla Agenda»; el error se anuncia.
- **Solo en la app.** La captura tomada antes de abrir la hoja y el aviso tras una captura del sistema.
- **Solo en la web.** Recortar un área y grabar la pantalla con `getDisplayMedia`.

## Diferencias con la matriz

Ninguna en clase ni ola. Un ajuste técnico a la ola I: la doc de Expo 58 no cita `captureScreen`, solo
`captureRef`. La captura se toma con `captureRef` sobre la vista raíz.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- «Enviar» va en el pie en los dos sistemas, como el resto de hojas de la app.
- La captura se puede quitar, y el texto pide hacerlo si se ven datos de un cliente.
- Con `canSend={false}` no hay a dónde enviarlo: el botón dice «Guardar» y el aviso, que queda en el teléfono. Así está hoy.
- Sin conexión queda en una cola guardada en el teléfono y se envía al volver.
- `FeedbackProvider` toma la captura y abre la ruta `/comentario/[id]`. Hoy el envío es de demo.

## Dudas abiertas

- ¿La captura puede llevar datos de clientes? Propongo difuminar nombres y teléfonos antes de enviar.
- El alto de 88 pt de la miniatura es propuesta mía, sin referencia.
