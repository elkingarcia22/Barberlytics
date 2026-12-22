# LiveVisit en móvil

Sale de la investigación de la ola I (`docs/movil/olas/ola-i.md`).

## Pieza web actual

No hay pieza web. La cita en curso se ve en el panel lateral del calendario.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/live-activities>
- Solo para algo en curso, sin datos sensibles y sin avisar dos veces de lo mismo.

### Android
<https://developer.android.com/develop/ui/views/notifications/live-update>
- Las novedades en vivo son para lo que la persona empezó, no para citas por venir.

### Expo
<https://docs.expo.dev/versions/v58.0.0/sdk/widgets/>
- `createLiveActivity` es solo de iOS: empezar, cambiar y terminar.

## Decisión para Vaho

- **Medidas.** Web: El panel lateral del calendario. App: La tarjeta de la pantalla bloqueada y las tres formas de la isla de iPhone.
- **Al tocar.** Web: Clic en la cita abre su panel. App: Un toque abre la agenda. No hay botones dentro.
- **Estados.** Web: La cita pasa de «En curso» a «Por cobrar». App: En curso, con el tiempo que queda, y «Listo para cobrar», que se va a los 15 minutos.
- **Disposición.** Web: A la derecha de la agenda. App: Fuera de la app: cliente, servicio, tiempo, avance y quién sigue.
- **Lector.** Web: El panel es un diálogo con su título. App: La lee el sistema, también el tiempo que queda.
- **Solo en la app.** Web: El tiempo solo se ve con la página abierta. App: iOS cuenta el tiempo solo. Android enseña un aviso fijo con la hora de salida.
- **Solo en la web.** Web: El detalle completo de la cita, con precio y notas. App: Solo el nombre de pila y el servicio: la pantalla bloqueada la ve cualquiera.

## Al construirla (22 dic 2026)

- Hay una a la vez: empezar otra cierra la anterior.
- Si la persona las tiene apagadas, no pasa nada: la cita sigue igual en la app.
- En Android el aviso no cuenta hacia atrás. Dice «hasta las 11:15».

## Dudas abiertas

- Cambiarla con la app cerrada pide servidor. Y en Android 16, un módulo nativo propio.
