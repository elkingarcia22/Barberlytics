# Vaho en móvil · estado

Investigación: `docs/MOVIL_INVESTIGACION.md` · Plan: `docs/MOVIL_PLAN.md` ·
Matriz: `docs/movil/MATRIZ.md` (`npm run movil:matriz`) · App: `apps/mobile`.

## Fase 0 · Preparar el terreno — hecha el 21 dic 2026, con un pendiente

| Qué | Estado |
|---|---|
| App de Expo en `apps/mobile` (Expo Router, dos pestañas nativas, claro y oscuro) | ✅ |
| Compila para iOS y Android (`npm run export:check`) y `expo-doctor` 20/20 | ✅ |
| La web intacta: carpeta aparte, sin workspaces; el lint de la raíz la ignora | ✅ |
| Node 22 instalado con nvm al lado del 20 (Expo 58 pide Node ≥ 22.13); la web sigue en 20 | ✅ |
| **Xcode y Android Studio** para simulador y emulador | ⏳ los instalas tú (ver abajo) |

### Versiones fijadas

| Paquete | Versión |
|---|---|
| Expo SDK | 58 (`expo` ~58.1.4) |
| React Native | 0.88.2 (nueva arquitectura, la única desde 0.82) |
| React | 19.3.0 |
| Expo Router (con Native Tabs) | ~58.1.1 |
| Expo UI (SwiftUI / Jetpack Compose) | ~58.2.0 |
| Reanimated | 4.7.1 (con react-native-worklets 0.13.3) |
| Gesture Handler | ~3.3.0 |
| TypeScript | ~6.0.3 |

NativeWind (4.2.x, sobre Tailwind 3), rn-primitives y Hugeicons para React Native entran en la fase 2,
cuando llegue el tema de Vaho; se instalan con `npx expo install` para que cuadren con el SDK.

### Lo que falta para ver la app

Hay tres caminos; el primero no pide nada más que el teléfono:

1. **En tu teléfono, ya:** instalar Expo Go y, en `apps/mobile`, `nvm use && npx expo start`; escanear
   el QR. Expo Go solo sirve mientras la app use módulos que trae dentro (hoy es así). Más adelante
   hará falta una *development build*.
2. **Simulador de iPhone:** instalar Xcode desde la App Store (~15 GB), abrirlo una vez para aceptar
   la licencia y que instale los simuladores, y `sudo xcode-select -s /Applications/Xcode.app`.
   Luego `npx expo run:ios`.
3. **Emulador de Android:** instalar Android Studio, crear un dispositivo virtual (Pixel reciente) y
   poner `ANDROID_HOME` en el perfil. Luego `npx expo run:android`.

Sin los dos simuladores no se puede cerrar ninguna pieza de la fase 4 (la lista de «terminada» pide
probar en iOS y Android). Se necesitan antes de la ola A.

## Fase 1 · Matriz de paridad — primera pasada hecha, falta tu revisión

`docs/movil/MATRIZ.md`: las 256 piezas con clase, ola, esfuerzo y qué app las pide, más 15 piezas
nuevas solo de móvil. **Antes de seguir, revisa sobre todo:**

1. **Las 41 «solo web».** Si alguna la necesitas en el teléfono, pasa a otra clase.
2. **La columna de apps.** Está hecha sin saber qué app va primero: por eso el barbero aparece casi
   en todo. Cuando elijas la primera app, se afina y salen las piezas que de verdad hacen falta antes.
3. **Las 15 nuevas** (hoja inferior, deslizar fila, Face ID, widgets…): ¿falta alguna?

Para cambiar una pieza: se edita su fila en `scripts/lib/movilClasificacion.mjs` y
`npm run movil:matriz`. Si nace un componente nuevo en el catálogo, el script falla hasta que se
clasifica.
