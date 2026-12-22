# Investigación móvil por pieza: instrucciones

Trabajas en el repo /Users/ub-col-pro-lf4/Documents/Thema Shadcn/.claude/worktrees/vaho-movil: Vaho, el sistema de diseño de Barberlytics (plataforma de barberías). Web en React/Tailwind/Radix (src/components); app nativa Expo/React Native (apps/mobile/src/vaho), una sola app para todos los roles; la web por debajo de 1024 px usa las soluciones de móvil. No uses git ni hagas commit. Solo creas o editas los archivos que se te asignan (tu lote y los docs/movil/piezas/<id>.md de tus piezas).

OBJETIVO: para cada pieza de tu lote, decidir con investigación cuál debe ser su versión móvil partiendo de la pieza WEB ACTUAL, y dejarlo en dos sitios. Modelo de calidad: src/docs/mobile/diffs/fichas/lote01.ts y docs/movil/piezas/attention-center.md (léelos primero).

1) INVESTIGA cada pieza, una por una:
   - Lee la pieza web (ficha en src/docs/registry/**/<id>.tsx → sourcePath) y, si existe, la nativa (src/docs/mobile/nativeImplementations.ts → sourcePath). Lee su fila en scripts/lib/movilClasificacion.mjs (y WEB_COMPACTA) y la investigación de su ola en docs/movil/olas/ola-<x>.md.
   - Busca en la web (WebSearch y WebFetch) cómo lo resuelven en móvil al menos: Apple Human Interface Guidelines, Material Design 3, y uno o dos sistemas más con versión móvil o guías táctiles (Polaris/Shopify, Atlassian, Ant Design Mobile, Fluent 2 iOS/Android, Carbon, Spectrum; Mobbin como evidencia de apps reales). Usa la página concreta del componente equivalente.
   - Saca la conclusión para Vaho: qué se conserva de la web, qué cambia y por qué. Si la decisión de la matriz es mala, dilo y propón la buena.

2) ESCRIBE docs/movil/piezas/<id>.md:
   # <Nombre> en móvil
   ## Pieza web actual — archivo y qué hace, con medidas reales (2–4 líneas).
   ## Cómo lo resuelven otros — una sección por sistema, con el enlace y lo que hace en móvil.
   ## Decisión para Vaho — la versión móvil, aspecto por aspecto (los siete de abajo).
   ## Diferencias con la matriz — si cambiarías su clase u ola, y por qué (o «Ninguna»).
   ## Dudas abiertas
   Español, tuteo, frases cortas.

3) ESCRIBE la ficha en tu lote: `export const SPECS_<LOTE>: PieceSpecs = { "<id>": { aspects: {...}, references: [...] }, ... }` (tipos en src/docs/mobile/diffs/spec.ts; el archivo ya existe vacío y ya está registrado: NO toques fichas/index.ts). Los SIETE aspectos son obligatorios y fijos para TODAS las piezas:
   - medidas: alto, ancho, letra, radio y área táctil (px en la web; pt/dp en la app). Toda pieza tiene medidas: da las del contenedor y de sus partes tocables.
   - tocar: puntero y teclado frente al dedo (clic, pulsar, mantener, deslizar, haptic).
   - estados: qué estados tiene cada una y cuáles no existen en la otra.
   - disposicion: cómo se acomoda en la pantalla (fila, apilada, hoja de abajo, pantalla propia, columnas).
   - lector: lector de pantalla (aria frente a accessibilityLabel/Role, anuncios).
   - soloApp: lo que solo tiene la app, y por qué.
   - soloWeb: lo que solo tiene la web, y por qué.
   Pieza aún sin construir en la app: la columna app dice lo DECIDIDO, en presente. Pieza solo web: dice qué usa la app en su lugar y por qué.
   references: 3 o más `{ system, how, url }` con enlaces https reales que abriste.

VOZ (scripts/lib/voice.mjs): español, tuteo, frases con punto final, 25 palabras como máximo por frase, código entre comillas invertidas. «Nada vacío»: nunca «—», «N/A», «Igual» ni «No aplica» solos; lo que no aplica lleva su motivo («No aplica: la pieza no se toca, solo informa.»). web y app no pueden decir exactamente lo mismo.

VERIFICA: `npx vitest run src/docs/mobile/diffs/spec.test.ts` y `npm run type-check`.
RESPONDE breve: ids hechos, decisiones de la matriz que cambiarías y lo que no pudiste confirmar.
