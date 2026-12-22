# UploadProgress en móvil

## Pieza web actual

`src/components/upload/UploadProgress.tsx`. Título de 14 seminegrita, descripción de 12, icono de 16
(girando, check o alerta) y porcentaje de 14 en cifras tabulares. Debajo, `Progress` de 8 px. Estados
`idle`, `validating`, `uploading`, `success` y `error`. Todo el bloque es `role="progressbar"`.

No hay versión nativa todavía; reutiliza `Progress` de la ola B (`apps/mobile/src/vaho/feedback/Progress.tsx`).

**Fallos en la web.**
- Textos en inglés: «Upload progress» como nombre y «An error occurred» como error.
- El final no se anuncia: no hay `aria-live` cuando pasa a éxito o error.

## Cómo lo resuelven otros

### Apple HIG · Progress indicators
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- Determinada si se sabe la duración; indeterminada si no.
- Preferir la determinada: deja decidir si esperar.

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Lineal con pista; la gruesa mide 8 dp y el radio de la pista, 4 dp.

### Ant Design Mobile · ProgressBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/progress-bar/index.en.md>
- Pista de 8 px y el porcentaje como texto opcional al lado.

## Decisión para Vaho

La matriz acierta: es la misma barra.

- **Medidas.** Barra de 8 pt; título de 17, descripción de 15 y porcentaje de 15 tabular.
- **Al tocar.** No se toca. Con error, el botón «Reintentar» va al lado, a 44.
- **Estados.** Validando, subiendo, éxito y error. Suma «en pausa» sin conexión.
- **Disposición.** A lo ancho, en la fila del archivo o debajo del botón de subir.
- **Lector.** `role="progressbar"` con `accessibilityValue`; anuncia solo el final.
- **Solo en la app.** Háptico `success` o `error` y la pausa sin conexión.
- **Solo en la web.** `idle` con la barra vacía y el icono que gira.

## Diferencias con la matriz

Ninguna. Ola I, esfuerzo S.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Suma `paused` a los estados de la web.
- Mientras revisa el archivo no hay barra: todavía no hay avance que mostrar.

## Dudas abiertas

- ¿«Validando» es indeterminada? Hoy la web le pone porcentaje; Apple pide indeterminada si no se sabe.
