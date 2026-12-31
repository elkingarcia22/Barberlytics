import type { MobileOnlyPiece } from "./types";

/** Las que usan algo que solo tiene el teléfono: vibrar, la cámara, la pantalla bloqueada, estar sin internet. */
export const DEVICE_PIECES: readonly MobileOnlyPiece[] = [
  {
    id: "haptics",
    name: "Haptics",
    group: "feedback",
    description: {
      es: "La vibración corta que acompaña un resultado. Seis momentos con nombre, para que «cobrado» se sienta igual en toda la app.",
      en: "The short vibration that goes with a result. Six named moments, so “paid” feels the same across the app.",
    },
    tags: ["vibración", "háptico", "tacto", "respuesta"],
    choose: {
      when: ["Algo terminó y ya se ve en pantalla: se cobró, falló, cambió una elección."],
      instead: [
        { need: "Decir qué pasó", use: "sonner" },
        { need: "Mostrar que algo está en marcha", use: "spinner" },
      ],
      pitfalls: ["Los botones, los controles y las listas de Vaho ya vibran: no lo pongas dos veces."],
    },
    guidelines: {
      do: ["Elige el momento por lo que significa, no por lo fuerte que suena.", "Dispáralo cuando el resultado se ve, no al tocar."],
      dont: ["Usarlo como único aviso: hay quien lo tiene apagado.", "Vibrar en cada letra o al desplazarse."],
    },
    example: `import { haptic } from "~/vaho/haptics/haptics";

await charge(appointment);
toast.success("Cita cobrada");
haptic("success");`,
    props: [
      { name: "success", type: "momento", description: "Salió bien: cita creada, cobro hecho." },
      { name: "warning", type: "momento", description: "Hay que mirar algo antes de seguir." },
      { name: "error", type: "momento", description: "No se pudo: falló el guardado o el pago." },
      { name: "selection", type: "momento", description: "Cambió una elección: control segmentado, rueda, chip." },
      { name: "tap", type: "momento", description: "Toque leve: un botón de la barra." },
      { name: "press", type: "momento", description: "Se reconoció una pulsación larga." },
    ],
    related: ["swipe-row", "sonner"],
  },
  {
    id: "offline-banner",
    name: "OfflineBanner",
    group: "feedback",
    description: {
      es: "La franja que sale bajo la cabecera cuando no hay internet. Dice de qué hora es lo que se ve y cuánto espera por enviarse.",
      en: "The strip below the header when there is no internet. It says how old the data is and how much is waiting to be sent.",
    },
    tags: ["sin conexión", "internet", "cola", "offline", "sincronizar"],
    choose: {
      when: ["Toda pantalla con datos del servidor."],
      instead: [
        { need: "Un aviso sobre otra cosa de la pantalla", use: "alert" },
        { need: "Decir que un cambio se guardó o no", use: "save-indicator" },
      ],
      pitfalls: ["No bloquea nada por sí sola. Lo que no puede esperar se explica con `useOfflineBlock`."],
    },
    guidelines: {
      do: ["Pasa `lastSync` para decir de cuándo es lo que se ve.", "Guarda en `createOfflineQueue` lo que puede esperar, como una nota."],
      dont: ["Poner en cola un cobro: no se sabría si entró.", "Vaciar la pantalla porque se cayó la conexión."],
    },
    example: `import { OfflineBanner, useOfflineBlock } from "~/vaho/device";

const blocked = useOfflineBlock("Cobrar");

<OfflineBanner lastSync={updatedAt} pending={queue.usePending()} />
<Button disabled={Boolean(blocked)} onPress={charge}>Cobrar</Button>
{blocked ? <Alert tone="warning" title={blocked} /> : null}`,
    props: [
      { name: "pending", type: "number", default: "0", description: "Los cambios que esperan enviarse." },
      { name: "lastSync", type: "Date", description: "Cuándo se guardó lo que se está viendo." },
      { name: "online", type: "boolean | null", description: "Si hay internet. Sin decirlo, se lo pregunta al teléfono." },
    ],
    related: ["pull-to-refresh", "alert", "save-indicator", "process-center"],
  },
  {
    id: "notification-prompt",
    name: "NotificationPrompt",
    group: "feedback",
    description: {
      es: "La pantalla que explica para qué son los avisos antes de que el sistema pida el permiso, que solo se puede pedir una vez.",
      en: "The screen that explains what notifications are for before the system asks for permission, which it can do only once.",
    },
    tags: ["avisos", "notificaciones", "permiso", "push"],
    choose: {
      when: ["La primera vez que un aviso serviría: al agendar, al abrir el turno."],
      instead: [
        { need: "Avisar de algo con la app abierta", use: "sonner" },
        { need: "Cambiar qué avisos llegan", use: "settings" },
      ],
      pitfalls: ["Sale una vez por tema. Si la persona dijo que no, solo quedan los ajustes del teléfono.", "Hoy solo hay avisos que dispara la propia app: los del servidor están pendientes."],
    },
    guidelines: {
      do: ["Pídelo con `offerNotifications` cuando venga al caso.", "Sigue igual si dicen «Ahora no»."],
      dont: ["Pedir el permiso al abrir la app por primera vez.", "Volver a preguntar en cada visita."],
    },
    example: `import { offerNotifications } from "~/vaho/device";

await createAppointment(draft);
// Solo pregunta si aún no se ha decidido sobre la agenda.
await offerNotifications("agenda");`,
    props: [
      { name: "topic", type: '"agenda" | "llegadas" | "pagos" | "equipo"', description: "De qué son los avisos. Trae su título y sus ejemplos." },
      { name: "onDone", type: "(granted: boolean) => void", description: "Ya respondió, haya dicho que sí o que no." },
    ],
    related: ["live-activity", "biometric-gate", "settings"],
  },
  {
    id: "biometric-gate",
    name: "BiometricGate",
    group: "utility",
    description: {
      es: "Pide la cara o la huella cuando la app vuelve tras un rato fuera. Mientras está cerrada no se pinta nada de dentro.",
      en: "Asks for the face or fingerprint when the app comes back after a while. While it is locked, nothing inside is drawn.",
    },
    tags: ["face id", "huella", "bloqueo", "seguridad", "biometría"],
    choose: {
      when: ["Un teléfono personal con datos de clientes o de dinero, y solo si la persona lo activó."],
      instead: [
        { need: "Entrar por primera vez, con el código", use: "input-otp" },
        { need: "Confirmar una acción delicada", use: "confirm-dialog" },
      ],
      pitfalls: ["En el teléfono compartido de la sucursal va apagada, con `sharedDevice`.", "Protege la pantalla, no la sesión: el servidor sigue mandando."],
    },
    guidelines: {
      do: ["Deja siempre la salida del código.", "Ofrécela con `offerBiometrics` después de entrar, no antes."],
      dont: ["Pedirla cada vez que se cambia de app un segundo.", "Activarla sin preguntar."],
    },
    example: `import { BiometricGate } from "~/vaho/device";

<BiometricGate lockAfter={15} startOpen={justSignedIn} onUseCode={askForCode}>
  <App />
</BiometricGate>`,
    props: [
      { name: "lockAfter", type: "number", default: "15", description: "Minutos fuera de la app antes de volver a pedirla." },
      { name: "sharedDevice", type: "boolean", default: "false", description: "El teléfono lo usan varios: no se cierra con la cara de uno." },
      { name: "startOpen", type: "boolean", default: "false", description: "Acaba de entrar con el código. No se le pide hasta que salga y vuelva." },
      { name: "onUseCode", type: "(unlock: () => void) => void", description: "Entrar con el código. Llama a `unlock` cuando sea bueno." },
      { name: "children", type: "ReactNode", description: "La app." },
    ],
    related: ["notification-prompt", "input-otp"],
  },
  {
    id: "quick-actions",
    name: "QuickActions",
    group: "navigation",
    description: {
      es: "Los atajos que salen al mantener pulsado el icono de la app. Cada rol tiene los suyos, hasta cuatro.",
      en: "The shortcuts shown when you hold the app icon. Each role has its own, up to four.",
    },
    tags: ["atajos", "icono", "accesos directos", "pantalla de inicio"],
    choose: {
      when: ["Lo que cada rol abre varias veces al día: «Nueva cita», «Cobrar»."],
      instead: [
        { need: "Las acciones de una pantalla", use: "action-rail-shell" },
        { need: "Buscar cualquier cosa", use: "global-search" },
      ],
      pitfalls: ["Pide una compilación propia: en Expo Go no salen.", "Sin sesión no hay atajos. Pasa `null` como rol."],
    },
    guidelines: {
      do: ["Lleva cada atajo directo a la tarea, ya empezada.", "Ordénalos del más usado al menos."],
      dont: ["Poner en un atajo algo que el rol no puede abrir.", "Llevar datos de clientes en el título."],
    },
    example: `import { useQuickActions } from "~/vaho/device";

const { status, access } = useSession();
useQuickActions(status === "authenticated" ? access.role : null);`,
    props: [
      { name: "role", type: "TeamRole | null", description: "De quién son los atajos. Con `null` se quitan todos." },
      { name: "QuickAction.title", type: "string", description: "Lo que se lee: un verbo y su objeto." },
      { name: "QuickAction.href", type: "string", description: "La ruta que abre." },
      { name: "QuickAction.symbol", type: "string", description: "El símbolo del sistema en iOS. Android usa el icono de la app." },
    ],
    related: ["home-widget", "action-rail-shell"],
  },
  {
    id: "share-sheet",
    name: "ShareSheet",
    group: "overlays",
    description: {
      es: "Compartir un enlace o un archivo con la hoja del sistema. Ahí están WhatsApp, el correo y también «Copiar».",
      en: "Share a link or a file with the system sheet. WhatsApp, email and “Copy” are all in there.",
    },
    tags: ["compartir", "enlace", "recibo", "whatsapp", "copiar"],
    choose: {
      when: ["Mandar el enlace de reserva, un recibo o la foto del corte a quien la persona elija."],
      instead: [
        { need: "Que lo envíe la barbería, con su número", use: "confirm-dialog" },
        { need: "Ver el archivo antes de mandarlo", use: "file-preview" },
      ],
      pitfalls: ["Con archivos, el sistema no dice si se envió o se cerró.", "Un archivo de internet se descarga antes de compartirlo."],
    },
    guidelines: {
      do: ["Acompaña el enlace con una frase que se entienda sola.", "Deja en paz a quien cierra la hoja: no es un error."],
      dont: ["Dibujar tu propia fila de iconos de WhatsApp y correo.", "Avisar «Compartido» sin saberlo."],
    },
    example: `import { share, shareFile } from "~/vaho/device";

await share({ message: "Reserva conmigo en Centro", url: bookingUrl });
await shareFile({ uri: receiptUri, mimeType: "application/pdf" });`,
    props: [
      { name: "message", type: "string", description: "`share`: el texto que va con el enlace." },
      { name: "url", type: "string", description: "`share`: el enlace." },
      { name: "title", type: "string", description: "`share`: el asunto en el correo y el título de la hoja en Android." },
      { name: "uri", type: "string", description: "`shareFile`: un archivo del teléfono." },
      { name: "mimeType", type: "string", description: "`shareFile`: qué es, para ofrecer las apps que lo abren." },
      { name: "dialogTitle", type: "string", description: "`shareFile`: el título de la hoja en Android." },
    ],
    related: ["camera-capture", "action-sheet", "file-preview"],
  },
  {
    id: "camera-capture",
    name: "CameraCapture",
    group: "upload",
    description: {
      es: "Las fotos del corte, una casilla por toma: Frente, Lado y Atrás. Tocar una vacía abre la cámara del sistema.",
      en: "Photos of the cut, one slot per shot: Front, Side and Back. Tapping an empty one opens the system camera.",
    },
    tags: ["cámara", "foto", "corte", "galería", "retrato"],
    choose: {
      when: ["Guardar cómo quedó un corte en la ficha del cliente, siempre desde los mismos ángulos."],
      instead: [
        { need: "Subir archivos que ya existen", use: "upload-zone" },
        { need: "Ver las fotos guardadas", use: "gallery" },
        { need: "Recortar una foto", use: "image-cropper" },
      ],
      pitfalls: ["El simulador no tiene cámara: se prueba en un teléfono."],
    },
    guidelines: {
      do: ["Nombra cada toma con el ángulo: así dos cortes se comparan.", "Pide permiso al cliente antes de guardar su foto."],
      dont: ["Obligar a llenar todas las casillas.", "Subir las fotos sin que se vean antes."],
    },
    example: `import { CameraCapture } from "~/vaho/upload";

const SHOTS = [
  { id: "front", label: "Frente" },
  { id: "side", label: "Lado" },
  { id: "back", label: "Atrás" },
];

<CameraCapture shots={SHOTS} value={photos} onCapture={setPhotos} />`,
    props: [
      { name: "shots", type: "CameraShot[]", description: "Las tomas, con su id y su nombre. Sin ellas, una sola casilla." },
      { name: "value", type: "CapturedShot[]", description: "Las fotos ya tomadas." },
      { name: "onCapture", type: "(shots: CapturedShot[]) => void", description: "Se tomó, se repitió o se quitó una." },
      { name: "disabled", type: "boolean", default: "false", description: "Solo para mirar." },
    ],
    related: ["share-sheet", "upload-zone", "gallery"],
  },
  {
    id: "home-widget",
    name: "HomeWidget",
    group: "scheduling",
    description: {
      es: "«Mi agenda de hoy» en la pantalla de inicio del teléfono: la próxima cita y las que siguen, sin abrir la app.",
      en: "“My schedule today” on the phone's home screen: the next appointment and what follows, without opening the app.",
    },
    tags: ["widget", "pantalla de inicio", "agenda", "próxima cita"],
    choose: {
      when: ["Mirar de un vistazo a quién se atiende ahora y a qué hora sigue el próximo."],
      instead: [
        { need: "La agenda completa, dentro de la app", use: "resource-day-grid" },
        { need: "Un resumen con cifras en una pantalla", use: "metric-row" },
      ],
      pitfalls: ["Pide una compilación propia: en Expo Go no existe.", "El sistema decide cuándo lo repinta. No sirve para contar minutos."],
    },
    guidelines: {
      do: ["Enseña solo el nombre de pila: cualquiera puede ver esa pantalla.", "Vacíalo al cerrar sesión con `clearAgendaWidget`."],
      dont: ["Poner dinero, celulares o notas del cliente.", "Meter botones: tocarlo abre la agenda."],
    },
    example: `import { updateAgendaWidget } from "~/vaho/widgets";

// Cada vez que llega la agenda del día.
updateAgendaWidget({ visits, branchName: branch.name, accent });`,
    props: [
      { name: "visits", type: "AgendaVisit[]", description: "Las citas de hoy: cliente, servicio, inicio y fin." },
      { name: "branchName", type: "string", description: "La sucursal que se está mirando." },
      { name: "accent", type: "string", description: "El color del tema." },
      { name: "now", type: "Date", default: "new Date()", description: "Segundo argumento: la hora con la que se calcula." },
    ],
    related: ["live-activity", "quick-actions", "resource-day-grid"],
  },
  {
    id: "live-activity",
    name: "LiveActivity",
    group: "scheduling",
    description: {
      es: "La cita en curso en la pantalla bloqueada: con quién, a qué hora termina y quién sigue. En Android es un aviso fijo.",
      en: "The appointment in progress on the lock screen: with whom, when it ends and who is next. On Android it is an ongoing notification.",
    },
    tags: ["actividad en vivo", "pantalla bloqueada", "isla dinámica", "cita en curso"],
    choose: {
      when: ["Mientras se atiende una cita, con el teléfono apoyado y las manos ocupadas."],
      instead: [
        { need: "El avance de una tarea dentro de la app", use: "process-center" },
        { need: "El estado de una cita en una lista", use: "status-badge" },
      ],
      pitfalls: ["Hay una sola a la vez: empezar otra cierra la anterior.", "Pide una compilación propia, no Expo Go."],
    },
    guidelines: {
      do: ["Ciérrala siempre con `endLiveVisit`, también al cancelar.", "Actualízala si cambia la hora de salida."],
      dont: ["Enseñar el apellido o la nota del cliente.", "Dejarla puesta para citas que aún no empiezan."],
    },
    example: `import { endLiveVisit, startLiveVisit } from "~/vaho/widgets";

await startLiveVisit({ id, clientName: "Mateo", service: "Corte", startsAt, endsAt }, accent);
// Al cobrar se quita enseguida.
await endLiveVisit(visit, accent, { paid: true });`,
    props: [
      { name: "clientName", type: "string", description: "Solo el nombre de pila." },
      { name: "service", type: "string", description: "Lo que se está haciendo." },
      { name: "startsAt / endsAt", type: "Date", description: "De cuándo a cuándo. Con eso avanza la barra." },
      { name: "next", type: "{ startsAt: Date; clientName: string }", description: "La cita que sigue." },
      { name: "accent", type: "string", description: "Segundo argumento: el color del tema." },
      { name: "paid", type: "boolean", default: "false", description: "`endLiveVisit`: ya se cobró. Sin cobrar, queda «Listo para cobrar» un cuarto de hora." },
    ],
    related: ["home-widget", "notification-prompt", "process-center"],
  },
];
