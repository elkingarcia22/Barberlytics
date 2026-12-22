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
