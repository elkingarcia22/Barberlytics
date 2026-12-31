# apps/mobile — Vaho en iOS y Android

La app de Expo (React Native) de Vaho. Plan: `docs/MOVIL_PLAN.md`; matriz de piezas:
`docs/movil/MATRIZ.md`; estado de la fase: `docs/movil/README.md`. Las reglas de Vaho
(`AGENTS.md` de la raíz) valen aquí: tokens y no valores sueltos, iconos del registro, la voz de
`ai-tools/VOZ.md`.

## Esta carpeta va aparte de la web

- Tiene su propio `package.json` y `package-lock.json`. **No** es un workspace de npm de la raíz:
  `npm ci` de la web no la toca y el lint de la raíz la ignora (`eslint.config.js`).
- Usa **Node 22** (`.nvmrc`); la web sigue en Node 20. `nvm use` dentro de esta carpeta.
- Instalar: `npm ci`. Añadir paquetes: `npx expo install <paquete>` (elige la versión del SDK), nunca
  `npm install` a secas.

## Comandos

```bash
nvm use                 # Node 22
npm ci
npm run api             # el backend de demo de la web, para entrar y ver datos (déjalo corriendo aparte)
npx expo start          # servidor; abre en el teléfono con una development build o en simulador
npm run typecheck       # tsc --noEmit
npm run lint            # ESLint con las reglas de Expo y de React; ni un aviso
npm run check:compiler  # que el React Compiler optimice todas las piezas
npm run export:check    # empaqueta para iOS y Android sin simulador: si compila, el JS está bien
npm test                # piezas con lógica, cada una como iOS y como Android (Jest)
npm run e2e             # gestos con el dedo en Expo para web (Playwright de la raíz)
npm run verify          # tipos, ESLint, compilador, lo compartido, pruebas y empaquetado: antes de subir
npx expo-doctor         # dependencias y configuración
```

## Pruebas

- Solo en local; el repo no tiene CI ni se le añade.
- Una pieza con lógica (selección, búsqueda, errores, cálculo) lleva su `*.test.tsx` al lado. Se pinta con
  `renderVaho` (`src/test/render.tsx`), que pone el tema, los gestos, el área segura y las hojas.
- `render` y `fireEvent` se esperan con `await` (Testing Library 14).
- Un gesto se prueba en `e2e/`: el doble de Reanimated no mueve nada.
- Lo que ninguna de las dos ve (hojas del sistema, teclado, háptico, lector) se mira en el teléfono.

## Expo cambia en cada SDK

No te fíes de lo que recuerdas de Expo: lee la versión de `expo` en `package.json` y la doc de esa
versión (`https://docs.expo.dev/versions/v<major>.0.0/`) o https://docs.expo.dev/llms.txt. Expo UI y
Native Tabs cambiaron de import entre SDK 54 y 58. Ante la duda, mira los tipos en `node_modules`.

## Antes de construir una pieza

Las reglas de experiencia son `docs/movil/REGLAS.md`: mandan sobre las olas y las fichas de `piezas/`.

Lee su investigación, `docs/movil/piezas/<id>.md`: cómo la resuelven Apple, Material y otros sistemas, qué se
decidió para Vaho y qué quedó en duda. No sale en la ficha de la doc; es la guía de este paso. El orden
completo está en la skill `construir-pieza-movil` (`.claude/skills/construir-pieza-movil/SKILL.md`).

## Reglas

- Rutas en `src/app/` (Expo Router); lo demás fuera de `src/app/`.
- `ios/` y `android/` no se crean ni se editan a mano: se generan (`app.json` y config plugins).
- Lo que tiene código nativo necesita una development build (`npx expo run:ios|android` o EAS).
- Colores, radios y espacios salen de `src/vaho/theme` (los mismos `buildTokens` de la web); nada suelto.

## Sesión y datos

- Se entra con las cuentas de demo de la web (celular 3001234567, código 246810) y `npm run api` encendido.
- **Pedir datos:** un hook en `src/data/` con `useQuery` y `api` (`src/data/api.ts`), con el esquema Zod de la web si se
  puede compartir (`src/mobile-shared.json`). `customers.ts` es el ejemplo. No importes `@/lib/api`: lee `import.meta`.
- **La clave lleva `scopeKey`** de `useSession`, y `enabled` espera a `status === "authenticated"`. Sin eso, un rol
  leería la caché de otro, o una pieza de la doc llamaría al servidor.
