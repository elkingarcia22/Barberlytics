# Kbd en móvil

## Pieza web actual

`src/components/ui/kbd.tsx`. Tecla de 20 px de alto (16 en `sm`), letra mono de 11 (10 en `sm`),
`rounded-xs` y un borde inferior que imita una tecla. Es un `<kbd>` real con `pointer-events-none`.
`KbdGroup` une teclas con un «+» oculto al lector. Seis archivos: el pie del chat («Enter para
enviar»), comentarios, la búsqueda de Ayuda y el markdown de Ayuda.

No hay versión nativa. La clase es «solo web».

## Cómo lo resuelven otros

### Apple HIG · Keyboards
<https://developer.apple.com/design/human-interface-guidelines/keyboards>
- Los atajos son para quien conecta un teclado físico, sobre todo en Mac y iPad. Respeta los del sistema.

### Android · Keyboard Shortcuts Helper
<https://developer.android.com/develop/ui/compose/touch-input/keyboard-input/keyboard-shortcuts-helper>
- La app publica sus atajos al sistema y la persona los ve con Meta + /.

### Polaris · Keyboard key
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/keyboard-key.mdx>
- El lector lee la tecla, pero no su aspecto: el atajo tiene que entenderse sin el estilo.

## Decisión para Vaho

Solo web. En el teléfono no se enseñan atajos: la acción se ve como botón.

- **Medidas.** Web: 20 o 16 px. App: no se pinta.
- **Al tocar.** Web: no se toca. App: el botón visible hace la acción («Enviar»).
- **Estados.** Web: ninguno. App: los del botón que ocupa su sitio.
- **Disposición.** Web: en línea con el texto. App: el pie del chat muestra el botón.
- **Lector.** Web: `<kbd>`. App: el botón dice su acción.
- **Solo en la app.** Nada propio; con iPad y teclado, los atajos van al sistema.
- **Solo en la web.** Enseñar ⌘K, Enter y Esc.

## Diferencias con la matriz

Ninguna en clase. Un matiz a `WEB_COMPACTA` («se oculta»): en el markdown de Ayuda, la tecla es parte
del contenido que explica un atajo de escritorio. Ahí se queda visible.

## Fallos de la web vistos

- En el chat, «Enter para enviar» se oculta solo bajo 640 px (`max-sm:hidden`). En una tableta táctil
  de 768 sigue saliendo, aunque no haya teclado físico. Mejor ocultarlo con `(pointer: coarse)`.

## Dudas abiertas

- iPad con teclado no está en el alcance de hoy. Publicar los atajos al sistema queda para cuando lo esté.
