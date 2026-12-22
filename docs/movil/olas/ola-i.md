# Ola I · Sistema del teléfono — investigación

21 dic 2026. Cubre las 16 piezas de la ola I de `docs/movil/MATRIZ.md`: 8 del catálogo y 8 que solo
existen en móvil (`offline-banner`, `notification-prompt`, `biometric-gate`, `quick-actions`,
`share-sheet`, `camera-capture`, `home-widget`, `live-activity`). Es lo que hace que la app se sienta
del teléfono: avisos, Face ID, cámara, compartir, widgets y la cita en la pantalla bloqueada. También
entran los comentarios del equipo y los procesos largos, porque en el teléfono dependen del sistema.
Cada decisión vale para la app nativa (Expo SDK 58) y para la web por debajo de 1024 px.

**Fuentes.** Apple HIG (el texto se leyó desde su JSON público:
`developer.apple.com/tutorials/data/design/human-interface-guidelines/<página>.json`). Las
[App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (4.2, 4.5.4,
5.1.1, 5.1.2 y 2.5.13). La guía de Android para el permiso de avisos y las Live Updates. La doc de
Expo de SDK 58 (`docs.expo.dev/versions/v58.0.0/…`): cada módulo dice si viene en Expo Go. El
paquete instalado sale de `apps/mobile/package.json`. El «uso real» sale de buscar `<Pieza` en
`src/features`, `src/app`, `src/booking-app` y `src/help`.

**Lo que ya está instalado** y sirve aquí: `expo-haptics`, `expo-linking`, `expo-web-browser`,
`expo-image`, `expo-device`, `expo-constants`, `@expo/ui`, Reanimated y Gesture Handler. **Falta
todo lo demás**: notificaciones, biometría, cámara, selector de fotos y documentos, compartir,
estado de la red, almacén seguro, atajos y widgets. Se instalan con `npx expo install` en su paso.

**Referentes de terceros.** Igual que en la ola A: no pude abrir Fresha, Booksy ni Square en un
teléfono. No afirmo nada de ellas. Cito a Apple y Google, que describen sus propias apps.

---

## Decisiones de la ola

1. **Ningún permiso al abrir la app.** Avisos, cámara, fotos y Face ID se piden cuando la persona
   toca lo que los usa. Apple: «Avoid requesting permission at launch unless the data or resource is
   required». Android: «let them familiarize themselves with your app». La app funciona entera sin
   ninguno (Review 5.1.2: no se puede exigir un permiso para usar la app).
   [HIG · Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy) ·
   [Android · Notification permission](https://developer.android.com/develop/ui/views/notifications/notification-permission)
2. **Una pantalla previa solo para los avisos.** Es el único permiso que el sistema pide una vez y
   cuesta mucho recuperar. La pantalla previa lleva un solo botón que abre el diálogo del sistema y
   un «Ahora no». Apple: «Include only one button and make it clear that it opens the system alert».
   Cámara, fotos y Face ID no la llevan: el texto del sistema (purpose string) basta.
3. **Los textos de permiso son de Vaho y pasan por `revisar_texto`.** Una frase activa, concreta,
   con punto final. Ejemplo: «Barberlytics usa la cámara para guardar la foto del corte en la ficha
   del cliente.». Se escriben en los config plugins de `app.json`, en español e inglés.
4. **Sin conexión se lee, no se cobra.** La app guarda lo último que vio y lo enseña con un aviso.
   Las notas y los estados de una cita pueden esperar en cola. Cobrar, crear o mover una cita exige
   conexión: la agenda de la sucursal cambia en otros teléfonos y un choque sería peor que esperar.
5. **El widget es «mi agenda de hoy»; la Live Activity, «la cita en curso».** La próxima cita no va
   en la pantalla bloqueada como actividad: Android prohíbe usar Live Updates para «upcoming calendar
   events» y Apple pide actividades cortas que la persona empieza. El barbero la empieza al tocar
   «Empezar servicio».
6. **Widgets y Live Activities con `expo-widgets`**, no con Swift ni Kotlin a mano. En SDK 58 hace
   widgets de iOS y Android y Live Activities de iOS, con componentes de `@expo/ui`. Solo si falta
   algo se pasa a `@bacons/apple-targets` con SwiftUI escrito a mano.
   [Expo · Widgets](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/)
7. **Los comentarios del equipo se quedan sin botón flotante y sin recorridos.** En el teléfono el
   pie de pantalla es de las pestañas y de la barra de acciones. Comentar es una fila en «Más» y un
   ofrecimiento tras una captura de pantalla. El recorrido de coachmarks no se porta.
8. **Compartir sustituye a «Copiar».** Hoy la web copia al portapapeles en 6 sitios (enlace de
   reserva, código de referido, reseñas). En el teléfono el botón es «Compartir» con la hoja del
   sistema, que ya trae «Copiar».
9. **Lo largo no vive en la pantalla bloqueada.** Una importación o una subida avisa con un toast al
   terminar si la app está abierta, y con un aviso local si quedó en segundo plano. `process-center`
   deja de depender de `live-activity`.
10. **Pasar a *development build* al empezar esta ola.** Seis piezas no corren en Expo Go (Face ID,
    avisos remotos en Android, atajos, widgets, Live Activity y los textos de permiso propios). El
    detalle, al final: «Expo Go o development build».

### Cambios de clase que propongo

| Pieza | Hoy | Propuesta | Por qué |
|---|---|---|---|
| `feedback-launcher` | Se transforma, S | **Se absorbe** en una fila de «Más» y en `feedback-campaign` | Cero usos directos; el botón flotante no tiene sitio |
| `guided-tour` | Se transforma, L | **Solo web** | Cero usos directos (solo dentro de la campaña); Apple pide no encadenar avisos de bienvenida |
| `feedback-campaign` | L | **M** | Sin recorrido ni botón flotante, queda una hoja y una regla de cuándo ofrecerla |
| `process-center` | Depende de `live-activity` | Depende de `notification-prompt` | Ver decisión 9 |
| `image-cropper` | Nativa | Nativa **para cuadrado**; el logo, solo web | iOS solo recorta en cuadrado; el logo es ancho y se edita una vez |
| `home-widget` | Alcance «pr» | Alcance **«p»** | El cliente de la reserva no instala la app; el widget es del barbero y del dueño |

---

## Comentarios del equipo

### feedback-campaign · FeedbackCampaign

- **Uso real hoy:** 1 archivo (`features/feedback/FeedbackHost.tsx`, montado en `AppLayout`). Monta
  `GuidedTour`, `FeedbackLauncher` y `FeedbackDialog`, y envía a `POST /feedback`.
- **Tarea en el teléfono:** el equipo prueba algo recién lanzado y cuenta qué le pareció, sin
  dejar lo que estaba haciendo. El barbero, entre un cliente y otro.
- **Qué dicen:** Apple: pedir opinión en un momento natural, no interrumpir una tarea, y no más de
  una vez cada cierto tiempo (la regla de `SKStoreReviewController` es 3 veces al año). Material no
  tiene pauta propia. [HIG · Ratings and reviews](https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews)
- **Referentes:** la hoja de reseña de la App Store, que Apple pinta al terminar una tarea.
- **Clase:** se transforma. **Corrijo** el esfuerzo de L a M (ver tabla).
- **API móvil:** la misma `FeedbackCampaignConfig` (`id`, `sections`, textos). Se van `steps`
  (recorrido) y `tourLabels`. Nuevo: `offerAfter`, la regla de cuándo ofrecer la hoja.

```ts
interface MobileFeedbackCampaignProps {
  campaign: Omit<FeedbackCampaignConfig, "steps">;
  context: string;                      // la pantalla: «Agenda»
  onSubmit: (values: FeedbackValues) => Promise<void>;
  /** Cuándo ofrecerla una vez: tras N visitas a la pantalla de la campaña, o tras una tarea. */
  offerAfter?: { visits?: number; event?: string };   // por defecto { visits: 3 }
}
```

- **Estados:** sin campaña activa (nada), ofrecida (un aviso con «Contar» y cerrar), enviada (no se
  vuelve a ofrecer; se recuerda en el teléfono por `id`), sin conexión (el envío espera en la cola de
  `offline-banner`).
- **Accesibilidad:** el ofrecimiento es un aviso que se anuncia, no un modal que roba el foco.
- **Tacto:** sin háptico al ofrecer; `success` al enviar.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin recorrido; el botón flotante se queda (ya sube sobre `ActionFab`)
  y el diálogo es la hoja inferior de la ola A.
- **Preguntas abiertas:** ¿la memoria de «ya opiné» debe ir al servidor, para no preguntar dos veces
  a quien usa la web y el teléfono?

### feedback-dialog · FeedbackDialog

- **Uso real hoy:** 1 archivo (`FeedbackHost`), desde el menú lateral y desde la campaña.
- **Tarea en el teléfono:** decir «esto falla» con una foto de la pantalla, en 20 segundos.
- **Qué dicen:** Apple: hoja para tareas cortas, con Cancelar y Enviar arriba.
  [HIG · Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets).
  Material: diálogo a pantalla completa para formularios en el teléfono.
  [M3 · Dialogs](https://m3.material.io/components/dialogs/overview)
- **Referentes:** «Enviar comentarios» de las apps de Google, que adjunta una captura sola.
- **Clase:** se transforma. Confirmada.
- **API móvil:** las mismas props (`sections`, `context`, `onSubmit`, `minLength`, `maxLength`,
  `labels`). Cambia el adjunto: la captura sale de la propia app con `captureScreen` de
  [react-native-view-shot](https://docs.expo.dev/versions/v58.0.0/sdk/captureRef/) (en Expo Go),
  tomada **antes** de abrir la hoja. El video de pantalla no existe en el teléfono: se elige uno de
  Fotos con `expo-image-picker` (la persona lo graba con la grabación del sistema).
- **Estados:** captura lista (miniatura con «Quitar»), envío fallido (todo se conserva y sale el
  motivo), sin conexión (va a la cola), teclado (el botón «Enviar» en `keyboard-footer`), letra
  grande.
- **Accesibilidad:** la miniatura dice «Captura de la pantalla Agenda». El selector de tipo es un
  `segmented-control`.
- **Tacto:** `success` al enviar; `error` si falla.
- **iOS vs Android:** igual. En Android la cabecera va dentro de la hoja (ola A).
- **Web en pantalla chica:** la hoja inferior. `getDisplayMedia` no existe en Safari de iPhone ni en
  Chrome de Android: el botón «Recortar pantalla» se esconde y queda «Subir imagen».
  `isScreenCaptureSupported()` ya lo detecta.
- **Preguntas abiertas:** ¿la captura de la app puede llevar datos de clientes? Propongo difuminar
  nombres y teléfonos antes de enviar (como en las capturas del centro de ayuda), o avisar.

### feedback-launcher · FeedbackLauncher

- **Uso real hoy:** 0 directos; solo dentro de `FeedbackCampaign`.
- **Tarea en el teléfono:** encontrar dónde contar algo cuando se quiere.
- **Qué dicen:** Apple pide no tapar el contenido con controles fijos y deja el pie a la barra de
  pestañas. [HIG · Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- **Referentes:** Google Maps ofrece «Agitar para enviar comentarios», con un ajuste para apagarlo.
- **Clase:** **corrijo:** se absorbe. Tres puertas en vez de un botón: una fila «Contar algo» en
  «Más», el ofrecimiento de la campaña y, tras una captura de pantalla del sistema, un aviso «¿Quieres
  contarnos algo de esta pantalla?» (`addScreenshotListener` de
  [expo-screen-capture](https://docs.expo.dev/versions/v58.0.0/sdk/screen-capture/), en Expo Go).
  Agitar el teléfono queda apagado: no se descubre, se dispara sin querer y choca con el menú de
  desarrollo.
- **API móvil:** ninguna pieza; un hook `useFeedbackEntry()` que abre la hoja desde cualquier puerta.
- **Estados / Accesibilidad / Tacto / iOS vs Android:** los de la fila de «Más» y del toast (ola B).
- **Web en pantalla chica:** sin cambio (el botón flotante sube sobre `ActionFab`).
- **Preguntas abiertas:** ¿el aviso tras una captura molesta? Propongo una vez por día como máximo.

### guided-tour · GuidedTour

- **Uso real hoy:** 0 directos; solo dentro de `FeedbackCampaign`.
- **Tarea en el teléfono:** entender una función nueva sin leer un manual.
- **Qué dicen:** Apple: la bienvenida debe ser corta, opcional y saltable; mejor enseñar en contexto
  que con un recorrido. [HIG · Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding).
  iOS tiene TipKit (un consejo suelto junto al control), sin módulo de Expo.
- **Referentes:** los consejos de TipKit en Atajos y Fotos (Apple).
- **Clase:** **corrijo:** solo web. Un velo con recortes sobre la pantalla no sobrevive al giro, a la
  letra grande ni a VoiceOver, y nadie lo usa fuera de la campaña. Lo nuevo se cuenta con una hoja
  «Novedades» de una o dos páginas y, si hace falta, un consejo junto al control (`Alert` en línea).
- **API móvil:** ninguna.
- **Estados / Accesibilidad / Tacto / iOS vs Android:** no aplica.
- **Web en pantalla chica:** el recorrido de hoy ya se acopla abajo cuando no cabe. Se queda.
- **Preguntas abiertas:** ¿hace falta un `tip` nativo (un consejo junto a un control) en otra ola?

---

## Procesos y archivos

### process-center · ProcessCenter

- **Uso real hoy:** montado en `AppHeader`. Solo `FeedbackHost` publica procesos (la subida de
  adjuntos). La importación de equipo (`ImportMembersDrawer`) aún no publica.
- **Tarea en el teléfono:** saber si terminó la subida o la importación que dejó corriendo.
- **Qué dicen:** Apple: el progreso se enseña donde ocurre; un aviso solo si la persona se fue.
  [HIG · Progress indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators) ·
  [M3 · Progress indicators](https://m3.material.io/components/progress-indicators/overview)
- **Referentes:** la subida de Fotos de iCloud, que se ve en la pestaña y avisa al terminar.
- **Clase:** se transforma. **Corrijo** la dependencia: de `live-activity` a `notification-prompt`.
- **API móvil:** la misma tienda (`publishProcess`, `updateProcess`, `removeProcess`), compartida
  con la web. El botón vive en la cabecera (`screen-header`, con punto mientras algo corre) y abre
  una hoja con la lista. Si la app pasa a segundo plano con un proceso abierto, al terminar dispara
  un aviso local. iOS da unos 30 s en segundo plano; una subida larga usa
  `FileSystem.uploadAsync` con `sessionType: BACKGROUND`.
- **Estados:** vacío (explica qué aparecerá), corriendo, terminado, fallido (con «Reintentar»), sin
  conexión (en pausa, no fallido).
- **Accesibilidad:** el botón dice «Procesos, 1 en curso». El avance se anuncia al 100 %, no en cada
  paso.
- **Tacto:** `success` o `error` al terminar, desde el toast.
- **iOS vs Android:** Android permite un aviso fijo con barra (`ProgressStyle`); no lo usamos en
  esta ola.
- **Web en pantalla chica:** el botón queda en la barra de 56 px y el panel es una hoja inferior.
- **Preguntas abiertas:** ¿qué procesos largos hará alguien desde el teléfono? Hoy solo subir fotos.

### file-upload · FileUpload

- **Uso real hoy:** 0 directos. Pero hay 6 `<input type="file">` sueltos en `features`: fotos del
  corte (`customers/FormulaDrawer`), pedido al barbero, foto de referencia en la reserva, foto de
  catálogo, foto de perfil e importar CSV del equipo. Más `UploadZone` en marca y perfil.
- **Tarea en el teléfono:** subir una foto que ya está en Fotos, o un CSV que llegó por correo.
- **Qué dicen:** Apple: el selector del sistema no pide permiso de Fotos (solo da lo elegido).
  [HIG · Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy). Android:
  el selector de fotos del sistema tampoco lo pide.
  [Android · Photo picker](https://developer.android.com/training/data-storage/shared/photo-picker)
- **Referentes:** adjuntar en Mail o en Mensajes (el selector del sistema).
- **Clase:** nativa. Confirmada.
- **API móvil:** `expo-image-picker` para fotos (`launchImageLibraryAsync`) y `expo-document-picker`
  para CSV y PDF. Los dos en Expo Go. Se mantienen `accept`, `multiple`, `maxSize`, `maxFiles`,
  `onFilesChange` y la validación; el archivo llega como `{ uri, name, mimeType, size }`.

```ts
interface MobileFile { uri: string; name: string; mimeType: string; size: number }
interface FileUploadProps {
  accept: "image" | "document" | string[];   // «image» abre Fotos; lo demás, Archivos
  multiple?: boolean;
  maxSize?: number;                           // bytes; se valida al volver del selector
  maxFiles?: number;
  allowCamera?: boolean;                      // suma «Tomar foto» (camera-capture)
  onFilesChange: (files: MobileFile[]) => void;
}
```

- **Estados:** vacío, elegido (lista con «Quitar»), archivo inválido (motivo debajo), subiendo (con
  `upload-progress`), sin conexión.
- **Accesibilidad:** el botón dice qué elige («Elegir foto del corte»). Cada archivo, su nombre.
- **Tacto:** sin háptico al elegir.
- **iOS vs Android:** el selector es del sistema en los dos. iOS ignora `allowsEditing` si hay
  selección múltiple.
- **Web en pantalla chica:** `<input type="file" accept capture>`. Ya abre Fotos o la cámara.
  Recomiendo pasar los 6 inputs sueltos a `FileUpload` en la ola G.
- **Preguntas abiertas:** ¿una sola hoja «Tomar foto · Elegir de Fotos» antes del selector? Es lo que
  hacen Mensajes y WhatsApp; propongo que sí cuando `allowCamera`.

### image-cropper · ImageCropper

- **Uso real hoy:** `ImageCropDialog` en 3 archivos: logo de la marca (`useLogoEditor`), foto de
  catálogo y foto de perfil.
- **Tarea en el teléfono:** encuadrar la foto de perfil o de un producto antes de subirla.
- **Qué dicen:** Apple y Material no tienen pieza de recorte. Expo: en iOS `allowsEditing` solo
  recorta en cuadrado y no acepta `aspect`; en Android admite proporción y óvalo.
  [Expo · ImagePicker](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/)
- **Referentes:** el recorte de la foto de contacto en Contactos (Apple).
- **Clase:** nativa para lo cuadrado. **Corrijo** el logo: solo web. Es ancho, tiene «Encajar
  entera» con transparencia y se edita una vez, desde Configuración.
- **API móvil:** sin pieza propia. `FileUpload` con `crop: "square"` abre el selector con
  `allowsEditing: true, aspect: [1, 1]`. Después, `expo-image-manipulator` reduce el tamaño al tope
  de bytes (lo que hoy hace `cropImage`).
- **Estados:** recortando (del sistema), cancelado (no es error), demasiado grande (se reduce sola).
- **Accesibilidad:** la del recorte del sistema.
- **Tacto:** el del sistema.
- **iOS vs Android:** iOS cuadrado; Android cuadrado u óvalo (`shape: "oval"` para el perfil).
- **Web en pantalla chica:** el `ImageCropDialog` de hoy a pantalla completa, con pellizco (ya lo
  admite `react-easy-crop`).
- **Preguntas abiertas:** ¿hace falta editar el logo en el teléfono? Si sí, recorte propio con
  Gesture Handler y Reanimated (esfuerzo M más).

### upload-progress · UploadProgress

- **Uso real hoy:** 0 directos.
- **Tarea en el teléfono:** ver que la foto sube y saber si falló.
- **Qué dicen:** barra determinada si se conoce el avance; si no, indeterminada.
  [M3 · Progress indicators](https://m3.material.io/components/progress-indicators/overview)
- **Referentes:** la subida en Mensajes (barra sobre el mensaje).
- **Clase:** igual. Confirmada.
- **API móvil:** las mismas props (`value`, `status`, `label`, `description`). Reutiliza `Progress`
  de la ola B.
- **Estados:** cargando, validando, éxito, error, sin conexión (en pausa).
- **Accesibilidad:** `accessibilityRole="progressbar"` con `accessibilityValue`; se anuncia al
  terminar o fallar.
- **Tacto:** `success` o `error` al terminar.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

---

## Piezas nuevas (solo móvil)

### offline-banner · el aviso de sin conexión

- **Uso real hoy:** no existe. En web, `save-indicator` ya tiene estado «sin conexión».
- **Tarea en el teléfono:** el barbero mira su agenda en el sótano de un centro comercial sin señal.
  Recepción anota que el cliente llegó y se sincroniza al volver la red.
- **Qué dicen:** Apple no tiene pieza; pide no bloquear lo que se puede leer. Android: diseñar
  «offline-first», leer de lo guardado y encolar escrituras.
  [Android · Offline-first](https://developer.android.com/topic/architecture/data-layer/offline-first)
- **Referentes:** Mail, «Sin conexión» al pie de la lista con lo guardado visible.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** [@react-native-community/netinfo](https://docs.expo.dev/versions/v58.0.0/sdk/netinfo/)
  (en Expo Go) conectado a `onlineManager` de TanStack Query. Lo leído se guarda con el
  persistidor de TanStack Query. La cola solo acepta mutaciones marcadas como seguras.

```ts
interface OfflineBannerProps {
  /** Lo que espera enviarse; sale de la cola de mutaciones pausadas. */
  pending?: number;
  /** Cuándo se guardó lo que se está viendo. */
  lastSync?: Date;
}
/** Una mutación declara si puede esperar sin conexión. Por defecto, no. */
type OfflinePolicy = "queue" | "block";
```

- **Estados:** en línea (nada), sin conexión (franja bajo la cabecera: «Sin conexión. Ves lo de las
  9:40.»), con cola («2 cambios esperan»), reconectando, recuperada (franja verde 2 s y se va),
  acción bloqueada (el botón «Cobrar» dice por qué no se puede).
- **Accesibilidad:** el cambio se anuncia una vez (`announceForAccessibility`), no en cada parpadeo.
  El color va con texto.
- **Tacto:** `warning` al perder la red solo si la persona estaba escribiendo; si no, ninguno.
- **iOS vs Android:** igual. `isInternetReachable` tarda unos segundos en saberse: no se pinta nada
  mientras sea `null`.
- **Web en pantalla chica:** la misma franja, con los eventos `online`/`offline` del navegador.
- **Preguntas abiertas:** ¿qué acciones van a la cola? Propongo: notas, «llegó», «no vino» y
  comentarios. Cobrar, crear y mover citas, no.

### notification-prompt · pedir permiso de avisos

- **Uso real hoy:** no existe. La web no manda avisos.
- **Tarea en el teléfono:** el barbero se entera de que le agendaron, le cancelaron o llegó su
  cliente (check-in del kiosco), sin abrir la app.
- **Qué dicen:** Apple: permiso antes de cualquier aviso; nada de publicidad sin consentimiento
  aparte (Review 4.5.4); «Time Sensitive» solo para lo que pasa ahora o en menos de una hora.
  [HIG · Managing notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications).
  Android 13+: avisos apagados al instalar; pedir tras una acción de la persona; la pantalla previa
  solo hace falta si `shouldShowRequestPermissionRationale()` es `true`.
  [Android · Notification permission](https://developer.android.com/develop/ui/views/notifications/notification-permission)
- **Referentes:** la figura 1 de esa guía de Android: una invitación tras iniciar sesión, «Activar»,
  y luego el diálogo del sistema.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** [expo-notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/).
  Una pantalla previa con un botón y «Ahora no». Se ofrece tras la primera acción que se beneficia:
  el barbero abre su agenda por segunda vez; recepción activa el kiosco.

```ts
type NotificationTopic = "agenda" | "llegadas" | "pagos" | "equipo";
interface NotificationPromptProps {
  topic: NotificationTopic;          // decide el texto: qué le avisaremos y por qué
  onDone: (granted: boolean) => void;
}
/** Pide el permiso del sistema sin pantalla previa; en iOS admite el modo provisional. */
function requestNotifications(o?: { provisional?: boolean }): Promise<"granted" | "provisional" | "denied">;
```

- **Estados:** sin preguntar (se ofrece la pantalla), concedido, provisional (iOS: llegan en
  silencio al centro de notificaciones), denegado (una fila en Configuración › Avisos con «Abrir
  ajustes», nunca otra pantalla previa), modo demo (no se pide).
- **Accesibilidad:** la pantalla previa es una hoja con título; un solo botón principal.
- **Tacto:** ninguno.
- **iOS vs Android:** iOS admite permiso provisional (`allowProvisional`): sirve para «pagos» y
  «equipo». Android usa canales: uno por tema, para que la persona apague solo uno. Los avisos de
  llegada van como `timeSensitive` en iOS y canal de importancia alta en Android.
- **Web en pantalla chica:** notificaciones web solo con la web instalada en iPhone. No se ofrecen
  en esta ola.
- **Preguntas abiertas:** ¿qué avisos manda el servidor y a qué rol? Hace falta backend (APNs y FCM)
  y un registro del token por persona y sucursal. ¿Se avisa al cliente de la reserva? Eso es otra app.

### biometric-gate · entrar con Face ID o huella

- **Uso real hoy:** no existe.
- **Tarea en el teléfono:** el dueño vuelve a la app tras una hora y entra mirando el teléfono, sin
  escribir el código de 6 dígitos.
- **Qué dicen:** Review 2.5.13: el reconocimiento facial para entrar debe usar LocalAuthentication.
  Apple pide decir para qué se usa Face ID en el texto del permiso. Android: usar `BiometricPrompt`
  del sistema, nunca una pantalla propia.
  [Android · Biometric auth](https://developer.android.com/identity/sign-in/biometric-auth)
- **Referentes:** las apps de banco: ofrecen Face ID después del primer inicio de sesión.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** [expo-local-authentication](https://docs.expo.dev/versions/v58.0.0/sdk/local-authentication/)
  (Face ID no corre en Expo Go en iOS) y `expo-secure-store` para guardar la sesión.

```ts
interface BiometricGateProps {
  /** Minutos fuera de la app antes de pedirla otra vez. */
  lockAfter?: number;                 // por defecto 15
  children: React.ReactNode;
}
function offerBiometrics(): Promise<boolean>;   // tras el primer inicio de sesión, una vez
```

- **Estados:** sin hardware o sin huella guardada (no se ofrece), ofrecida, activa, falló (vuelve a
  intentar o «Usar código»), bloqueada por intentos (el sistema pide el código del teléfono).
- **Accesibilidad:** siempre hay otra salida: el código por SMS. La pantalla de bloqueo dice qué
  hacer en texto.
- **Tacto:** el del sistema.
- **iOS vs Android:** iOS dice «Face ID» o «Touch ID» según el aparato
  (`supportedAuthenticationTypesAsync`). Android dice «huella» o «desbloqueo facial».
- **Web en pantalla chica:** llaves de acceso (passkeys) con WebAuthn, en otra fase.
- **Preguntas abiertas:** ¿qué pasa en el teléfono o la tableta compartida de recepción? La biometría
  es del dueño del aparato. Propongo apagarla cuando la sesión es de una sucursal y no de una persona.

### quick-actions · atajos del icono

- **Uso real hoy:** no existe.
- **Tarea en el teléfono:** recepción mantiene pulsado el icono y toca «Nueva cita».
- **Qué dicen:** Apple: pocas acciones, útiles y previsibles; cada una lleva directo a su sitio.
  [HIG · Home Screen quick actions](https://developer.apple.com/design/human-interface-guidelines/home-screen-quick-actions).
  Android: atajos de la app; se recomiendan cuatro.
  [Android · App shortcuts](https://developer.android.com/develop/ui/views/launch/shortcuts)
- **Referentes:** Cámara («Tomar selfie») y Mapas («Ir a casa»), de Apple.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** [expo-quick-actions](https://github.com/EvanBacon/expo-quick-actions) (comunidad,
  de Evan Bacon), con `useQuickActionRouting` para Expo Router. No corre en Expo Go. Su tabla de
  versiones llega a SDK 57: hay que comprobar SDK 58.

```ts
/** Se fijan al entrar, por rol y permisos; se borran al cerrar sesión. Máximo 4. */
const QUICK_ACTIONS: Record<Role, { id: string; title: string; href: Href; icon: string }[]>;
```

- **Estados:** sin sesión (ninguna acción), con sesión (las del rol), sin permiso (la acción no
  aparece).
- **Accesibilidad:** las lee el sistema.
- **Tacto:** el del sistema.
- **iOS vs Android:** iOS muestra 4 como máximo y usa SF Symbols (`symbol:`). Android admite más y
  deja arrastrar un atajo a la pantalla de inicio; los iconos van por config plugin.
- **Web en pantalla chica:** `shortcuts` del manifiesto de la web instalada.
- **Preguntas abiertas:** ¿qué cuatro por rol? Propongo dueño y recepción: Nueva cita, Cobrar, Buscar
  cliente, Agenda. Barbero: Mi agenda, Bloquear horario, Mi pago.

### share-sheet · compartir con la hoja del sistema

- **Uso real hoy:** no existe. Hay 6 `navigator.clipboard.writeText` en `features`: enlace de
  reserva (2), código de referido (2), reseña de satisfacción y una pista de demo.
- **Tarea en el teléfono:** el dueño manda el enlace de reserva por WhatsApp; recepción envía el
  recibo en PDF.
- **Qué dicen:** Apple: la hoja de actividad del sistema, sin hoja propia.
  [HIG · Activity views](https://developer.apple.com/design/human-interface-guidelines/activity-views).
  Android: el Sharesheet del sistema.
  [Android · Sharesheet](https://developer.android.com/training/sharing/send)
- **Referentes:** «Compartir» en Safari y Fotos.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** `Share.share` de React Native para texto y enlaces;
  [expo-sharing](https://docs.expo.dev/versions/v58.0.0/sdk/sharing/) para archivos, con
  `expo-print` para el PDF del recibo. Todo en Expo Go.

```ts
function share(o: { message?: string; url?: string; title?: string }): Promise<"shared" | "dismissed">;
function shareFile(o: { uri: string; mimeType: string; dialogTitle?: string }): Promise<void>;
```

- **Estados:** abierta, compartida, cancelada (no es error), archivo generándose (spinner en el botón).
- **Accesibilidad:** el botón dice qué comparte («Compartir enlace de reserva»).
- **Tacto:** ninguno; el sistema ya responde.
- **iOS vs Android:** en iPad la hoja sale como globo: hay que pasar el ancla.
- **Web en pantalla chica:** [Web Share API](https://developer.mozilla.org/docs/Web/API/Navigator/share)
  si existe; si no, el «Copiar» de hoy.
- **Preguntas abiertas:** ¿el recibo se genera en el teléfono o lo da el servidor en PDF?

### camera-capture · la foto del corte

- **Uso real hoy:** no existe. La foto del corte se sube hoy desde `customers/FormulaDrawer` con un
  input suelto.
- **Tarea en el teléfono:** al terminar, el barbero toma la foto del corte y queda en la ficha del
  cliente para la próxima vez.
- **Qué dicen:** Apple: pedir la cámara cuando se toca «Tomar foto», con un texto que dice para qué.
  [HIG · Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy). Review
  5.1.1: pedir solo lo que la función necesita.
- **Referentes:** la cámara de Notas al escanear (Apple).
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** primero `launchCameraAsync` de `expo-image-picker` (la cámara del sistema, sin
  pantalla propia). Solo si se pide una guía (frente, lado, nuca) entra
  [expo-camera](https://docs.expo.dev/versions/v58.0.0/sdk/camera/) con una capa propia. Los dos en
  Expo Go.

```ts
interface CameraCaptureProps {
  /** Varias tomas seguidas: frente, lado, nuca. */
  shots?: { id: string; label: string }[];
  onCapture: (files: MobileFile[]) => void;
}
```

- **Estados:** sin permiso (explica y lleva a Ajustes), sin cámara (simulador), tomada (vista previa
  con «Repetir» y «Usar»), subiendo, sin conexión (la foto espera en la cola).
- **Accesibilidad:** el disparador es un botón con nombre; VoiceOver de la cámara del sistema.
- **Tacto:** el del sistema al disparar; `success` al guardar.
- **iOS vs Android:** el permiso de fotos no hace falta para tomar una; la foto no se guarda en el
  carrete salvo que se pida.
- **Web en pantalla chica:** `<input type="file" accept="image/*" capture="environment">`.
- **Preguntas abiertas:** la foto de una persona es un dato personal. ¿Pedimos el consentimiento del
  cliente en la ficha (habeas data) antes de guardarla?

### home-widget · «mi agenda de hoy»

- **Uso real hoy:** no existe.
- **Tarea en el teléfono:** el barbero mira la pantalla de inicio y sabe quién sigue y a qué hora,
  sin abrir la app. El dueño, cuántas citas hay hoy en la sucursal.
- **Qué dicen:** Apple: una idea simple y de un vistazo; no es una app pequeña; se actualiza a ratos,
  no en tiempo real; cada toque abre el sitio justo; en la pantalla bloqueada, información útil y no
  otro botón para abrir la app; mostrar «Inicia sesión para ver tus citas» si no hay sesión.
  [HIG · Widgets](https://developer.apple.com/design/human-interface-guidelines/widgets).
  Android: widgets con Glance, tamaños que cambian y toque que abre la app.
  [Android · Widgets](https://developer.android.com/design/ui/mobile/guides/widgets)
- **Referentes:** el widget «Próximo» de Calendario (Apple).
- **Clase:** solo móvil (nueva). **Corrijo** el alcance a «p» (ver tabla).
- **API móvil:** [expo-widgets](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/). Diseño con
  `@expo/ui/swift-ui` (no admite `View` ni `Text` de React Native). En iOS, una línea de tiempo con
  una entrada por cita (`updateTimeline`): el widget cambia solo a la hora de cada cita, sin red.
  En Android, `updateSnapshot` (las líneas de tiempo son solo de iOS). La app lo refresca al
  sincronizar y al recibir un aviso de cambio de agenda.

```ts
interface AgendaWidgetProps {
  branchName: string;
  updatedAt: string;                       // «Actualizado 9:40», como pide Apple
  next?: { time: string; client: string; service: string; href: string };
  remaining: number;                       // citas que quedan hoy
  signedOut?: boolean;
}
```

- **Estados:** sin sesión, sin citas hoy («Hoy no tienes más citas»), con siguiente, día terminado,
  datos viejos (hora de la última actualización), modo siempre encendido (grises).
- **Accesibilidad:** los textos del widget se leen con VoiceOver; la hora va con «a las».
- **Tacto:** un toque abre la cita (`href`); no hay botones dentro en la primera versión.
- **iOS vs Android:** iOS: tamaño pequeño y mediano, y un accesorio de pantalla bloqueada con la
  hora de la próxima. Android: un tamaño que crece; widget opcional (`enableAndroid`), con un
  subconjunto de Compose.
- **Web en pantalla chica:** no existe.
- **Preguntas abiertas:** ¿el nombre del cliente se ve en la pantalla bloqueada? Propongo solo el
  nombre de pila, y nada en el accesorio. ¿El dueño quiere un widget de ingresos del día? Es dinero
  a la vista: lo dejaría apagado por defecto.
- **Nota:** las skills `iphone-widget-builder` y `android-widget-builder` hacen widgets personales
  en el teléfono de quien las usa, no widgets que viajen dentro de la app. Sirven para probar el
  diseño antes de construirlo.

### live-activity · la cita en curso

- **Uso real hoy:** no existe.
- **Tarea en el teléfono:** el barbero toca «Empezar servicio». En la pantalla bloqueada y en la
  Dynamic Island ve el cliente, el servicio, el tiempo que queda y quién sigue.
- **Qué dicen:** Apple: actividades de no más de ocho horas; tras terminar, hasta cuatro horas más en
  la pantalla bloqueada; nada de anuncios; sin datos sensibles; actualizar solo cuando cambia algo;
  no mandar a la vez un aviso por lo mismo; el toque abre el detalle.
  [HIG · Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities).
  Android 16: Live Updates para lo que está en curso, que la persona empezó y que pide atención; no
  para «upcoming calendar events».
  [Android · Live Updates](https://developer.android.com/develop/ui/views/notifications/live-update)
- **Referentes:** el temporizador de Reloj en la Dynamic Island (Apple).
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** `createLiveActivity` de `expo-widgets` (solo iOS): `start`, `update`, `end`. Se
  empieza desde la app, sin servidor, en la primera versión. Actualizarla con la app cerrada (otro
  teléfono mueve la siguiente cita) pide avisos push de ActivityKit (`enablePushNotifications`).

```ts
interface ServiceActivityProps {
  client: string;          // nombre de pila
  service: string;
  endsAt: string;          // ISO; el sistema cuenta el tiempo solo
  next?: { time: string; client: string };
}
```

- **Estados:** en curso, a punto de terminar (sin alerta), terminada («Listo para cobrar», 15 min y
  se va), cancelada.
- **Accesibilidad:** la lee el sistema; la cuenta atrás es la del sistema.
- **Tacto:** sin alerta en la actualización; el toque abre la cita para cobrar.
- **iOS vs Android:** Android no tiene Live Activities. Su par son las Live Updates (Android 16,
  `ProgressStyle`), que `expo-widgets` no hace: pide un módulo nativo propio. En esta ola, Android
  usa un aviso fijo normal de `expo-notifications`.
- **Web en pantalla chica:** no existe.
- **Preguntas abiertas:** ¿el barbero toca «Empezar servicio» hoy? Si la agenda no tiene ese paso,
  la actividad no tiene cuándo nacer. ¿Vale un módulo nativo para Android 16?

---

## Orden de construcción

0. **Pasar a development build** (ver la sección final). Sin eso no se prueban permisos, Face ID,
   atajos ni widgets.
1. **Lo que corre en Expo Go y no pide permiso:** `upload-progress` → `share-sheet` →
   `offline-banner` (con NetInfo y la cola de TanStack Query).
2. **Archivos:** `file-upload` (Fotos y Archivos) → `camera-capture` → `image-cropper` (cuadrado).
3. **Comentarios:** `feedback-dialog` (captura de la app) → `feedback-campaign` → la fila de «Más» y
   el aviso tras una captura. `process-center` encima de los avisos locales.
4. **Permisos:** `notification-prompt` (avisos locales primero; los remotos, con el backend).
5. **Entrar:** `biometric-gate` con `expo-secure-store`.
6. **Fuera de la app:** `quick-actions` → `home-widget` → `live-activity`.
7. **No se construyen:** `guided-tour` (solo web) y `feedback-launcher` (se absorbe).

## Riesgos

- **Backend de avisos.** Los avisos remotos piden APNs, FCM, tokens por persona y sucursal, y
  reglas por rol. Sin eso, `notification-prompt`, el widget y la actividad se quedan en local.
- **Cuenta de Apple.** Instalar una development build en un iPhone pide Xcode o EAS Build y, para
  widgets, Live Activities y avisos, una cuenta de Apple Developer de pago.
- **expo-quick-actions y SDK 58.** Es de la comunidad y su tabla llega a SDK 57. Puede tardar en
  salir la versión buena.
- **expo-widgets es joven.** Android solo admite parte de Compose y no hace líneas de tiempo. Si el
  diseño no cabe, se pasa a `@bacons/apple-targets` y a Glance a mano: semanas, no días.
- **Privacidad en la pantalla bloqueada.** Nombres de clientes y dinero en el widget o la actividad
  los ve cualquiera. Hay que decidir qué se enseña antes de diseñar.
- **La cola sin conexión.** Dos teléfonos pueden mover la misma cita. Por eso cobrar y mover piden
  red; si se relaja, hace falta resolver choques en el servidor.
- **Revisión de Apple.** Pedir permisos al abrir, textos de permiso vagos o exigir avisos para usar
  la app son motivos de rechazo (5.1.1, 5.1.2, 4.5.4).
- **Referentes sin capturas.** Falta mirar Fresha, Booksy y Square en un teléfono, sobre todo sus
  widgets y avisos al barbero.

---

## Expo Go o development build

Expo Go trae dentro un conjunto fijo de módulos y su propio `Info.plist`. Lo que no viene dentro, o
necesita textos de permiso, una extensión de iOS o credenciales propias, pide una *development build*
(la app propia con el menú de desarrollo). La fuente es la referencia de SDK 58 de cada módulo.

| Pieza u ola | Módulo | ¿Expo Go? |
|---|---|---|
| Todo lo hecho en A y B (pestañas nativas, `@expo/ui`, hojas, Reanimated, Gesture Handler, hápticos, `sonner-native`) | — | Sí |
| `keyboard-footer` (A) y formularios (C) | react-native-keyboard-controller | **Sí, según la referencia de SDK 58** («Included in Expo Go»). `DECISIONES.md` dice lo contrario: se comprueba en el vistazo |
| Listas (D) | FlashList v2 | Sí |
| Gráficas (F) y atmósfera (J) | `@shopify/react-native-skia`, Victory Native | Sí |
| Voz (H) | expo-audio | Sí |
| `offline-banner` (I) | NetInfo | Sí |
| `file-upload`, `camera-capture`, `image-cropper` (I) | expo-image-picker, expo-camera, expo-document-picker, expo-image-manipulator | Sí, pero con los textos de permiso de Expo Go, no los nuestros |
| `share-sheet` (I) | `Share`, expo-sharing, expo-print | Sí |
| `feedback-dialog`, `feedback-launcher` (I) | react-native-view-shot, expo-screen-capture | Sí |
| `notification-prompt`, `process-center` (I) | expo-notifications | Avisos locales sí; **remotos no en Android** (desde SDK 53) |
| `biometric-gate` (I) | expo-local-authentication | **No en iOS** (Face ID pide build propia) |
| `quick-actions` (I) | expo-quick-actions | **No** |
| `home-widget`, `live-activity` (I) | expo-widgets | **No** |
| Live Updates de Android (I, si se aprueba) | módulo nativo propio | **No** |
| Nombre, icono, esquema de enlaces y enlaces universales (abrir una cita desde el widget o un aviso) | `app.json` | **No**: Expo Go usa los suyos |

**Recomendación.** Seguir con Expo Go en las olas C a H: todo lo que piden corre ahí, incluida la
hoja de teclado si se confirma lo de keyboard-controller. **Pasar a development build al empezar la
ola I**, antes del paso 1, porque sin ella no se prueban ni los textos de permiso. Se adelanta si
el vistazo de la ola A muestra que keyboard-controller no está en Expo Go.

Para pasar hace falta una de dos cosas. Xcode y Android Studio (ya previstos en
`docs/movil/README.md`) con `npx expo run:ios` y `run:android`. O EAS Build en la nube
(`eas build --profile development`), que no pide Xcode pero sí la cuenta de Apple Developer para
instalar en un iPhone. Widgets, Live Activities y avisos remotos en iPhone piden esa cuenta en
cualquier caso.
