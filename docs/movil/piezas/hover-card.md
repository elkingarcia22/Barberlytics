# HoverCard en móvil

## Pieza web actual

`src/components/ui/hover-card.tsx`. El mismo globo que `Popover` (288 px, 10 px de relleno, letra de 14,
`rounded-lg`), pero se abre al pasar el puntero: 150 ms para abrir y 100 para cerrar. En el producto se
usa una vez: las fuentes de una respuesta del chat (`chat/ChatAgentMessage.tsx`), con un `span` de unos
20 px como disparador.

No hay versión nativa. La clase es «solo web».

## Cómo lo resuelven otros

### Apple HIG · Popovers
<https://developer.apple.com/design/human-interface-guidelines/popovers>
- En anchos compactos no van globos: el contenido va en una hoja.

### Material 3 · Tooltips (Compose)
<https://developer.android.com/develop/ui/compose/components/tooltip>
- El tooltip enriquecido se abre con el puntero encima o manteniendo pulsado en el teléfono. Dura
  un segundo o hasta tocar fuera o su acción.

### Apple HIG · Pointing devices
<https://developer.apple.com/design/human-interface-guidelines/pointing-devices>
- La interfaz debe entenderse igual con el puntero que tocando; el puntero es un extra.

### Ant Design Mobile · Popover
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popover/index.en.md>
- Solo admite `trigger: 'click'`: en móvil no hay globo al pasar.

## Decisión para Vaho

La matriz acierta en que la pieza no va al teléfono. Lo que importa es su contenido: el detalle de la
fuente. En la app, la píldora es un `Chip` tocable que abre una hoja `fit`.

- **Medidas.** Web: globo de 288 px; disparador de ~20. App: `Chip` tocable en 44 pt y hoja a la medida.
- **Al tocar.** Web: pasar el puntero. App: tocar abre la hoja; deslizar abajo la cierra.
- **Estados.** Web: cerrada, esperando, abierta. App: píldora en reposo y pulsada, hoja abierta.
- **Disposición.** Web: globo arriba de la píldora. App: hoja de abajo con título.
- **Lector.** Web: el disparador no tiene foco. App: botón con el nombre de la fuente y una pista.
- **Solo en la app.** La hoja con el detalle.
- **Solo en la web.** La apertura al pasar y sus retrasos.

No elijo el mantener pulsado de Material: nadie sabe que la píldora lo esconde.

## Diferencias con la matriz

Ninguna en clase. `WEB_COMPACTA` dice «se abre al tocar, como hoja», pero el código no lo hace: Radix
`HoverCard` no responde al toque. Propongo cambiar el chat a `Popover` (clic) en toda la web: así se abre
con teclado, con dedo y en la hoja de pantalla chica.

## Fallos de la web vistos

- Con dedo, las fuentes del chat no se abren nunca.
- El disparador es un `span` sin `tabIndex`: ni el teclado ni el lector llegan al detalle.

## Dudas abiertas

- ¿Basta el texto corto de la fuente para un aviso del sistema, en vez de hoja? Lo decide el chat (ola H).
