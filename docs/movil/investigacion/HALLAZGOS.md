# Hallazgos de la investigación por pieza

Lo que cada lote propone cambiar en la matriz y lo que queda por decidir. El detalle vive en `docs/movil/piezas/<id>.md`.

## lote02 (barra de acciones)
- `drawer-action-rail`: la matriz dice «se transforma»; en realidad se absorbe en `keyboard-footer`. Sin usos: retirarla también de la web.
- `rail-overflow-menu`: la matriz dice «nativa»; se absorbe en `Menu`, no pide trabajo propio.
- `confirm-action-popover`: se absorbe en alerta y hoja de acciones, de acuerdo. Sin usos: retirarla de la web.
- `ai-agent-drawer`: solo web, de acuerdo. Retirarla con línea en `RETIRED`.
- `action-fab`: confirmado. En la app solo es el botón de crear de Android (FAB extendido que se encoge al bajar), sin menú.
- Sin confirmar en página abierta: alto de 64 dp de la barra flotante de Material 3, 270 pt de la alerta de iOS, 280 dp del diálogo de Android, asa de 36 × 5 pt.
- Por decidir: crear arriba en iOS y abajo en Android; selección en barra fija abajo en la web pequeña; `gender` en el título de selección; retirar las tres piezas sin uso.

## lote04 (chat, IA y marca)
- `chip`: la matriz dice «igual», pero la nativa ya quitó `removable`, `tone` y `size`: es «se transforma». Quitar va en `Tag`, como los chips de entrada de Material.
- `chat-screen`: confirmado lo de la ola H; `chat-panel` se absorbe. La web pasa a pantalla completa bajo 768 px; debería ser bajo 1024.
- `barber-glyph`: confirmado en SVG, no Skia.
- Por revisar: el botón de quitar del chip web dice «Remove {label}» en inglés (pasar a `i18n`); versión de `expo-speech-recognition` para SDK 58.

## lote05 (atmósfera)
- `marquee`, web chica: `WEB_COMPACTA` dice «Igual», pero sin puntero no se puede pausar (WCAG 2.2.2). Con `(hover: none)` debe mostrar la lista fija.
- `foil` y `hair-canvas`: también se usan en `LoginPage.tsx`, no solo en la landing. La app pone la palabra en el primario y `Halo` con `Grain` quietos.
- `enter`: 300 ms en la app frente a 500 ms en la web (Material 250–350, Atlassian 150–400).
- `halo` y `grain`: se apagan también con el texto de alto contraste de Android.
- Por revisar: `FadeInUp` de Reanimated entra desde arriba; `Enter` puede necesitar un `Keyframe` propio. Rendimiento de 32 hebras SVG en Android de gama baja.

## lote03 (IA y chat)
- `ai-loader`: de «se transforma» a «se absorbe» en `ai-analyzing-state` (una forma de indicador por tipo de espera, como Material).
- `chat-panel`: «se absorbe» en `chat-screen`; en la web el corte debería ser 1023 px, no 768.
- Fallos de la web (sin arreglar):
  1. `AIButton` lleva `overflow-hidden` y recorta el `::after` de 44 px: `xs` y `sm` se tocan en 28 y 32 px.
  2. El botón de enviar de `ChatComposer` es un `<button>` de 36 px sin `data-slot="button"`: no gana los 44 px con dedo.
  3. `ChatQuestionCard` simple se anuncia como «Pulsa el número de la opción» en vez de nombrar la pregunta.
  4. El tooltip de `AiGeneratedBadge` no sale con teclado: el `span` no recibe foco.
  5. `AIInsightCard` tiene textos de tipo y confianza fuera de `i18n`.
- Decididas sin fuente: `AIButton` `xs`/`sm` a 36 pt, orbe del badge a 16 pt, anuncios de `ai-analyzing-state` cada 3 s.
