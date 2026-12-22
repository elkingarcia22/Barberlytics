# SwipeRow en móvil

## Pieza web actual

No hay pieza web. Las acciones de una fila van en `RowActionsMenu`: con una sola, un botón `xs`; con
varias, el «⋮». Bajo 1024 px el «⋮» abre la hoja de abajo con filas de 48 px.

En la app existe: `apps/mobile/src/vaho/lists/SwipeRow.tsx`, sobre `ReanimatedSwipeable`. Hasta dos
acciones por lado, cada una un bloque de 80 pt con icono y etiqueta de 13. `fullSwipe` ejecuta la primera
del lado al pasar del 55 % del ancho y vibra al cruzar el umbral. El lector recibe las acciones como
`accessibilityActions` de la fila.

## Cómo lo resuelven otros

### Apple HIG · Gestures
<https://developer.apple.com/design/human-interface-guidelines/gestures>
- Da más de una forma de hacer lo mismo. Un gesto atajo complementa, no sustituye.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Si un gesto descarta algo, ofrece también un botón en pantalla.

### Material 3 · Lists, swipe-to-reveal (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- `ListItemRevealLayout` muestra botones de 64 dp a la altura de la fila.
- `primaryActionSwipeMode` `direct` solo con una acción; `indirect` primero abre y luego ejecuta.

### Android · SwipeToDismissBox y acciones accesibles
<https://developer.android.com/develop/ui/compose/touch-input/user-interactions/swipe-to-dismiss>
<https://developer.android.com/guide/topics/ui/accessibility/principles>
- Deslizar a un lado actualiza y al otro descarta. El mismo gesto va como `CustomAccessibilityAction`.

### Ant Design Mobile · SwipeAction
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/swipe-action/index.en.md>
- `leftActions` y `rightActions`, color por acción y se cierra al actuar o al tocar fuera.

## Decisión para Vaho

La matriz acierta en clase y ola; corrijo lo que dice para la web.

- **Medidas.** Web: no hay pieza; el «⋮» abre filas de 48 px. App: bloques de 80 pt por acción, dos por
  lado, y umbral del deslizar completo al 55 %.
- **Al tocar.** Web: clic en el «⋮» o en el botón de la acción. App: deslizar abre, deslizar del todo
  ejecuta y vibra una vez al cruzar.
- **Estados.** Web: menú cerrado o abierto. App: cerrada, abierta, cruzando el umbral y apagada en modo
  selección.
- **Disposición.** Web: el «⋮» a la derecha de la fila. App: las acciones salen detrás de la fila, la
  destructiva en el borde.
- **Lector.** Web: el «⋮» se llama «Acciones de …». App: la fila es un solo elemento con sus acciones en
  el rotor de VoiceOver y el menú de TalkBack.
- **Solo en la app.** El gesto, el deslizar completo y la vibración.
- **Solo en la web.** El clic derecho sobre la fila y el «⋮» como única vía.

## Diferencias con la matriz

Clase y ola, ninguna. `WEB_COMPACTA` dice «Igual, con gestos de puntero»: es falso. La web no desliza y
no debe: un gesto de puntero choca con el scroll horizontal y la selección de texto. Propongo «No existe:
el «⋮» de la fila abre la hoja de acciones».

## Fallos de la web vistos

- `RowActionsMenu` llama a `useT()` después de dos `return`. Si una fila pasa de una acción a dos, React
  rompe por cambiar el orden de los hooks.

## Dudas abiertas

- Resuelto el 2026-12-22: abrir una fila cierra la anterior, y deslizar del todo se decide al soltar.
- ¿80 pt o los 64 dp de Material en Android? Hoy es 80 en las dos.
