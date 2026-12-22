# CommentsToggle en móvil

## Pieza web actual

`src/components/comments/CommentsToggle.tsx`. Botón de cabecera `sm` de 28 px (o `icon-sm` de 28 × 28
con `iconOnly`) con el icono «chat», el texto desde `md` y una cuenta de 16 px con los hilos sin leer.
Queda presionado (`aria-pressed`, variante `secondary`) mientras el panel está abierto.

No hay versión nativa: la matriz la deja **solo web**.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- Pocas acciones en la barra para no amontonarla; las menos importantes van al menú «Más».

### Material 3 · Badges (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BadgeDrawable.md>
- La cuenta va pegada al icono y se anuncia con su `contentDescription`.

### Polaris · Badge
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/badge.mdx>
- Lo que se dice con color o icono lleva un texto oculto para el lector.

## Decisión para Vaho

**Solo web.** La cabecera del teléfono no tiene sitio para la revisión. En su lugar, la fila
«Contar algo» de «Más», que abre la hoja de opinión.

- **Medidas.** Web: 28 px de alto, letra de 13 y cuenta de 16. App: fila de 56 pt en «Más», letra de 17
  y toda la fila se toca.
- **Al tocar.** Web: clic abre y cierra el panel. App: un toque abre la hoja y deslizar abajo la cierra.
- **Estados.** Web: cerrado, presionado y con hilos sin leer. App: la fila no tiene presionado ni cuenta:
  la opinión no tiene hilos que leer.
- **Disposición.** Web: en la cabecera, junto a las otras acciones. App: en la lista de «Más», con las
  demás filas de cuenta y ayuda.
- **Lector.** Web: «Comentarios», `aria-pressed` y la cuenta con su `aria-label`. App: «Contar algo,
  botón».
- **Solo en la app.** La fila vive en «Más», que es donde el teléfono junta lo que no es diario.
- **Solo en la web.** El botón presionado, la cuenta de sin leer e `iconOnly`.

## Diferencias con la matriz

Ninguna. Ojo: `WEB_COMPACTA` dice «Igual (revisión interna)». Es así hoy: bajo 1024 px se queda en la
cabecera.

## Dudas abiertas

- ¿Hace falta que «Más» marque cuando el equipo tiene hilos sin leer en la web? Hoy no lo pide nadie.
