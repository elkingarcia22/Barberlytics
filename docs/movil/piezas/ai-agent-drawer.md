# AiAgentDrawer en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> el agente es la pestaña `/clipper`, no la ruta modal `/agente`.

## Pieza web actual

`src/components/ai/AiAgentDrawer.tsx`. Columna a la derecha de `min(400px, 45vw)` a 12 px del borde,
que empuja la pantalla. Cabecera con orbe de 32, título de 13 y cerrar de 28; caja de texto de 48 de alto
como mínimo con botones redondos de 40 y sugerencias de 12. Textos de otro producto («encuestas») y cero
usos.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- En el iPhone, lo que en ancho es panel va en una hoja que atenúa lo de atrás, o a pantalla completa.

### Material 3 · Side sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/SideSheet.md>
- La hoja lateral es para pantallas anchas; modal, cubre el contenido.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- En el teléfono, la hoja de abajo modal se cierra arrastrando.

## Decisión para Vaho

No se porta. En la app, el agente es la ruta modal `/agente` con `chat-screen`.

- **Medidas.** Pantalla completa, letra de 17 y caja de escribir de 44 pt que crece.
- **Al tocar.** Sugerencia o escribir y «Enviar»; se cierra deslizando hacia abajo.
- **Estados.** Vacío, escribiendo, contestando, error y sin conexión.
- **Disposición.** Ruta modal sobre las pestañas.
- **Lector.** «Pregunta a Clipper» y cada respuesta anunciada.
- **Solo en la app.** Voz, fotos y gesto de cerrar.
- **Solo en la web.** El menú de acciones por módulo con textos de otro producto.

## Diferencias con la matriz

Ninguna: «solo web» y candidata a retirarse. Propongo retirarla ya (`RETIRED`).

## Dudas abiertas

- ¿Se retira de la web en este mismo trabajo?
