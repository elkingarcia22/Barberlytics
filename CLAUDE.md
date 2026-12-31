# CLAUDE.md

Lee primero `AGENTS.md`: ahí están las reglas (qué librería, qué iconos, qué colores, qué no se
toca y cómo se entrega). Este archivo añade el mapa del repo, las trampas conocidas y cómo cerrar
un trabajo.

## Comandos

```bash
npm ci --legacy-peer-deps   # instalar (react 19 + radix-ui único; sin el flag falla)
npm run dev                 # app + doc en http://localhost:5173 (login: celular 3001234567, código 246810)
npm run dev:main            # lo mismo, pero trae `main` de GitHub cada 30 s (es el que usa el 5195)
npm run serve:built         # main compilado, como lo ve un usuario (es el que usa el 5194)
npm run check               # reglas del sistema de diseño (scripts/check-design-system.mjs)
npm run verify              # lint + type-check + test + build
npm run catalog             # regenera el catálogo de componentes en ai-tools/ desde el registry
npm run docs:index          # regenera el índice del buscador de la doc (lo corre también `catalog`)
npm run codemap             # regenera ai-tools/CODEMAP.md (rutas, endpoints, exports) desde src/
npm run mcp                 # servidor MCP de Vaho (lo arranca la IA de otro proyecto, no tú)
npm run e2e                 # Playwright (antes: npm run e2e:install)
npm run build:embedded      # Vaho para otra app (docs/INTEGRACION.md); luego npm run e2e:embedded
npm run estado              # qué copias (worktrees) tienen trabajo que main no tiene
npm run movil:matriz        # regenera docs/movil/MATRIZ.md (Vaho en móvil) desde el catálogo
```

En la app de escritorio el dev server se levanta con `.claude/launch.json`. **`thema-dev` (5195) sirve
siempre `main` desde la carpeta principal del repo**, no la copia de la sesión: es «lo último».
Corre con `npm run dev:main` (`scripts/dev-main.mjs`): cada 30 s trae `main` de GitHub y Vite recarga
solo, así lo que otra sesión sube se ve sin hacer `git pull`. Solo avanza hacia adelante: si la carpeta
está en otra rama, tiene commits sin subir o cambios sin guardar que chocarían, no toca nada y lo
avisa en la consola. Para ver
tu copia antes de fusionar usa `thema-dev-2` (5196).
**`thema-rapido` (5194) es `main` compilado** (`scripts/serve-built.mjs`): trae `main` igual que el 5195,
recompila en ~10 s cuando cambia y sirve la versión nueva al terminar. Es el que dice cuán rápida es
la app de verdad; el 5195 es ~1,5 veces más lento porque sirve el código sin compilar. En `npm run dev`
el backend simulado responde en 30 ms; las pruebas y lo compilado conservan la espera de red declarada
(150–300 ms). `VITE_MOCK_LATENCY_MS` la ajusta (`src/mocks/latency.ts`).
Para el centro de ayuda en local: `ayuda-contenido` (sirve el `dist/` del repo vecino en 8787) y
`thema-help` (la app en 5198 apuntando a él); `thema-shots` (5197) es el que usan las capturas.

## Mapa del repo

- `src/styles/tokens.css` — tokens: color, radio, espaciado, sombras, **motion, capas (z), anchos**.
- `src/styles/globals.css` — mapa semántico shadcn (`--primary`, `--muted`…), `.dark`, utilidades de motion.
- `src/styles/atmosphere.css` — la capa de marca (cabello, poste, tijeras, grano, halo, reveal); sus
  componentes viven en `src/components/atmosphere/` y su doc en `/docs#/group/atmosphere`.
- `src/themes/` — 10 presets + «Personalizado» (`customTheme.ts`), `buildTokens.ts`, `ThemeProvider`, `ThemeSelector`.
- `src/components/ui/` — primitivos shadcn/Radix; `src/components/<familia>/` — piezas del producto
  (forms, selection, navigation, overlays, feedback, data-display, date, upload, charts, ai,
  ai-interaction, action-rail, app-shell, layout, media, utility, typography, filters, search).
