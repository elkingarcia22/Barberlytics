# FeedbackCampaign en móvil

## Pieza web actual

`src/components/feedback-loop/FeedbackCampaign.tsx`. Junta tres piezas: el recorrido (`GuidedTour`) que
arranca solo a los 700 ms la primera vez, el botón flotante (`FeedbackLauncher`) de 48 px y el diálogo
(`FeedbackDialog`). Recuerda por campaña, en el navegador, si ya vio el recorrido y si ya abrió el
diálogo: entonces el botón se encoge a círculo y deja de latir. Se monta en `FeedbackHost`.

No hay versión nativa. Está decidida en la ola I.

## Cómo lo resuelven otros

### Apple HIG · Ratings and reviews
<https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews>
- Pedir opinión tras mostrar uso, en una pausa natural, nunca al abrir ni en medio de una tarea.
- Dejar una o dos semanas entre pedidos; el sistema lo limita a 3 veces al año.

### Apple HIG · Onboarding
<https://developer.apple.com/design/human-interface-guidelines/onboarding>
- Mejor consejos en contexto que un recorrido. Si hay tutorial, opcional, y no se repite.

### Material 3 · Snackbar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md>
- Un mensaje breve con una acción, que no bloquea. Es la forma del ofrecimiento.

### Atlassian · Onboarding
<https://atlassian.design/components/onboarding/usage>
- Un spotlight a la vez, de 3 o 4 pasos como mucho, y siempre se puede cerrar.

## Decisión para Vaho

En la app no hay recorrido ni botón flotante. Queda una regla de cuándo ofrecer y la hoja.

- **Medidas.** Web: botón de 48 px y diálogo de hasta 576 px. App: el ofrecimiento es un aviso arriba con
  la acción «Contar» de 44 pt; la hoja es la de `feedback-dialog`.
- **Al tocar.** Web: clic en el botón abre el diálogo; el recorrido avanza con «Siguiente». App: tocar
  «Contar» abre la hoja y deslizar el aviso lo descarta.
- **Estados.** Web: recorrido, botón que late, botón encogido y diálogo abierto. App: sin campaña,
  ofrecida, enviada (no se vuelve a ofrecer) y sin conexión (el envío espera).
- **Disposición.** Web: botón fijo abajo a la derecha y el recorrido sobre la página. App: nada fijo; el
  aviso llega arriba tras la tercera visita a la pantalla y la hoja sube desde abajo.
- **Lector.** Web: el botón con `aria-expanded` y el recorrido mueve el foco a cada tarjeta. App: el aviso
  se anuncia sin robar el foco; la hoja lo toma al abrir.
- **Solo en la app.** `offerAfter`, la regla de cuándo ofrecer, y la vibración `success` al enviar.
- **Solo en la web.** El recorrido, el botón que late y `startTourRef` para relanzarlo.

## Diferencias con la matriz

Ninguna en clase ni ola. Confirmo el esfuerzo M de la ola I: lo difícil, la hoja y la captura, es de
`feedback-dialog`.

Bajo 1024 px en la web propongo lo mismo que la app: sin recorrido. Ver `guided-tour`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Es una tarjeta en línea, no un aviso flotante: no tapa nada y no se va sola.
- Cerrarla o enviar el comentario la apaga para siempre en ese teléfono. Con otro `id` empieza de cero.

## Dudas abiertas

- ¿La memoria de «ya opiné» va al servidor, para no preguntar dos veces a quien usa web y teléfono?
- ¿Tres visitas es el umbral bueno, o mejor tras terminar una tarea (cobrar, cerrar la cita)?
