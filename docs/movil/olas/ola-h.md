# Ola H · IA y conversación — investigación

> **22 dic 2026:** en cabeceras, Clipper y acción principal manda `docs/movil/REGLAS.md` (reglas 3 y 4), no esta ola.

21 dic 2026. Cubre las 17 piezas de la ola H de `docs/movil/MATRIZ.md`: el chat con Clipper (panel,
pantalla, hilo, caja de escribir, preguntas y cambios propuestos), el modo voz, el orbe y las piezas
de IA que viven fuera del chat (tarjetas, esperas y la marca «hecho con IA»). Cada decisión vale para
los dos alcances: la app nativa (Expo SDK 58) y la web por debajo de 1024 px.

**Cómo funciona hoy el chat** (leído en `src/components/chat` y `src/lib/chat`):

- **El modelo no depende de la pantalla.** `src/lib/chat/types.ts` define conversación, mensaje y lo
  que trae una respuesta: fuentes, sugerencias, una pregunta con opciones (`ChatQuestion`), una tarjeta
  de datos (`ChatCard`) y cambios para aplicar (`ChatAction`). Quien contesta es un `ChatBackend`
  intercambiable: hoy la ayuda y `demoBackend`; mañana un modelo.
- **El almacén no toca el DOM.** `store.ts`, `history.ts`, `question.ts`, `demoBackend.ts` y
  `agentFocus.ts` usan solo temporizadores. Pasan tal cual al núcleo compartido.
- **El texto se «escribe» en el cliente.** La respuesta llega entera y `useStreamedText` la enseña de
  dos en dos palabras cada 40 ms, entera con «Reducir movimiento». No hay *streaming* de red todavía.
- **La voz es la única parte del navegador.** `speech.ts` envuelve Web Speech (escuchar) y la voz:
  primero la natural (`POST /api/tts`, ElevenLabs, con sesión y cupo) y, si no hay, la del navegador.
  `useVoiceSession` decide los turnos: escucha, espera la pausa (1,6 s, más si la frase queda abierta),
  pregunta, habla y vuelve a escuchar, como una llamada. Tocar el micrófono mientras habla lo corta.
- **Dónde se monta.** `AppLayout` monta `ChatPanel` (lateral), `ChatScreen` (modo «Agente IA» a
  pantalla completa) y `ChatVoiceMode` (`appearance="page"`). La reserva usa `ChatComposer`,
  `ChatQuestionCard`, `ClipperOrb` y `ChatVoiceMode` en su variante «Conversación».

