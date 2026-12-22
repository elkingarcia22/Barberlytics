# SaveIndicator en móvil

## Pieza web actual

`src/components/ai-interaction/SaveIndicator.tsx`. Icono de 12 px y letra de 11: en la nube, guardando
(el icono gira), guardado con hora, error y sin conexión. `compact` deja solo el icono. `role="status"`
con `aria-live`. Sin usos en el producto.

## Cómo lo resuelven otros

### Apple HIG · Feedback
<https://developer.apple.com/design/human-interface-guidelines/feedback>
- Decir el estado sin interrumpir; no pedir guardar si se guarda solo.

### Material 3 · Progress indicators
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Indicador indeterminado para esperas de duración desconocida.

### Carbon · Inline loading
<https://carbondesignsystem.com/components/inline-loading/usage/>
- Activo, terminado y error; el terminado dura 1,5 s y el error se explica junto al campo.

## Decisión para Vaho

- **Medidas.** Icono de 16 pt y letra de 13 bajo el título; «Intentar de nuevo» se toca en 44.
- **Al tocar.** Solo con error, reintenta.
- **Estados.** Guardando, guardado, error y sin conexión. En reposo no se muestra.
- **Disposición.** Subtítulo del título de la cabecera.
- **Lector.** Anuncia «Guardado» una vez y el error; no repite «Guardando».
- **Solo en la app.** Vibra con `error` y enlaza con el aviso de sin conexión.
- **Solo en la web.** `compact` e `idle`.

## Diferencias con la matriz

Ninguna: igual, ola G, S. Se construye con la primera pantalla con autoguardado.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El botón dice «Intentar de nuevo».
- Sin conexión solo informa. La cola todavía no existe, así que no cuenta cuántos cambios esperan.

## Dudas abiertas

- ¿«Guardado» se borra tras unos segundos, como Carbon, o se queda con la hora?
