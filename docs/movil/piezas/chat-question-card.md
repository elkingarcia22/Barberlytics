# ChatQuestionCard en móvil

## Pieza web actual

`src/components/chat/ChatQuestionCard.tsx`. Pregunta del agente con opciones de unos 48 px, numeradas para el teclado hasta nueve. Con `title`, tarjeta completa con buscador de 40, detalle con foto, `multiple` y cantidad. Desde seis opciones la lista desplaza por dentro hasta 320 px. La versión simple se llama al lector «Pulsa el número de la opción».

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Ofrecer opciones curadas para acotar un pedido abierto a la IA.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- Las sugerencias son chips de 32 dp que se tocan en 48.

### Ant Design Mobile
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Opciones tocables con descripción, `multiple` para varias y marca de elegida.

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Filas de lista para elegir; con varias, la marca de verificación a la derecha.

## Decisión para Vaho

- **Medidas.** Web: Tarjeta `rounded-2xl`. Cada opción mide unos 48 px y el buscador, 40. Desde seis opciones la lista llega a 320 y desplaza. App: Cada opción es una fila de 56 pt, nunca menos de 44, con letra de 17. El buscador mide 44.
- **Al tocar.** Web: Clic en una opción o la tecla de su número, hasta nueve. «Otro» se contesta con su campo e Intro. App: Tocar una opción la elige y vibra `selection`. Con varias, se confirma con el botón del pie.
- **Estados.** Web: Sin responder, respondida y plegada, varias elegidas, con cantidad, con buscador y apagada si no es la última. App: Los mismos. La cantidad usa el `Stepper` de la app y «Otro» sube con el teclado.
- **Disposición.** Web: En el hilo, bajo la respuesta; la lista desplaza por dentro desde seis opciones. App: En el hilo, a lo ancho. La lista no desplaza por dentro: crece con el hilo y el buscador filtra.
- **Lector de pantalla.** Web: `group` con la pregunta como nombre y opciones con `aria-pressed`. La versión simple se llama «Pulsa el número de la opción». App: La pregunta es encabezado. Cada opción es botón y, con varias, casilla que dice «seleccionada».
- **Solo en la app.** Web: No existe en la web: elegir no vibra. App: La vibración de selección al marcar, que confirma el toque sin mirar.
- **Solo en la web.** Web: Las teclas de número con su pista `Kbd` y la lista que desplaza por dentro. App: No existen en la app: no hay teclado físico, y dos desplazamientos anidados se pelean con el dedo.

## Diferencias con la matriz

Ninguna en clase (igual), ola (H) ni esfuerzo (M). En la web hay un fallo de lector: la versión simple no nombra la pregunta, sino la pista de teclas.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La cantidad usa `NumberField`.
- Una pregunta vieja sin responder se ve apagada y no se puede tocar.

## Dudas abiertas

- Con más de 15 opciones, ¿sigue en el hilo o pasa a una pantalla de selección? Recomiendo el hilo con buscador.
