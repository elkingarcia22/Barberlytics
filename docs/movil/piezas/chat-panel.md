# ChatPanel en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> en el teléfono y en la web chica lo reemplaza la pestaña Clipper.

## Pieza web actual

`src/components/chat/ChatPanel.tsx`. Panel lateral de `min(400px, 45vw)` que estrecha la pantalla al abrirse, con cabecera de unos 56 px y botones de 28 (historial, nuevo, cerrar). Bajo 768 px sube como hoja a pantalla completa con zona segura. Escape lo cierra.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Una tarea cerrada se abre en modal y se cierra con el gesto del sistema.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/SideSheet.md>
- La hoja lateral que convive con la pantalla no se recomienda en pantallas estrechas.

### Material 3
<https://m3.material.io/components/dialogs/overview>
- Diálogo a pantalla completa para tareas largas en el teléfono.

### Keyboard Controller
<https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-chat-scroll-view>
- La lista del chat sube con el teclado solo si se miraba el final.

## Decisión para Vaho

- **Medidas.** Web: Columna de `min(400px, 45vw)` a todo el alto, con cabecera de unos 56 px y botones `icon-sm` de 28. App: No existe en la app: `chat-screen` ocupa la pantalla, con cabecera del sistema de 44 pt y botones de 44.
- **Al tocar.** Web: Escape o la equis lo cierran. El reloj cambia al historial y «+» abre un chat nuevo. App: Deslizar abajo cierra la ruta modal. «Historial» en el menú «⋯» empuja la lista.
- **Estados.** Web: Cerrado, abierto con saludo e ideas, con hilo, con historial y, bajo 768 px, a pantalla completa. App: Los de `chat-screen`: nuevo, con hilo, contestando, error y sin conexión. No hay cerrado ni abierto.
- **Disposición.** Web: Empuja la pantalla y la estrecha. Bajo 768 px sube como hoja a pantalla completa. App: Ruta modal `/agente`: hoja grande en iOS y pantalla completa en Android.
- **Lector de pantalla.** Web: `aside` con `aria-label` y `aria-hidden` mientras está cerrado. Al abrir, el foco va a la caja. App: Al abrir, el foco va al título, que es encabezado. En la caja, el teclado taparía el saludo.
- **Solo en la app.** Web: No existe en la web: el panel se cierra con un botón, no con un gesto. App: El gesto de cerrar del sistema, que con texto escrito pregunta «¿Descartar lo escrito?».
- **Solo en la web.** Web: Trabajar con el chat al lado de la pantalla, viendo los dos a la vez. App: No existe en la app: a 375 pt no caben dos columnas, así que el chat cubre la pantalla.

## Diferencias con la matriz

Corrijo a **se absorbe** en `chat-screen` en la app, como la ola H (esfuerzo de S a cero). En la web, el corte debería ser 1023 px y no 768: entre los dos deja una columna estrecha.

## Dudas abiertas

- ¿El botón del agente va en la cabecera de cada pantalla de la app o como pestaña? Recomiendo la cabecera.