- `src/icons/` — `iconRegistry.ts` (concepto → Hugeicons) y `ThemaIcon`.
- `src/help/` — el **centro de ayuda** (`/ayuda`): lee el contenido publicado por el repo
  `centro-de-ayuda` (GitHub Pages; en local `VITE_HELP_BASE_URL`), lo renderiza con Vaho
  (`markdown/HelpMarkdown.tsx`), el cajón contextual del botón «Ayuda» (`HelpDrawer.tsx`) y la
  búsqueda (`src/lib/help/search.ts`). Plan y arquitectura en `docs/HELP_CENTER_PLAN.md`.
- `src/docs/` — la doc: `registry/<grupo>/<componente>.tsx` (`defineEntry`), `pages/` (fundamentos),
  `pages/guides/` (Empezar y Patrones), `router.ts` (hash), `docsNavigation.ts`, `docsSearchIndex.ts`.
  La doc monta el `AdminShell` real; no tiene shell propio.
- `src/app/` — router, providers, layout, páginas de error. `src/features/` — auth, users, dashboard.
- `src/app/search/` — el buscador de la cabecera (⌘K): pantallas, clientes, equipo, catálogo y ajustes según el rol,
  sobre `src/lib/search/textSearch.ts`. Si algo no se encuentra con su nombre corriente, súmalo en `searchWords.ts`.
- `src/lib/api/` (cliente, `ApiError`), `src/lib/query/` (`QueryBoundary`, `queryClient`).
- `src/mocks/` — MSW; implementa `docs/API_CONTRACT.md`.
- `ai-tools/` — catálogo generado: `CATALOG.md` (índice, lo único que se lee entero),
  `components/<id>.md` (ficha por componente) y `catalog.json` (para scripts). `CODEMAP.md` es el
  mapa del código de producto: rutas, endpoints simulados y, por archivo, qué exporta y qué usa.
  **Antes de buscar con grep dónde vive algo de `src/app`, `features`, `lib`, `mocks`, `i18n` o
  `themes`, lee `CODEMAP.md`.** `.claude/skills/` — procedimientos. `scripts/` — check y catálogo.
- `apps/mobile/` — **Vaho en iOS y Android** (Expo, React Native). Va aparte de la web: su propio
  `package.json`, Node 22 (`.nvmrc`), lee su `AGENTS.md`. Plan en `docs/MOVIL_PLAN.md`, estado en
  `docs/movil/README.md`, clasificación de cada pieza en `scripts/lib/movilClasificacion.mjs`.
- `docs/` — ARCHITECTURE, API_CONTRACT, THEMING, DEPLOYMENT, DESIGN y las decisiones de cada fase.

## Documentar un componente

`src/docs/registry/<grupo>/<id>.tsx` exporta `xxxEntry = defineEntry({ id, name, group, description,
importPath, sourcePath, status, tags, playground?, examples, props, choose, guidelines, related })` y se suma
al `index.ts` del grupo. La ficha abre con la pieza viva (el `playground` o, sin él, el primer ejemplo). La `anatomy` se recorre: al elegir la marca N se destaca esa parte y el resto se atenúa (`components/AnatomyStage.tsx`); si la pieza no pinta sus números, marca cada parte con `data-anatomy-part="N"` o da un selector en `anatomy.parts`. `recipes` es «Con datos
reales»: guardar, esperar y deshacer si falla (demos en `registry/recipes/`). Las props se separan por subpieza
(`KanbanItem.title`) o, en las tablas de 15 o más, por `registry/propSections.ts`. `choose` dice cuál elegir: `when` (cuándo es esta), `instead` (la
necesidad y el id de la pieza que la resuelve) y `pitfalls` (lo que sorprende). Lo de «no es esta, es
aquella» va ahí, no en `guidelines.dont`. Es obligatorio en todas las
fichas. `registryProps.test.ts` compara las props contadas con los tipos: una prop nueva sin contar falla. Un grupo nuevo se declara en `registry/types.ts` (`DocGroupId` +
`DOC_GROUPS`), en `registry/index.ts` y en `docsNavigation.ts` (`GROUP_ICONS`). Luego `npm run catalog`.
Las páginas de guía viven en `docs/guidePages.ts` + `pages/guides/`.

**Dónde está cada componente** (`platformOf` en `src/docs/componentFilter.ts`) sale en el menú con el icono del filtro:
celular «Solo app», pantalla «Solo web», y los dos juntos «App y web». Todos salen solo al pasar por la fila. Escrito cortaba los nombres.