**Fuentes.** Apple HIG (Generative AI, Keyboards, Playing audio, Privacy, Loading) y Material 3, con
enlaces en cada pieza. Expo: guía de teclado y `react-native-keyboard-controller` (1.22.7 ya está en
`apps/mobile` y `KeyboardFooter` lo usa). Para el chat:
[KeyboardChatScrollView](https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-chat-scroll-view)
y su guía [Building chat app](https://kirillzyusko.github.io/react-native-keyboard-controller/docs/next/guides/building-chat-app).
Para la voz: [expo-speech-recognition](https://github.com/jamsch/expo-speech-recognition),
[expo-audio](https://docs.expo.dev/versions/latest/sdk/audio/) y
[expo-speech](https://docs.expo.dev/versions/latest/sdk/speech/). En la web:
[Web Speech API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) y
[Autoplay (MDN)](https://developer.mozilla.org/en-US/docs/Web/Media/Autoplay_guide). El «uso real» sale
de buscar `<Pieza` en `src/features` y `src/app`; entre paréntesis, los usos dentro de otras piezas.

**Referentes de terceros.** Sin teléfono no miré las apps de ChatGPT, Claude ni Gemini; no afirmo nada
de ellas. Lo que se dice de patrones (lista invertida, el teclado que empuja el hilo) sale de la
documentación de keyboard-controller y de
[Stream · Voice agent](https://getstream.io/chat/docs/sdk/react-native/ai-components/use-cases/voice-agent/).

---

## Decisiones de la ola

1. **El chat es una ruta modal, no un panel.** En el teléfono no hay columna al lado. El agente se abre
   como `/agente` con `presentation: "modal"` y su propia pila: hilo, historial y modo voz. Así la
   pantalla de atrás no se pierde y el gesto de cerrar es el del sistema.
2. **Un solo chat en el teléfono.** `ChatPanel`, `ChatScreen` y `AgentView` son tres formas del mismo
   chat en la web. En la app es una sola pantalla (`chat-screen`). El historial pasa a una pantalla
   empujada, no a una columna.
3. **El modelo y el almacén son compartidos.** `src/lib/chat` (sin `speech.ts`) va al núcleo. La app y
   la web hablan el mismo `ChatBackend`, guardan las mismas conversaciones y aplican las mismas
   `ChatAction`.
4. **La voz va detrás de dos interfaces que ya existen.** `Recognizer` y `speak()` de `speech.ts` se
   implementan en nativo: escuchar con `expo-speech-recognition`, sonar con `expo-audio` (la voz de
   ElevenLabs de `/api/tts`) y, sin red, con `expo-speech` (la del sistema). `useVoiceSession` no
   cambia: su lógica de turnos y pausas es la misma.
5. **El teclado lo lleva `KeyboardChatScrollView`.** Mueve el hilo con el teclado cuadro a cuadro y
   admite cerrarlo arrastrando. Es de la librería que ya está instalada. Nada de `KeyboardAvoidingView`
   en el chat.
6. **En el teléfono, Intro baja de línea.** Se envía con el botón. Es lo que hace Mensajes. En la web
   chica, con dedo, igual.
7. **La IA se identifica siempre, con palabra.** Apple pide decir dónde se usa IA y que puede
   equivocarse. La chispa sola no basta en el teléfono (no hay tooltip): lleva etiqueta al lector y,
   donde cabe, la palabra «IA».
8. **Nada se aplica sin un toque.** `ChatActionCard` ya es la confirmación: «Aplicar» y, aplicado,
   «Deshacer». Es lo que pide la HIG antes de actuar en nombre de alguien. No se añade otra alerta.
9. **Un orbe animado, muchos quietos.** El orbe de Clipper (degradado cónico, desenfoque y mezcla) se
   pinta con Skia y Reanimated solo donde se mueve (el chat, la voz). En iconos y botones es una imagen
   quieta. `ThemaIcon name="sparkles"` no monta un orbe vivo.
10. **Dos piezas no se portan.** `ai-agent-drawer` (cero usos y su texto es de encuestas, de otro
    producto) y `agent-view` (`AppLayout` nunca la muestra: pasa `ChatScreen`). `ai-loader` se absorbe
    en `ai-analyzing-state`.

---

## El chat

### chat-screen · ChatScreen  ·  chat-panel · ChatPanel  ·  agent-view · AgentView

Las tres son el mismo chat. Una sola ficha.

- **Uso real hoy:** `ChatScreen` 1 y `ChatPanel` 1, los dos en `AppLayout`. `AgentView` ninguno: lo
  monta `AdminShell` solo si la app no pasa `agentView`, y la app siempre lo pasa.
- **Tarea en el teléfono:** recepción, entre dos clientes, pregunta «¿quién tiene hueco a las 4?» y
  mueve una cita. El dueño, en la calle, pregunta cuánto se vendió hoy en la sucursal.
- **Qué dicen:** Apple: decir qué puede y qué no puede hacer la función; dar ejemplos para empezar;
  avisar que puede equivocarse; dejar que la persona descarte, rehaga o deshaga.
  [HIG · Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai).
  Apple: una tarea cerrada, en modal.
  [HIG · Modality](https://developer.apple.com/design/human-interface-guidelines/modality). Material:
  diálogo a pantalla completa para tareas largas en el teléfono.
  [M3 · Dialogs](https://m3.material.io/components/dialogs/overview)
- **Referentes:** sin verificar.
- **Clase:** `chat-screen` se transforma (L), confirmada. `chat-panel` se transforma: **corrijo** a
  **se absorbe** en `chat-screen` en la app (esfuerzo de M a cero). `agent-view`: **corrijo** de «se
  transforma» a **no se porta**; su saludo e ideas ya son `ChatGreeting` y `ChatIdeas`.
- **API móvil:** la pantalla lee el mismo `ChatContext` (usuario, sugerencias, idioma, `backend`,
  `onAction`, `onNavigate`). Cambia `history`: ya no es columna, es un botón «Historial» en la cabecera
  que empuja la lista. `onMore` va al menú de cada respuesta.

```ts
// app/agente/_layout.tsx → Stack con: index (el chat), historial, voz
interface ChatScreenProps {
  conversationId?: string | null;   // desde una notificación o el historial
  onMore?: (messageId: string, action: "share" | "task" | "report") => void;
}
// Cabecera: título «Clipper» (o «Ayuda»), contexto debajo («Agenda · hoy»),
// a la derecha «Nuevo chat» y el «⋯» con Historial; Cerrar a la izquierda.
```

- **Estados:** conversación nueva (orbe, saludo con el nombre, la caja y tres ideas), con hilo (el hilo
  arriba, la caja abajo), contestando (orbe pensando y «Detener»), error de red (aviso en la respuesta
  con «Reintentar»), sin conexión (la caja dice que hace falta conexión; el historial se lee),
  respuesta que llegó con el chat cerrado (`unread`: punto en el botón del agente), letra grande,
  oscuro, iPhone SE (las ideas bajan a dos), iPad (columna de 720 pt centrada).
- **Accesibilidad:** el título es encabezado. Al abrir, el foco va al título, no a la caja: si no, el
  teclado tapa el saludo y las ideas. «Detener» siempre alcanzable mientras contesta.
- **Tacto:** deslizar abajo cierra (iOS) si la caja está vacía; con texto escrito pregunta «¿Descartar
  lo escrito?». Arrastrar el hilo hacia abajo cierra el teclado (`keyboardDismissMode="interactive"`).
- **iOS vs Android:** iOS hoja grande; Android modal a pantalla completa. Igual en lo demás.
- **Web en pantalla chica:** hoy `ChatPanel` se vuelve pantalla completa solo por debajo de 768 px
  (`max-md`). Entre 768 y 1023 px empuja el contenido y deja una columna estrecha. **Propongo** usar el
  corte único (1023 px): por debajo, el panel es la hoja a pantalla completa, con zona segura arriba y
  abajo (ya la tiene).
- **Preguntas abiertas:** ¿el botón del agente en la app va en la cabecera de cada pantalla (como la web
  con `PageHeaderExtras`) o como una pestaña más? Recomiendo la cabecera: las pestañas son para
  navegar y ya están llenas. ¿El chat de «Ayuda» y el de «Agente» siguen siendo el mismo con dos
  títulos? Hoy sí.

### chat-thread · ChatThread

- **Uso real hoy:** ninguno directo (2: dentro de `ChatPanel` y `ChatScreen`).
- **Tarea en el teléfono:** leer la respuesta mientras se escribe, sin que el hilo salte.
- **Qué dicen:** Apple: dar retroalimentación concreta mientras genera («Buscando huecos para el
  martes», no «Procesando…»); dejar parar y reintentar; pulgar arriba y abajo opcional, sin
  interrumpir. [HIG · Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai) ·
  [HIG · Loading](https://developer.apple.com/design/human-interface-guidelines/loading).
  keyboard-controller: con el teclado abierto, el hilo sube solo si se estaba mirando el final
  (`keyboardLiftBehavior="whenAtEnd"`).
- **Referentes:** sin verificar.
- **Clase:** igual. Confirmada (M), con una salvedad: la lista cambia de motor.
- **API móvil:** se mantienen `conversation` y `onMore`. Por dentro:
  - Lista: FlashList v2 (la de la ola D) con `KeyboardChatScrollView` como `renderScrollComponent`.
    Recomiendo **no** invertirla: las respuestas crecen hacia abajo mientras se escriben y, con la lista
    invertida, el texto que crece empuja lo de arriba (aviso de la propia librería: con `inverted` hay
    que subir `drawDistance` y en iOS hay un fallo de toques en el margen).
  - Seguir el final: lo que hoy hace `ResizeObserver` (a menos de 120 px del final, se sigue) lo hace
    `onEndVisible` + `scrollToEnd` del propio `KeyboardChatScrollView`.
  - Botón «Ir al final» cuando la persona subió a releer y llegó algo nuevo.
  - Markdown: `ChatMarkdown` (negritas, listas, enlaces) se porta a `Text` anidados; no se instala una
    librería de Markdown.
  - Copiar y editar: pulsación larga sobre el mensaje abre el menú (`row-context-menu`, ola D) con
    Copiar (`expo-clipboard`), Editar (los de la persona) y Leer en voz alta.
- **Estados:** pendiente (orbe pensando y una línea concreta), escribiéndose (cursor), detenida («Se
  detuvo»), error («No pude responder» + «Reintentar»), con pregunta (la tarjeta al final), con cambios
  (las tarjetas de acción), con sugerencias (solo en la última), letra grande, oscuro.
- **Accesibilidad:** hoy el hilo es `role="log"` con `aria-live="polite"`: con el texto que se escribe
  palabra a palabra, el lector lo leería a trozos. En la app: no se anuncia cada palabra; al terminar,
  `AccessibilityInfo.announceForAccessibility` lee la respuesta entera una vez. Con VoiceOver activo, la
  respuesta aparece entera (sin efecto de escritura). Cada mensaje dice quién habla («Tú», «Clipper»).
- **Tacto:** sin háptico al llegar la respuesta (llega muchas veces). `tap` al copiar.
- **iOS vs Android:** Android necesita `onContentInsetChange` para saber el margen real con el teclado.
- **Web en pantalla chica:** igual que hoy; se suma «Ir al final» y que la pulsación larga abra la hoja
  de acciones con Copiar y Editar (hoy son botones que aparecen al pasar el ratón).
- **Preguntas abiertas:** ¿el efecto de escritura se queda en la app aunque la respuesta llegue entera?
  Recomiendo que sí mientras no haya *streaming* real: da la sensación de que responde ya.

### chat-composer · ChatComposer

- **Uso real hoy:** 2 en la reserva (`ChatFlow`, `ChatHome`); (4 dentro de `ChatPanel` y
  `ChatScreen`). Adjuntar está apagado en la plataforma: quien responde no lee archivos.
- **Tarea en el teléfono:** escribir o dictar una pregunta con una mano.
- **Qué dicen:** Apple: el tipo de teclado según el dato; la tecla de retorno dice lo que hace; no
  tapar el campo. [HIG · Keyboards](https://developer.apple.com/design/human-interface-guidelines/keyboards) ·
  [HIG · Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields).
  Expo: en Android la ventana no cambia de tamaño con el teclado; hay que moverlo en código.
  [Expo · Keyboard handling](https://docs.expo.dev/guides/keyboard-handling/)
- **Referentes:** Mensajes: el campo crece hasta unas líneas y luego desplaza; enviar es un botón.
- **Clase:** se transforma. Confirmada (L).
- **API móvil:** se mantienen `value`, `onChange`, `onSend`, `placeholder`, `disabled`, `compact`,
  `autoFocus`, `inputRef`, `contextChip`, `onRemoveContext`, `onVoice`, `chips`, `onChip`,
  `disclaimer`, `attach`, `attachKind="photos"` (galería o cámara con `expo-image-picker`, ola I).
  Se van: `connectors`, `onToggleConnector`, `onAddConnectors` y el menú «+» (no hay conectores en el
  teléfono hoy), los atajos (⌘U, Shift+Enter), `Kbd`, el borde que recorre y la malla al enfocar
  (cuestan y no se ven con el teclado abierto). `news` pasa a un aviso encima del hilo.

```ts
interface ChatComposerProps {
  value: string; onChange: (v: string) => void;
  onSend: (text: string, photos: readonly Photo[]) => void; // `File` no existe en RN
  placeholder?: string; disabled?: boolean; compact?: boolean;
  contextChip?: string; onRemoveContext?: () => void;
  onVoice?: () => void;      // el botón de onda: abre el modo voz
  chips?: readonly string[]; onChip?: (t: string) => void;
  maxLines?: number;         // por defecto 6; después desplaza
}
```

- **Estados:** vacío (enviar apagado y, en su lugar, el botón de voz), con texto (enviar encendido),
  contestando (enviar pasa a «Detener»), sin conexión, letra grande (el campo crece; los chips bajan a
  una fila desplazable), teclado abierto (la caja va pegada al teclado, sin zona segura debajo).
- **Accesibilidad:** el campo se llama «Pregunta a Clipper». El botón dice «Enviar», «Detener» o «Hablar
  con Clipper» según el estado. Dictar con el micrófono del teclado del sistema funciona solo, sin
  nada nuestro.
- **Tacto:** `tap` al enviar. Ninguno al escribir.
- **iOS vs Android:** iOS: `returnKeyType="default"` (Intro baja de línea). Android igual;
  `submitBehavior="newline"`.
- **Web en pantalla chica:** con dedo (`pointer: coarse`), Intro baja de línea y se envía con el botón;
  `enterkeyhint="enter"`. Letra de 16 px para que Safari no haga zoom (ola C). La caja va sobre el
  teclado con `visualViewport`, como `keyboard-footer`.
- **Preguntas abiertas:** ¿en la app el botón de voz sustituye a «Enviar» cuando la caja está vacía (un
  solo botón) o van los dos? Recomiendo uno solo: es la forma que más se ve en apps de chat y ahorra
  sitio.

### chat-question-card · ChatQuestionCard

- **Uso real hoy:** 1 en la reserva (`ChatFlow`); (1 dentro de `ChatAgentMessage`).
- **Tarea en el teléfono:** contestar al agente tocando una opción («¿Con qué barbero?»).
- **Qué dicen:** Apple: ofrecer opciones curadas para acotar un pedido abierto.
  [HIG · Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai)
- **Clase:** igual. Confirmada (M).
- **API móvil:** el mismo `ChatQuestion` (opciones, `details` con foto o emoji, buscador, `multiple`,
  `quantity`, «Otro»). Se van las teclas de número y su pista.
- **Estados:** sin responder, respondida (plegada con lo elegido), varias elegidas (botón con el número:
  «Elegir 2»), cantidad (el `Stepper` de la ola C), lista larga con buscador, «Otro» con el teclado
  abierto (la tarjeta sube con el hilo).
- **Accesibilidad:** cada opción es un botón de 44 pt; con varias, casilla («seleccionada»). La
  pregunta es encabezado.
- **Tacto:** `selection` al marcar; nada al confirmar (lo que llega es la respuesta).
- **iOS vs Android:** igual.
- **Web en pantalla chica:** igual, sin la pista de teclas.
- **Preguntas abiertas:** con más de 7 opciones, ¿se abren en una pantalla de selección (regla de
  selects de la ola C) o se quedan en el hilo con buscador? Recomiendo el hilo: salir del chat para
  elegir rompe la conversación.

### chat-action-card · ChatActionCard

- **Uso real hoy:** ninguno directo (1 dentro de `ChatAgentMessage`).
- **Tarea en el teléfono:** recepción le pide a Clipper mover la cita de Andrés a las 5 y la aplica.
- **Qué dicen:** Apple: pedir confirmación antes de una acción importante en nombre de alguien; no
  automatizar lo destructivo; facilitar deshacer y decir que el cambio surtió efecto.
  [HIG · Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai)
- **Clase:** igual. Confirmada (M).
- **API móvil:** la misma `ChatAction` y sus estados. `href` («Ver en la agenda») cierra el chat y
  navega (`onNavigate`).
- **Estados:** propuesto, aplicando, aplicado (con «Deshacer» y «Ver»), descartado, deshaciendo,
  deshecho, falló (con el motivo), con avisos (un choque con otra cita), letra grande (antes y después
  en dos líneas en vez de lado a lado).
- **Accesibilidad:** lo tachado no se entiende por la vista: cada fila se lee «Hora: antes 4:00, ahora
  5:00». El estado se anuncia al cambiar.
- **Tacto:** aplicado: `success`; falló: `error`; deshecho: `success`.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** igual; antes y después apilados por debajo de 640 px.
- **Preguntas abiertas:** ¿una acción que no se deshace (cancelar con aviso al cliente) pide además la
  alerta del sistema? Recomiendo que no: la tarjeta ya lo dice; sí ponerle el estilo destructivo.

### chat-voice-mode · ChatVoiceMode

- **Uso real hoy:** 2 (`AppLayout`, la conversación por voz de la reserva `BookingVoice`).
- **Tarea en el teléfono:** el barbero, con las manos ocupadas, pregunta «¿quién sigue?» sin tocar la
  pantalla. El cliente, en la reserva, dice la hora que quiere.
- **Qué dicen:** Apple: pedir permiso con un motivo claro antes de usar el micrófono; decir si los datos
  salen del teléfono; ofrecer una alternativa sin IA.
  [HIG · Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy) ·
  [HIG · Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai).
  Apple: respetar la sesión de audio del sistema y lo que suena en otras apps.
  [HIG · Playing audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio)
- **Referentes:** Stream describe el mismo bucle: reconocer con el sistema, pensar, hablar y volver a
  escuchar. [Stream · Voice agent](https://getstream.io/chat/docs/sdk/react-native/ai-components/use-cases/voice-agent/)
- **Clase:** se transforma. Confirmada (L). Es la pieza más difícil de la ola.
- **API móvil:** las mismas props (`onClose`, `onWrite`, `onSend`, `ask`, `lang`, `conversation`,
  `agentName`, `appearance`, `secret`, `opening`). `backdrop` se va. Ruta `/agente/voz` con
  `presentation: "fullScreenModal"`. Por dentro, dos adaptadores:

```ts
// El mismo contrato que src/lib/chat/speech.ts; el hook useVoiceSession no cambia.
interface Recognizer { start(): void; stop(): void }
function createRecognizer(o: RecognizerOptions): Recognizer | null; // expo-speech-recognition
function speak(text: string, lang: string, onEnd?: () => void, o?: SpeakOptions): () => void;
// natural: fetch /api/tts → archivo temporal → expo-audio; sin servicio: expo-speech (voz del sistema)
```

- **Escuchar.** `expo-speech-recognition` da resultados parciales y continuos en iOS
  (SFSpeechRecognizer) y Android (SpeechRecognizer). Tiene modo en el teléfono
  (`requiresOnDeviceRecognition`) que no manda el audio fuera. Necesita *development build*: trae
  código nativo y no viene en Expo Go. Hay que confirmar que publica versión para el SDK 58.
- **Hablar.** La voz de Clipper sigue siendo la de ElevenLabs por `/api/tts`, con la misma sesión y
  cupo. El audio se baja a un archivo (`expo-file-system`, ya instalado) y suena con `expo-audio`. Si
  responde 501, 404 o no hay red, `expo-speech` dice el texto con la voz del sistema.
- **La sesión de audio.** Al entrar: grabar y reproducir a la vez, por el altavoz, bajando lo que suene
  en otra app. Al salir, se devuelve. El micrófono se apaga mientras Clipper habla, como hoy en la web:
  así no se oye a sí mismo.
- **Estados:** pidiendo permiso, sin permiso (texto con «Abrir Ajustes» y «Escribir»), escuchando (con
  cronómetro), pensando, hablando (ondas al ritmo de la voz), en pausa, sin red (dice que hace falta
  conexión y ofrece escribir), interrumpido por una llamada o por bajar la app (pasa a pausa y no
  retoma solo), con secreto (un código: puntos), letra grande, «Reducir movimiento» (ondas quietas,
  solo el estado en texto).
- **Accesibilidad:** con VoiceOver o TalkBack, el lector y Clipper hablarían a la vez. Con el lector
  activo: no retoma la escucha sola; se toca «Hablar» cada vez, y la respuesta también queda escrita.
  El estado se anuncia («Escuchando», «Clipper está hablando»).
- **Tacto:** `tap` al empezar y al pausar la escucha. Sin háptico por palabra.
- **iOS vs Android:** iOS pide dos permisos (micrófono y reconocimiento de voz); Android uno. iOS
  silencia la voz si el interruptor de silencio está puesto, salvo que la sesión lo permita: hay que
  decidir (ver pregunta). Android puede pedir el reconocimiento de Google si no hay uno en el teléfono.
- **Web en pantalla chica:** el mismo `ChatVoiceMode`. En iPhone, Safari reconoce voz con su prefijo y
  pide un toque antes de sonar: si `audio.play()` falla, el código ya pasa a la voz del navegador.
  En Firefox no hay reconocimiento y se muestra «Escribir». Probar en Safari de iPhone.
- **Preguntas abiertas:** ¿con el interruptor de silencio puesto, Clipper habla igual (como una llamada)
  o se queda en texto? Recomiendo que hable: se abrió el modo voz a propósito. ¿Reconocimiento en el
  teléfono por defecto (privado, a veces peor) o en la nube (mejor, el audio sale)? Recomiendo en el
  teléfono cuando el idioma lo admita, y decirlo en la primera vez.

---

## La marca de la IA

### clipper-orb · ClipperOrb  ·  ai-spark-glyph · AiSparkGlyph

- **Uso real hoy:** `ClipperOrb` 3 en la reserva (6 dentro de piezas: `ChatMark`, `AIButton`,
  `AiGeneratedBadge`, `ClipperIcon`, `AiSparkGlyph`, `AiAgentDrawer`). `AiSparkGlyph` 2 (botón del
  agente y la acción de la barra); (2 dentro: `AiAnalyzingState`, el buscador de Ayuda).
- **Tarea en el teléfono:** saber de un vistazo que algo es de la IA y si está pensando.
- **Qué dicen:** Apple: indicar con claridad dónde se usa IA.
  [HIG · Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai).
  Apple: respetar «Reducir movimiento».
  [HIG · Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- **Clase:** igual. Confirmadas (M y S).
- **API móvil:** las mismas (`size`, `state: "idle" | "listening" | "thinking"`, `bare`). El orbe usa
  10 degradados radiales, 2 cónicos, un desenfoque y una mezcla (`clipperOrb.css`). `react-native-svg`
  no tiene degradado cónico; Skia sí (`SweepGradient`, `Blur`, modos de mezcla) y viene en Expo Go.
  [Expo · Skia](https://docs.expo.dev/versions/latest/sdk/skia/). Por debajo de 32 pt, sin halo ni
  anillo, como hoy.
- **Estados:** quieto, escuchando, pensando; «Reducir movimiento» (quieto en todos); oscuro.
- **Accesibilidad:** decorativo (`accessibilityElementsHidden`); el nombre lo pone quien lo usa.
- **Tacto:** —
- **iOS vs Android:** igual.
- **Web en pantalla chica:** igual (CSS).
- **Preguntas abiertas:** Skia entra también con las gráficas (ola F). ¿Lo instalamos aquí si la ola H
  va antes? Su peso es de unos megas en la app.

### ai-generated-badge · AiGeneratedBadge

- **Uso real hoy:** 2 (borradores de mensajes de Seguimiento, resumen de Satisfacción).
- **Tarea en el teléfono:** saber que un borrador lo escribió la IA antes de mandarlo a un cliente.
- **Qué dicen:** Apple: no hacer creer que algo lo escribió una persona; avisar que puede tener
  errores. [HIG · Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai)
- **Clase:** se transforma. Confirmada (S). **Ajusto el cómo:** al tocar la chispa sale el mismo aviso
  que el `hint` de `StatusBadge` (decisión de la ola B), no una hoja propia.
- **API móvil:** la misma. Nombre accesible «Escrito con IA».
- **Estados:** solo la chispa; con letra grande, la chispa y la palabra «IA».
- **Accesibilidad:** la chispa se anuncia; el aviso dice «Lo escribió Clipper. Revísalo antes de
  enviarlo».
- **Tacto:** —
- **Web en pantalla chica:** sin tooltip: al tocar, el mismo aviso.
- **Preguntas abiertas:** ¿se muestra también la palabra «IA» junto a la chispa en el teléfono? Apple
  pide decirlo con claridad; la chispa sola puede no bastar.

### ai-button · (fuera de esta ola)

Ya está en la ola B. Se nombra aquí porque abre el chat: en la app su `onPress` hace `router.push`
a `/agente`.

---

## La IA fuera del chat

### ai-insight-card · AIInsightCard  ·  ai-panel · AIPanel

- **Uso real hoy:** `AIInsightCard` 3 en 2 archivos (asistente del calendario, panel de hallazgos de
  Métricas); `AIPanel` 2 en 1 (asistente del calendario).
- **Tarea en el teléfono:** el dueño lee un hallazgo («Los martes por la tarde se vacían») y toca la
  acción que propone.
- **Qué dicen:** Apple: explicar de dónde sale lo que dice y cuánto confiar.
  [HIG · Machine learning](https://developer.apple.com/design/human-interface-guidelines/machine-learning)
- **Clase:** igual. Confirmadas (M).
- **API móvil:** las mismas. `AIPanel` trae carga, vacío y error; se apoyan en `Skeleton`,
  `EmptyState` y `Alert` de la ola B.
- **Estados:** carga, vacío, error con «Reintentar», confianza baja (se dice con palabra), letra grande.
- **Accesibilidad:** el tipo y la confianza se leen antes del título.
- **Tacto:** la acción vibra con su resultado.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** igual, a todo el ancho.
- **Preguntas abiertas:** `AIInsightCard` tiene los textos de confianza escritos en el archivo
  («Confiabilidad Baja») y no pasan por `i18n`. Hay que arreglarlo antes de portarla. ¿Lo hago en la
  web en la misma tanda?

### ai-analyzing-state · AiAnalyzingState  ·  ai-loader · AILoader

- **Uso real hoy:** ninguno de los dos en el producto.
- **Tarea en el teléfono:** esperar unos segundos a que la IA rehaga un resumen.
- **Qué dicen:** Apple: mensajes concretos de lo que pasa, no «Procesando…»; si tarda, dejar seguir
  usando la app. [HIG · Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai) ·
  [HIG · Loading](https://developer.apple.com/design/human-interface-guidelines/loading). Material: el
  indicador de carga para esperas cortas.
  [M3 · Loading indicator](https://m3.material.io/components/loading-indicator/overview)
- **Clase:** `ai-analyzing-state` igual (S), confirmada. `ai-loader`: **corrijo** a **se absorbe** en
  `ai-analyzing-state` (su ficha dice que es «la forma única» de esperar a la IA; dos piezas para lo
  mismo es lo que el sistema evita) y en `Skeleton`.
- **API móvil:** la de hoy, con `inline` para la versión de una línea y `progress` opcional.
- **Estados:** con progreso, sin progreso, titular que cambia (fundido corto; sin él con «Reducir
  movimiento»).
- **Accesibilidad:** anuncia el titular al cambiar, no más de una vez cada pocos segundos.
- **Tacto:** —
- **Web en pantalla chica:** igual.
- **Preguntas abiertas:** ¿se retira `AILoader` también de la web (`RETIRED`)?

### ai-agent-drawer · AiAgentDrawer

- **Uso real hoy:** ninguno. Sus textos son de otro producto («¿Qué deseas hacer con tus encuestas?»).
- **Clase:** se transforma. **Corrijo:** **no se porta**. El chat (`chat-screen`) hace su trabajo.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se retira de la web? Lo recomiendo: sumar una línea a `RETIRED` en
  `src/docs/changes/changes.ts`.

---

## Orden de construcción

0. **Prueba de voz (2 días, en un *development build*).** `expo-speech-recognition` con resultados
   parciales, `/api/tts` sonando con `expo-audio` y el cambio de sesión de audio entre escuchar y
   hablar, en iOS y Android. Decide si la voz llega en esta ola o se queda en texto.
1. **Núcleo:** `src/lib/chat` (sin `speech.ts`) al paquete compartido, con sus pruebas.
2. **Marca:** `clipper-orb` (Skia) → `ai-spark-glyph` → `ai-generated-badge`.
3. **Esperas y tarjetas:** `ai-analyzing-state` → `ai-panel` → `ai-insight-card`.
4. **El chat:** `chat-thread` (FlashList + `KeyboardChatScrollView`) → `chat-composer` →
   `chat-question-card` → `chat-action-card` → `chat-screen` (ruta modal con historial).
5. **La voz:** adaptadores de `speech` → `chat-voice-mode`.
6. **Web chica:** el corte de `ChatPanel` a 1023 px, Intro con dedo, «Ir al final» y la pulsación larga.
7. **Se absorben o no se portan:** `chat-panel`, `agent-view`, `ai-loader`, `ai-agent-drawer`.

## Riesgos

- **La voz pide *development build*.** `expo-speech-recognition` no viene en Expo Go. Sin él, el modo
  voz no se puede ver en el teléfono. Recomiendo pasar a *development build* ya (también lo pedía la
  ola A para el teclado).
- **La sesión de audio.** Grabar y reproducir a la vez, el interruptor de silencio, los auriculares de
  Bluetooth y una llamada entrante se comportan distinto en cada teléfono. Solo se ve en dispositivo.
- **Eco.** Con el altavoz, si el micrófono se abre antes de que termine la voz, Clipper se oye a sí
  mismo. Hoy se evita apagando la escucha; en el teléfono hay que probar el retardo al volver.
- **Coste y cupo de la voz.** `/api/tts` tiene cupo por sesión (30 por minuto, 600 por día). El uso del
  teléfono, de pie y con manos ocupadas, puede gastarlo más. Hay que mirar el plan de ElevenLabs.
- **Privacidad.** El audio va al reconocedor (del teléfono o de Apple y Google) y el texto a
  ElevenLabs. Apple pide decirlo. Falta el texto de la primera vez y su revisión legal (informe 17).
- **Lista con teclado.** `KeyboardChatScrollView` trae avisos para la nueva arquitectura (pausas de
  commit en iOS) y para listas invertidas. Por eso propongo la lista sin invertir.
- **El lector de pantalla y la voz a la vez.** Si no se maneja, VoiceOver y Clipper hablan encima. La
  regla (con lector activo, escucha por toque) hay que probarla con personas que lo usan.
- **Skia antes de tiempo.** Si la ola H va antes que la F, Skia entra por el orbe. No es un problema,
  pero sube el tamaño de la app desde el primer día.
- **Referentes sin capturas.** Falta ver en un teléfono cómo resuelven teclado, voz y «Detener» las apps
  de chat conocidas antes de aprobar `chat-screen` y `chat-voice-mode`.
