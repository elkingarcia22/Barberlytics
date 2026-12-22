import type { PieceSpecs, Reference } from "../spec";

/** Lote 05: marca y movimiento (atmósfera). Investigación en `docs/movil/piezas/<id>.md`. */

const HIG_MOTION: Reference = { system: "Apple HIG", how: "Movimiento con propósito y breve; en apps, nada de animar lo que se ve a menudo.", url: "https://developer.apple.com/design/human-interface-guidelines/motion" };
const HIG_A11Y: Reference = { system: "Apple HIG", how: "Con «Reducir movimiento» se recorta lo automático y repetido; con «Aumentar contraste», más contraste.", url: "https://developer.apple.com/design/human-interface-guidelines/accessibility" };
const HIG_LAUNCH: Reference = { system: "Apple HIG", how: "La pantalla de arranque se parece a la primera pantalla y no es un momento de marca.", url: "https://developer.apple.com/design/human-interface-guidelines/launching" };
const HIG_MATERIALS: Reference = { system: "Apple HIG", how: "El vidrio es de controles y navegación; el fondo de la app va debajo, en la capa de contenido.", url: "https://developer.apple.com/design/human-interface-guidelines/materials" };
const M3_MOTION: Reference = { system: "Material 3", how: "Lo que entra usa *emphasized decelerate*, de 50 a 600 ms según la distancia; no hay patrón para adornos en bucle.", url: "https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md" };
const ANDROID_SPLASH: Reference = { system: "Android", how: "Android 12+ pone su arranque con el icono, animado como mucho 1000 ms en teléfonos.", url: "https://developer.android.com/develop/ui/views/launch/splash-screen" };
const ATLASSIAN_MOTION: Reference = { system: "Atlassian", how: "Entradas de 150 a 400 ms; lo expresivo, para la bienvenida o un hito; con movimiento reducido, nada.", url: "https://atlassian.design/foundations/motion" };
const CARBON_MOTION: Reference = { system: "Carbon", how: "Movimiento reducido en móvil y tableta; si la gente lo nota a menudo, se recorta.", url: "https://carbondesignsystem.com/elements/motion/overview/" };
const WCAG_PAUSE: Reference = { system: "WCAG 2.2", how: "Lo que se mueve solo más de 5 s junto a otro contenido necesita cómo pararse.", url: "https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html" };
const RN_A11Y: Reference = { system: "React Native", how: "`AccessibilityInfo` dice si se pidió menos transparencia o más contraste en iOS y Android.", url: "https://reactnative.dev/docs/accessibilityinfo" };
const RN_SVG: Reference = { system: "react-native-svg", how: "Tiene `RadialGradient`; `feTurbulence` sigue sin implementar.", url: "https://github.com/software-mansion/react-native-svg/blob/main/USAGE.md" };

