# CameraCapture en móvil

Sale de la investigación de la ola I (`docs/movil/olas/ola-i.md`).

## Pieza web actual

No hay pieza web. La foto del corte se sube desde la fórmula del cliente con un campo de archivo.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/privacy>
- Pedir la cámara al tocar «Tomar foto» y decir para qué.

### Expo
<https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/>
- `launchCameraAsync` abre la cámara del sistema y entrega el archivo.

### Expo
<https://docs.expo.dev/versions/v58.0.0/sdk/camera/>
- `expo-camera` es para una cámara propia; aquí no hace falta.

## Decisión para Vaho

- **Medidas.** Web: El botón del campo de archivo. App: Casillas de proporción 3:4, hasta 160 pt de ancho, con el nombre de la toma.
- **Al tocar.** Web: Clic abre el diálogo de archivos. App: Una casilla vacía abre la cámara. Una con foto ofrece repetirla o quitarla.
- **Estados.** Web: Vacío o con archivo. App: Vacía, tomada, desactivada y cámara apagada, que ofrece abrir los ajustes.
- **Disposición.** Web: Dentro del cajón de la fórmula. App: Una fila con una casilla por toma: Frente, Lado y Atrás.
- **Lector.** Web: El campo dice que elige un archivo. App: «Tomar foto: Frente» y, después, «Frente, foto tomada».
- **Solo en la app.** Web: El navegador decide si enseña la cámara. App: La cámara del sistema, con su «Repetir» y «Usar foto».
- **Solo en la web.** Web: Elegir una foto guardada en el computador. App: Para elegir una ya tomada está `FileUpload` con `allowCamera`.

## Al construirla (22 dic 2026)

- No hay vista previa propia: la cámara del sistema ya la trae.
- Las tomas se entregan en su orden, aunque se hagan en otro.
- La foto no se guarda en el carrete.
- Si Android cierra la app mientras la cámara está abierta, la foto se pierde. Falta recuperarla al volver.

## Dudas abiertas

- La foto de una persona es un dato personal. ¿Se pide el consentimiento en la ficha antes de guardarla?
