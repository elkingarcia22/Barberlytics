# ChatThread en móvil

## Pieza web actual

`src/components/chat/ChatThread.tsx`. El hilo: `role="log"` con `aria-live`, mensajes separados 24 px.
Sigue el final con `ResizeObserver` si estás a menos de 120 px. Copiar, editar y «Más» salen al pasar el
puntero. Lo usan `ChatScreen` y `ChatPanel`.

## Cómo lo resuelven otros

### Apple HIG · Generative AI
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Mostrar qué hace mientras genera con frases concretas; dejar parar y reintentar.

### Ant Design X · Bubble
<https://x.ant.design/components/bubble>
- `Bubble.List` con roles (ia, persona, sistema), desplazamiento automático y efecto de escritura.

### Stream Chat React Native · MessageList
<https://getstream.io/chat/docs/sdk/react-native/ui-components/message-list/>
- Lista invertida por defecto y un botón para volver al último mensaje cuando no lo estás mirando.

### react-native-keyboard-controller
<https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-chat-scroll-view>
- `keyboardLiftBehavior="whenAtEnd"` sube el hilo con el teclado solo si mirabas el final. Con
  `inverted` y listas virtuales hay que subir `drawDistance`.

## Decisión para Vaho

- **Medidas.** Mensajes separados 16 pt, letra de 17. La burbuja de la persona hasta el 80 % del
  ancho. «Ir al final» mide 44.
- **Al tocar.** Mantener pulsado abre el menú con Copiar, Editar y Leer en voz alta. Copiar vibra suave.
- **Estados.** Los de la web más «Ir al final».
- **Disposición.** FlashList sin invertir dentro de `KeyboardChatScrollView`. No se invierte: la
  respuesta crece hacia abajo mientras se escribe. Stream invierte porque sus mensajes llegan enteros.
- **Lector.** La respuesta se anuncia entera una vez con `announceForAccessibility`. Con VoiceOver
  activo aparece entera, sin efecto de escritura.
- **Solo en la app.** «Ir al final», el menú de pulsación larga y «Leer en voz alta».
- **Solo en la web.** Acciones al pasar el puntero y el seguimiento con `ResizeObserver`.

## Diferencias con la matriz

Ninguna: igual, ola H, M. La lista cambia de motor por dentro; las props no.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Es una lista simple, no FlashList: los mensajes tienen alto variable y la respuesta crece mientras se escribe. Si una conversación pasa de unos cientos de mensajes, se revisa.
- 👎 abre una hoja con motivos y no pide texto.

## Dudas abiertas

- ¿Se queda el efecto de escritura aunque la respuesta llegue entera? Recomiendo que sí.
