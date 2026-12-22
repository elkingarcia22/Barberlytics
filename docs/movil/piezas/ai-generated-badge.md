# AiGeneratedBadge en móvil

## Pieza web actual

`src/components/ai-interaction/AiGeneratedBadge.tsx`. Solo el orbe de Clipper, de 14 px, en la línea del rótulo. Un tooltip dice «Generado por Clipper» al pasar el puntero y un `sr-only` lo dice al lector. El `span` no recibe foco: con teclado el tooltip no sale. Se usa en borradores de Seguimiento y en el resumen de Satisfacción.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Decir con claridad qué escribió la IA y que puede equivocarse.

### Carbon
<https://carbondesignsystem.com/components/ai-label/usage/>
- La etiqueta de IA se pulsa y abre una explicación; en línea mide 16 a 22 px según la letra.

### Carbon
<https://carbondesignsystem.com/components/ai-label/accessibility/>
- Su nombre al lector es «AI - Show information», con `aria-expanded` para la explicación.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- Lo que se toca mide 48 dp aunque el dibujo sea más chico.

## Decisión para Vaho

- **Medidas.** Web: Solo el orbe de Clipper, de 14 px, en la línea del rótulo. No tiene área táctil: no se pulsa. App: El orbe de 16 pt en la línea del rótulo, tocable en 44 con `hitSlop`. Con letra grande suma «IA» a 13.
- **Al tocar.** Web: No se pulsa ni recibe foco: al pasar el puntero sale el tooltip «Generado por Clipper». App: Tocar el orbe abre el mismo aviso que el `hint` de `StatusBadge`; tocar fuera lo cierra. No vibra.
- **Estados.** Web: Uno solo: la marca con su tooltip. No cambia aunque se edite el texto. App: La marca sola o, con letra grande, la marca con la palabra «IA». Tocada, muestra el aviso.
- **Disposición.** Web: En la línea del rótulo de la tarjeta, junto a «SECCIÓN 3», nunca junto al título. App: En la misma línea del rótulo. Si con la palabra no cabe, baja bajo el rótulo, alineada a la izquierda.
- **Lector de pantalla.** Web: Un texto `sr-only` dice «Generado por Clipper». El tooltip no llega con teclado: el `span` no recibe foco. App: `accessibilityLabel` «Escrito con IA» y `role="button"`, con la pista «Muestra de dónde sale».
- **Solo en la app.** Web: No existe en la web: la explicación cabe en el tooltip y no pide un toque. App: El aviso al tocar, que dice «Lo escribió Clipper. Revísalo antes de enviarlo», y la palabra con letra grande.
- **Solo en la web.** Web: El tooltip al pasar el puntero, que solo nombra a Clipper. App: No existe en la app: sin puntero no hay tooltip, y el aviso al tocar lo sustituye.

## Diferencias con la matriz

Ninguna en clase (se transforma) ni ola (H). Ajusto el cómo, como la ola H: el aviso al tocar es el `hint` de `StatusBadge`, no una hoja propia. Carbon confirma que la marca de IA se pulsa para explicar.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La marca es el orbe de 16. Al tocarla sale el aviso; `note` cambia su texto.

## Dudas abiertas

- ¿La palabra «IA» va siempre junto al orbe en el teléfono, o solo con letra grande? Apple pide decirlo con claridad.
- En la web, ¿se hace tocable el orbe para que el tooltip llegue también con teclado y dedo?
