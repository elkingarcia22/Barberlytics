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
npx expo start          # servidor; abre en el teléfono con una development build o en simulador
npm run typecheck       # tsc --noEmit
npm run export:check    # empaqueta para iOS y Android sin simulador: si compila, el JS está bien
npx expo-doctor         # dependencias y configuración
```

## Expo cambia en cada SDK

No te fíes de lo que recuerdas de Expo: lee la versión de `expo` en `package.json` y la doc de esa
versión (`https://docs.expo.dev/versions/v<major>.0.0/`) o https://docs.expo.dev/llms.txt. Expo UI y
Native Tabs cambiaron de import entre SDK 54 y 58. Ante la duda, mira los tipos en `node_modules`.

## Reglas

- Rutas en `src/app/` (Expo Router); lo demás fuera de `src/app/`.
- `ios/` y `android/` no se crean ni se editan a mano: se generan (`app.json` y config plugins).
- Lo que tiene código nativo necesita una development build (`npx expo run:ios|android` o EAS).
- `src/theme/provisional.ts` es de la fase 0 y desaparece en la fase 2: no sumes colores ahí.
