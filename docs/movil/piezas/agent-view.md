# AgentView en móvil

## Pieza web actual

`src/components/app-shell/AgentView.tsx`. El modo agente del marco: saludo de 30 px (40 desde `lg`), una
caja de 22 px de radio con un `textarea` de 48 de alto y dos botones redondos de 40 («Agregar» y
«Enviar»), el aviso «Clipper puede cometer errores» y cuatro ideas en rejilla (1, 2 o 4 columnas). La app
nunca la muestra: `AppLayout` le pasa `ChatScreen`.

**Fallos de la web:** los botones de 40 px no llevan `data-slot="button"` y el `::after` de 44 no los
alcanza. El campo no tiene nombre, solo un `placeholder` («¿Cuéntame como te puedo ayudar?», con la
pregunta mal armada y «como» sin tilde). «Agregar» no hace nada. «Agregar», «Enviar» y el aviso no pasan
por `useT`: en inglés se leen en español.

## Cómo lo resuelven otros

### Apple HIG · Generative AI
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Di qué puede y qué no puede hacer, da ejemplos para empezar y avisa de que puede equivocarse.

### Material 3 · Full-screen dialog (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- Las tareas de varios pasos ocupan la pantalla entera en el teléfono.

### Ant Design Mobile · NavBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md>
- La pantalla propia lleva su barra de título y su vuelta atrás, de 45 px por defecto.

## Decisión para Vaho

La matriz acierta: solo web. Además, la ola H propone retirarla también en la web, y estoy de acuerdo.
Su saludo y sus ideas ya son `ChatGreeting` y `ChatIdeas`, y `chat-screen` resuelve el resto.

- **Medidas.** Web: título de 30, caja de radio 22, botones de 40. App: no la pinta; usa `chat-screen`,
  con el compositor sobre el teclado y botones de 44.
- **Al tocar.** Web: clic en una idea la copia al campo. App: tocar una idea en `chat-screen` la envía.
- **Estados.** Web: vacío y con texto; no hay enviando. App: `chat-screen` tiene enviando, respuesta,
  error y sin conexión.
- **Disposición.** Web: columna centrada de 820 en la pantalla del marco. App: pantalla propia de la
  pila, a lo ancho.
- **Lector.** Web: `h1` con el saludo y un campo sin nombre. App: el campo de `chat-screen` lleva
  `accessibilityLabel` y las respuestas se anuncian.
- **Solo en la app.** No existe la pieza: la app abre `chat-screen` desde la cabecera o una pestaña.
- **Solo en la web.** El fondo de malla de IA, el degradado del título y la rejilla de cuatro ideas.

## Diferencias con la matriz

Ninguna en clase. Propongo retirarla en la web y que el modo agente monte siempre `ChatScreen`, como ya
hace la app.

## Dudas abiertas

- Bajo 1024 px la web la muestra a pantalla completa: si se retira, sobra esa línea de `WEB_COMPACTA`.
