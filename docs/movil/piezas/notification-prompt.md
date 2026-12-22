# NotificationPrompt en móvil

Sale de la investigación de la ola I (`docs/movil/olas/ola-i.md`).

## Pieza web actual

No hay pieza web. La web no manda avisos del navegador.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/managing-notifications>
- Pedir permiso antes de cualquier aviso y dejar claro qué va a llegar.

### Android
<https://developer.android.com/develop/ui/views/notifications/notification-permission>
- Pedirlo tras una acción de la persona; desde Android 13 nacen apagados.

### Expo
<https://docs.expo.dev/versions/v58.0.0/sdk/notifications/>
- `expo-notifications` da avisos locales, canales y permiso provisional.

## Decisión para Vaho

- **Medidas.** Web: No hay pieza: el navegador pondría su propio globo. App: Icono de 64, título, dos ejemplos y dos botones de 44 pt a lo ancho.
- **Al tocar.** Web: Sin pantalla previa que tocar. App: «Activar avisos» abre el permiso del sistema. «Ahora no» cierra y no lo gasta.
- **Estados.** Web: La web no pide el permiso. App: Sin preguntar, activados, en silencio (iOS), negados y sin soporte. Negados, solo queda la fila con «Abrir ajustes».
- **Disposición.** Web: No tiene sitio en la web. App: Hoja de abajo, ajustada a su contenido. Después, una fila en Configuración.
- **Lector.** Web: Sin pieza que leer. App: El título es encabezado y los ejemplos son una lista. Cerrar deslizando vale como «Ahora no».
- **Solo en la app.** Web: Los avisos de la web viven dentro de la página. App: `offerNotifications(tema)` la ofrece una vez por tema, cuando sirve. Android tiene un canal por tema.
- **Solo en la web.** Web: El globo de permiso del navegador, si algún día se usa. App: No existe en la app: el permiso es del sistema y sale una sola vez.

## Al construirla (22 dic 2026)

- Hoy solo hay avisos locales, los que dispara la app: `notify`.
- Un aviso solo abre rutas de la app; cualquier otra dirección se ignora.
- «Agenda» y «Llegadas» suenan. «Pagos» y «Equipo» llegan en silencio.

## Dudas abiertas

- ¿Qué avisos manda el servidor y a qué rol? Falta el servidor y el registro de cada teléfono.
