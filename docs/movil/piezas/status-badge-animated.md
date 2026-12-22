# StatusBadge animado en móvil

## Pieza web actual

`src/components/status-badge.tsx`. Chip de estado de 20 px de alto, `rounded-full`, letra de 11
seminegrita e icono de 12. Cinco estados (`pending`, `failed`, `success`, `neutral`, `info`). Al
cambiar, el icono entra con un resorte de `framer-motion` (rigidez 300, amortiguación 20) y el texto
se desliza 4 px. En `pending` el icono gira cada 1,5 s. No tiene ningún uso en `src/features` ni en
`src/app`: solo se exporta desde `src/index.ts`.

## Cómo lo resuelven otros

### Apple HIG · Progress indicators
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- Un indicador que no se mueve parece colgado: mientras dura, que siga moviéndose.
- Si el proceso se para, explica qué pasó y qué hacer.

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- La animación de respuesta, breve y precisa. El movimiento es opcional: no puede ser la única forma de
  decir algo; se suma háptico o sonido.

### Polaris · Badge
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/badge.mdx>
- Badges de progreso: incompleto, parcial y completo. El estado lo dice el texto, no solo el tono.

### React Native · Accessibility
<https://reactnative.dev/docs/accessibility>
- `accessibilityLiveRegion="polite"` hace que TalkBack lea el texto cuando cambia.

## Decisión para Vaho

No hace falta una pieza aparte en la app. Si una pantalla pide un estado en vivo (una importación, un
envío), el `StatusBadge` nativo suma `live`: transición y anuncio.

- **Medidas.** Las del `StatusBadge` nativo: letra de 13 sobre 16, `px-2.5 py-1`, unos 24 pt de alto,
  icono `xs`. No se toca; con `hint`, `hitSlop` de 10.
- **Al tocar.** No se toca. Con `hint`, tocar abre el aviso del sistema, como hoy.
- **Estados.** Los mismos cinco. `pending` gira con Reanimated; con «Reducir movimiento» queda quieto y
  el cambio es directo.
- **Disposición.** En la fila o la cabecera que sigue un proceso, alineado al inicio.
- **Lector.** El cambio se anuncia: región viva educada en Android y anuncio de VoiceOver en iOS.
- **Solo en la app.** El anuncio y, al llegar a `success` o `failed`, el háptico de resultado si la
  pantalla lo pide.
- **Solo en la web.** `layout="position"` y el texto que entra deslizando.

## Diferencias con la matriz

La matriz dice «igual», ola B, S. Propongo «se absorbe en `status-badge`» con una prop `live`: tiene cero
usos y dos chips con los mismos tonos ya confunden en la web.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- No hay pieza aparte: `StatusBadge` suma `live` (fundido y anuncio) y `busy` (el indicador del sistema).
- El estado se remonta con `key`, así que no hay animación de salida.

## Dudas abiertas

- ¿Se retira la pieza de la web? Cero usos y `framer-motion` solo para un chip.
- Los números del resorte (300 y 20) vienen de la web; no los probé en un teléfono.
