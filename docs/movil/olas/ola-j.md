# Ola J · Marca y movimiento — investigación

21 dic 2026. Cubre las 12 piezas de la ola J de `docs/movil/MATRIZ.md`: la capa de atmósfera
(`barber-glyph`, `enter`, `grain`, `hair-burst`, `halo`, `logo-motion`, `reveal`, `vapor`,
`vignette`) y los dos haces de borde (`border-beam`, `moving-border-beam`). Todas viven en
`src/components/atmosphere/`, `src/components/ui/` y `src/styles/atmosphere.css`. Es la ola que va al
final y con medida: en una pantalla de trabajo, la atmósfera es fondo. Cada decisión vale para la app
nativa (Expo SDK 58) y para la web por debajo de 1024 px.

**La regla del usuario.** En las pantallas del producto, la atmósfera es fondo (cabello, grano, halo,
viñeta) y como mucho una pieza de personalidad (la lámina o un glifo tenue). Sello, rueda, poste y
corte de tijera se quedan en la landing y en las páginas de marca. Esta ola no porta ninguna de esas
cuatro: ni están en la ola ni se proponen.

**Fuentes.** Apple HIG (Motion, Launching, Accessibility) y Material 3 (Motion). La doc de React
Native Skia (instalación y tamaño), la de Reanimated (movimiento reducido y animaciones de entrada) y
la de Expo de SDK 58 (qué viene en Expo Go). El código de cada pieza en `src/components/atmosphere/`.
El «uso real» sale de buscar `<Pieza` en `src/features`, `src/app`, `src/booking-app` y `src/help`.

**Lo que ya está instalado** en `apps/mobile`: Reanimated 4.7.1 (con `useReducedMotion`),
react-native-svg 15.16.0, `expo-glass-effect` y `expo-haptics`. **No** están Skia ni
`expo-linear-gradient`.

---

## Decisiones de la ola

1. **Reanimated y SVG primero; Skia solo para el vapor.** Halo, viñeta, glifo, haces, entradas y la
   celebración se hacen con lo que ya está instalado: cero megas más. Skia entra solo si hace falta
   un shader, y eso es solo el vapor.
2. **Skia llega con la ola F, no con esta.** Las gráficas de la ola F (Victory Native) dependen de
   Skia. Si F lo instala, el vapor lo aprovecha sin coste nuevo. Si F no lo instala, el vapor en el
   teléfono es un degradado quieto.
3. **En las pantallas del producto, un halo quieto arriba y nada más.** La web pinta hoy el fondo
   `hair` (rayo de luz que sigue al cursor y cabello que cae) detrás de todo `AdminShell`. En el
   teléfono no hay cursor y el dedo está siempre encima: un rayo que siga al dedo mientras hace
   scroll distrae. El fondo de la app es un halo del primario detrás de la cabecera.
4. **Lo animado vive en tres sitios:** el inicio de sesión, los estados vacíos grandes y la
   celebración de una reserva. Nunca detrás de una lista, de la agenda ni de un formulario.
5. **Movimiento reducido: todo quieto en su estado final.** Cada pieza lee `useReducedMotion()` de
   Reanimated (iOS «Reducir movimiento», Android «Quitar animaciones») y cada animación lleva
   `reduceMotion: ReduceMotion.System`. Es lo que ya hace `atmosphere.css` en la web.
   [Reanimated · useReducedMotion](https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/)
