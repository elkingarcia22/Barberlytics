# RailDragHandle en móvil

## Pieza web actual

`src/components/action-rail/RailDragHandle.tsx`. Asa de 40 × 40 px con icono de 18 para arrastrar la
barra flotante; doble clic la devuelve a su sitio. Se oculta bajo 1024 px.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- El único asa del sistema es el `grabber` de una hoja: cambia su alto y funciona con VoiceOver.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- El asa de arrastre es de la hoja de abajo, con comandos para TalkBack.

### Ant Design Mobile · FloatingBubble
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/floating-bubble/index.en.md>
- Su burbuja sí se arrastra al borde. Vaho no lo copia para una barra de acciones.

## Decisión para Vaho

Solo web. En la app, la barra de selección va siempre abajo, sin asa.

- **Medidas.** No hay asa de barra; la única es el `grabber` de la hoja (36 × 5 pt).
- **Al tocar.** Sin arrastre.
- **Estados.** Ninguno: no se pinta.
- **Disposición.** La barra de selección fija abajo ocupa su lugar.
- **Lector.** Nada que anunciar.
- **Solo en la app.** Nada: no hay barra móvil.
- **Solo en la web.** Mover la barra y recordarlo.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Ninguna.