export const SPECS_LOTE05: PieceSpecs = {
  enter: {
    aspects: {
      medidas: {
        web: "Sube 14 px en 500 ms con `ease-out-expo` y ocupa lo que su contenido. No tiene área táctil propia.",
        app: "Sube 14 pt en 300 ms con la curva de entrada de Material. El área táctil es la de su hijo.",
      },
      tocar: {
        web: "No se toca: el clic va al contenido, activo desde el primer cuadro.",
        app: "No se toca ni vibra: el hijo responde al dedo mientras entra.",
      },
      estados: {
        web: "Entrando y visible; vuelve a animar en cada montaje. Con «reducir movimiento», visible desde el principio.",
        app: "Entrando, visible y ya visto: al volver a la pantalla no anima otra vez. Con «Reducir movimiento», aparece quieto.",
      },
      disposicion: {
        web: "Envuelve bloques sobre el pliegue; en el inicio de sesión escalona logo, titular y texto a 0, 80, 140 y 200 ms.",
        app: "Hasta cinco bloques al abrir una pantalla, de 40 en 40 ms. Nunca filas de una lista.",
      },
      lector: {
        web: "Un `div` sin rol; el contenido está en el DOM y se lee aunque la animación no termine.",
        app: "Una `Animated.View` sin rol ni nombre; el lector encuentra el contenido desde el primer cuadro.",
      },
      soloApp: {
        web: "No existen en la web: el ascenso es fijo y la entrada se repite en cada montaje.",
        app: "`distance` para el ascenso y la memoria de pantalla ya vista.",
      },
      soloWeb: {
        web: "Las props de `div`, como `className`, y una animación de CSS que no espera al JavaScript.",
        app: "No existen en la app: el estilo va en el hijo y la animación la mueve Reanimated.",
      },
    },
    references: [
      HIG_MOTION,
      M3_MOTION,
      ATLASSIAN_MOTION,
      { system: "Reanimated", how: "`entering` con `.duration()`, `.delay()` y `.reduceMotion()`; los fundidos duran 300 ms.", url: "https://docs.swmansion.com/react-native-reanimated/docs/layout-animations/entering-exiting-animations/" },
    ],
  },

  reveal: {
    aspects: {
      medidas: {
        web: "Sube 14 px en 500 ms cuando se ve el 15 % de su alto. No tiene área táctil propia.",
        app: "Sin medidas propias: se absorbe en `Enter`, que sube 14 pt en 300 ms al abrir la pantalla.",
      },
      tocar: {
        web: "No se toca: aparece con el scroll de la rueda, del teclado o del dedo.",
        app: "No se toca: lo que asoma al deslizar ya está pintado, sin entrada.",
      },
      estados: {
        web: "Oculto bajo el pliegue y revelado, una sola vez. Con «reducir movimiento», revelado enseguida.",
        app: "No hay estado oculto: todo lo de la pantalla está visible al abrirla.",
      },
      disposicion: {
        web: "Secciones largas de landing y doc; con `as=\"li\"` y `delay` escalona una lista o rejilla.",
        app: "FlashList recicla filas: una entrada por fila se repetiría al volver a subir.",
      },
      lector: {
        web: "El contenido está en el DOM aunque se vea transparente: el lector lo lee antes de que aparezca.",
        app: "Sin pieza, nada queda transparente: lo que lee el lector coincide con lo que se ve.",
      },
      soloApp: {
        web: "No aplica: la web no necesita sustituto, el observador funciona con su scroll.",
        app: "No aplica: no hay pieza propia, su trabajo lo hace `Enter` al abrir la pantalla.",
      },
      soloWeb: {
        web: "El `IntersectionObserver`, `as` para elegir etiqueta y el retardo escalonado.",
        app: "No existen en la app: no hay etiquetas HTML y nada se anima al hacer scroll.",
      },
    },
    references: [HIG_MOTION, M3_MOTION, CARBON_MOTION, ATLASSIAN_MOTION],
  },

  foil: {
    aspects: {
      medidas: {
        web: "Hereda la letra de su titular, como el `Heading` de nivel 1 del inicio de sesión. El barrido dura 7 s.",
        app: "La palabra mide lo que su `Heading`: 28 pt en el inicio de sesión, sin lámina.",
      },
      tocar: {
        web: "No se toca: es texto de un titular, sin enlace ni foco.",
        app: "No se toca: es una palabra del titular, sin gesto ni haptic.",
      },
      estados: {
        web: "Brillando en bucle cada 7 s. Con «reducir movimiento», la lámina queda quieta.",
        app: "Un solo estado: la palabra en el primario del tema, quieta en claro y en oscuro.",
      },
      disposicion: {
        web: "Una o dos palabras de un titular, en `em` o `strong`, en el inicio de sesión y la landing.",
        app: "La palabra de acento en su propia línea del titular del inicio de sesión, con `tone=\"primary\"`.",
      },
      lector: {
        web: "Se lee como texto normal: `em` no cambia la voz del lector.",
        app: "El titular se lee entero de una vez, con `accessibilityRole=\"header\"`.",
      },
      soloApp: {
        web: "No aplica: la web no echa nada en falta, ya tiene la lámina.",
        app: "No aplica: la app no suma nada a la palabra, solo le pone el color del tema.",
      },
      soloWeb: {
        web: "La lámina con `background-clip: text`, el barrido de 7 s y `as` para elegir etiqueta.",
        app: "No existen en la app: recortar un degradado al texto pide `MaskedView`, y un brillo en bucle distrae.",
      },
    },
    references: [HIG_MOTION, HIG_A11Y, M3_MOTION, WCAG_PAUSE],
  },

  grain: {
    aspects: {
      medidas: {
        web: "Mosaico de 160 px con `feTurbulence`, opacidad 0,4 y mezcla `soft-light`. No tiene área táctil.",
        app: "PNG de ruido de 128 pt en mosaico, a 3 o 4 % de opacidad, a toda la pantalla.",
      },
      tocar: {
        web: "No se toca: `pointer-events: none` deja pasar el clic.",
        app: "No se toca: `pointerEvents=\"none\"` deja pasar el dedo al formulario.",
      },
      estados: {
        web: "Uno solo, quieto, que pinta igual en claro y en oscuro.",
        app: "Claro y oscuro con dos opacidades. Con más contraste pedido en el sistema, no se pinta.",
      },
      disposicion: {
        web: "Capa de fondo con `scope` en `container` o `page`: inicio de sesión, reserva y sitio de demo.",
        app: "Solo detrás del inicio de sesión, con `scope=\"page\"`. Ninguna pantalla de trabajo lleva grano.",
      },
      lector: {
        web: "`aria-hidden`: el lector no lo encuentra.",
        app: "Oculto con `accessibilityElementsHidden` e `importantForAccessibility`: el lector lo salta.",
      },
      soloApp: {
        web: "No existe en la web: el grano se pinta con cualquier ajuste de contraste.",
        app: "Se apaga con «Aumentar contraste» en iOS y con el texto de alto contraste de Android.",
      },
      soloWeb: {
        web: "El filtro `feTurbulence` y la mezcla `soft-light`, que el navegador pinta sin imagen.",
        app: "No existen en la app: react-native-svg no implementa `feTurbulence` y React Native no mezcla capas.",
      },
    },
    references: [HIG_MATERIALS, HIG_A11Y, M3_MOTION, RN_A11Y, RN_SVG],
  },

  "hair-burst": {
    aspects: {
      medidas: {
        web: "Un `canvas` a todo el contenedor; `density` 10 pone unos 37 pelos en un celular. Dura unos 4,6 s.",
        app: "Capa a toda la pantalla con 32 hebras de 16 a 36 pt y 40 como tope. Dura unos 4,5 s.",
      },
      tocar: {
        web: "No se toca: el clic pasa a la confirmación de debajo.",
        app: "No se toca: el dedo pasa a la pantalla. Al empezar, una vibración `success`.",
      },
      estados: {
        web: "Cayendo y terminado, con `onDone`. Con «reducir movimiento» no cae y avisa enseguida.",
        app: "Cayendo y terminado, que se desmonta. Con «Reducir movimiento» no se monta y quedan la vibración y el texto.",
      },
      disposicion: {
        web: "Sobre la confirmación de la reserva, desde arriba del contenedor o desde el corte de las tijeras.",
        app: "Sobre la pantalla de reserva hecha, cayendo desde la cabecera, una sola vez por reserva.",
      },
      lector: {
        web: "Un `canvas` decorativo: el logro lo dice el texto de la confirmación.",
        app: "Oculto al lector; la pantalla anuncia «Reserva confirmada» con `announceForAccessibility`.",
      },
      soloApp: {
        web: "No existe en la web: el navegador no vibra al celebrar.",
        app: "La vibración `success` de `expo-haptics`, a la vez que el primer pelo.",
      },
      soloWeb: {
        web: "`scissors`, `sound` y `cutY`: tijeras que cortan y suenan con Web Audio.",
        app: "No existen en la app: las tijeras y el sonido quedan fuera de la primera versión.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Confirmar lo importante al terminar, con color, texto, sonido y háptico a la vez.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
      { system: "Apple HIG", how: "El patrón de éxito es para algo que salió bien, con la intensidad de su animación.", url: "https://developer.apple.com/design/human-interface-guidelines/playing-haptics" },
      { system: "Android", how: "Menos es más: lo importante vibra más fuerte y nada de vibraciones largas.", url: "https://developer.android.com/develop/ui/views/haptics/haptics-principles" },
      ATLASSIAN_MOTION,
    ],
  },

  "hair-canvas": {
    aspects: {
      medidas: {
        web: "Un `canvas` a todo su contenedor, con una hebra por cada 22 000 px² y 70 como tope.",
        app: "No se construye. El inicio de sesión lleva `Halo` a todo el ancho y unos 400 pt de alto.",
      },
      tocar: {
        web: "No se toca: el clic pasa al formulario de entrada.",
        app: "No se toca: el halo que lo sustituye deja pasar el dedo y no vibra.",
      },
      estados: {
        web: "Cayendo en bucle; parado fuera de pantalla o con la pestaña oculta. Con «reducir movimiento» no se monta.",
        app: "El halo tiene un solo estado, quieto, y se apaga con los ajustes de contraste y transparencia.",
      },
      disposicion: {
        web: "Detrás del formulario del inicio de sesión y de la portada de la landing; `onChrome` sobre el cromo oscuro.",
        app: "Detrás del inicio de sesión van `Halo` y `Grain`; en las pantallas de trabajo, solo el halo de la cabecera.",
      },
      lector: {
        web: "Es decorativo y va dentro de un `div` con `aria-hidden`.",
        app: "El halo que lo sustituye queda oculto al lector y sin toques.",
      },
      soloApp: {
        web: "No existe en la web: allí el fondo del inicio de sesión sí se mueve.",
        app: "No aplica: la app no suma nada propio, pone un fondo quieto.",
      },
      soloWeb: {
        web: "Hebras en bucle, `density`, `onChrome` y la paleta que se relee al cambiar de tema.",
        app: "No existen en la app: un fondo en bucle gasta batería y distrae mientras escribes el código.",
      },
    },
    references: [HIG_MOTION, HIG_A11Y, M3_MOTION, WCAG_PAUSE, CARBON_MOTION],
  },

  halo: {
    aspects: {
      medidas: {
        web: "Elipse de `52rem 28rem` (832 × 448 px) en `50% 22%`, con `strength` 0,18. No tiene área táctil.",
        app: "Elipse a todo el ancho y unos 320 pt de alto detrás de la cabecera, con `strength` 0,16.",
      },
      tocar: {
        web: "No se toca: `pointer-events: none` deja pasar el clic.",
        app: "No se toca: `pointerEvents=\"none\"` y sin haptic.",
      },
      estados: {
        web: "Uno, quieto, con la fuerza que le pases en claro y en oscuro.",
        app: "Claro, oscuro algo más fuerte y apagado con «Aumentar contraste» o «Reducir transparencia».",
      },
      disposicion: {
        web: "Capa absoluta en un padre `relative`; tres en el inicio de sesión y uno detrás de un titular.",
        app: "Con `placement=\"header\"` arriba de cada pantalla raíz; en iOS 26, bajo la cabecera de vidrio.",
      },
      lector: {
        web: "`aria-hidden`: no aparece en el árbol de accesibilidad.",
        app: "Oculto con `accessibilityElementsHidden` e `importantForAccessibility`.",
      },
      soloApp: {
        web: "No existe en la web: allí el halo no mira los ajustes de contraste.",
        app: "`placement` y el apagado con los ajustes de contraste y transparencia del sistema.",
      },
      soloWeb: {
        web: "`size` en cualquier longitud CSS, como `60rem 40rem`, y varios halos apilados por pantalla.",
        app: "No existen en la app: `size` va en pt o porcentaje y hay un halo por pantalla.",
      },
    },
    references: [HIG_MATERIALS, HIG_A11Y, M3_MOTION, RN_A11Y, RN_SVG],
  },

  "logo-growth": {
    aspects: {
      medidas: {
        web: "Escenario a todo el ancho y `h-80` (320 px); la animación dura 4,4 s.",
        app: "No se construye. El logo de la app es `BarberlyticsLogo` de 44 pt en el inicio de sesión.",
      },
      tocar: {
        web: "No se toca: arranca sola al verse la mitad, o la lleva `progress` desde otro control.",
        app: "No se toca: el logo del inicio de sesión es quieto y no responde al dedo.",
      },
      estados: {
        web: "Esperando, creciendo y terminado. Con «reducir movimiento», el logo terminado.",
        app: "Un solo estado, el logo terminado; mientras se comprueba el código, late con `LogoMotion`.",
      },
      disposicion: {
        web: "Escenario propio en la página de marca y en la landing, con el ancho de su contenedor.",
        app: "El logo va arriba del inicio de sesión; la app no tiene página de marca.",
      },
      lector: {
        web: "El escenario se nombra con `label`, «Barberlytics» por defecto.",
        app: "El logo se lee «Barberlytics» con `accessibilityRole=\"image\"`.",
      },
      soloApp: {
        web: "No existe en la web: allí la marca también se presenta con la animación.",
        app: "No aplica: la app no suma nada, se queda con el logo quieto.",
      },
      soloWeb: {
        web: "La animación entera, `progress` para llevarla a mano y `durationMs`.",
        app: "No existen en la app: 4,4 s de marca retrasan la tarea, y el arranque no es momento de marca.",
      },
    },
    references: [HIG_LAUNCH, HIG_MOTION, ANDROID_SPLASH, ATLASSIAN_MOTION],
  },

  "logo-motion": {
    aspects: {
      medidas: {
        web: "La flecha mide 56 px de alto en latido y carga; el logotipo, 34 en entrada y brillo.",
        app: "Solo la flecha en latido, de 56 pt, en el centro mientras se comprueba el código.",
      },
      tocar: {
        web: "No se toca: es una imagen con nombre o un adorno.",
        app: "No se toca ni vibra: el haptic lo da el resultado de la entrada.",
      },
      estados: {
        web: "Cuatro gestos con `kind`, en bucle o una vez con `loop`. Con «reducir movimiento», el logo final.",
        app: "Latiendo mientras espera y quieto al terminar. Con «Reducir movimiento», logo quieto y un `Spinner` al lado.",
      },
      disposicion: {
        web: "Donde lo pongas, con el ancho del logo; hoy solo en la página de marca.",
        app: "Solo en el inicio de sesión. El arranque es la imagen quieta de `expo-splash-screen`.",
      },
      lector: {
        web: "Con `label` es `role=\"img\"` con ese nombre; sin él, `aria-hidden`.",
        app: "`accessibilityRole=\"progressbar\"` con «Entrando», que se anuncia al empezar.",
      },
      soloApp: {
        web: "No existe en la web: no hay pantalla de arranque que respetar.",
        app: "El cambio a `Spinner` con «Reducir movimiento», para que siga diciendo que espera.",
      },
      soloWeb: {
        web: "Los gestos `loader`, `entrance` y `shine`, y el logotipo completo con el nombre.",
        app: "No existen en la app: con un gesto basta y el nombre ya está en la pantalla.",
      },
    },
    references: [
      HIG_LAUNCH,
      { system: "Apple HIG", how: "Los indicadores son pasajeros: salen mientras dura la operación y se van al terminar.", url: "https://developer.apple.com/design/human-interface-guidelines/progress-indicators" },
      ANDROID_SPLASH,
      ATLASSIAN_MOTION,
    ],
  },

  marquee: {
    aspects: {
      medidas: {
        web: "Banda a todo el ancho de unos 60 px, letra de 18 y una vuelta cada 48 s.",
        app: "No se construye. Las mismas palabras van quietas, con letra de 17 pt, en párrafo o etiquetas.",
      },
      tocar: {
        web: "No se toca; con el puntero encima se pausa.",
        app: "No se toca: el texto quieto no necesita pausa, y el dedo no se posa sin pulsar.",
      },
      estados: {
        web: "Corriendo y en pausa al pasar el puntero. Con «reducir movimiento», lista fija que envuelve.",
        app: "Un solo estado, quieto. No hay pausa porque nada corre.",
      },
      disposicion: {
        web: "Franja entre secciones de la landing, con bordes arriba y abajo y los extremos fundidos.",
        app: "Lo que diría el ticker va como texto o etiquetas que envuelven en varias líneas.",
      },
      lector: {
        web: "`aria-hidden`: lo que dice tiene que estar también en el contenido de la página.",
        app: "El texto quieto se lee como cualquier párrafo; no hay nada que ocultar.",
      },
      soloApp: {
        web: "No existe en la web: allí el vocabulario corre en bucle.",
        app: "No aplica: la app no suma nada, deja el texto quieto.",
      },
      soloWeb: {
        web: "El bucle sin costura, `duration` y la pausa al pasar encima.",
        app: "No existen en la app: sin puntero no se pausa, y lo que corre más de 5 s pide cómo pararlo.",
      },
    },
    references: [
      WCAG_PAUSE,
      HIG_A11Y,
      M3_MOTION,
      { system: "Ant Design Mobile", how: "`NoticeBar` corre a 50 px/s tras 2 s, o envuelve con `wrap`; es un aviso, no un adorno.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/notice-bar/index.en.md" },
    ],
  },

  "pole-ring": {
    aspects: {
      medidas: {
        web: "Anillo de `56rem` (896 px) por defecto, `opacity` 0,6 y una vuelta cada 80 s.",
        app: "No se construye. La cabecera lleva `Halo` a todo el ancho y unos 320 pt de alto.",
      },
      tocar: {
        web: "No se toca: `pointer-events-none` deja pasar el clic.",
        app: "No se toca: el halo que lo sustituye deja pasar el dedo.",
      },
      estados: {
        web: "Girando en bucle. Con «reducir movimiento», quieto.",
        app: "El halo que lo sustituye es quieto y se apaga con los ajustes de contraste.",
      },
      disposicion: {
        web: "Centrado detrás de un titular o un panel, dentro de un padre `relative`.",
        app: "Ninguna pantalla de la app lleva rueda; la marca es el halo de arriba.",
      },
      lector: {
        web: "`aria-hidden`: es decorativo.",
        app: "El halo que lo sustituye queda oculto al lector.",
      },
      soloApp: {
        web: "No existe en la web: allí la rueda sí gira detrás del titular.",
        app: "No aplica: la app no suma nada propio a la rueda.",
      },
      soloWeb: {
        web: "Las franjas en `repeating-conic-gradient`, `size`, `opacity` y el giro de 80 s.",
        app: "No existen en la app: una rueda que gira detrás de una lista quita lectura y gasta batería.",
      },
    },
    references: [
      HIG_MOTION,
      HIG_A11Y,
      M3_MOTION,
      { system: "Fluent 2", how: "Lo lineal solo para lo que gira a ritmo fijo; el movimiento, limitado al elemento enfocado.", url: "https://fluent2.microsoft.design/motion" },
    ],
  },
};