6. **Nada de animación de marca al arrancar.** Apple pide que la pantalla de arranque se parezca a la
   primera pantalla y no sea un momento de marca. El arranque es la pantalla estática de
   `expo-splash-screen` con el logo; `logo-motion` no se usa ahí.
   [HIG · Launching](https://developer.apple.com/design/human-interface-guidelines/launching)
7. **En iOS 26 el vidrio es del sistema.** Barra de pestañas, cabecera y hojas ya son de vidrio. La
   atmósfera va debajo y se ve a través; no se pinta vidrio propio. `expo-glass-effect` solo para una
   superficie que el sistema no da.
8. **La web chica se queda con sus piezas,** con menos coste: el vapor a menos resolución, sin rayo
   que siga al dedo, y el cabello con menos hebras.

### Skia frente a Reanimated + SVG

| | React Native Skia | Reanimated + react-native-svg |
|---|---|---|
| Qué da | Shaders (SkSL), ruido, desenfoque, miles de partículas en un lienzo | Formas, degradados lineales y radiales, trazos animados |
| Expo Go | Sí ([Expo · Skia](https://docs.expo.dev/versions/v58.0.0/sdk/skia/)) | Sí (los dos ya están instalados) |
| Peso | ~6 MB en iOS, ~4 MB en Android ([Skia · Bundle size](https://shopify.github.io/react-native-skia/docs/getting-started/bundle-size)) | 0 MB más |
| Web | CanvasKit en wasm, ~2,9 MB comprimido ([Skia · Web](https://shopify.github.io/react-native-skia/docs/getting-started/web)) | Nativo del navegador |
| Coste al pintar | En el hilo de la interfaz, con la GPU | Muchas rutas animadas a la vez cargan el hilo de la interfaz |
| Lo necesita | `vapor`; quizá `hair-burst` si se quieren más de 40 hebras | Todo lo demás |

El peso en web no afecta a la web chica de Barberlytics: esa es la web de verdad, no la app vía
react-native-web. Solo pesaría en la demo nativa de la doc (`VITE_NATIVE_DEMO_URL`).

### Cambios de clase que propongo

| Pieza | Hoy | Propuesta | Por qué |
|---|---|---|---|
| `reveal` | Se transforma, S | **Se absorbe** en `enter` | En el teléfono no se revela al hacer scroll: con listas recicladas falla y Apple no lo hace |
| `logo-motion` | Se transforma, M | Se transforma, **S** | Sin animación de arranque, queda el logo animado del inicio de sesión |
| `grain` | En Skia | **Imagen en mosaico** | Un PNG de ruido de 128 px pesa poco y no pide Skia |
| `halo`, `vignette`, `barber-glyph` | En Skia | **En SVG** | Son degradados y trazos; Skia no aporta nada |
| `border-beam`, `moving-border-beam` | En Skia | **En SVG + Reanimated** | Un trazo que corre por un rectángulo redondeado |
| `hair-burst` | Alcance «pr» | Alcance **«r»** | Solo celebra la reserva del cliente, que hoy es web |

---

## Fondos con material

### halo · Halo

- **Uso real hoy:** 3 archivos (`auth/LoginPage`, `booking/BookingFlow`, `booking/preview/DemoSite`).
  Además, el vapor `halo` era el fondo de la app hasta que se cambió por `hair` (`AppLayout`).
- **Tarea en el teléfono:** que la app se sienta de la marca sin quitar lectura.
- **Qué dicen:** Apple: el movimiento y el color deben servir a la comprensión, no decorar.
  [HIG · Motion](https://developer.apple.com/design/human-interface-guidelines/motion). Material: el
  color de marca en superficies grandes, en tonos bajos. [M3 · Color roles](https://m3.material.io/styles/color/roles)
- **Referentes:** el fondo de Fitness y de Música, con un color que se funde arriba (Apple).
- **Clase:** se transforma. **Corrijo** el cómo: SVG (`RadialGradient`), no Skia.
- **API móvil:** las mismas props (`x`, `y`, `size`, `strength`). El color sale del primario del tema
  nativo. Una prop nueva para el fondo de toda pantalla:

```ts
interface HaloProps {
  x?: string; y?: string; size?: string;
  strength?: number;          // 0–1; por defecto 0.16 en pantallas de producto
  placement?: "header" | "free"; // «header»: detrás de la cabecera, bajo el vidrio del sistema
}
```

- **Estados:** claro, oscuro (más fuerte en oscuro, como en la web), cambio de tema (el color cambia
  sin parpadeo), contraste aumentado (se apaga).
- **Accesibilidad:** `pointerEvents="none"` y oculto al lector. Con «Aumentar contraste» o «Reducir
  transparencia» no se pinta.
- **Tacto:** quieto. Sin háptico.
- **iOS vs Android:** en iOS 26 se ve bajo la cabecera de vidrio. En Android la barra es opaca:
  el halo empieza bajo ella.
- **Web en pantalla chica:** el mismo halo de CSS. Es el fondo de la app por debajo de 1024 px en vez
  del `hair`.
- **Preguntas abiertas:** ¿el halo arriba en todas las pantallas de la app, o solo en las raíces de
  cada pestaña?

### grain · Grain

- **Uso real hoy:** 4 archivos (inicio de sesión, reserva, flujo de reserva, sitio de demo).
- **Tarea en el teléfono:** que el fondo del inicio de sesión no se vea plano.
- **Qué dicen:** no hay pauta. En pantallas pequeñas y OLED el grano casi no se ve y cuesta pintar
  una capa más sobre todo.
- **Referentes:** sin verificar.
- **Clase:** se transforma. **Corrijo** el cómo: una imagen PNG de ruido en mosaico, a 3–4 % de
  opacidad. El SVG de la web usa `feTurbulence`, y react-native-svg no tiene ese filtro.
- **API móvil:** `scope` se queda (`page` o `container`). Se va el modo de mezcla `soft-light`: React
  Native no mezcla capas; se compensa con la opacidad.
- **Estados:** claro y oscuro (dos opacidades). Contraste aumentado: no se pinta.
- **Accesibilidad:** oculto al lector, sin toques.
- **Tacto:** quieto.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿vale la pena en el teléfono? Propongo solo en el inicio de sesión.

### vignette · Vignette

- **Uso real hoy:** 1 archivo (`auth/LoginPage`).
- **Tarea en el teléfono:** centrar la mirada en el formulario de entrada.
- **Qué dicen:** sin pauta propia.
- **Referentes:** sin verificar.
- **Clase:** se transforma. **Corrijo** el cómo: SVG radial, no Skia.
- **API móvil:** sin props, como en la web. En oscuro es sombra; en claro, velo del primario.
- **Estados:** claro, oscuro.
- **Accesibilidad:** oculta al lector.
- **Tacto:** quieta.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

### vapor · Vapor

- **Uso real hoy:** detrás de todo `AdminShell` (`config.backdrop`). `AppLayout` lo fija en `hair`
  para todas las pantallas, a media resolución y 24 cuadros. Diez formas de shader
  (`full`, `side`, `column`, `floor`, `corner`, `veil`, `fog`, `ceiling`, `margin`, `halo`) y diez
  fondos de módulo guardados.
- **Tarea en el teléfono:** el momento de marca del inicio de sesión. Nada más.
- **Qué dicen:** Apple: evitar movimiento que no aporta y respetar «Reducir movimiento».
  [HIG · Motion](https://developer.apple.com/design/human-interface-guidelines/motion) ·
  [M3 · Motion](https://m3.material.io/styles/motion/overview)
- **Referentes:** el fondo animado de la pantalla de bienvenida de Tiempo (Apple).
- **Clase:** se transforma. Confirmada, con alcance corto: solo la forma `full` del inicio de
  sesión, y solo si Skia ya está por la ola F. Si no, un degradado quieto con los colores del vapor.
- **API móvil:** `shape` limitado a `full`, `veil` y `fade`. Se van `maxDpr`, `fps` y el puntero. El
  shader GLSL de `shaders.ts` se pasa a SkSL (`Skia.RuntimeEffect.Make`), con el tiempo como
  `useClock()` de Skia.

```ts
interface VaporProps {
  shape?: "full";                 // las demás formas no van al teléfono
  veil?: "strong" | "soft" | "none";
  fade?: "bottom" | "none";
  paused?: boolean;               // la pantalla lo para al perder el foco
}
```

- **Estados:** animado; quieto con movimiento reducido (un cuadro); en segundo plano (parado);
  batería baja (parado: `expo-battery` con `isLowPowerModeEnabled`); sin Skia (degradado).
- **Accesibilidad:** oculto al lector. Con «Reducir movimiento», un cuadro quieto.
- **Tacto:** sin toque ni háptico. El dedo no lo remueve.
- **iOS vs Android:** en Android de gama baja, 30 cuadros como tope.
- **Web en pantalla chica:** con dedo (`pointer: coarse`), el fondo `hair` pasa a `halo` quieto. Hoy
  `pointermove` también corre al arrastrar con el dedo: el rayo seguiría el scroll.
- **Preguntas abiertas:** ¿vale 6 MB solo para el vapor del inicio de sesión, si la ola F no trae
  Skia? Mi respuesta es no: degradado quieto.

---

## Entradas

### enter · Enter

- **Uso real hoy:** 2 archivos (`auth/LoginPage`, `customers2/FollowUpMomentDetail`).
- **Tarea en el teléfono:** que el contenido de una portada aparezca con un gesto corto, sin esperar.
- **Qué dicen:** Apple: animaciones breves y con propósito; nada que retrase la tarea. Material:
  entradas de 150–300 ms con la curva «emphasized decelerate».
  [M3 · Easing and duration](https://m3.material.io/styles/motion/easing-and-duration)
- **Referentes:** la entrada de las tarjetas de Wallet (Apple).
- **Clase:** se transforma. Confirmada. Absorbe a `reveal`.
- **API móvil:** `entering` de Reanimated (`FadeInUp.duration(…)`) con los tokens de movimiento de
  Vaho. Se mantiene `delay` para escalonar.

```ts
interface EnterProps {
  delay?: number;             // ms; escalonar de 40 en 40, no más de 5 piezas
  distance?: number;          // px de ascenso; por defecto 14, como la web
  children: React.ReactNode;
}
```

- **Estados:** primera vez (anima), al volver a la pantalla (no anima otra vez), movimiento reducido
  (aparece sin moverse).
- **Accesibilidad:** el contenido está en el árbol desde el primer cuadro: el lector no espera.
- **Tacto:** sin háptico.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

### reveal · Reveal

- **Uso real hoy:** 0 en el producto.
- **Tarea en el teléfono:** ninguna propia.
- **Qué dicen:** Apple no hace aparecer contenido al hacer scroll en sus apps.
- **Referentes:** —
- **Clase:** **corrijo:** se absorbe en `enter`. En una lista de FlashList las filas se reciclan y una
  entrada por fila se repite o se corta. Lo que en la web va bajo el pliegue, en el teléfono ya está.
- **API móvil:** ninguna.
- **Estados / Accesibilidad / Tacto / iOS vs Android:** no aplica.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se confirma no construirla?

---

## Personalidad del oficio

### barber-glyph · BarberGlyph

- **Uso real hoy:** 0 en pantallas; lo usan `BarberScene` y las piezas de marca.
- **Tarea en el teléfono:** la única pieza de personalidad de un estado vacío grande o del inicio de
  sesión: un peine o una navaja muy tenue.
- **Qué dicen:** sin pauta propia; la regla del usuario pide uno, tenue.
- **Referentes:** sin verificar.
- **Clase:** se transforma. **Corrijo** el cómo: SVG (las mismas rutas), no Skia. Alcance «p».
- **API móvil:** las mismas props (`variant: "comb" | "razor"`, `rotate`, `floating`). `floating`
  con Reanimated (`withRepeat`, 14 s).
- **Estados:** quieto, flotando, movimiento reducido (quieto).
- **Accesibilidad:** oculto al lector.
- **Tacto:** sin toque.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿en qué estados vacíos? Propongo solo «sin citas hoy» de la agenda.

### hair-burst · HairBurst

- **Uso real hoy:** 1 archivo (`booking/flow/ReservedHairBurst`): la celebración de la reserva.
- **Tarea en el teléfono:** el cliente acaba de reservar y la pantalla lo celebra.
- **Qué dicen:** Apple: celebrar un logro con medida y respetar «Reducir movimiento».
  [HIG · Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback)
- **Referentes:** el confeti de Mensajes (Apple).
- **Clase:** se transforma. **Corrijo** el alcance a «r»: en la plataforma nada lo usa.
- **API móvil:** hasta 40 hebras con SVG (`Path`) y Reanimated, o con Skia (`Atlas`) si la ola F ya lo
  trae. Háptico `success` al empezar. Las tijeras y el sonido quedan fuera en la primera versión.

```ts
interface HairBurstProps {
  count?: number;             // por defecto 32 en el teléfono (la web usa más)
  onDone?: () => void;        // ~4,5 s
}
```

- **Estados:** cayendo, terminado (se desmonta), movimiento reducido (no se monta; queda el
  háptico y el mensaje).
- **Accesibilidad:** oculto al lector; el logro se anuncia con el texto de la pantalla.
- **Tacto:** `success` una vez.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** el canvas de hoy con la mitad de hebras por debajo de 1024 px.
- **Preguntas abiertas:** ¿la reserva del cliente llegará a ser nativa? Si no, esta pieza no se
  construye en la app.

### logo-motion · LogoMotion

- **Uso real hoy:** 0 en el producto; vive en las páginas de marca.
- **Tarea en el teléfono:** decir «entrando» mientras se comprueba el código del inicio de sesión.
- **Qué dicen:** Apple: el arranque no es un momento de marca; Android 12+ tiene su propia pantalla
  de arranque con el icono. [HIG · Launching](https://developer.apple.com/design/human-interface-guidelines/launching) ·
  [Android · Splash screens](https://developer.android.com/develop/ui/views/launch/splash-screen)
- **Referentes:** sin verificar.
- **Clase:** se transforma. **Corrijo** el esfuerzo de M a S: solo el gesto de latido, en el inicio
  de sesión.
- **API móvil:** `height`, `loop`, `label`. La marca en SVG (ya hay `BarberlyticsLogo`) con escala y
  opacidad de Reanimated.
- **Estados:** latiendo (esperando), listo (un último gesto y se va), movimiento reducido (logo
  quieto y un `Spinner` de la ola B).
- **Accesibilidad:** `label` («Entrando») como `accessibilityLabel` con rol de progreso.
- **Tacto:** sin háptico.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se usa también como carga de la primera sincronización?

---

## Haces de borde

### border-beam · BorderBeam

- **Uso real hoy:** 1 archivo (`booking/variants/chat/ChatHome`).
- **Tarea en el teléfono:** destacar una sola tarjeta: el plan recomendado o la entrada al chat.
- **Qué dicen:** Apple: el movimiento continuo cansa; usarlo poco.
  [HIG · Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- **Referentes:** sin verificar.
- **Clase:** se transforma. **Corrijo** el cómo: un `Rect` redondeado de SVG con `strokeDasharray`
  y `strokeDashoffset` animados con `useAnimatedProps`.
- **API móvil:** las mismas props (`size`, `duration`, `borderWidth`, `colorFrom`, `colorTo`,
  `delay`). Se va `anchor`. El radio lo pasa el padre (`radius`), porque en React Native no se lee.
- **Estados:** animado, movimiento reducido (borde quieto con el degradado), fuera de pantalla (parado).
- **Accesibilidad:** oculto al lector.
- **Tacto:** sin háptico.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

### moving-border-beam · MovingBorderBeam

- **Uso real hoy:** 3 archivos: `chat/ChatComposer`, `app-shell/AgentView` y `help/HelpSearchBox`.
  Es la señal de «esto es IA».
- **Tarea en el teléfono:** que el campo del chat con Clipper se reconozca como IA.
- **Qué dicen:** sin pauta; Apple pide que el movimiento no compita con escribir.
- **Referentes:** el borde de color de Siri en iOS 18 (Apple).
- **Clase:** se transforma. **Corrijo** el cómo: igual que `border-beam`, con el degradado de IA.
- **API móvil:** las mismas props que hoy, más `active` para que corra solo mientras la IA piensa.

```ts
interface MovingBorderBeamProps {
  radius: number;
  active?: boolean;           // por defecto true; el composer lo apaga mientras se escribe
  duration?: number;
}
```

- **Estados:** en reposo (quieto), pensando (corre), escribiendo (quieto), movimiento reducido
  (quieto).
- **Accesibilidad:** oculto al lector; «pensando» se anuncia desde `ai-analyzing-state` (ola H).
- **Tacto:** sin háptico.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿corre siempre o solo mientras la IA responde? Propongo lo segundo.

---

## Orden de construcción

0. **Decidir Skia con la ola F.** Si F instala Skia, el vapor va en shader; si no, degradado quieto.
1. **La base:** `halo` (SVG) como fondo de la app, con el tema y el contraste aumentado.
2. **Inicio de sesión:** `vignette` → `grain` (PNG) → `enter` → `logo-motion` → `barber-glyph`.
3. **IA:** `moving-border-beam` → `border-beam` (comparten el trazo animado).
4. **Si Skia está:** `vapor` (forma `full`).
5. **Solo si la reserva es nativa:** `hair-burst`.
6. **No se construye:** `reveal` (se absorbe en `enter`).

## Riesgos

- **Peso de Skia.** ~6 MB en iOS y ~4 MB en Android. Solo compensa si las gráficas de la ola F
  también lo usan.
- **SVG animado en Android de gama baja.** Varias rutas animadas a la vez cargan el hilo de la
  interfaz. Por eso un haz por pantalla y 32 hebras como máximo.
- **El shader no se copia tal cual.** GLSL de WebGL y SkSL se parecen pero no son lo mismo. El paso
  de `shaders.ts` es una traducción, con pruebas de color en claro y oscuro.
- **El vidrio de iOS 26 cambia lo que se ve.** El halo bajo la cabecera de vidrio se verá distinto en
  cada iPhone. Hay que mirarlo en uno real.
- **Contraste.** Un halo o un grano sobre el texto tenue puede bajar el contraste por debajo de AA.
  Se mide con la herramienta de la web antes de dar por buena cada pantalla.
- **Batería.** Lo animado y continuo gasta. Todo se para en segundo plano, fuera de pantalla y con el
  modo de bajo consumo.
- **Referentes sin capturas.** Ninguna decisión se apoya en apps del sector; falta mirarlas.
