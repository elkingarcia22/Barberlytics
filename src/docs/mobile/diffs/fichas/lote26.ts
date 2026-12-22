import type { PieceSpecs } from "../spec";

/** Las ocho piezas de la ola I que solo existen en el teléfono. En la web se cuenta qué hay en su lugar. */
export const SPECS_LOTE26: PieceSpecs = {
  "offline-banner": {
    aspects: {
      medidas: {
        web: "No hay pieza: `SaveIndicator` es una línea de texto junto al formulario.",
        app: "Franja de 40 pt de alto mínimo, con icono de 16 y letra de 15.",
      },
      tocar: {
        web: "No se toca: solo informa.",
        app: "No se toca. La acción bloqueada dice el motivo bajo su botón, con `useOfflineBlock`.",
      },
      estados: {
        web: "Un formulario puede decir que no hay conexión. La plataforma entera no lo dice.",
        app: "En línea no pinta nada. Sin conexión, con cola, enviando y de nuevo en línea, que se va a los dos segundos.",
      },
      disposicion: {
        web: "Junto a «Guardar», en el pie del formulario.",
        app: "Bajo la cabecera, a todo el ancho y sobre el contenido, que sigue a la vista.",
      },
      lector: {
        web: "El estado del guardado se lee con `aria-live`.",
        app: "Se anuncia al perder la red y al volver, no con cada cambio de la cuenta.",
      },
      soloApp: {
        web: "No hay cola: si la red se cae, la persona repite la acción.",
        app: "`createOfflineQueue` guarda en el teléfono lo que puede esperar y lo envía en orden al volver.",
      },
      soloWeb: {
        web: "El navegador enseña su propia página de error al recargar sin red.",
        app: "No existe esa página: la app abre igual y dice de cuándo es lo que se ve.",
      },
    },
    references: [
      { system: "Android", how: "Leer siempre de lo guardado y poner en cola lo que se escribe.", url: "https://developer.android.com/topic/architecture/data-layer/offline-first" },
      { system: "Expo", how: "NetInfo dice si hay red y si llega a internet; lo segundo tarda y empieza en `null`.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/netinfo/" },
      { system: "Apple HIG", how: "Dar información de estado cerca de lo que afecta, sin interrumpir.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
    ],
  },
  "notification-prompt": {
    aspects: {
      medidas: {
        web: "No hay pieza: el navegador pondría su propio globo.",
        app: "Icono de 64, título, dos ejemplos y dos botones de 44 pt a lo ancho.",
      },
      tocar: {
        web: "Sin pantalla previa que tocar.",
        app: "«Activar avisos» abre el permiso del sistema. «Ahora no» cierra y no lo gasta.",
      },
      estados: {
        web: "La web no pide el permiso.",
        app: "Sin preguntar, activados, en silencio (iOS), negados y sin soporte. Negados, solo queda la fila con «Abrir ajustes».",
      },
      disposicion: {
        web: "No tiene sitio en la web.",
        app: "Hoja de abajo, ajustada a su contenido. Después, una fila en Configuración.",
      },
      lector: {
        web: "Sin pieza que leer.",
        app: "El título es encabezado y los ejemplos son una lista. Cerrar deslizando vale como «Ahora no».",
      },
      soloApp: {
        web: "Los avisos de la web viven dentro de la página.",
        app: "`offerNotifications(tema)` la ofrece una vez por tema, cuando sirve. Android tiene un canal por tema.",
      },
      soloWeb: {
        web: "El globo de permiso del navegador, si algún día se usa.",
        app: "No existe en la app: el permiso es del sistema y sale una sola vez.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pedir permiso antes de cualquier aviso y dejar claro qué va a llegar.", url: "https://developer.apple.com/design/human-interface-guidelines/managing-notifications" },
      { system: "Android", how: "Pedirlo tras una acción de la persona; desde Android 13 nacen apagados.", url: "https://developer.android.com/develop/ui/views/notifications/notification-permission" },
      { system: "Expo", how: "`expo-notifications` da avisos locales, canales y permiso provisional.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/notifications/" },
    ],
  },
  "biometric-gate": {
    aspects: {
      medidas: {
        web: "La pantalla de entrar pide el celular y seis dígitos.",
        app: "Icono de 64, una frase y dos botones de 52 pt abajo, al alcance del pulgar.",
      },
      tocar: {
        web: "Se escribe el código en `InputOtp`.",
        app: "«Entrar con Face ID» abre el diálogo del sistema. «Usar código» es la otra salida.",
      },
      estados: {
        web: "Con sesión o sin sesión.",
        app: "Abierta, cerrada, no te reconocimos y sin cara ni huella guardadas. Cancelar no es un error.",
      },
      disposicion: {
        web: "Una página aparte, antes de la plataforma.",
        app: "Tapa la app entera. Mientras está cerrada no se pinta nada de dentro.",
      },
      lector: {
        web: "El campo del código tiene su nombre y anuncia el error.",
        app: "El fallo se anuncia. El botón dice el método del teléfono: Face ID, Touch ID o huella.",
      },
      soloApp: {
        web: "La sesión dura lo que diga el servidor.",
        app: "`lockAfter`, 15 minutos fuera, y `sharedDevice`, que la apaga en el teléfono de la sucursal.",
      },
      soloWeb: {
        web: "Llaves de acceso con WebAuthn, para otra fase.",
        app: "No existen en la app: usa la biometría del sistema.",
      },
    },
    references: [
      { system: "Android", how: "Usar el diálogo de biometría del sistema, nunca una pantalla propia.", url: "https://developer.android.com/identity/sign-in/biometric-auth" },
      { system: "Apple HIG", how: "Nombrar el método exacto del aparato y dar siempre otra forma de entrar.", url: "https://developer.apple.com/design/human-interface-guidelines/privacy" },
      { system: "Expo", how: "`expo-local-authentication` abre Face ID o huella; Face ID no corre en Expo Go.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/local-authentication/" },
    ],
  },
  "quick-actions": {
    aspects: {
      medidas: {
        web: "La lista de la búsqueda, con filas de su propio tamaño.",
        app: "Las del menú del sistema. Cuatro atajos como máximo.",
      },
      tocar: {
        web: "⌘K y escribir a dónde ir.",
        app: "Mantener pulsado el icono de la app y tocar el atajo.",
      },
      estados: {
        web: "La búsqueda enseña lo que cada rol puede abrir.",
        app: "Sin sesión no hay ninguno. Con sesión, los del rol.",
      },
      disposicion: {
        web: "Dentro de la plataforma, encima de la página.",
        app: "Fuera de la app, en la pantalla de inicio del teléfono.",
      },
      lector: {
        web: "Las filas se recorren con las flechas y se leen.",
        app: "Los lee el sistema con su título.",
      },
      soloApp: {
        web: "El navegador no ofrece este menú sin instalar la página.",
        app: "`useQuickActions(rol)`: se ponen al entrar y se quitan al salir.",
      },
      soloWeb: {
        web: "Los atajos del manifiesto, si se instala como aplicación.",
        app: "No existen en la app: el sistema trae su propio menú.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pocas acciones, útiles y previsibles; cada una lleva directo a su sitio.", url: "https://developer.apple.com/design/human-interface-guidelines/home-screen-quick-actions" },
      { system: "Android", how: "Se recomiendan cuatro atajos, con nombres cortos.", url: "https://developer.android.com/develop/ui/views/launch/shortcuts" },
      { system: "Expo Quick Actions", how: "Atajos que cambian desde el código; en iOS aceptan símbolos del sistema.", url: "https://github.com/EvanBacon/expo-quick-actions" },
    ],
  },
  "share-sheet": {
    aspects: {
      medidas: {
        web: "Un botón «Copiar» con el tamaño del resto.",
        app: "La hoja del sistema. El botón que la abre mide 44 pt.",
      },
      tocar: {
        web: "Clic copia el enlace y sale «Copiado».",
        app: "Tocar abre la hoja y ahí se elige WhatsApp, correo o copiar.",
      },
      estados: {
        web: "Copiado o no se pudo copiar.",
        app: "Compartido, cerrado (no es error) y no se pudo compartir, con su aviso.",
      },
      disposicion: {
        web: "El botón va junto al enlace.",
        app: "La hoja sube desde abajo, encima de la app.",
      },
      lector: {
        web: "El botón dice «Copiar» y el aviso se anuncia.",
        app: "El botón dice qué comparte. La hoja la lee el sistema.",
      },
      soloApp: {
        web: "Los archivos se descargan.",
        app: "`shareFile` comparte un archivo del teléfono, como el recibo.",
      },
      soloWeb: {
        web: "«Copiar» a la vista.",
        app: "No hace falta en la app: la hoja del sistema ya trae copiar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La hoja de actividad del sistema, sin hacer una propia.", url: "https://developer.apple.com/design/human-interface-guidelines/activity-views" },
      { system: "Android", how: "La hoja de compartir del sistema, con título y vista previa.", url: "https://developer.android.com/training/sharing/send" },
      { system: "Expo", how: "`expo-sharing` comparte archivos del teléfono y dice si está disponible.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/sharing/" },
    ],
  },
  "camera-capture": {
    aspects: {
      medidas: {
        web: "El botón del campo de archivo.",
        app: "Casillas de proporción 3:4, hasta 160 pt de ancho, con el nombre de la toma.",
      },
      tocar: {
        web: "Clic abre el diálogo de archivos.",
        app: "Una casilla vacía abre la cámara. Una con foto ofrece repetirla o quitarla.",
      },
      estados: {
        web: "Vacío o con archivo.",
        app: "Vacía, tomada, desactivada y cámara apagada, que ofrece abrir los ajustes.",
      },
      disposicion: {
        web: "Dentro del cajón de la fórmula.",
        app: "Una fila con una casilla por toma: Frente, Lado y Atrás.",
      },
      lector: {
        web: "El campo dice que elige un archivo.",
        app: "«Tomar foto: Frente» y, después, «Frente, foto tomada».",
      },
      soloApp: {
        web: "El navegador decide si enseña la cámara.",
        app: "La cámara del sistema, con su «Repetir» y «Usar foto».",
      },
      soloWeb: {
        web: "Elegir una foto guardada en el computador.",
        app: "Para elegir una ya tomada está `FileUpload` con `allowCamera`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pedir la cámara al tocar «Tomar foto» y decir para qué.", url: "https://developer.apple.com/design/human-interface-guidelines/privacy" },
      { system: "Expo", how: "`launchCameraAsync` abre la cámara del sistema y entrega el archivo.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/" },
      { system: "Expo", how: "`expo-camera` es para una cámara propia; aquí no hace falta.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/camera/" },
    ],
  },
  "home-widget": {
    aspects: {
      medidas: {
        web: "Sin medida: no hay widget en la web.",
        app: "Pequeño y mediano en iOS, más uno para la pantalla bloqueada. En Android, 3 × 2 celdas.",
      },
      tocar: {
        web: "Abrir la página del calendario.",
        app: "Un toque abre la agenda. No hay botones dentro.",
      },
      estados: {
        web: "La agenda carga, está vacía o tiene citas.",
        app: "Con próxima cita, sin más citas hoy, día sin citas y sin sesión.",
      },
      disposicion: {
        web: "El calendario ocupa la página entera.",
        app: "La sucursal arriba, la hora grande, el cliente y el servicio, y cuántas quedan.",
      },
      lector: {
        web: "El calendario se lee por citas.",
        app: "El sistema lee los textos en orden.",
      },
      soloApp: {
        web: "Hay que tener la página abierta para ver un cambio.",
        app: "En iOS cambia solo al empezar cada cita. En Android dice a qué hora se puso al día.",
      },
      soloWeb: {
        web: "La agenda completa, con nombres y pagos.",
        app: "Solo el nombre de pila, y en la pantalla bloqueada ni eso.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Una sola idea de un vistazo; cada toque abre el sitio justo.", url: "https://developer.apple.com/design/human-interface-guidelines/widgets" },
      { system: "Android", how: "Tamaños que se adaptan y un toque que abre la app.", url: "https://developer.android.com/design/ui/mobile/guides/widgets" },
      { system: "Expo", how: "`expo-widgets` hace los dos; las líneas de tiempo son solo de iOS.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/widgets/" },
    ],
  },
  "live-activity": {
    aspects: {
      medidas: {
        web: "El panel lateral del calendario.",
        app: "La tarjeta de la pantalla bloqueada y las tres formas de la isla de iPhone.",
      },
      tocar: {
        web: "Clic en la cita abre su panel.",
        app: "Un toque abre la agenda. No hay botones dentro.",
      },
      estados: {
        web: "La cita pasa de «En curso» a «Por cobrar».",
        app: "En curso, con el tiempo que queda, y «Listo para cobrar», que se va a los 15 minutos.",
      },
      disposicion: {
        web: "A la derecha de la agenda.",
        app: "Fuera de la app: cliente, servicio, tiempo, avance y quién sigue.",
      },
      lector: {
        web: "El panel es un diálogo con su título.",
        app: "La lee el sistema, también el tiempo que queda.",
      },
      soloApp: {
        web: "El tiempo solo se ve con la página abierta.",
        app: "iOS cuenta el tiempo solo. Android enseña un aviso fijo con la hora de salida.",
      },
      soloWeb: {
        web: "El detalle completo de la cita, con precio y notas.",
        app: "Solo el nombre de pila y el servicio: la pantalla bloqueada la ve cualquiera.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Solo para algo en curso, sin datos sensibles y sin avisar dos veces de lo mismo.", url: "https://developer.apple.com/design/human-interface-guidelines/live-activities" },
      { system: "Android", how: "Las novedades en vivo son para lo que la persona empezó, no para citas por venir.", url: "https://developer.android.com/develop/ui/views/notifications/live-update" },
      { system: "Expo", how: "`createLiveActivity` es solo de iOS: empezar, cambiar y terminar.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/widgets/" },
    ],
  },
};
