# RecordModal en móvil

## Pieza web actual

`src/components/overlays/RecordModal.tsx`. La ficha completa de un registro en `ModalShell
size="full"`, encima de su lista. En la cabecera: avatar, nombre, acciones, flechas de 28 px para el
anterior y el siguiente, «3 de 40» en 12 px (`aria-live`) y la equis. ← y → del teclado recorren la
lista, salvo dentro de un campo. Bajo 768 px la cabecera se apila. No se usa en el producto.

No hay versión nativa. La ola G la deja escrita y sin construir hasta que una pantalla la pida.

## Cómo lo resuelven otros

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Pantalla completa para contenido a fondo. Evita una jerarquía dentro de un modal: parece otra app.

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- La barra de arriba orienta y navega; «Atrás» estándar. Lo importante a la derecha.

### Material 3 · Top app bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- Barra pequeña con título y acciones; el detalle es una pantalla con su «atrás».

### Ant Design Mobile · NavBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md>
- El detalle es una página con «atrás» a la izquierda y acciones a la derecha (`right`).

## Decisión para Vaho

La matriz acierta: en la app es la pantalla de detalle de la pila, no un modal. Lo que se conserva es
pasar al anterior o al siguiente.

- **Medidas.** Web: flechas de 28 px (44 con dedo) y contador de 12. App: dos botones de 44 pt en la
  cabecera, con los chevrones arriba y abajo.
- **Al tocar.** Web: clic en las flechas o ← y → del teclado. App: tocar las flechas cambia de
  registro sin animar la pila. Deslizar de lado no, porque choca con volver.
- **Estados.** Web: primero y último con la flecha apagada, y cargando con el título «Cargando…».
  App: los mismos y, además, sin conexión; no hay modal abierto ni cerrado.
- **Disposición.** Web: modal a pantalla completa sobre la lista. App: pantalla de la pila; volver
  deja la lista donde estaba.
- **Lector.** Web: flechas con `aria-label` y «3 de 40» en `aria-live`. App: «Cliente siguiente»;
  al cambiar se anuncia el nombre y «4 de 40».
- **Solo en la app.** El gesto de volver a la lista y la lista quieta en su sitio.
- **Solo en la web.** Las teclas ← y → y la ranura de la barra flotante abajo del modal.

## Diferencias con la matriz

Ninguna en clase ni ola. Sigue sin construirse hasta que se use.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se llama `RecordScreen`. La pantalla cambia de registro con `router.setParams`, sin apilar.

## Dudas abiertas

- Los chevrones arriba y abajo los tomo de Mail en iPhone, de memoria; no lo vi en una página.
- En el teléfono, ¿pasar de registro hace falta? Si la lista es corta, «Atrás» basta.
