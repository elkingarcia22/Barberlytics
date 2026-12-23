# ChatScreen en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> Clipper es una pestaña (`/clipper`), no una ruta modal; la voz está en `/voz`. No se cierra deslizando ni pregunta por lo escrito: se
> conserva al cambiar de pestaña. `AgentButton` ya no existe.

## Pieza web actual

`src/components/chat/ChatScreen.tsx`. El modo «Agente IA» del shell, a pantalla completa en la
ventana. Sin hilo, la portada de Clipper: rejilla de puntos, orbe, saludo, la caja y las ideas, en una
columna de 672 px. Con hilo, los mensajes en una columna de 768 px y la caja al pie. A la izquierda, el
historial (`ChatHistoryPanel`), que se pliega. Al abrir y al cambiar de conversación, el cursor va a la caja.

## Cómo lo resuelven otros

### Apple HIG · Generative AI
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Decir qué puede hacer la función y dar ejemplos para empezar. Dejar parar, rehacer y deshacer.

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Una tarea cerrada va en un modal; se descarta con el gesto del sistema y, si hay algo escrito, pregunta.

### Material 3 · Dialogs
<https://m3.material.io/components/dialogs/overview>
- En el teléfono, las tareas largas van en un diálogo a pantalla completa con cerrar arriba a la izquierda.

### react-native-keyboard-controller · KeyboardChatScrollView
<https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-chat-scroll-view>
- Vista de chat que sube con el teclado, lo cierra al arrastrar y decide si sube el hilo
  (`keyboardLiftBehavior`).

## Decisión para Vaho

- **Medidas.** Pantalla entera menos el área segura. Cabecera de 44 pt con «Cerrar» a la izquierda y
  «Nuevo chat» y «⋯» a la derecha, botones de 44. Márgenes de 16; en iPad, columna de 720 centrada.
- **Al tocar.** Ruta modal `/agente`: hoja grande en iOS, pantalla completa en Android. Deslizar abajo
  cierra; con texto escrito pregunta «¿Descartar lo escrito?». Arrastrar el hilo cierra el teclado.
- **Estados.** Portada, con hilo, contestando (orbe pensando y «Detener»), error con «Reintentar», sin
  conexión (el historial se lee) y «sin leer» con un punto en el botón del agente.
- **Disposición.** Una columna. El historial es otra pantalla de la pila, desde el «⋯».
- **Lector.** El foco va al título, que es encabezado: si fuera a la caja, el teclado taparía el saludo
  y las ideas.
- **Solo en la app.** Cerrar deslizando, cerrar el teclado arrastrando y el aviso de descartar.
- **Solo en la web.** `history` como columna y los conectores del menú «+».

## Diferencias con la matriz

Ninguna: se transforma, ola H, L. Confirmo que `chat-panel` se absorbe aquí y que la web bajo 1024 px
use el corte único (hoy pasa a pantalla completa solo bajo 768).

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- `offline` llega como prop: la ruta lo saca de `useOnline` (ola I).
- El chat vive en `ChatProvider`, en la raíz. Las conversaciones se guardan en el teléfono.
- Hoy contesta la demo de la web. Cambiar de servidor es cambiar `backend` en `src/agent/AgentProvider.tsx`.

## Dudas abiertas

- ¿El botón del agente va en la cabecera de cada pantalla o como pestaña? Recomiendo la cabecera.