**El buscador de la doc** (`src/docs/search/`; en el Inicio, `GlobalSearch variant="inline"`) lee hasta el último párrafo: las fichas y las notas de móvil
salen de sus datos; el texto de las páginas, de `pageSections.json` (`npm run docs:index`; una prueba falla si
está viejo). Cuando una búsqueda razonable no encuentra algo, suma el sinónimo o el nombre corriente en
`concepts.ts` (`PIECE_NAMES` y `PAGE_NAMES` dicen qué sale primero); el código y los ejemplos de lo que no va solo se
encuentran pegados tal cual (`verbatim`); `answers.ts` es solo para respuestas repartidas entre varias páginas. **Las preguntas** («cómo hago», «cómo
importo», «cuál uso», «reglas de», «qué es») se entienden en `asks.ts`; si nombran una pieza, `pieceAnswers.ts` arma la
respuesta con su ficha, y lo que pregunta quien no conoce nada está escrito en `firstAnswers.ts`: ahí va una pregunta nueva, con su inglés en `englishAnswers.ts`. Lo que Vaho no tiene se dice
en `missing.ts` (al crear la pieza, se quita), y las clases, tokens y colores pegados se leen en `codeWords.ts`.
Lo que no tuvo respuesta va a una hoja de Google (`docs/PREGUNTAS_BUSCADOR.md`). El motor es genérico y
vive en `src/lib/search/textSearch.ts`.
**Lo de móvil** de un fundamento o una guía va en `src/docs/mobileNotes/` y sale solo como sección «En
móvil»: cada nota enseña la pieza viva en la web y en la app (`piece` + `scene`) o, si habla de una medida o un
movimiento, una escena propia (`stage`, en `mobileNotes/stages/`); los gestos, en `#/foundations/gestures`; los patrones para pasar una pantalla de la web al teléfono, en `#/guides/movil`. Una sección se enlaza con `#/foundations/<id>/<sección>`.

**Un cambio se anota en el `visual.history` de la ficha** (`{ date: "18 dic 2026", title, body }`); si obliga a
tocar el código que ya usaba la pieza, lleva `breaking: "qué hacer"`. Al retirar una pieza, suma una línea a
`RETIRED` en `src/docs/changes/changes.ts`. De ahí salen la página «Cambios», `ai-tools/CAMBIOS.md` y el MCP.

**Vaho hacia fuera.** `npm run build` publica `/llms.txt`, `/vaho/cambios.md` y `/vaho/components/<id>.md` desde
`ai-tools/` (`scripts/lib/vahoPublic.mjs`; `CODEMAP.md` no se publica). Desde otro proyecto, el servidor MCP
(`scripts/mcp-server.mjs`) da `buscar_piezas`, `ver_ficha`, `revisar_codigo`, `ver_cambios` y `revisar_texto`
(la voz, en español o en inglés: `scripts/lib/voice.mjs`):
`claude mcp add vaho -- node "<ruta del repo>/scripts/mcp-server.mjs"`.

## Orientarse en el código

Tres niveles, del más barato al más caro; sube solo si el anterior no basta:

1. `ai-tools/CODEMAP.md` — dónde vive algo (rutas, endpoints, qué exporta cada archivo). Va en el repo.
2. **CodeGraph** (`codegraph_explore`, opcional: cada quien corre `codegraph install -t claude -l global -y`
   una vez y `codegraph init` en su checkout; el índice `.codegraph/` es local y está en `.gitignore`).
   Úsalo antes de editar un símbolo: devuelve su código, quién lo llama y el radio de impacto.
   Sin `.codegraph/`, sáltatelo y usa grep.
3. Leer o buscar archivos a mano, solo para lo que los dos anteriores no cubren.

## Trampas conocidas

- **Tailwind es v3** aunque muchos componentes usan sintaxis v4 (`data-open:`, `in-data-[…]`). Las
  variantes `data-open`/`data-closed` están declaradas a mano en `tailwind.config.js`; una clave
  nueva del tema no llega a un dev server ya arrancado: reinícialo. `npm run check` falla con
  `clase-sin-efecto` si una clase no genera nada (`rounded-xl!`, `in-data-[…]`, `shadow-xs`).
