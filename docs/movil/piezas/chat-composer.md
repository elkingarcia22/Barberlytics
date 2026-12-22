# ChatComposer en móvil

## Pieza web actual

`src/components/chat/ChatComposer.tsx`. Caja de `rounded-[22px]` con campo de 64 px como mínimo (32 en `compact`), letra de 16, borde que recorre y malla al enfocar. Enviar es un círculo de 36 sin la extensión de 44 px; voz, un `sm` de 28. Intro envía, Shift+Intro baja y ⌘U adjunta.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/keyboards>
- La tecla de retorno dice lo que hace y el teclado no tapa el campo.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md>
- El campo lleva su nombre en `hint` y cada icono del final, su descripción.

### Stream Chat
<https://getstream.io/chat/docs/sdk/react-native/ai-components/composer/>
- En el teléfono, «Enviar» pasa a «Detener» mientras contesta y adjuntar abre cámara o galería.

### Ant Design Mobile
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/text-area/index.en.md>
- El área de texto crece con `autoSize` entre `minRows` y `maxRows`.

### Keyboard Controller
<https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-chat-scroll-view>
- Mueve el hilo con el teclado, admite cerrarlo arrastrando y suma el alto de la caja que crece.

## Decisión para Vaho

- **Medidas.** Web: Caja `rounded-[22px]`, campo de 64 px como mínimo y letra de 16. Enviar es un círculo de 36 y voz, un `sm` de 28. App: Caja de 44 pt en una línea, que crece hasta seis y luego desplaza, con letra de 17. Un solo botón de 44.
- **Al tocar.** Web: Intro envía, Shift+Intro baja de línea y ⌘U adjunta. Con el puntero, clic en «Enviar», voz o «+». App: Intro baja de línea y se envía con el botón, que vibra `tap`. El micrófono del teclado dicta solo.
- **Estados.** Web: Vacío, con texto, desactivado, enfocado con el borde que recorre, con novedad, con contexto y con adjuntos. App: Vacío con voz, con texto y «Enviar», contestando con «Detener», sin conexión y con el teclado abierto.
- **Disposición.** Web: Al pie del panel o de la pantalla del chat, con los chips encima y el aviso de IA debajo. App: Pegada al teclado con `KeyboardChatScrollView`, sin zona segura debajo. Los chips van en una fila que se desliza.
- **Lector de pantalla.** Web: El campo se llama «Mensaje para el agente»; enviar, voz y adjuntar llevan su `aria-label`. App: El campo se llama «Pregunta a Clipper» y el botón dice «Enviar», «Detener» o «Hablar con Clipper».
- **Solo en la app.** Web: No existe en la web: enviar, detener y voz van en botones separados. App: Un solo botón que cambia con el estado, y fotos de la galería o la cámara con `expo-image-picker`.
- **Solo en la web.** Web: Los atajos ⌘U y Shift+Intro, la pista `Kbd`, el menú «+» con conectores y el borde que recorre. App: No existen en la app: no hay teclado físico ni conectores, y el borde no se ve con el teclado abierto.

## Diferencias con la matriz

Ninguna en clase (se transforma), ola (H) ni esfuerzo (L). En la web chica, el botón de enviar de 36 px no tiene `data-slot="button"` y no gana el área de 44: hay que arreglarlo.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Va en `KeyboardStickyView`: la caja sube con el teclado y el hilo se ajusta por su cuenta.
- Las fotos esperan a la ola I, que trae la cámara y la galería.
- Corregir un mensaje llena la caja, con una línea encima que lo dice y «Cancelar».
- Sin conexión se puede escribir, pero no enviar.

## Dudas abiertas

- ¿Un solo botón que cambia (voz, enviar, detener) también en la web chica?
- ¿«Pregunta a Clipper» o «Mensaje para el agente» como nombre del campo en los dos lados?
