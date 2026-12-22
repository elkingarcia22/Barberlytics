import type { PieceSpecs } from "../spec";

const HIG_GEN_AI = "https://developer.apple.com/design/human-interface-guidelines/generative-ai";
const HIG_MOTION = "https://developer.apple.com/design/human-interface-guidelines/motion";
const HIG_BRANDING = "https://developer.apple.com/design/human-interface-guidelines/branding";
const M3_MOTION = "https://m3.material.io/styles/motion/overview";
const RN_A11Y = "https://reactnative.dev/docs/accessibilityinfo";

/** chat-screen, chat-thread, chat-voice-mode, chip, clipper-orb, save-indicator, barber-glyph, barber-piece, barber-pole, barber-scene, cut-line. */
export const SPECS_LOTE04: PieceSpecs = {
  "chat-screen": {
    aspects: {
      medidas: {
        web: "Ocupa la ventana del shell. El hilo y la caja van en una columna de 768 px como mucho, con 16 o 24 px de margen.",
        app: "Ocupa la pantalla entera menos el área segura. Cabecera de 44 pt con botones de 44 y márgenes de 16; en iPad, columna de 720.",
      },
      tocar: {
        web: "Se abre desde el botón del agente y se cierra con el botón del shell. Al abrir, el cursor va a la caja.",
        app: "Se abre como ruta modal `/agente`. Deslizar abajo la cierra; con texto escrito pregunta «¿Descartar lo escrito?».",
      },
      estados: {
        web: "Portada con orbe, saludo, caja e ideas; con hilo; contestando; y el historial abierto o plegado.",
        app: "Portada, con hilo, contestando, error con «Intentar de nuevo» y sin conexión. Suma «sin leer» con un punto en el botón del agente.",
      },
      disposicion: {
        web: "Historial en una columna a la izquierda que se pliega; el chat ocupa el resto, con la caja al pie.",
        app: "Una columna: hilo arriba y caja pegada al teclado. El historial es otra pantalla de la pila, desde la cabecera.",
      },
      lector: {
        web: "La caja tiene el foco al abrir y el hilo es un `role=\"log\"`. El historial es una lista de enlaces.",
        app: "El foco va al título, que es encabezado; así el teclado no tapa el saludo. «Detener» se alcanza siempre.",
      },
      soloApp: {
        web: "No existen en la web: se cierra con el botón del shell y el teclado no tapa nada.",
        app: "Cerrar deslizando, cerrar el teclado arrastrando el hilo y el aviso de descartar lo escrito.",
      },
      soloWeb: {
        web: "`history` como columna plegable al lado del hilo y los conectores del menú «+».",
        app: "No existen en la app: no cabe una columna al lado, y los conectores se gestionan en la web.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Decir qué puede hacer la IA, dar ejemplos para empezar y dejar parar, rehacer o deshacer.", url: HIG_GEN_AI },
      { system: "Apple HIG", how: "Una tarea cerrada va en un modal que se descarta con el gesto del sistema.", url: "https://developer.apple.com/design/human-interface-guidelines/modality" },
      { system: "Material 3", how: "En el teléfono, las tareas largas van en un diálogo a pantalla completa.", url: "https://m3.material.io/components/dialogs/overview" },
      { system: "keyboard-controller", how: "Vista de chat que sube con el teclado y lo cierra al arrastrar.", url: "https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-chat-scroll-view" },
    ],
  },

  "chat-thread": {
    aspects: {
      medidas: {
        web: "Mensajes separados 24 px, letra de 14 a 16 y la columna del padre. Copiar y editar son botones de 28.",
        app: "Mensajes separados 16 pt, letra de 17 y burbuja de la persona hasta el 80 % del ancho. «Ir al final» mide 44.",
      },
      tocar: {
        web: "Copiar, editar y «Más» aparecen al pasar el puntero por el mensaje. El hilo sigue el final si estás a 120 px.",
        app: "Mantener pulsado abre el menú con Copiar, Editar y Leer en voz alta. Copiar vibra suave.",
      },
      estados: {
        web: "Pendiente, escribiéndose, detenida, con error, con pregunta, con cambios y con sugerencias.",
        app: "Los mismos, más «Ir al final» cuando subiste a releer y llegó algo nuevo. No hay botones al pasar encima.",
      },
      disposicion: {
        web: "Una columna dentro del `div` que desplaza su padre; las sugerencias solo bajo la última respuesta.",
        app: "Una lista FlashList sin invertir, dentro de `KeyboardChatScrollView`; el hilo sube con el teclado si mirabas el final.",
      },
      lector: {
        web: "`role=\"log\"` con `aria-live=\"polite\"`: el lector puede leer la respuesta a trozos mientras se escribe.",
        app: "Lee la respuesta entera una vez al terminar, con `announceForAccessibility`. Cada mensaje dice si habla «Tú» o «Clipper».",
      },
      soloApp: {
        web: "No existen en la web: el hilo baja solo y las acciones salen con el puntero.",
        app: "«Ir al final», el menú de pulsación larga y «Leer en voz alta», porque no hay puntero que flote.",
      },
      soloWeb: {
        web: "Las acciones al pasar el puntero y el seguimiento del final con `ResizeObserver`.",
        app: "No existen en la app: lo hace `onEndVisible` de la lista y las acciones van en el menú.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Mostrar qué hace mientras genera, con frases concretas, y dejar parar o intentar de nuevo.", url: HIG_GEN_AI },
      { system: "Ant Design X", how: "`Bubble.List` con roles, desplazamiento automático y efecto de escritura.", url: "https://x.ant.design/components/bubble" },
      { system: "Stream Chat RN", how: "Lista invertida y botón para volver al último mensaje si no lo estás mirando.", url: "https://getstream.io/chat/docs/sdk/react-native/ui-components/message-list/" },
      { system: "keyboard-controller", how: "`keyboardLiftBehavior=\"whenAtEnd\"` sube el hilo solo si mirabas el final.", url: "https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-chat-scroll-view" },
    ],
  },

  "chat-voice-mode": {
    aspects: {
      medidas: {
        web: "Capa a pantalla completa. Barra de controles de hasta 576 px, en píldora, con botones redondos de 44 y titular de 24 a 36.",
        app: "Pantalla completa con área segura. Botón de hablar de 72 pt al centro del pie y secundarios de 44; titular de 28.",
      },
      tocar: {
        web: "Clic en la onda o en el botón pausa y retoma. Escape cierra; «Escribir» vuelve al chat.",
        app: "Tocar «Hablar» pausa y retoma, con un toque suave. Cerrar con el gesto del sistema o con el botón.",
      },
      estados: {
        web: "Escuchando, pensando, hablando, en pausa y sin micrófono. Firefox no reconoce voz y ofrece «Escribir».",
        app: "Suma pidiendo permiso, sin permiso con «Abrir Ajustes», sin red e interrumpido por una llamada, que no retoma solo.",
      },
      disposicion: {
        web: "Capa con `role=\"dialog\"` sobre la página, con un `backdrop` opcional detrás.",
        app: "Ruta `/agente/voz` con `presentation: \"fullScreenModal\"`. Ondas al centro y controles abajo, al alcance del pulgar.",
      },
      lector: {
        web: "El titular se lee con `aria-live` y la escucha retoma sola tras cada respuesta.",
        app: "Con VoiceOver o TalkBack no retoma sola: tocas «Hablar» cada vez, y la respuesta queda escrita.",
      },
      soloApp: {
        web: "No existe en la web: el navegador pide el micrófono y no hay sesión de audio que cuidar.",
        app: "Permisos con motivo, reconocimiento en el teléfono cuando el idioma lo admite y la voz del sistema sin red.",
      },
      soloWeb: {
        web: "`backdrop` para poner un fondo propio detrás de la capa.",
        app: "No existe en la app: la pantalla completa lleva el fondo de la propia ruta.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pedir el micrófono con un motivo claro y decir si el audio sale del teléfono.", url: "https://developer.apple.com/design/human-interface-guidelines/privacy" },
      { system: "Apple HIG", how: "Respetar la sesión de audio y lo que suena en otras apps.", url: "https://developer.apple.com/design/human-interface-guidelines/playing-audio" },
      { system: "Material 3", how: "Tareas que ocupan toda la atención van a pantalla completa en el teléfono.", url: "https://m3.material.io/components/dialogs/overview" },
      { system: "expo-speech-recognition", how: "Resultados parciales en iOS y Android, y `requiresOnDeviceRecognition` para no mandar el audio fuera.", url: "https://github.com/jamsch/expo-speech-recognition" },
      { system: "Stream", how: "Agente de voz en React Native con subtítulos y la conversación escrita al colgar.", url: "https://getstream.io/chat/docs/sdk/react-native/ai-components/use-cases/voice-agent/" },
    ],
  },

  chip: {
    aspects: {
      medidas: {
        web: "`sm` 24 · `md` 32 px, letra de 12 o 14 y `rounded-full`. La equis de quitar mide 16 px.",
        app: "32 pt de alto, letra de 15 y `rounded-full`; el toque llega a 44 en iOS y 48 dp en Android con `hitSlop`.",
      },
      tocar: {
        web: "Clic o espacio con el teclado; al pasar encima cambia el fondo. La equis quita sin elegir.",
        app: "Un toque prende o apaga y vibra «selección». No hay encima ni pulsación larga.",
      },
      estados: {
        web: "Reposo, encima, foco, elegido y desactivado, en ocho tonos.",
        app: "Reposo, pulsado y elegido con relleno primario. No hay encima ni foco visible: el dedo no los tiene.",
      },
      disposicion: {
        web: "Envuelven en varias líneas dentro de su fila de filtros.",
        app: "Una sola fila con desplazamiento lateral, bajo la cabecera, sin saltar de línea.",
      },
      lector: {
        web: "Botón con `aria-pressed`; la equis se llama `Remove {label}`, en inglés.",
        app: "`role` es `checkbox` o `radio` con su estado; la cifra se lee con el nombre: «Hoy, 4».",
      },
      soloApp: {
        web: "No existen en la web: no vibra y no hay grupo de una sola elección.",
        app: "`role=\"radio\"` para grupos de una sola elección y la vibración de selección.",
      },
      soloWeb: {
        web: "`removable` con `onRemove`, los ocho `tone` y `size=\"sm\"`.",
        app: "No existen en la app: para quitar va `Tag`, y un solo aspecto se lee mejor en una fila que se desliza.",
      },
    },
    references: [
      { system: "Material 3", how: "Chips de 32 dp con blanco de 48; filtro, sugerencia, entrada y asistencia.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md" },
      { system: "Apple HIG", how: "Todo lo que se toca mide 44 × 44 pt, también los controles chicos.", url: "https://developer.apple.com/design/human-interface-guidelines/buttons" },
      { system: "Polaris", how: "Etiqueta que se quita con un botón con nombre propio y foco que pasa a la siguiente.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/tag.mdx" },
      { system: "Ant Design Mobile", how: "`Selector` para filtros: una o varias opciones, con marca al elegir.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md" },
    ],
  },

  "clipper-orb": {
    aspects: {
      medidas: {
        web: "Lado en `size`, 128 px por defecto; de 18 a 24 junto a un nombre y 120 o más en portada. Desde 28 hacia abajo pierde las franjas SVG.",
        app: "Los mismos lados en pt. Bajo 32 va sin halo ni anillo; no se toca, así que no tiene área táctil.",
      },
      tocar: {
        web: "No aplica: es decorativo y lo toca quien lo rodea, como `AIButton`.",
        app: "No aplica: no recibe toques (`pointerEvents=\"none\"`); el botón que lo envuelve los recibe.",
      },
      estados: {
        web: "Quieto, escuchando y pensando, todos animados con CSS. «Reducir movimiento» lo detiene.",
        app: "Los mismos tres, vivos solo en el chat y la voz. En iconos y botones es una imagen quieta.",
      },
      disposicion: {
        web: "En línea junto a un texto, o al centro de la portada del chat y de la reserva.",
        app: "Al centro de la portada del chat y de la voz; chico, en la cabecera del chat y en el botón del agente.",
      },
      lector: {
        web: "Lleva `aria-hidden`; el nombre lo pone la pieza que lo rodea.",
        app: "Lleva `accessibilityElementsHidden` en iOS e `importantForAccessibility=\"no\"` en Android.",
      },
      soloApp: {
        web: "No existe en la web: el CSS no cuesta batería y se anima en todos lados.",
        app: "Se queda quieto fuera del chat para ahorrar batería, y se pinta con Skia.",
      },
      soloWeb: {
        web: "Las franjas en SVG y el degradado cónico de CSS en `clipperOrb.css`.",
        app: "No existen en la app: `react-native-svg` no hace degradado cónico, por eso va `SweepGradient` de Skia.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Indicar con claridad dónde actúa la IA.", url: HIG_GEN_AI },
      { system: "Apple HIG", how: "Respetar «Reducir movimiento» y no animar sin propósito.", url: HIG_MOTION },
      { system: "Material 3", how: "El movimiento expresa estado y se reduce cuando el sistema lo pide.", url: M3_MOTION },
      { system: "Expo Skia", how: "Skia viene en Expo Go y da degradados de barrido, desenfoque y mezcla.", url: "https://docs.expo.dev/versions/latest/sdk/skia/" },
    ],
  },

  "save-indicator": {
    aspects: {
      medidas: {
        web: "Icono de 12 px y letra de 11, en una línea de unos 16 px de alto. `compact` deja solo el icono.",
        app: "Icono de 16 pt y letra de 13, bajo el título de la cabecera. Con error, «Intentar de nuevo» se toca en 44.",
      },
      tocar: {
        web: "No aplica: solo informa y no tiene nada que tocar.",
        app: "Solo con error: tocarlo reintenta. En los demás estados informa y no recibe toques.",
      },
      estados: {
        web: "En la nube, guardando con el icono que gira, guardado con hora, error y sin conexión.",
        app: "Guardando, guardado, error con «Intentar de nuevo» y sin conexión, que cuenta lo que espera en cola.",
      },
      disposicion: {
        web: "Donde lo pongas: junto al formulario o en la barra de la pantalla.",
        app: "En la cabecera, como subtítulo del título de la pantalla.",
      },
      lector: {
        web: "`role=\"status\"` con `aria-live`: lee cada cambio, también «Guardando…».",
        app: "Anuncia «Guardado» una vez y el error; no lee «Guardando» en cada letra que escribes.",
      },
      soloApp: {
        web: "No existe en la web: el navegador no vibra y sin conexión solo cambia el texto.",
        app: "Vibra con `error` si falla y enlaza «sin conexión» con el aviso de la cola.",
      },
      soloWeb: {
        web: "`compact` con solo el icono y el estado `idle` «En la nube».",
        app: "No existen en la app: un icono solo en la cabecera no se entiende, y en reposo no se muestra.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Decir el estado sin interrumpir y no pedir guardar si se guarda solo.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
      { system: "Material 3", how: "Indicador de progreso indeterminado para esperas de duración desconocida.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md" },
      { system: "Carbon", how: "Carga en línea con activo, terminado y error; el terminado dura 1,5 s.", url: "https://carbondesignsystem.com/components/inline-loading/usage/" },
    ],
  },

  "barber-glyph": {
    aspects: {
      medidas: {
        web: "Ancho que pone el padre, como `w-[40rem]`; trazo de 2 o 2,5 en el `viewBox` y opacidad muy baja.",
        app: "Hasta el 80 % del ancho de la pantalla, detrás del estado vacío, con opacidad de 0,06. No tiene área táctil.",
      },
      tocar: {
        web: "No aplica: es textura de fondo y lleva `pointer-events` apagado en la escena.",
        app: "No aplica: es fondo y no recibe toques (`pointerEvents=\"none\"`).",
      },
      estados: {
        web: "Quieto o flotando 14 s en bucle; «Reducir movimiento» lo deja quieto.",
        app: "Quieto o flotando 14 s con Reanimated; con «Reducir movimiento», quieto.",
      },
      disposicion: {
        web: "Detrás de una sección, posicionado por un padre `relative`. Lo usan `BarberScene` y las páginas de marca.",
        app: "Solo detrás del estado vacío «sin citas hoy» y del inicio de sesión, uno por pantalla.",
      },
      lector: {
        web: "Siempre `aria-hidden`: no es contenido.",
        app: "Oculto al lector con `accessibilityElementsHidden` e `importantForAccessibility=\"no\"`.",
      },
      soloApp: {
        web: "No existe en la web: no hay regla de un solo grafismo por pantalla.",
        app: "La regla de uno por pantalla y solo en vacíos, para que no compita con la tarea.",
      },
      soloWeb: {
        web: "Libre en portadas, escenas y fondos de sección de la landing.",
        app: "No existe en la app: no hay portadas ni secciones de marketing.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La marca acompaña sin quitarle sitio al contenido.", url: HIG_BRANDING },
      { system: "Apple HIG", how: "Animar solo con propósito y respetar «Reducir movimiento».", url: HIG_MOTION },
      { system: "Material 3", how: "El movimiento decorativo se reduce cuando el sistema lo pide.", url: M3_MOTION },
      { system: "React Native", how: "`isReduceMotionEnabled` dice si hay que dejar quieto el fondo.", url: RN_A11Y },
    ],
  },

  "barber-piece": {
    aspects: {
      medidas: {
        web: "Cuadro de 176 px por defecto que `size` escala; once objetos con `kind`.",
        app: "No se porta. En su lugar, el icono de 48 pt de `EmptyState`.",
      },
      tocar: {
        web: "No aplica: es ilustración y lleva `pointer-events-none`.",
        app: "No aplica: la pieza no existe en la app y el icono que la sustituye tampoco se toca.",
      },
      estados: {
        web: "Animado o quieto con `animated={false}` o «Reducir movimiento».",
        app: "No tiene estados: un estado vacío lleva icono quieto, sin animación en bucle.",
      },
      disposicion: {
        web: "Ilustra secciones de marca y fichas de la doc, en rejilla o suelto.",
        app: "No va en ninguna pantalla: la app es de trabajo y no tiene secciones de marca.",
      },
      lector: {
        web: "Lleva `aria-hidden`: es decoración.",
        app: "No aplica: sin pieza, el lector lee el título del estado vacío.",
      },
      soloApp: {
        web: "No aplica: la app no suma nada a esta pieza.",
        app: "Nada propio: la app no añade animaciones de fondo a sus pantallas.",
      },
      soloWeb: {
        web: "La pieza entera, con sus once objetos animados para la landing y la doc.",
        app: "No existe en la app: un objeto animado en bucle compite con la tarea y gasta batería.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La marca no debe quitar atención al contenido ni a la tarea.", url: HIG_BRANDING },
      { system: "Apple HIG", how: "Evitar animaciones gratuitas, sobre todo las que se repiten.", url: HIG_MOTION },
      { system: "Material 3", how: "El movimiento sirve a la interfaz, no la adorna.", url: M3_MOTION },
    ],
  },

  "barber-pole": {
    aspects: {
      medidas: {
        web: "44 px de ancho, con un tubo de 24; el alto lo pone el padre, desde unos 96 px.",
        app: "No se porta. La marca en la app es el halo del primario y el logo del inicio de sesión.",
      },
      tocar: {
        web: "No aplica: es decorativo y no recibe clics.",
        app: "No aplica: la pieza no existe en la app y su sustituto es fondo.",
      },
      estados: {
        web: "Franjas que suben en bucle; «Reducir movimiento» las detiene.",
        app: "No tiene estados: el halo que va en su lugar es quieto.",
      },
      disposicion: {
        web: "A un lado de la portada, estirado con `self-stretch` o un alto fijo.",
        app: "No ocupa sitio: en una pantalla de 375 pt, 44 de poste le quitan ancho a la tarea.",
      },
      lector: {
        web: "Lleva `aria-hidden`.",
        app: "No aplica: sin pieza, el lector no encuentra nada que callar.",
      },
      soloApp: {
        web: "No aplica: la app no suma nada al poste.",
        app: "Nada propio: la app no tiene portada donde ponerlo.",
      },
      soloWeb: {
        web: "El poste entero, como sello del oficio en la landing y las páginas de marca.",
        app: "No existe en la app: una animación que no para compite con la agenda.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Marca discreta; el contenido manda en las pantallas de trabajo.", url: HIG_BRANDING },
      { system: "Apple HIG", how: "Lo que se mueve sin parar distrae y molesta con «Reducir movimiento».", url: HIG_MOTION },
      { system: "Material 3", how: "El movimiento guía la atención; si no guía, sobra.", url: M3_MOTION },
    ],
  },

  "barber-scene": {
    aspects: {
      medidas: {
        web: "Cuadro de 220 × 130 px con seis escenas: guardar, borrar, cargar, ordenar, sellar y pasar la máquina.",
        app: "No se porta. Cada acción la cuenta la pantalla, el aviso y el haptic.",
      },
      tocar: {
        web: "No aplica: es una demostración de la doc y lleva `pointer-events-none`.",
        app: "No aplica: la acción real ya responde al toque con su aviso y su vibración.",
      },
      estados: {
        web: "En bucle o quieta con `animated={false}` o «Reducir movimiento».",
        app: "No tiene estados: en la app cada gesto pasa una vez, cuando hay acción.",
      },
      disposicion: {
        web: "En la ficha de Movimiento de la doc, en rejilla.",
        app: "No va en ninguna pantalla: la doc no viaja en la app.",
      },
      lector: {
        web: "Lleva `aria-hidden`; el texto de la ficha explica la escena.",
        app: "No aplica: el lector anuncia el resultado de la acción con el aviso.",
      },
      soloApp: {
        web: "No aplica: la app no suma nada a una escena de la doc.",
        app: "Nada propio: el resultado lo cuentan `toast` y `haptic`.",
      },
      soloWeb: {
        web: "Las seis escenas, para explicar el movimiento del sistema.",
        app: "No existe en la app: una escena en bucle no cuenta una acción que pasó una vez.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El movimiento da respuesta a una acción, breve y una vez.", url: HIG_MOTION },
      { system: "Apple HIG", how: "El resultado se comunica con texto, sonido y háptico, no solo con dibujo.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
      { system: "Material 3", how: "Las transiciones explican qué pasó; no se repiten.", url: M3_MOTION },
    ],
  },

  "cut-line": {
    aspects: {
      medidas: {
        web: "Ancho del padre y 40 px de alto, con una línea de 1 px y tijeras de 20.",
        app: "No se porta. Va `Separator` de 1 pt, o 24 pt de espacio entre secciones.",
      },
      tocar: {
        web: "No aplica: es un separador decorativo.",
        app: "No aplica: el separador de la app tampoco se toca.",
      },
      estados: {
        web: "Continua, cortándose al entrar en pantalla y punteada al terminar; con «Reducir movimiento», punteada.",
        app: "Un solo estado: el separador no se anima.",
      },
      disposicion: {
        web: "Entre secciones de la landing, a todo el ancho.",
        app: "Entre grupos de una lista o de un formulario, con sangría de 16 si separa filas.",
      },
      lector: {
        web: "Lleva `aria-hidden`: no separa nada para el lector.",
        app: "El separador también se oculta al lector; los grupos ya tienen su encabezado.",
      },
      soloApp: {
        web: "No aplica: la app no suma nada al corte.",
        app: "Nada propio: el `Separator` ya existe en la app.",
      },
      soloWeb: {
        web: "Las tijeras que cruzan al hacer scroll, como `Reveal`.",
        app: "No existe en la app: con listas recicladas, lo que se revela al hacer scroll se corta.",
      },
    },
    references: [
      { system: "Material 3", how: "Divisor de 1 dp, a todo el ancho entre secciones o con sangría dentro de un grupo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Divider.md" },
      { system: "Apple HIG", how: "En listas, el separador lo pone el sistema y los grupos se distinguen por espacio.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Ant Design Mobile", how: "`Divider` horizontal o vertical, con texto opcional, sin animación.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/divider/index.en.md" },
    ],
  },
};
