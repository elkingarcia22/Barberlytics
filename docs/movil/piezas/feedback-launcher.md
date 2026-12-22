# FeedbackLauncher en móvil

## Pieza web actual

`src/components/feedback-loop/FeedbackLauncher.tsx`. Botón flotante fijo abajo a la derecha: a 96 px del
pie y 16 del lado en pantalla chica (sube sobre `ActionFab`), a 24 y 24 desde 768. Mide 48 px de alto,
píldora con texto en mayúsculas de 14 y, una vez usado, círculo de 48. Puede latir (`animate-ping`) en una
campaña sin respuesta. Lleva `aria-haspopup="dialog"` y `aria-expanded`. Solo lo usa `FeedbackCampaign`.

No hay versión nativa, ni la habrá: se absorbe.

## Cómo lo resuelven otros

### Apple HIG · Tab bars
<https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- La barra de pestañas es para navegar, no para acciones, y siempre se ve. El pie del teléfono ya
  está ocupado.

### Apple HIG · Onboarding
<https://developer.apple.com/design/human-interface-guidelines/onboarding>
- Lo opcional queda fácil de encontrar en ayuda, cuenta o ajustes.

### Material 3 · Floating action button (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingActionButton.md>
- El botón flotante es la acción principal de la pantalla, delante de todo. Dar opinión no lo es.

### Expo · ScreenCapture
<https://docs.expo.dev/versions/v58.0.0/sdk/screen-capture/>
- `addScreenshotListener` en iOS y Android, sin permiso en Android 14 o más; viene en Expo Go.

## Decisión para Vaho

La matriz acierta: se absorbe. Tres puertas en vez de un botón.

- **Medidas.** Web: 48 px, píldora o círculo, letra de 14. App: una fila «Contar algo» de 56 pt en «Más»,
  con icono de 24.
- **Al tocar.** Web: clic abre el diálogo y la segunda vez lo cierra. App: tocar la fila abre la hoja;
  tras una captura del sistema llega un aviso con «Contar».
- **Estados.** Web: con texto, encogido, latiendo y abierto. App: la fila no cambia; el aviso tras la
  captura sale como mucho una vez al día.
- **Disposición.** Web: fijo sobre el contenido, en la esquina. App: dentro de la lista de «Más», en el
  grupo de ayuda.
- **Lector.** Web: `aria-haspopup` y `aria-expanded`; encogido, el nombre va en `aria-label`. App: la fila
  se lee «Contar algo, botón»; el aviso se anuncia.
- **Solo en la app.** El aviso tras una captura del sistema y `useFeedbackEntry()`, que abre la hoja
  desde cualquier puerta.
- **Solo en la web.** El botón flotante, el latido y el paso de píldora a círculo.

## Diferencias con la matriz

Ninguna. Confirmo que agitar el teléfono queda fuera: no se descubre y choca con el menú de desarrollo.

## Dudas abiertas

- En la web bajo 1024 px el botón se queda sobre `ActionFab`. ¿No sería mejor la misma fila de «Más»?
