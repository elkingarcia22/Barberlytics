# ProcessCenter en móvil

## Pieza web actual

`src/components/app-shell/ProcessCenter.tsx`. Un botón redondo de 32 px en la cabecera, con un punto
de 8 px que late mientras algo corre. Abre un `Popover` de `min(340px, 100vw − 1rem)`: cabecera con
resumen («1 en curso · 2 en espera»), lista de hasta 360 px (55 % del alto) y pie con «Historial».
Cada fila: baldosa de 32 en el color del estado, título de 14, detalle de 12, porcentaje y barra de
6 px; la acción es un botón `outline` `sm` de 28. La lista se pliega con un chevron. Cada pantalla
publica lo suyo con `publishProcess`. En `AppHeader` lleva `max-sm:hidden`: bajo 640 px no se ve.

No hay versión nativa. La ola I la decide sobre la misma tienda.

## Cómo lo resuelven otros

### Apple HIG · Progress indicators
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- Usa progreso determinado cuando se puede: ayuda a decidir si esperar o hacer otra cosa. Sé exacto
  con el avance; un 90 % en cinco segundos y el resto en cinco minutos parece engaño.

### Apple HIG · Notifications
<https://developer.apple.com/design/human-interface-guidelines/notifications>
- Avisos cortos, en frases completas y sin truncar a mano: el sistema corta si hace falta.

### Android · Create a notification
<https://developer.android.com/develop/ui/views/notifications/build-notification>
- Un aviso se actualiza con el mismo id y `setOnlyAlertOnce` hace que suene solo la primera vez.
  Android limita las actualizaciones muy seguidas.

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Lineales y circulares, determinados o no, con pista gruesa de 8 dp y forma ondulada en Expressive.

## Decisión para Vaho

La matriz acierta: se transforma, ola I, con la dependencia que corrige la ola I (`notification-prompt`).

- **Medidas.** Web: botón de 32, filas de unos 64, barra de 6 y acción de 28. App: botón de 44 pt en la
  cabecera, filas de 56 como `ListItem`, barra de 4 y acción `sm` que se toca en 44.
- **Al tocar.** Web: clic abre el popover; la acción lo cierra y ejecuta. App: tocar abre una hoja a
  media altura; la acción de la fila se toca y la hoja se cierra. Terminar vibra con `success` o `error`.
- **Estados.** Web: vacío, corriendo, en espera, terminado, fallido y plegado. App: los mismos menos
  plegado; suma en pausa sin conexión y en segundo plano.
- **Disposición.** Web: popover bajo el botón, alineado a la derecha. App: hoja de abajo a media altura,
  que crece a completa si hay muchos procesos.
- **Lector.** Web: «Procesos, 1 en curso» y el resumen con `aria-live`. App: la misma etiqueta; el
  avance se anuncia al terminar, no en cada paso, con `announceForAccessibility`.
- **Solo en la app.** El aviso local si la app quedó en segundo plano y la subida en segundo plano
  (`sessionType: BACKGROUND`).
- **Solo en la web.** Plegar la lista con el chevron y el `title` como tooltip del botón.

## Diferencias con la matriz

Ninguna en clase ni ola. Sí en la web chica: la ola I dice que bajo 1024 el panel es una hoja inferior,
y el código hace otra cosa.

## Fallos de la web vistos

- Bajo 640 px el botón no existe (`max-sm:hidden`): en el teléfono no hay forma de ver una subida.
- Entre 640 y 1024 abre un popover, no la hoja inferior que decidió la ola I.
- El disparador es un `<button>` sin `data-slot="button"`: con dedo no llega a 44 px, se queda en 32.
- El `aria-live` del resumen habla cada vez que cambia una cuenta, también entre estados que no importan.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La tienda de la app (`processStore.ts`) repite la de la web. La de la web vive en una carpeta protegida y lleva React dentro: compartirla pide aprobación de ingeniería.
- La subida que sigue con la app cerrada queda para cuando haya servidor.

## Dudas abiertas

- La barra de 4 pt en la app no la vi en una página; Material da 4 dp por defecto según recuerdo.
- ¿Dónde vive el botón en la web chica, en la barra de 56 px o en «Más»? Con avatar, buscador y
  sucursal, la barra ya va llena.