- **`radix-ui` es un paquete único**: `import { Dialog as DialogPrimitive } from "radix-ui"`, no
  `@radix-ui/react-dialog`.
- **Motion es `framer-motion`**, no `motion`. Reduced motion se respeta con `motion-reduce:` y en
  `globals.css`.
- **Dos StatusBadge**: `src/components/status-badge.tsx` (animado, legacy) y
  `data-display/StatusBadge.tsx`. Usa el segundo salvo que necesites la animación.
- **Sesión en e2e**: el dev server de Playwright corre en 5197 con `VITE_USE_MOCKS=true`; el
  helper de login está en `e2e/helpers.ts`.
- **Cobertura**: Vitest solo cuenta `src/lib`, `src/features`, `src/themes`, `src/app`. Los
  componentes se prueban con Testing Library junto al archivo y con e2e.
- **El catálogo caduca**: `npm run check` compara la huella del registro, los iconos y los tokens
  con la de `ai-tools/catalog.json` y falla con `catalogo-viejo` si no coinciden. Se arregla con
  `npm run catalog`, nunca editando `ai-tools/` a mano. Lo mismo el mapa: `mapa-viejo` se arregla
  con `npm run codemap`.
- **`npm run check` compara contra `main`** para detectar archivos protegidos tocados; sin `main`
  local solo mira el árbol de trabajo. Es estricto (error) en `src/features`, `src/app`, `src/lib`
  y `src/mocks`, y avisa (deuda heredada) en el resto de `src/`; `--strict` sube todo a error.
- **El ancho de la página es del marco**: `AdminShell` aplica `config.contentWidth`
  (`narrow` 720 · `normal` 1140 · `wide` 1600 · `full`). Antes era un `max-w-7xl` fijo. Una
  pantalla que escriba su propio `max-w-` de página falla el check.

## Pruebas: una tanda a la vez

Las tandas de más de 25 archivos hacen fila en todo el computador, aunque salgan de copias distintas
(`scripts/vitest-turn.mjs`): si otra está corriendo, Vitest lo dice y espera. Por eso:

- **Mientras trabajas, prueba solo lo que cambiaste**: `npx vitest run <archivo> <archivo>`. Pasa sin esperar.
- **Todo completo, una vez, al cerrar**: `npx vitest run --maxWorkers=4` o `npm run verify`. En segundo
  plano, porque puede esperar su turno.
- **No la partas con `--shard` ni lances otra** mientras espera: las partes hacen fila una detrás de otra.

## Cómo cerrar un trabajo

**`main` es la única fuente de verdad.** Cada sesión trabaja en su propia copia (worktree, en
`.claude/worktrees/`) que nace de `main`; lo que no llega a `main` no lo ve la siguiente sesión ni el
5195. El 2026-10-05 dos sesiones dejaron su trabajo sin commit en dos copias y ningún localhost tenía
todo. Por eso:

1. `npm run check` y `npm run verify` en verde. Si tocaste el registry, `npm run catalog`; si
   cambiaste rutas, exports o endpoints, `npm run codemap`.
2. Revisa la pantalla en claro y oscuro y a 375px (`resize_window` en el navegador integrado).
3. Commit con conventional commits en la rama de la sesión.
4. **Fusiona en `main`** (`git -C <carpeta principal> merge --ff-only <rama>`; si no es fast-forward,
   trae `main` a tu rama, resuelve y repite). Con eso ya se ve en el 5195.
   **El push va agrupado**, no uno por commit: `git push origin main` al cerrar el bloque de trabajo o
   cuando el usuario lo pida. **No hay CI y no se añade** (`.github/workflows`): en diciembre de 2026 se
   gastó el cupo de cómputo de la organización corriendo en cada subida. Todo se prueba en local.
5. Si cambiaste una regla o una pieza general, actualiza la página de la doc que la cuenta
   (`pages/guides/*` o `pages/*`) en el mismo cambio.

`npm run estado` lista las copias con trabajo que `main` no tiene (`-- --detalle` dice qué archivos).
Dos hooks lo vigilan (`.claude/settings.json`): al abrir sesión avisa de trabajo pendiente en otras
copias, y al terminar no deja cerrar con cambios sin commit sin decirlo. No escribas en la copia de
otra sesión; si hace falta algo de allí, pídeselo al usuario.
