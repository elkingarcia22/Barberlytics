# ChatVoiceMode en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> la ruta es `/voz`, por encima de las pestañas.

## Pieza web actual

`src/components/chat/ChatVoiceMode.tsx`. Capa `role="dialog"` a pantalla completa: cabecera con
«Volver», ondas que se tocan para pausar, titular de 24 a 36 px con `aria-live` y una barra en píldora de
hasta 576 px con botones redondos de 44. Escucha con Web Speech y habla con ElevenLabs por `/api/tts`.
Escape cierra.

## Cómo lo resuelven otros

### Apple HIG · Privacy
<https://developer.apple.com/design/human-interface-guidelines/privacy>
- Pedir el micrófono con un motivo claro, en el momento de usarlo.

### Apple HIG · Playing audio
<https://developer.apple.com/design/human-interface-guidelines/playing-audio>
- Respetar la sesión de audio del sistema y lo que suena en otras apps.

### Material 3 · Dialogs
<https://m3.material.io/components/dialogs/overview>
- Pantalla completa para tareas que piden toda la atención.

### expo-speech-recognition
<https://github.com/jamsch/expo-speech-recognition>
- Reconocimiento con resultados parciales en iOS y Android. `requiresOnDeviceRecognition` no manda el
  audio fuera, si el teléfono lo admite. Trae código nativo: no corre en Expo Go.

### Stream · Voice agent
<https://getstream.io/chat/docs/sdk/react-native/ai-components/use-cases/voice-agent/>
- Agente de voz en React Native con subtítulos y la conversación escrita en el chat al colgar.

## Decisión para Vaho

- **Medidas.** Pantalla completa con área segura. «Hablar» de 72 pt al centro del pie, secundarios de
  44. Titular de 28.
- **Al tocar.** «Hablar» pausa y retoma con un toque suave. Cerrar con el gesto o el botón.
- **Estados.** Suma pidiendo permiso, sin permiso («Abrir Ajustes» y «Escribir»), sin red e
  interrumpido por una llamada o al bajar la app: pasa a pausa y no retoma solo.
- **Disposición.** Ruta `/agente/voz` con `presentation: "fullScreenModal"`; controles abajo.
- **Lector.** Con VoiceOver o TalkBack no retoma sola la escucha; la respuesta queda escrita.
- **Solo en la app.** Permisos con motivo, reconocimiento en el teléfono y voz del sistema sin red.
- **Solo en la web.** `backdrop`.

## Diferencias con la matriz

Ninguna: se transforma, ola H, L.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La web y la app comparten la sesión de voz (`src/lib/chat/voiceSession.ts`). Solo cambia quién oye y quién habla.
- Oye con `expo-speech-recognition` y habla con `expo-speech`, la voz del sistema. La voz natural del servidor queda fuera por ahora.
- Lo hablado queda escrito en la misma conversación.
- Desde el 23 dic 2026 lleva las mismas ondas de la web (`waveMath.ts`), no el orbe. Tocarlas pausa o retoma.
- El reconocimiento trae código nativo: no funciona en Expo Go y pide una compilación propia.

## Dudas abiertas

- Con el interruptor de silencio puesto, ¿habla igual? Recomiendo que sí: se abrió a propósito.
- Confirmar que `expo-speech-recognition` publica versión para el SDK 58.
