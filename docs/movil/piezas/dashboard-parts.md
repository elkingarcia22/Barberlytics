# DashboardParts en móvil

## Pieza web actual

`src/components/blocks/DashboardParts.tsx`. Un tablero largo, por temas. En computador salen todos, uno debajo de otro; por debajo de 1024 px se ve uno a la
vez, con sus pestañas encima.

No hay versión nativa. Las pantallas que la usan (Métricas, Fidelización, Seguimiento) no existen en la app. Se construye con
la primera que llegue allí; lo de abajo es la propuesta.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Unos cinco segmentos en iPhone, del mismo ancho, todo texto o todo icono.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md>
- Pestañas primarias y secundarias de 48 dp, fijas o deslizables, con aviso.

### Ant Design Mobile
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tabs/index.en.md>
- Raya de 2 px en primario; si no caben, la tira se desliza.

Referencias tomadas de la investigación de `thema-tabs`, que resuelve lo mismo.

## Decisión para Vaho

Las cifras quedan fuera, arriba. Debajo, un tema a la vez con una tira de pestañas que hace de título.

- **Medidas.** Web: En el teléfono, una tira de pestañas de 44 px y 12 px hasta la primera tarjeta. App:
  Control de 44 pt y 12 pt hasta la primera tarjeta.
- **Al tocar.** Web: Tocar una pestaña cambia el tema. App: Igual, con el toque suave de selección.
- **Estados.** Web: Una parte abierta. Con una sola parte no hay pestañas. App: Los mismos; al volver a la
  pantalla sigue abierta la última.
- **Disposición.** Web: Todas las partes seguidas desde 1024 px; por debajo, una a la vez. App: Siempre una a
  la vez; si no caben, la tira se desliza.
- **Lector.** Web: `tablist` con sus `tab`; la sección conserva su nombre. App: Cada pestaña dice su posición:
  «Volvieron, 2 de 3».
- **Solo en la app.** Web: La web no vibra al cambiar de pestaña. App: El toque suave al cambiar de tema.
- **Solo en la web.** Web: El tablero entero a partir de 1024 px, `className` y `testId`. App: No aplica: el
  teléfono enseña un tema a la vez, y la prueba usa `testID`.

## Diferencias con la matriz

Ninguna.
