# ChatActionCard en móvil

## Pieza web actual

`src/components/chat/ChatActionCard.tsx`. El cambio que propone el agente: título de 14, filas con el antes tachado y el después, avisos y botones `sm` de 28 («Aplicar», «Descartar», «Deshacer», «Ver»). Siete estados. Desde 640 px, etiqueta y valor en dos columnas.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Pedir confirmación antes de actuar en nombre de alguien y facilitar deshacer.

### Carbon
<https://carbondesignsystem.com/components/ai-label/usage/>
- Lo que cambió la IA se puede revertir con un botón que devuelve lo de antes.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- La tarjeta agrupa un tema y sus acciones; el contenido de dentro lleva su propia descripción.

### Polaris
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- Una acción principal por tarjeta, al pie, y las demás más discretas.

## Decisión para Vaho

- **Medidas.** Web: Tarjeta `rounded-2xl` con relleno de 16, título de 14 y filas de 14. Los botones son `sm` de 28. App: Tarjeta a lo ancho del hilo, con relleno de 16 pt y letra de 17. Los botones son `sm` de 36 y se tocan en 44.
- **Al tocar.** Web: Clic en «Aplicar», «Descartar», «Deshacer» o «Ver»; Intro y espacio con el teclado. App: Toque en los mismos botones. Aplicado o deshecho vibra con `success`; si falla, con `error`.
- **Estados.** Web: Propuesto, aplicando, aplicado, descartado, deshaciendo, deshecho y falló, cada uno con su texto. App: Los mismos siete. Con letra grande, el antes y el después pasan a dos líneas.
- **Disposición.** Web: En el hilo, bajo la respuesta. Desde 640 px, etiqueta y valor van en dos columnas. App: En el hilo, a lo ancho. Etiqueta arriba, valor debajo y los botones en fila al pie.
- **Lector de pantalla.** Web: `section` con el título como nombre. Lo tachado se lee como texto suelto, sin decir que es lo de antes. App: Cada fila se lee «Hora: antes 4:00, ahora 5:00». El estado se anuncia al cambiar.
- **Solo en la app.** Web: No existe en la web: no vibra y el estado nuevo no se anuncia. App: La vibración con el resultado y el anuncio del estado, porque el cambio de color no se ve bajo el dedo.
- **Solo en la web.** Web: «Ver» navega con `onNavigate` y el chat sigue abierto al lado. App: No existe en la app: no hay columna al lado, así que «Ver» cierra el chat y navega.

## Diferencias con la matriz

Ninguna en clase (igual), ola (H) ni esfuerzo (M).

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Las advertencias van en un bloque propio sobre los botones.
- Si deshacer falla, vibra con error y dice que no se deshizo.

## Dudas abiertas

- Una acción que no se deshace, ¿lleva el estilo destructivo en «Aplicar»? Recomiendo que sí, sin alerta extra.
- En la web, ¿se lee también «antes» y «ahora» al lector? Hoy lo tachado se lee como texto suelto.
