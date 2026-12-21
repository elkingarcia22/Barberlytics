# Ola B · Primitivos — investigación

21 dic 2026. Cubre las 33 piezas de la «Ola B · Primitivos» de `docs/movil/MATRIZ.md`: los 32
primitivos de la web (botones, texto, iconos, avisos, cargas, superficies, etiquetas) y `haptics`,
que es nueva. Sigue el protocolo de `docs/MOVIL_PLAN.md`, en versión corta para las piezas «igual».

Base que ya existe y se usa en todo el documento:

- Tema nativo: `apps/mobile/src/vaho/theme` (colores, radios, espacios, duraciones y curvas desde
  los mismos tokens de la web; `nativewindVars` hace que `bg-primary/10` funcione igual).
- Iconos: `apps/mobile/src/vaho/icons/ThemaIcon.tsx` (mismo registro, `@hugeicons/react-native`).
- Háptico: tokens en `src/lib/haptics/haptics.ts` (`success`, `warning`, `error`, `selection`,
  `tap`, `press`) y su ejecutor `apps/mobile/src/vaho/haptics/haptics.ts`.
- Letra: Inter en cuatro pesos (`fonts.ts`).

Cómo se contó el uso: archivos de `src/` fuera de `src/docs` y de pruebas que importan o pintan la
pieza. Los de `Text` y `Heading` son aproximados (≈) porque `<Text` también lo usan otras piezas.

**Lo que no pude verificar:** capturas de apps del sector (Fresha, Booksy, Square, Vagaro). No las
cito. Los referentes de abajo son solo los que leí en código o documentación. Las capturas quedan
para la ronda con teléfono.

---

## Decisiones de la ola

### 1. Tipografía y letra grande del sistema

**El problema.** iOS no agranda todos los estilos por igual. Con la letra más grande (AX5) el
cuerpo pasa de 17 a 53 pt (×3,1) y el título grande de 34 a 60 pt (×1,76). Los títulos crecen
menos que el cuerpo. React Native, en cambio, aplica **un solo multiplicador** a todo el texto: en
AX5 es 3,571 para cualquier tamaño. Un `Heading` 1 de 36 px llegaría a 128 px.