- Una pantalla con datos de la barbería va dentro de `Stack.Protected` en `src/app/_layout.tsx`.
- En `e2e/`, `signIn` abre la app con la sesión puesta; el servidor de demo lo levanta Playwright.

## Español e inglés

El código se escribe en español y al compilar se traduce: `scripts/spanish-text.cjs` (Babel) envuelve cada texto en
`s("…")` y `src/l10n/en.json` guarda su inglés. La app sale en inglés si el teléfono está en inglés; si no, en español.

- **Escribe el texto y ya**: no importes nada. Luego `npm run check:l10n -- --write` apunta los nuevos con el inglés vacío;
  escríbelo con la voz inglesa de Vaho. `npm run check:l10n` falla si falta alguno, sobra o no coinciden los huecos.
- El hueco toma el nombre de lo que pone: `${money(row.total)}` es `{total}`. No partas una frase con `+`.
- **Una palabra suelta en minúscula no se envuelve**, porque suele ser un valor. Si se lee, súmala a `WORDS` del plugin.
- Fechas, horas y cifras: `DATE_PATTERNS`, `DATE_FNS` y `DATE_LOCALE` de `src/vaho/date/dateText.ts`. No escribas «es-CO».
- Lo que ya tiene texto en la web va por su clave, con `t()` de `src/i18n.ts`.
- Los permisos de iOS están en `locales/es.json` y `locales/en.json`. Las demos de la doc y los widgets siguen en español.

## La pieza en la ficha de la doc

La pestaña «Móvil» de cada ficha enseña la pieza de esta app, viva, no una copia. Sale de `public/vaho-app`:
las demos de `src/demos/` compiladas para la web con `npm run docs:export` (medio minuto, Node 22).

- **Córrelo al cambiar una pieza, su demo o un token, y sube la carpeta.** No se edita a mano.
- Toda pieza construida tiene su demo en `src/demos/` (`demos.test.ts`) y sale compilada (`nativePreview.test.ts`, en la web).
- **Los dos lados cuentan lo mismo**: la escena lleva los datos de su muestra web (personas, precios en pesos, opciones, valor
  elegido) y la misma foto, desde `src/demos/photos.ts`. Cambia la forma, no el dato. Y responde al toque: `Live` guarda el valor.
- **Tipos, Casos y Estados** también enseñan la pieza real: una escena por muestra en `src/demos/scenes/<familia>.tsx`,
  con el mismo id que en la ficha web. Si en la app no existe, `{ skip: "por qué" }`; si solo existe aquí, lleva `label`.
  `nativeScenes.test.ts` (en la web) falla si falta una y `scenes.test.tsx` las pinta todas. El índice
  `src/docs/mobile/nativeScenes.json` lo escribe `npm run docs:export`: no se edita a mano.
- **Anatomía y Tamaños** van en `<familia>.parts.tsx`. La anatomía es una sola escena, `pieza`, con sus `parts`: qué dice la
  lista (`mark`) y dónde está (`at`: un texto que se lee, o `css:` y un selector; ` ^2` sube dos cajas). Si cambias un texto que
  una parte usa, su número desaparece de la ficha: `e2e/anatomy.spec.ts` lo avisa.
- **Código › Ejemplos** va en `<familia>.examples.tsx`, sección `ejemplos`: usos enteros, con el código que se copia. Si la
  ficha web es otra pieza en la app (`nativeDemoId`), sus ejemplos van en esa pieza, con los ids de la ficha.
- **Con datos reales** va en `recipes.tsx`, sección `datos`: guardar, esperar y deshacer, dentro de `RecipeStage` («Que falle»).
  La pieza recibe por prop la función que guarda; `source` es el componente que se copia y `points`, en qué fijarse. Los
  fallos se avisan con `toastError`. `recipes.test.tsx` y `e2e/recipes.spec.ts` prueban lo que pasa si el servidor dice que no.
- `Animated.View` y `Skeleton` no toman tamaño ni relleno por clase: usa `width`/`height` o una `View` por dentro.
- `src/embed/` une las dos: toma el tema de la doc y le dice cuánto mide la pieza. Fuera de la doc no hace nada.
- Los iconos se piden uno a uno (`babel.config.js`): importar la librería entera sumaba 7 MB.
