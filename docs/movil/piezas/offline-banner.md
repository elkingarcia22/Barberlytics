# OfflineBanner en móvil

Sale de la investigación de la ola I (`docs/movil/olas/ola-i.md`).

## Pieza web actual

No hay pieza web. Lo más cercano es `SaveIndicator`, que tiene un estado sin conexión para un solo formulario.

## Cómo lo resuelven otros

### Android
<https://developer.android.com/topic/architecture/data-layer/offline-first>
- Leer siempre de lo guardado y poner en cola lo que se escribe.

### Expo
<https://docs.expo.dev/versions/v58.0.0/sdk/netinfo/>
- NetInfo dice si hay red y si llega a internet; lo segundo tarda y empieza en `null`.

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/feedback>
- Dar información de estado cerca de lo que afecta, sin interrumpir.

## Decisión para Vaho

- **Medidas.** Web: No hay pieza: `SaveIndicator` es una línea de texto junto al formulario. App: Franja de 40 pt de alto mínimo, con icono de 16 y letra de 15.
- **Al tocar.** Web: No se toca: solo informa. App: No se toca. La acción bloqueada dice el motivo bajo su botón, con `useOfflineBlock`.
- **Estados.** Web: Un formulario puede decir que no hay conexión. La plataforma entera no lo dice. App: En línea no pinta nada. Sin conexión, con cola, enviando y de nuevo en línea, que se va a los dos segundos.
- **Disposición.** Web: Junto a «Guardar», en el pie del formulario. App: Bajo la cabecera, a todo el ancho y sobre el contenido, que sigue a la vista.
- **Lector.** Web: El estado del guardado se lee con `aria-live`. App: Se anuncia al perder la red y al volver, no con cada cambio de la cuenta.
- **Solo en la app.** Web: No hay cola: si la red se cae, la persona repite la acción. App: `createOfflineQueue` guarda en el teléfono lo que puede esperar y lo envía en orden al volver.
- **Solo en la web.** Web: El navegador enseña su propia página de error al recargar sin red. App: No existe esa página: la app abre igual y dice de cuándo es lo que se ve.

## Al construirla (22 dic 2026)

- La cola es propia y pequeña, sobre AsyncStorage: la app todavía no usa TanStack Query.
- Cada envío lleva un `id` propio, para que el servidor reconozca una repetición.
- No vibra al perder la red.

## Dudas abiertas

- ¿Qué acciones van a la cola? Propuesta: notas, «llegó», «no vino» y comentarios. Cobrar y mover citas, no.