- Tablas de Apple: [HIG › Typography › Dynamic Type sizes](https://developer.apple.com/design/human-interface-guidelines/typography).
- Multiplicadores de RN: [`RCTAccessibilityManager.mm`](https://github.com/facebook/react-native/blob/main/packages/react-native/React/CoreModules/RCTAccessibilityManager.mm)
  (Large 1,0 · xxxLarge 1,353 · AX1 1,786 · AX3 2,643 · AX5 3,571).
- Android 14 agranda hasta 200 % con una curva no lineal ([FontScaleConverter](https://developer.android.com/reference/android/content/res/FontScaleConverter),
  [nota de Flutter](https://docs.flutter.dev/release/breaking-changes/android-14-nonlinear-text-scaling-migration)).
  No encontré pruebas de que RN use esa curva; hay que medirlo en el emulador.

**Decisión.** Toda la letra crece (`allowFontScaling` queda en `true`, el valor por defecto de
[RN Text](https://reactnative.dev/docs/text)). Cada nivel lleva un tope `maxFontSizeMultiplier`
que imita la curva de Apple (tamaño en AX5 ÷ tamaño por defecto):

| Pieza | Tamaño base | Tope | Llega a (AX5) | Referencia de Apple |
|---|---|---|---|---|
| `Heading` 1 | 36 | 1,75 | 63 | Large Title ×1,76 |
| `Heading` 2 | 30 | 2,0 | 60 | Title 1 ×2,07 |
| `Heading` 3 | 24 | 2,3 | 55 | Title 2–3 |
| `Heading` 4 | 20 | 2,75 | 55 | Title 3 ×2,75 |
| `Heading` 5–6 · `Text` lg/xl | 16–20 | 3,0 | 48–60 | Headline/Body ×3,1 |
| `Text` xs–base | 12–16 | sin tope (0 = hereda) | — | Body/Caption ×3,1–3,6 |
| Cromo de altura fija: `Badge`, `Tag`, `Chip`, etiqueta de botón | 12–14 | 1,5 | 18–21 | HIG: «no esperan que los títulos de pestaña crezcan» |

Reglas que van con la tabla:

- **El texto no se corta a lo grande.** HIG pide «mantener el truncado al mínimo». `truncate` pasa a
  `numberOfLines={1}` a tamaño normal y a `2` cuando la escala pasa de 1,35 (xxxLarge).
- **Las filas se apilan a lo grande.** Lo dice la HIG («consider using a stacked layout»). Lo
  resuelven las piezas de lista (ola D); aquí solo se expone `useFontScale()`.
- **El texto no hereda estilo de la caja.** En RN el color del `View` no llega al `Text`. Se usa el
  patrón de [React Native Reusables](https://github.com/founded-labs/react-native-reusables)
  (`TextClassContext`): el `Button` dice el color y su `Text` lo toma.
- **Negrita del sistema.** Inter es letra propia: iOS no la engrosa solo. `AccessibilityInfo.isBoldTextEnabled()`
  y el evento `boldTextChanged` ([doc](https://reactnative.dev/docs/accessibilityinfo)) suben un peso.
- Sin `lg:text-5xl`: en el teléfono no hay corte `lg`.

### 2. Estado pulsado

- HIG: «incluye siempre un estado pulsado en un botón propio» ([Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)).
- Material 3: capa de estado al 10 % al pulsar, 8 % hover, 10 % foco, 16 % arrastre (tokens de M3
  v6.1 en el [`state.json` de Flutter](https://flutter.googlesource.com/mirrors/flutter/+/c83f80b2367baf0560fd9c73553a10b2fc51df5b/dev/tools/gen_defaults/data/state.json);
  guía: [M3 › States](https://m3.material.io/foundations/interaction/states/state-layers)).

**Decisión.** Una sola base, `VahoPressable`, sobre [`Pressable`](https://reactnative.dev/docs/pressable):

| | iOS | Android |
|---|---|---|
| Qué cambia | El fondo, con las mismas clases `active:` que la web (`active:bg-primary/80`, `active:bg-muted/70`). NativeWind las aplica en `Pressable` (así lo hace React Native Reusables) | `android_ripple` con `color` = el texto de la variante y `alpha` 0,10 (capa de M3). `foreground: true` si hay imagen debajo. Sin cambio de fondo `active:`, para no sumar dos efectos |
| Escala | No en botones. `scale 0,98` con Reanimated solo en tarjetas pulsables (`Card` con `onPress`), en `duration.fast` | Igual |
| Opacidad | No. Se reserva para `disabled` (0,5, como la web) | Igual |

Sin `unstable_pressDelay`: el pulsado se ve al instante. En listas con scroll lo resuelve el
propio `Pressable`.

### 3. Blanco táctil mínimo

- Apple: «un botón necesita una región de al menos 44×44 pt» ([Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)).
- Android: «al menos 48dp×48dp» ([Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps)).
- `hitSlop` amplía la zona, pero RN avisa: «el área táctil nunca pasa de los bordes del padre» y el
  hermano de encima gana ([Pressable](https://reactnative.dev/docs/pressable)).

**Decisión.** Constante `TOUCH_TARGET = Platform.select({ ios: 44, android: 48 })`.

1. Lo que es principal **mide** el blanco (no usa `hitSlop`): `Button` `default` y `lg`, `icon`.
2. Lo compacto (`xs`, `sm`, `icon-sm`, `icon-xs`, `Chip` sm, la X de `Tag`) mide menos y
   `VahoPressable` calcula el `hitSlop` que falta hasta `TOUCH_TARGET`.
3. Una prueba de Testing Library comprueba que todo `VahoPressable` cumple
   `alto visual + hitSlop ≥ TOUCH_TARGET`.
4. Donde dos compactos quedan pegados, el padre deja 8 px entre ellos; si no, el `hitSlop` se pisa.

### 4. Háptico por defecto en Button: **ninguno**

La matriz decía «háptico ligero». Lo corrijo:

- HIG: «evita abusar de los hápticos» y «usa los patrones del sistema según su significado»
  ([Playing haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics)).
  Los botones del sistema no vibran al tocarlos; sí los interruptores, sliders y selectores.
- La regla de Vaho (`haptics.ts`): «el háptico acompaña un resultado que ya se ve».

**Decisión.**
- `Button` no vibra por defecto. Tiene `haptic?: HapticMoment` para casos contados (`press` en
  pulsación larga, `selection` en un `Toggle`).
- El háptico de **resultado** (`success`, `error`) lo da el aviso (`toast.success`, `toast.error`),
  no el botón. Así suena una vez, cuando el servidor respondió, y no al tocar.
- HIG pide que se pueda apagar: ajuste «Vibración» en Personalización (pregunta abierta 1).

**Cambio al ejecutor (`apps/mobile/src/vaho/haptics/haptics.ts`).** Hoy usa `impactAsync`,
`notificationAsync` y `selectionAsync` en las dos plataformas. La doc de
[expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) recomienda en Android
`performAndroidHapticsAsync`, que «no requiere el permiso `VIBRATE`» y usa los hápticos del
sistema. Propuesta de equivalencias (a probar en teléfono):

| Momento | iOS | Android (`AndroidHaptics`) |
|---|---|---|
| `success` | notificación Success | `confirm` |
| `error` | notificación Error | `reject` |
| `warning` | notificación Warning | `reject` (no hay «aviso»; pregunta abierta 2) |
| `selection` | selection | `segment-tick` |
| `tap` | impacto Light | `context-click` |
| `press` | impacto Medium | `long-press` |

Límite conocido: en iOS el Taptic Engine no hace nada con Ahorro de batería, con la cámara
activa, con dictado o si la persona lo apagó (misma doc). Por eso nunca es el único aviso.

### 5. Skeleton con Reanimated

La web (`.skeleton` en `globals.css`) tiene tres reglas: translúcido (texto al 7 %), **un solo
barrido para toda la pantalla** (gradiente fijo a la ventana) y entrada tarde (120 ms).

**Decisión.** Mismo comportamiento, sin librería nueva:

- `SkeletonProvider` por pantalla con **un** `useSharedValue` que va de 0 a 1 con
  `withRepeat(withTiming(1, { duration: 1800, easing: theme.easing.standard }))`.
- Cada `Skeleton` mide su `pageX` (`onLayout` + `measure`) y pinta una banda de
  `react-native-svg` `LinearGradient` desplazada `progreso × ancho de pantalla − pageX`. Todas las
  piezas brillan a la vez, como en la web. Va en el hilo de UI: no re-renderiza React.
- Entrada: `opacity` 0 → 1 en `duration.normal` tras 120 ms (el mismo `--skeleton-delay`).
- Movimiento reducido: bloque quieto. `useReducedMotion` de Reanimated **no reacciona** si se
  cambia el ajuste con la app abierta ([doc](https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/));
  se combina con el evento `reduceMotionChanged` de `AccessibilityInfo`.
- No se usa `animate-pulse`: parpadear cada bloque por su cuenta es justo lo que la web evita.

### 6. Avisos (toast): **sonner-native**, envuelto por Vaho

| Opción | A favor | En contra |
|---|---|---|
| [sonner-native](https://github.com/gunnartorfis/sonner-native) (0.28, publicado 8 dic 2026) | «API igual a Sonner». La web ya usa Sonner: **≈460 llamadas** (`toast.success` 229, `toast.error` 126, `toast()` 52, `toastError` 18, `toast.promise` 8…). Recomienda `sonner.ts` / `sonner.web.ts` para importar lo mismo en las dos. Sus dependencias (Reanimated, Gesture Handler, Safe Area, SVG, Screens, Worklets) **ya están instaladas**. Tiene `id`/`toasterId` (como el `ThemaToaster` de hoy), `allowFontScaling`, `maxFontSizeMultiplier`, deslizar para cerrar y respeta movimiento reducido ([Toaster](https://sonner-native.netlify.app/Toaster)) | No dice nada de lectores de pantalla ni de háptico: se añaden en el envoltorio |
| [burnt](https://github.com/nandorojo/burnt) (0.13, última versión mar 2025) | Usa el aviso nativo del sistema | API distinta: habría que reescribir las ≈460 llamadas. Menos activa. No sigue los colores del tema |
| Propia | Control total | Rehacer pila, gestos, promesa y temporizadores que sonner-native ya trae |

**Decisión.** sonner-native. Vaho exporta `toast` desde `@vaho/feedback` (o el alias que fije la
fase 2) y añade tres cosas que la librería no trae:

1. **Háptico** con los tokens: `success` → `success`, `error` → `error`, `warning` → `warning`;
   `toast()` e `info` sin háptico.
2. **Lector de pantalla:** `AccessibilityInfo.announceForAccessibility(título + descripción)`
   ([doc](https://reactnative.dev/docs/accessibilityinfo)). En iOS con `queue: true` para no cortar
   lo que esté leyendo.
3. **Tiempo:** en Android, `AccessibilityInfo.getRecommendedTimeoutMillis()` alarga la duración si
   la persona pidió más tiempo en Accesibilidad. Un aviso con acción («Deshacer») no se va solo
   mientras el lector de pantalla está activo.

---

## Piezas

> Enlaces que se repiten: [HIG Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) ·
> [HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography) ·
> [HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) ·
> [HIG Playing haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics) ·
> [M3 Buttons](https://m3.material.io/components/buttons) · [M3 States](https://m3.material.io/foundations/interaction/states/state-layers) ·
> [M3 Typography](https://m3.material.io/styles/typography) · [RN Accessibility](https://reactnative.dev/docs/accessibility).
>
> RN acepta los `aria-*` de la web (`aria-label`, `aria-expanded`, `aria-busy`, `aria-valuenow`…)
> y `role` ([RN Accessibility](https://reactnative.dev/docs/accessibility)). Por eso muchas props de
> accesibilidad pasan **con el mismo nombre**.

### Button `button` — la pieza central de la ola

- **Uso real hoy.** 325 archivos. Variantes: `outline` 748 · `ghost` 384 · `link` 68 ·
  `destructive` 56 · `secondary` 24 (y `default` sin escribir). Tamaños: `sm` 747 · `xs` 142 ·
  `icon-sm` 112 · `lg` 93 · `icon` 82 · `icon-xs` 34 · `icon-lg` 3. En la web miden 24–36 px: todos
  por debajo de 44.
- **Tarea en el teléfono.** El barbero cobra, confirma o marca «llegó» con una mano, de pie. La
  recepción crea citas seguidas. El botón principal tiene que caer bajo el pulgar y verse sin dudar.
- **HIG / Material 3.** HIG: 44×44 pt, estado pulsado siempre, «uno o dos botones destacados por
  vista», «distingue por estilo, no por tamaño», nunca el rol principal en una acción destructiva,
  y un indicador de actividad dentro del botón con otra etiqueta («Checkout» → «Checking out…»).
  M3: blanco de 48 dp, capa de estado al 10 % al pulsar; M3 Expressive cambia la forma al pulsar
  (`ButtonDefaults.pressedShape` en [Compose](https://developer.android.com/reference/kotlin/androidx/compose/material3/ButtonDefaults)).
- **Referentes.** React Native Reusables (shadcn para RN con NativeWind,
  [`button.tsx`](https://github.com/founded-labs/react-native-reusables/blob/main/packages/registry/src/nativewind/components/ui/button.tsx)):
  mismas variantes que shadcn, `active:` en vez de `hover:`, y en nativo un alto por defecto de 40
  (`h-10`) que baja a 36 en web (`sm:h-9`).
- **Clase.** Igual (confirmada), con tamaños que cambian.
- **API móvil.**

```ts
type ButtonVariant = "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"; // iguales
type ButtonSize = "xs" | "sm" | "default" | "lg" | "icon-xs" | "icon-sm" | "icon" | "icon-lg"; // iguales

interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  variant?: ButtonVariant;           // igual
  size?: ButtonSize;                 // igual de nombre; cambia lo que mide (tabla de abajo)
  className?: string;                // igual (NativeWind)
  disabled?: boolean;                // igual
  children: React.ReactNode;         // igual: texto o <ThemaIcon> + texto
  "aria-label"?: string;             // igual; obligatorio en size="icon*"
  onPress?: () => void;              // cambia: onClick → onPress
  // nuevas
  loading?: boolean;                 // indicador dentro, aria-busy, no se puede pulsar
  loadingLabel?: string;             // «Cobrando…» (HIG)
  haptic?: HapticMoment;             // sin valor por defecto (ver decisiones)
  fullWidth?: boolean;               // botón de pie de hoja o de formulario
}
// fuera: asChild (no hay Slot de DOM; para enlaces se usa <Link asChild> de Expo Router),
//        type="submit", form (en RN no hay formularios), aria-invalid.
```

| Tamaño | Web (alto) | iOS (alto visual · blanco) | Android (alto visual · blanco) |
|---|---|---|---|
| `xs` / `icon-xs` | 24 | 28 · 44 con hitSlop | 28 · 48 con hitSlop |
| `sm` / `icon-sm` | 28 | 36 · 44 con hitSlop | 36 · 48 con hitSlop |
| `default` / `icon` | 32 | 44 | 48 |
| `lg` / `icon-lg` | 36 | 52 | 52 |

- **Estados.** Normal, pulsado, deshabilitado (0,5), cargando (indicador + `loadingLabel`, mismo
  ancho para que no salte), foco de teclado externo/Switch Control (anillo `ring` de 3 px, como la
  web), modo oscuro (mismas clases `dark:`), letra grande (la etiqueta crece hasta ×1,5; el botón
  crece en alto, nunca corta: `numberOfLines` 2 si no cabe), pantalla SE (los `fullWidth` se
  apilan).
- **Accesibilidad.** `role="button"`. Nombre = texto del botón; en los de solo icono, `aria-label`
  obligatorio (una prueba lo exige). `aria-disabled` y `aria-busy` reales. VoiceOver dice «Cobrar,
  botón»; TalkBack «Cobrar, botón, toca dos veces para activar». Contraste: las variantes ya cumplen
  en web; `destructive` (texto `destructive-text` sobre `destructive/10`) se revisa en los 10 temas.
- **Tacto.** Pulsado según la decisión 2. Háptico: ninguno por defecto. Animación: el paso a
  cargando cruza la etiqueta con el indicador en `duration.fast`.
- **iOS vs Android.** iOS: `active:` de color, 44 pt. Android: ripple al 10 %, 48 dp. El resto igual.
- **Web en pantalla chica.** Mismo aspecto. Con puntero grueso (`@media (pointer: coarse)`) el
  blanco crece a 44 px con un `::after` invisible, sin cambiar el dibujo. Tailwind 3 no trae la
  variante `pointer-coarse`: se declara a mano en `tailwind.config.js`, como `data-open`. Sin
  háptico en iPhone (Safari no tiene `navigator.vibrate`, [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate)).
- **Preguntas abiertas.** ¿`loading` también en el `Button` de la web? Hoy solo lo tiene
  `AIButton`. ¿`default` a 44 visual o 40 + hitSlop, como Reusables? Recomiendo 44: es el botón que
  más se pulsa.

### Text `text`

- **Uso real hoy.** ≈303 archivos. Ejes `size` (xs–xl), `weight`, `tone` (8), `truncate`,
  `tabular`, y atajos `variant` (body, lead, muted, small, label, caption, code, eyebrow).
- **Tarea en el teléfono.** Leer de pie, a un brazo, con luz de barbería. Cifras de dinero y
  horas alineadas.
- **HIG / Material 3.** HIG: mínimo 11 pt, la letra se adapta a todos los tamaños, «prioriza el
  contenido importante» al crecer. M3: escala de tipo con *display/headline/title/body/label*.
- **Referentes.** Reusables `text.tsx`: `variant` por nivel y `TextClassContext` para heredar estilo.
- **Clase.** Igual (confirmada).
- **API móvil.**

```ts
interface TextProps extends Omit<RNTextProps, "style"> {
  size?: "xs" | "sm" | "base" | "lg" | "xl";       // igual
  weight?: "normal" | "medium" | "semibold" | "bold"; // igual → elige familia Inter_*
  tone?: TextTone;                                  // igual (8 tonos)
  variant?: TextVariant;                            // igual
  truncate?: boolean;                               // igual → numberOfLines 1 (2 a lo grande)
  tabular?: boolean;                                // igual → fontVariant: ["tabular-nums"]
  className?: string;                               // igual
  // cambian
  as?: never;                                       // fuera: no hay etiquetas HTML
  // nuevas
  maxScale?: number;                                // tope propio; por defecto, el de la tabla
  selectable?: boolean;                             // de RN, para copiar códigos o teléfonos
}
```

- **Estados.** Letra grande (tabla de la decisión 1), negrita del sistema, oscuro.
- **Accesibilidad.** Texto plano: lo leen solos. `code` se lee normal. `eyebrow` en mayúsculas por
  estilo, no por contenido (si no, VoiceOver deletrea).
- **Tacto.** Ninguno.
- **iOS vs Android.** Igual. El peso sale de la familia (`Inter_600SemiBold`), no de `fontWeight`:
  en Android una familia propia con `fontWeight` puede no encontrar el peso.
- **Web en pantalla chica.** Igual. Ya crece con el zoom del navegador.
- **Preguntas abiertas.** Ninguna.

### Heading `heading`

- **Uso real hoy.** ≈53 archivos. `level` 1–6, `weight`, `tone`, `truncate`.
- **Tarea en el teléfono.** Título de pantalla y de sección. En el teléfono casi todo es nivel 2–4;
  el 1 lo pone la cabecera grande del sistema (ola A).
- **HIG / Material 3.** Títulos que crecen menos que el cuerpo (decisión 1).
- **Clase.** Igual (confirmada).
- **API móvil.**

```ts
interface HeadingProps {
  level: 1 | 2 | 3 | 4 | 5 | 6;  // igual; level 1 sin el salto lg:text-5xl
  weight?: HeadingWeight;        // igual
  tone?: HeadingTone;            // igual
  truncate?: boolean;            // igual
  className?: string;            // igual
  children: React.ReactNode;
  // fuera: as (en web elige h1–h6; aquí el nivel va en role)
}
```

- **Accesibilidad.** `role="heading"`: VoiceOver lo lista en el rotor de encabezados y TalkBack
  deja saltar de encabezado en encabezado. RN no documenta `aria-level`: el nivel no se anuncia.
- **Estados / Tacto / iOS vs Android.** Igual que `Text`.
- **Web en pantalla chica.** Igual.
- **Preguntas abiertas.** ¿`level={1}` se usa en la app o lo pinta siempre la cabecera nativa?

### haptics (nueva) `haptics`

- **Uso real hoy.** Los tokens existen (`src/lib/haptics/haptics.ts`) y el ejecutor nativo
  también. Nadie los usa todavía.
- **Tarea en el teléfono.** Confirmar sin mirar: «cobro hecho» mientras ya atiendes al siguiente.
- **HIG / Material 3.** HIG [Playing haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics):
  patrones del sistema según su significado (notificación = resultado, impacto = choque físico,
  selección = un valor cambia), uso consistente, no abusar, hacerlos opcionales. Android:
  `performAndroidHapticsAsync` ([expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)).
- **Clase.** Solo móvil (nueva), confirmada.
- **API móvil.**

```ts
haptic(moment: HapticMoment): void;     // ya existe
useHapticsEnabled(): boolean;           // nueva: lee el ajuste «Vibración»
// cambia por dentro: Android usa performAndroidHapticsAsync (tabla de la decisión 4)
```

- **Estados.** Apagado por la persona; iOS sin efecto (batería, cámara, dictado).
- **Accesibilidad.** Nunca es el único aviso. No sustituye al anuncio del lector de pantalla.
- **iOS vs Android.** Tabla de la decisión 4.
- **Web en pantalla chica.** `navigator.vibrate` en Chrome para Android. Chrome solo vibra con
  gesto del usuario ([MDN, nota de Chrome 60](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate)):
  el háptico de un aviso que llega tras esperar al servidor no suena. En iPhone no hay háptico.
  Firefox para Android devuelve `true` pero no vibra.
- **Preguntas abiertas.** 1) ¿Ajuste «Vibración» por persona? 2) ¿`warning` en Android como
  `reject` o como notificación clásica?

### ThemaToaster `thema-toaster` y Toaster / toast() `sonner`

Van juntas: `sonner` es la API (`toast()`), `thema-toaster` el contenedor.

- **Uso real hoy.** `toast` de `sonner` en 111 archivos (≈460 llamadas, decisión 6).
  `ThemaToaster` en 7: el de la app y los de la reserva dentro de marcos (`id` + `toasterId`).
  Hoy: arriba a la derecha, 76 px bajo la cabecera, sin colores saturados, con botón de cierre.
- **Tarea en el teléfono.** Saber que algo salió (o no) sin dejar de mirar la pantalla. «Deshacer»
  a mano.
- **HIG / Material 3.** HIG [Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback).
  M3 [Snackbar](https://m3.material.io/components/snackbar): mensaje breve abajo, una acción como mucho.
- **Referentes.** sonner-native (código y doc leídos). No hay aviso del sistema genérico en iOS.
- **Clase.** Se transforma (confirmada): arriba, centrado, a todo el ancho, dentro del área segura.
  Arriba y no abajo: abajo están la barra de pestañas y la barra de acciones (la misma razón que da
  `ThemaToaster` en la web).
- **API móvil.**

```ts
// toast: misma API que Sonner (sonner-native la copia)
toast(message, opts?); toast.success(...); toast.error(...); toast.warning(...);
toast.info(...); toast.promise(p, {...}); toast.dismiss(id?); toastError(error); // iguales

interface ThemaToasterProps {
  id?: string;                     // igual (canal, para la reserva)
  position?: "top-center" | "bottom-center"; // cambia: sin esquinas en el teléfono
  // fuera: topOffset (lo da el área segura + alto de la cabecera nativa), className, style
}
```

- **Estados.** Uno, varios apilados (máx. 3), con acción, promesa (cargando → éxito/error), letra
  grande (tope 1,5 en el título; la descripción sin tope y hasta 3 líneas), oscuro, teclado abierto
  (arriba no lo tapa), sin conexión (lo avisa la ola A, no un toast por petición).
- **Accesibilidad.** Anuncio con `announceForAccessibility` (decisión 6). Botón de cierre de 44/48.
  Tiempo ampliado en Android. Movimiento reducido: aparece sin deslizar (lo hace la librería).
- **Tacto.** Deslizar hacia arriba para cerrar. Háptico por tipo (decisión 6). Entrada con
  `ease-out-expo` en `duration.normal`.
- **iOS vs Android.** Igual en los dos.
- **Web en pantalla chica.** Por debajo de 1024 px, `position="top-center"`. Sonner ya ocupa el
  ancho por debajo de 600 px y tiene `mobileOffset` (está en `sonner/dist`); se fija con
  `env(safe-area-inset-top)` + cabecera. Háptico solo en Android y solo si nace de un toque.
- **Preguntas abiertas.** ¿Se quita el botón de cierre en el teléfono (se cierra deslizando)? Lo
  recomiendo solo para avisos sin acción.

### Spinner `spinner`

- **Uso real hoy.** 21 archivos. Tamaños 12/16/24/32, tonos `default`/`primary`/`inverse`,
  `role="status"` y texto oculto.
- **Tarea en el teléfono.** Esperas cortas dentro de un botón o una fila. Las cargas de pantalla
  son skeleton (regla de la web, se mantiene).
- **HIG / Material 3.** [HIG Progress indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators),
  [M3 Progress indicators](https://m3.material.io/components/progress-indicators).
- **Clase.** Nativa del sistema (confirmada): `ActivityIndicator` de RN, que es el del sistema en
  cada plataforma.
- **API móvil.**

```ts
interface SpinnerProps {
  size?: "xs" | "sm" | "md" | "lg"; // igual de nombre; xs/sm → "small", md/lg → "large"
  tone?: "default" | "primary" | "inverse"; // igual → color del tema (iOS pinta #999 por defecto)
  label?: string;                   // igual → accessibilityLabel
}
```

  `ActivityIndicator` solo acepta `small`/`large` en las dos plataformas; el número es solo de
  Android ([doc](https://reactnative.dev/docs/activityindicator)).
- **Estados.** Movimiento reducido: el del sistema sigue girando (lo decide el sistema).
- **Accesibilidad.** `role="progressbar"` + `aria-busy` en el contenedor que espera.
- **iOS vs Android.** Cada uno el suyo (rayos en iOS, arco de Material en Android).
- **Web en pantalla chica.** El Spinner de hoy.
- **Preguntas abiertas.** ¿Probar el indicador de Expo UI (SwiftUI/Compose) frente a `ActivityIndicator`?
  No verifiqué qué trae Expo UI 58 para esto.

### Skeleton `skeleton`

- **Uso real hoy.** 53 archivos.
- **Clase.** Igual (confirmada). Por dentro, decisión 5.
- **API móvil.** `className` igual (alto, ancho, radio). Nueva: `SkeletonProvider` por pantalla.
- **Accesibilidad.** Oculto al lector (`aria-hidden`); el contenedor dice `aria-busy` y una vez
  «Cargando».
- **Web en pantalla chica.** Igual.

### ScreenSkeletons `screen-skeletons`

- **Uso real hoy.** 76 archivos pintan algún `Skeleton*` del kit; los de esta ficha son
  `SkeletonAttentionCenter`, `SkeletonFilterRow`, `SkeletonTabbedDrawer`.
- **Tarea.** Que la silueta sea la de la pantalla del teléfono, no la de escritorio.
- **Clase.** Igual (confirmada), con formas nuevas: `SkeletonFilterRow` es una fila de chips con
  scroll; `SkeletonTabbedDrawer` es una hoja con pestañas.
- **API móvil.** Mismas props (`count`, `tabs`, `body`, `rows`).
- **Dependencia.** Sus formas finales dependen de las olas A (hoja) y D (listas). Se construyen
  aquí con lo básico y se ajustan allí.
- **Web en pantalla chica.** Hoy pinta la silueta de escritorio; debe usar la misma forma móvil.

### EmptyState `empty-state`

- **Uso real hoy.** 56 archivos. Variantes `default`, `filtered`, `inline`; `GlassIcon`, título,
  descripción, acción.
- **Tarea.** Decir por qué no hay nada y qué hacer, con la acción bajo el pulgar.
- **Clase.** Igual (confirmada). En el teléfono, sin borde punteado de tarjeta cuando ocupa toda la
  pantalla (nada de caja dentro de caja); `inline` lo conserva.
- **API móvil.** Props iguales. `action` recibe un `Button` nativo.
- **Estados.** Letra grande: la ilustración baja de 96 a 64 para dejar sitio al texto.
- **Accesibilidad.** La ilustración es decorativa; título como `heading`.
- **Web en pantalla chica.** Igual, centrado vertical en el espacio libre.

### EmptyStateActionButton `empty-state-action-button`

- **Uso real hoy.** 2 archivos.
- **Clase.** Igual (confirmada). Es un `Button` `outline` en píldora: en nativo se arma como variante
  de `Button`, no como pieza aparte.
- **API móvil.** `icon`, `children`, `onPress` (cambia de `onClick`).

### EmptyGalleryState `empty-gallery-state`

- **Uso real hoy.** 4 archivos (lo pinta `Gallery`).
- **Clase.** Igual. Es un `EmptyState` con textos por defecto: se construye encima, sin código propio.

### Alert `alert`

- **Uso real hoy.** 45 archivos. Variantes `default`, `info`, `success`, `warning`, `destructive`;
  `AlertAction`.
- **Tarea.** Avisar en contexto sin interrumpir (cierre de caja pendiente, permiso que falta).
- **Clase.** Igual (confirmada).
- **API móvil.** Mismas subpiezas (`Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`).
  `AlertAction` pasa **debajo** del texto en el teléfono (en la web va a la derecha).
- **Accesibilidad.** Si aparece después de cargar la pantalla: `role="alert"` y, en Android,
  `accessibilityLiveRegion="polite"`. Si está desde el principio, texto normal.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** La acción baja bajo el texto por debajo de 640 px.

### Accordion `accordion`

- **Uso real hoy.** 1 archivo de producto.
- **HIG.** [Disclosure controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls).
- **Clase.** Igual (confirmada). Prioridad baja por el uso.
- **API móvil.** `type`, `collapsible`, `value`/`defaultValue`, `onValueChange`, `disabled` iguales.
- **Estados.** Letra grande: el disparador crece, el chevrón también (HIG: los iconos con sentido
  crecen con la letra).
- **Accesibilidad.** Disparador con `role="button"` y `aria-expanded`. Fila entera pulsable, mínimo
  44/48.
- **Tacto.** Sin háptico. Altura con transición de diseño de Reanimated en `duration.normal`;
  chevrón gira. Movimiento reducido: sin animación.
- **Web en pantalla chica.** Igual.

### Collapsible `collapsible`

- **Uso real hoy.** 6 archivos.
- **Clase.** Igual (confirmada). Misma base que `Accordion` (comparten animación y
  `aria-expanded`).
- **API móvil.** `open`/`defaultOpen`, `onOpenChange`, `disabled` iguales. `asChild` del disparador
  se mantiene (rn-primitives tiene `Slot`). `forceMount` fuera.

### Avatar `avatar`

- **Uso real hoy.** 25 archivos. Tamaños `sm` 24 · `default` 32 · `lg` 40; `AvatarBadge`,
  `AvatarGroup`, `AvatarGroupCount`. Fotos reales en la demo (`media.ts`).
- **Tarea.** Reconocer al cliente o al barbero de un vistazo en la agenda y en listas.
- **Clase.** Igual (confirmada).
- **API móvil.** Mismas subpiezas. `AvatarImage` usa `expo-image` (ya instalado): caché en disco y
  fundido al cargar. `delayMs` del respaldo se mantiene.
- **Estados.** Cargando (iniciales), error (iniciales), sin foto.
- **Accesibilidad.** En una fila con el nombre al lado: decorativo. Solo, `role="img"` con el nombre.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** Igual.

### Badge `badge`

- **Uso real hoy.** 95 archivos. 20 px de alto, `text-xs`.
- **HIG / Material 3.** [M3 Badges](https://m3.material.io/components/badges) son contadores sobre
  iconos; el `Badge` de Vaho es una etiqueta. No se mezclan: el contador de pestaña lo da la barra
  nativa (ola A).
- **Clase.** Igual (confirmada).
- **API móvil.** `variant` igual. `asChild` fuera.
- **Estados.** Letra grande: tope 1,5; el alto pasa a mínimo (no fijo) para no cortar.
- **Accesibilidad.** No interactivo. Se lee con su fila.

### StatusBadge `status-badge`

- **Uso real hoy.** 26 archivos. Vocabulario de estado → color y etiqueta en español; `hint`.
- **Clase.** Igual (confirmada). Encima de `Badge`.
- **API móvil.** `status`, `label`, `vocabulary`, `truncate` iguales. `hint` (tooltip en web) se
  lee como parte del nombre accesible; no hay tooltip al tocar.
- **Accesibilidad.** El color nunca es el único dato: la palabra va siempre.

### StatusBadge (animado) `status-badge-animated`

- **Uso real hoy.** 1 archivo. Legacy en la web (CLAUDE.md: «usa el segundo salvo que necesites la
  animación»). Usa `framer-motion` con resorte.
- **Clase.** Igual, **prioridad baja**. Propongo construirla solo cuando una pantalla móvil la pida.
- **API móvil.** `state`, `labels` iguales. Resorte con Reanimated (`withSpring`, rigidez 300,
  amortiguación 20, los mismos números). Movimiento reducido: cambio directo.
- **Accesibilidad.** El cambio de estado se anuncia (`accessibilityLiveRegion` en Android,
  anuncio en iOS).

### Chip `chip`

- **Uso real hoy.** 18 archivos. Tamaños `sm` 24 · `md` 32; tonos, `selected`, `removable`, `count`.
- **Tarea.** Filtros y sugerencias con el pulgar.
- **HIG / Material 3.** [M3 Chips](https://m3.material.io/components/chips): filtro, sugerencia,
  entrada.
- **Clase.** Igual (confirmada), con blanco completo.
- **API móvil.** Props iguales; `onClick` → `onPress`. `size="md"` mide 36 visual; `sm` 28 + hitSlop.
  La X de `removable` es su propio blanco de 44/48 (hitSlop hacia fuera del chip).
- **Accesibilidad.** Seleccionable: `role="button"` + `aria-selected`. Removible: la X con
  `aria-label` «Quitar {label}».
- **Tacto.** `selection` al cambiar `selected` (es una elección que cambia, HIG).
- **Web en pantalla chica.** Fila con scroll lateral en vez de saltar de línea (lo resuelve
  `filters` en la ola D).

### Tag `tag`

- **Uso real hoy.** 5 archivos.
- **Clase.** Igual. Como `Chip` sin selección; la X sigue la regla de `Chip`.

### AIButton `ai-button`

- **Uso real hoy.** 3 archivos. Píldora, chispa, degradado de IA, `loading`, `helperText`.
- **Clase.** Igual (confirmada). Se arma sobre el `Button` nativo.
- **API móvil.** Props iguales; `onClick` → `onPress`; `type` fuera. Degradado con `LinearGradient`
  de `react-native-svg` (o `expo-linear-gradient` si se decide instalar) desde `aiGradientStart` /
  `aiGradientEnd` del tema.
- **Tacto.** Sin háptico al tocar; el resultado de la IA avisa con su toast.
- **Preguntas abiertas.** La chispa será el orbe de Clipper en la ola H (lo dice `ThemaIcon`).

### ProgressRing `progress-ring`

- **Uso real hoy.** 6 archivos (membresía en la reserva).
- **Clase.** Igual (confirmada), en `react-native-svg`.
- **API móvil.** `value`, `max`, `pending`, `size`, `color`, `children`, `aria-label` iguales.
  El arco anima `strokeDasharray` con Reanimated (`useAnimatedProps`) en `duration.normal` y
  `ease-out-expo`, como la web.
- **Accesibilidad.** `role="progressbar"` + `aria-valuenow`/`aria-valuemax`/`aria-valuetext`
  («3 de 5 visitas»).

### Progress `progress`

- **Uso real hoy.** 21 archivos.
- **Clase.** Igual (confirmada). Barra con `transform: scaleX` (no anima el ancho).
- **API móvil.** `value`, `color` iguales.
- **Accesibilidad.** Igual que `ProgressRing`.

### Card `card`

- **Uso real hoy.** 21 archivos (las pantallas usan más `PanelCard` y bloques).
- **HIG / Material 3.** [M3 Cards](https://m3.material.io/components/cards).
- **Clase.** Igual (confirmada).
- **API móvil.** Mismas subpiezas. Nueva: `onPress` opcional (tarjeta pulsable con escala 0,98 y
  ripple en Android). Sombra con `boxShadow` de RN, que existe en la nueva arquitectura (la única
  desde 0.82); en Android, sombra exterior desde Android 9
  ([doc](https://reactnative.dev/docs/view-style-props#boxshadow)).
- **Accesibilidad.** Pulsable: `role="button"` y un nombre que resuma (no leer cada hijo).
- **Web en pantalla chica.** Igual; en una columna.

### Separator `separator`

- **Uso real hoy.** 6 archivos.
- **Clase.** Igual (confirmada): `StyleSheet.hairlineWidth` (la línea más fina de la pantalla).
- **API móvil.** `orientation`, `decorative` iguales.

### IconTile `icon-tile`

- **Uso real hoy.** 83 archivos. 28/36/48/64, `rounded`/`circle`, `src` (foto).
- **Clase.** Igual (confirmada). Fondo al 10 % del tono con `bg-*/10` (ya funciona con
  `nativewindVars`).
- **API móvil.** Props iguales. `icon` recibe un `ThemaIcon` nativo. `src` con `expo-image`.

### SectionHeader `section-header`

- **Uso real hoy.** 9 archivos. Eyebrow, título de 18, descripción, acciones abajo a la derecha.
- **HIG.** Las cabeceras de sección de lista de iOS.
- **Clase.** Igual (confirmada).
- **API móvil.** Props iguales. `actions` pasa **debajo** de la descripción en el teléfono; si es un
  solo botón `ghost` («Ver todo»), se queda a la derecha del título.
- **Accesibilidad.** Título con `role="heading"`.
- **Web en pantalla chica.** La misma regla de acciones.

### ThemaIcon `thema-icon`

- **Uso real hoy.** 161 archivos. Ya construido en `apps/mobile/src/vaho/icons/ThemaIcon.tsx`.
- **HIG.** «Agranda los iconos con sentido cuando crece la letra» ([Typography](https://developer.apple.com/design/human-interface-guidelines/typography)).
- **Clase.** Igual (confirmada).
- **API móvil.** Lo que existe (`name`, `size`, `tone`, `color`, `label`) + nueva `scaleWithText?: boolean`:
  multiplica el tamaño por la escala de letra con tope 1,5. Por defecto `true` dentro de `Button` y
  filas; `false` en la barra de pestañas (la escala el sistema).

### GlassIcon `glass-icon`

- **Uso real hoy.** 7 archivos (vacíos y atajos).
- **Clase.** Igual (confirmada). Usa `feGaussianBlur` y `feDropShadow`; las dos están en la lista
  de filtros que `react-native-svg` ya implementa en nativo ([USAGE › Filters](https://github.com/software-mansion/react-native-svg/blob/main/USAGE.md#filters)).
- **Riesgo.** Rendimiento de filtros SVG en Android de gama baja: medirlo; si cuesta, pre-render a PNG
  por tono y tamaño.
- **Accesibilidad.** Decorativo salvo `label`.

### BarberlyticsLogo `barberlytics-logo`

- **Uso real hoy.** 10 archivos.
- **Clase.** Igual (confirmada), en `react-native-svg`. «Barber» en el color del texto, «lytics» y la
  flecha con el degradado del tema.
- **API móvil.** `variant`, `gradient`, `height`, `title` iguales (`title` → `aria-label`, `role="img"`).
- **Preguntas abiertas.** El isologo de cada barbería (que la persona sube) no es esta pieza.

### FluidHighlight `fluid-highlight`

- **Uso real hoy.** 6 archivos; integrada en `DropdownMenu`, `Select` y `Command`. Sigue al ítem
  bajo el **puntero**.
- **Clase.** **Corrijo «Se transforma» → «Solo web» para su uso actual.** En el teléfono no hay
  hover, y `DropdownMenu`/`Select` pasan a menú o pantalla del sistema (ola C). Lo que sí sirve en
  móvil es la idea —una píldora que se desliza al elegido—, y eso ya lo hacen el control segmentado
  del sistema y la barra de pestañas. Si una pieza propia lo necesita (p. ej. `ToggleGroup` en
  Android), se hace con Reanimated dentro de esa pieza.
- **Web en pantalla chica.** Con `(hover: none)` no debe seguir al dedo: en la web táctil un toque
  dispara hover y la píldora salta. Se apaga con esa consulta.

### ButtonGroup `button-group`

- **Uso real hoy.** **0 archivos de producto** (solo la doc).
- **Clase.** Igual, pero **la propongo para después**: sin uso, no se construye en esta ola. Si
  llega, en el teléfono un botón dividido se resuelve mejor con un menú (ola C).

---

## Orden de construcción

1. **`haptics`** — cambiar el ejecutor de Android a `performAndroidHapticsAsync` y añadir el ajuste.
   Lo usan Button, Chip y toast.
2. **`Text` y `Heading`** — topes de escala, `useFontScale()`, `TextClassContext`, negrita del
   sistema. Todo lo demás pinta texto.
3. **`VahoPressable`** — pulsado, ripple, `TOUCH_TARGET` y `hitSlop` calculado, con su prueba.
4. **`Button`** — y encima `EmptyStateActionButton` y `AIButton`.
5. **`Spinner`** — lo necesita `Button` `loading`.
6. **`Skeleton` + `SkeletonProvider`**, luego `ScreenSkeletons` (formas básicas).
7. **Avisos:** instalar `sonner-native` con `npx expo install`, `sonner.ts`/`sonner.web.ts`,
   envoltorio con háptico, anuncio y tiempo; `ThemaToaster` nativo.
8. **Superficies y etiquetas:** `Card`, `Separator`, `Badge`, `StatusBadge`, `Tag`, `Chip`,
   `IconTile`, `SectionHeader`, `Alert`, `Avatar`.
9. **SVG:** `ProgressRing`, `Progress`, `GlassIcon`, `BarberlyticsLogo`.
10. **Plegables:** `Collapsible`, luego `Accordion`.
11. **Vacíos:** `EmptyState`, `EmptyGalleryState`.
12. **Al final o cuando se pidan:** `StatusBadge` animado. Fuera de la ola: `ButtonGroup`,
    `FluidHighlight`.

La web en pantalla chica va en paralelo y es barata: blanco de 44 con `pointer: coarse` en
`Button`, `Chip` y `Tag`; toaster centrado arriba < 1024 px; `FluidHighlight` apagado sin hover;
acciones debajo en `Alert` y `SectionHeader`. Se revisa a 375 y 768 px.

## Riesgos

- **Escala de letra en Android.** No sé si RN aplica la curva no lineal de Android 14. Si no la
  aplica, los títulos crecen más que en el resto del sistema. Se mide en el emulador al 200 %
  (y hubo un fallo de escala en RN 0.82, [PR 54238](https://github.com/facebook/react-native/pull/54238)).
- **Topes de escala mal elegidos** dejan texto pequeño a quien lo necesita. Solo van en títulos y
  en cromo de altura fija; el cuerpo no lleva tope.
- **`hitSlop` recortado por el padre.** Un botón compacto en una fila estrecha no llega a 44/48. La
  prueba de blanco lo detecta en la pieza, no en la pantalla: la ola D tiene que repetirla en filas.
- **Háptico en Android.** `performAndroidHapticsAsync` depende del teléfono y de la versión;
  `confirm`/`reject` pueden no sentirse en modelos viejos. Probar en dos Android distintos.
- **sonner-native es de una sola persona** y no trata la accesibilidad. El envoltorio de Vaho la
  cubre y aísla la librería: si hubiera que cambiarla, cambia un archivo y no ≈460 llamadas.
- **Barrido del skeleton.** Medir `pageX` de cada bloque cuesta en listas largas. Si se nota, cada
  lista usa su propio reloj compartido (un barrido por lista, no por pantalla).
- **Filtros SVG de GlassIcon** en Android de gama baja (ver la pieza).
- **Contraste en 10 temas × 2 modos.** `destructive` sobre su fondo al 10 % es el más justo. Se
  comprueba con la prueba de tokens de la fase 2, no a ojo.
- **Lo que no se ve sin teléfono:** ripple, háptico, letra grande real, VoiceOver/TalkBack. Entra en
  el vistazo con Expo Go al final de la ola.

## Preguntas abiertas (resumen)

1. ¿Ajuste «Vibración» por persona? (HIG pide que se pueda apagar.)
2. ¿`warning` en Android como `reject` o como notificación clásica?
3. ¿`Button` `default` a 44 visual (recomendado) o 40 + `hitSlop`?
4. ¿`loading`/`loadingLabel` también en el `Button` de la web?
5. ¿Quitar el botón de cierre de los avisos sin acción en el teléfono?
6. ¿`Heading` `level={1}` existe en la app o lo pone siempre la cabecera nativa?
7. ¿Probar el indicador de Expo UI frente a `ActivityIndicator`?
8. ¿De acuerdo con sacar `ButtonGroup` y `FluidHighlight` de la ola?
