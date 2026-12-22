import type { PieceSpecs } from "../spec";

/** empty-state-action-button, screen-skeletons, spinner, thema-toaster, feedback-campaign, feedback-dialog, feedback-launcher, guided-tour, color-picker, condition-builder, field. */
export const SPECS_LOTE12: PieceSpecs = {
  "empty-state-action-button": {
    aspects: {
      medidas: {
        web: "44 px de alto (`h-11`), 16 de relleno a los lados, letra de 13 seminegrita y `rounded-xl` con borde fino.",
        app: "Es el `Button` `default`: 44 pt (48 dp en Android), letra de 17 y `rounded-xl`.",
      },
      tocar: {
        web: "Clic, Intro o espacio. Al pasar el puntero, borde y fondo toman el primario; al pulsar, encoge un poco.",
        app: "`onPress` con el oscurecido de iOS o el ripple de Android. No vibra: todavía no cambia nada.",
      },
      estados: {
        web: "Reposo, encima, foco, pulsado y desactivado.",
        app: "Reposo, pulsado, cargando y desactivado. No hay «encima»: el dedo no flota.",
      },
      disposicion: {
        web: "En fila junto a la alternativa de IA, con el mismo peso.",
        app: "Apilados a lo ancho dentro de `EmptyState`: la IA arriba y este debajo, bajo el pulgar.",
      },
      lector: {
        web: "Un `button` nativo; el nombre es su texto y el icono no se lee.",
        app: "`role=\"button\"` con el texto como nombre. El icono es decorativo.",
      },
      soloApp: {
        web: "No existen en la web: el ancho completo se pide con `className` y la carga, a mano.",
        app: "`fullWidth` y `loading`, que ya trae `Button`. No hay pieza propia: es `variant=\"outline\"`.",
      },
      soloWeb: {
        web: "El hover que pinta el borde en primario y el encogido a 0,98 al pulsar.",
        app: "No existen en la app: sin puntero no hay hover y el pulsado lo pone el sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Blanco de 44 × 44 pt y uno o dos botones destacados por vista; el resto, con menos peso.", url: "https://developer.apple.com/design/human-interface-guidelines/buttons" },
      { system: "Material 3", how: "El botón con contorno es la acción de peso medio junto a la rellena.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/CommonButton.md" },
      { system: "Polaris", how: "Un solo botón principal por estado vacío; lo demás, con menos peso.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/empty-state.mdx" },
      { system: "Ant Design Mobile", how: "El bloque vacío trae imagen, título y texto; la acción la pone quien lo usa.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/error-block/index.en.md" },
    ],
  },

  "screen-skeletons": {
    aspects: {
      medidas: {
        web: "Filtros de 36 px de alto y 160 a 208 de ancho, pestañas de 36 × 112 y la fila de la `Card`.",
        app: "Tarjeta de 64 pt como la de `AttentionCenter`, chips de 32 y filas de 56.",
      },
      tocar: {
        web: "No se tocan: son formas mientras llega el contenido.",
        app: "Las formas no se tocan, pero la pantalla sí se arrastra para actualizar mientras carga.",
      },
      estados: {
        web: "Late despacio; con movimiento reducido se queda quieto.",
        app: "Late o queda quieto con «Reducir movimiento». Si la carga no llega, la pantalla cambia la silueta por su aviso.",
      },
      disposicion: {
        web: "Filtros en fila; bajo 640 px se apilan a lo ancho. El cajón con pestañas va a la derecha.",
        app: "Filtros en una fila de chips con scroll lateral, nunca apilados. El cajón con pestañas es una hoja.",
      },
      lector: {
        web: "`LoadingRegion` con `role=\"status\"` y `aria-busy` dice «Cargando» una vez.",
        app: "Las formas van ocultas al lector y la pantalla anuncia «Cargando» con `announceForAccessibility`.",
      },
      soloApp: {
        web: "No existe en la web: la fila de filtros no se desliza de lado.",
        app: "El anuncio de «Cargando» y el scroll lateral de los chips.",
      },
      soloWeb: {
        web: "Los anchos fijos de cada filtro y la `Card` con su borde.",
        app: "No existen en la app: los chips miden su texto y la tarjeta no lleva caja dentro de caja.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Mostrar algo cuanto antes: marcadores en su sitio que se reemplazan al llegar.", url: "https://developer.apple.com/design/human-interface-guidelines/loading" },
      { system: "Material 3", how: "No tiene skeleton; para esperas de menos de 5 s usa su indicador de carga.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/LoadingIndicator.md" },
      { system: "Polaris", how: "Una versión de baja fidelidad de la página que baja la espera percibida.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/skeleton-page.mdx" },
      { system: "Ant Design Mobile", how: "Título y párrafo de marcador, con la animación apagada por defecto.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/skeleton/skeleton.en.md" },
    ],
  },

  spinner: {
    aspects: {
      medidas: {
        web: "`xs` 12 · `sm` 16 · `md` 24 · `lg` 32 px, en el color del texto.",
        app: "`small` o `large` del sistema: `xs` y `sm` van a `small`, y `md` y `lg` a `large`.",
      },
      tocar: {
        web: "No se toca. El botón que lo lleva se desactiva a mano mientras gira.",
        app: "No se toca. El `Button` con `loading` lo pinta solo y se bloquea mientras gira.",
      },
      estados: {
        web: "Gira o, con movimiento reducido, se queda quieto.",
        app: "Gira siempre, también con «Reducir movimiento»: uno quieto parece colgado.",
      },
      disposicion: {
        web: "Dentro de un botón o una fila. Las cargas de pantalla son skeleton.",
        app: "Dentro de un botón o una fila, nunca solo en medio de una pantalla vacía.",
      },
      lector: {
        web: "`role=\"status\"` con `aria-live` y el texto oculto, «Cargando» por defecto.",
        app: "`accessibilityLabel` con lo que pasa («Cobrando»), no un «Cargando» suelto.",
      },
      soloApp: {
        web: "No existe en la web: el arco es el mismo dibujo en todos los navegadores.",
        app: "El dibujo de cada sistema: rayos en iOS y el arco de Material en Android.",
      },
      soloWeb: {
        web: "Los cuatro tamaños, el tono `inverse` y el giro que se para con movimiento reducido.",
        app: "No existen en la app: `ActivityIndicator` solo tiene dos tamaños y el color va por tema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El indicador de actividad no se detiene; mejor uno determinado si se sabe cuánto falta.", url: "https://developer.apple.com/design/human-interface-guidelines/progress-indicators" },
      { system: "Material 3", how: "El circular mide 40 dp por defecto y el de carga, 38 en un contenedor de 48.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md" },
      { system: "React Native", how: "`small` o `large` en las dos plataformas; un número solo en Android.", url: "https://reactnative.dev/docs/activityindicator" },
      { system: "Polaris", how: "Solo para acciones en curso o lo que no tiene skeleton, como una gráfica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/spinner.mdx" },
    ],
  },

  "thema-toaster": {
    aspects: {
      medidas: {
        web: "356 px de ancho en escritorio; bajo 600 px, el ancho menos 24. Cierre de 28 px.",
        app: "A todo el ancho dentro del área segura, radio `xl`, título de 17 y la acción en un botón de 44.",
      },
      tocar: {
        web: "Clic en ✕ o en la acción. Bajo 1024 px se cierra deslizando hacia arriba.",
        app: "Deslizar hacia arriba lo cierra y tocar la acción la hace. Vibra según el tipo.",
      },
      estados: {
        web: "Uno, hasta tres apilados, con acción, con promesa y en oscuro.",
        app: "Los mismos, más letra grande con tope de 1,5 y teclado abierto, que arriba no tapa.",
      },
      disposicion: {
        web: "Arriba a la derecha, a 76 px del borde; bajo 1024 px, arriba al centro.",
        app: "Arriba al centro, bajo la barra de estado. Sin esquinas: abajo están las pestañas.",
      },
      lector: {
        web: "La región `aria-live=\"polite\"` de Sonner lee cada mensaje.",
        app: "`announceForAccessibility` lee el mensaje y la descripción una vez.",
      },
      soloApp: {
        web: "No existen en la web: no vibra y dura 4 s en todos los navegadores.",
        app: "El háptico del resultado y los 6 s de Android para quien lee despacio.",
      },
      soloWeb: {
        web: "El botón ✕, `topOffset`, `className` y la esquina derecha del escritorio.",
        app: "No existen en la app: se cierra deslizando y el área segura da la distancia.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Estado de forma pasiva, con color, texto, sonido y háptico; confirmar solo lo importante.", url: "https://developer.apple.com/design/human-interface-guidelines/feedback" },
      { system: "Material 3", how: "Snackbar abajo con una acción, se cierra deslizando y muestra uno a la vez.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md" },
      { system: "Polaris", how: "Tres palabras como mucho, 5 s por defecto y casi nunca para errores.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/toast.mdx" },
      { system: "Ant Design Mobile", how: "Uno a la vez, 2 s y centrado; puede ir arriba o abajo.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/toast/index.en.md" },
    ],
  },

  "feedback-campaign": {
    aspects: {
      medidas: {
        web: "Botón flotante de 48 px y diálogo de hasta 576 px de ancho.",
        app: "Un aviso arriba con la acción «Contar» de 44 pt; la hoja es la de `feedback-dialog`.",
      },
      tocar: {
        web: "Clic en el botón abre el diálogo. El recorrido avanza con «Siguiente» y se cierra con Escape.",
        app: "«Contar» abre la hoja. La equis lo cierra, y no vuelve a salir para esa campaña.",
      },
      estados: {
        web: "Recorrido, botón que late, botón encogido y diálogo abierto.",
        app: "Sin campaña, ofrecida, enviada y sin conexión, que deja el envío en cola.",
      },
      disposicion: {
        web: "Botón fijo abajo a la derecha; el recorrido arranca solo a los 700 ms la primera vez.",
        app: "Nada fijo. La tarjeta sale arriba de su pantalla tras la tercera visita, y la hoja sube desde abajo.",
      },
      lector: {
        web: "El botón lleva `aria-expanded`; el recorrido mueve el foco a cada tarjeta.",
        app: "El aviso se anuncia sin robar el foco; la hoja lo toma al abrir.",
      },
      soloApp: {
        web: "No existe en la web: el botón está siempre y no hay regla de cuándo ofrecer.",
        app: "`offerAfter` y `done`: cuándo ofrecerla, por visitas o al terminar una tarea.",
      },
      soloWeb: {
        web: "El recorrido, el botón que late y `startTourRef` para relanzarlo.",
        app: "No existen en la app: Apple pide consejos en contexto y no recorridos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Pedir opinión tras mostrar uso, en una pausa, sin interrumpir y con semanas entre pedidos.", url: "https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews" },
      { system: "Apple HIG", how: "Mejor consejos en contexto que un recorrido; el tutorial, opcional y sin repetirse.", url: "https://developer.apple.com/design/human-interface-guidelines/onboarding" },
      { system: "Material 3", how: "Un mensaje breve con una acción que no bloquea: la forma del ofrecimiento.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md" },
      { system: "Atlassian", how: "Un spotlight a la vez, de 3 o 4 pasos como mucho, siempre cerrable.", url: "https://atlassian.design/components/onboarding/usage" },
    ],
  },

  "feedback-dialog": {
    aspects: {
      medidas: {
        web: "Diálogo de hasta 576 × 736 px, `rounded-2xl`, 24 de relleno y comentario de 96 de alto.",
        app: "Hoja a pantalla completa con filas de 44 y la miniatura de la captura de 88 de alto.",
      },
      tocar: {
        web: "Clic en los tipos, arrastrar para recortar un área y grabar la pantalla hasta 60 s.",
        app: "Tocar. La captura ya viene puesta al abrir y el video se elige de Fotos.",
      },
      estados: {
        web: "Escribiendo, capturando, grabando, enviando, error y enviado con «Dejar otro comentario».",
        app: "Escribiendo, enviando, error, enviado y sin conexión, que deja el envío en cola.",
      },
      disposicion: {
        web: "Diálogo centrado, con el cuerpo que se desplaza y el pie fijo.",
        app: "Hoja de abajo con «Cancelar» en la cabecera y «Enviar» en el pie, sobre el teclado, en los dos sistemas.",
      },
      lector: {
        web: "Tipos en `ToggleGroup`, error con `role=\"alert\"` y el contador de caracteres visible.",
        app: "Tipos en `segmented-control` y la miniatura «Captura de la pantalla Agenda». El error se anuncia.",
      },
      soloApp: {
        web: "No existe en la web: la captura se hace a mano, después de abrir el diálogo.",
        app: "La captura se toma antes de abrir la hoja. Tras una captura del teléfono se ofrece contar algo, una vez al día.",
      },
      soloWeb: {
        web: "Recortar un área y grabar la pantalla con `getDisplayMedia`.",
        app: "No existen en la app: iOS y Android no dejan grabar la pantalla desde una app.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Hoja para una tarea corta, con «Cancelar» a la izquierda y la acción a la derecha.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Material 3", how: "Diálogo a pantalla completa para tareas de varios campos en el teléfono.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md" },
      { system: "Expo", how: "`captureRef` saca una imagen de una vista en iOS, Android y la web, dentro de Expo Go.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/captureRef/" },
      { system: "Expo", how: "`addScreenshotListener` avisa de una captura del sistema, sin permiso en Android 14.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/screen-capture/" },
    ],
  },

  "feedback-launcher": {
    aspects: {
      medidas: {
        web: "48 px de alto, en píldora con letra de 14 o en círculo de 48 cuando ya se usó.",
        app: "Una fila «Contar algo» de 56 pt en «Más», con icono de 24.",
      },
      tocar: {
        web: "Clic abre el diálogo y otro clic lo cierra.",
        app: "Tocar la fila abre la hoja. Tras una captura del sistema llega un aviso con «Contar».",
      },
      estados: {
        web: "Con texto, encogido, latiendo y abierto.",
        app: "La fila no cambia. El aviso tras la captura sale una vez al día como mucho.",
      },
      disposicion: {
        web: "Fijo sobre el contenido, abajo a la derecha. En pantalla chica sube sobre `ActionFab`.",
        app: "Dentro de la lista de «Más», en el grupo de ayuda. Nada flota sobre la pantalla.",
      },
      lector: {
        web: "`aria-haspopup=\"dialog\"` y `aria-expanded`; encogido, el nombre va en `aria-label`.",
        app: "La fila se lee «Contar algo, botón»; el aviso tras la captura se anuncia.",
      },
      soloApp: {
        web: "No existe en la web: el navegador no avisa cuando la persona hace una captura.",
        app: "El aviso tras una captura del sistema y `useFeedbackEntry()`, que abre la hoja desde cualquier puerta.",
      },
      soloWeb: {
        web: "El botón flotante, el latido y el paso de píldora a círculo.",
        app: "No existen en la app: el botón flotante es solo para la acción principal de la pantalla.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La barra de pestañas es para navegar, no para acciones, y siempre se ve.", url: "https://developer.apple.com/design/human-interface-guidelines/tab-bars" },
      { system: "Apple HIG", how: "Lo opcional se encuentra luego en ayuda, cuenta o ajustes.", url: "https://developer.apple.com/design/human-interface-guidelines/onboarding" },
      { system: "Material 3", how: "El botón flotante es la acción principal de la pantalla, delante de todo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingActionButton.md" },
      { system: "Expo", how: "`addScreenshotListener` en iOS y Android, dentro de Expo Go.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/screen-capture/" },
    ],
  },

  "guided-tour": {
    aspects: {
      medidas: {
        web: "Tarjeta de hasta 384 px, `rounded-2xl`, barra de avance de 4, icono de 40 y botón `lg`.",
        app: "En su lugar, la hoja «Novedades» de una o dos páginas, con botón de 44 pt.",
      },
      tocar: {
        web: "«Siguiente», «Atrás», Escape o clic en lo resaltado para avanzar.",
        app: "La hoja se cierra con «Entendido» o deslizando hacia abajo.",
      },
      estados: {
        web: "Un paso por vez, el que espera un clic y el último con «Finalizar».",
        app: "Vista una vez y no vuelve; se puede reabrir desde «Más».",
      },
      disposicion: {
        web: "Velo al 50 % con el objetivo recortado y la tarjeta al lado. Bajo 1024 px no arranca.",
        app: "Hoja de abajo y, si un control lo pide, un consejo en línea junto a él.",
      },
      lector: {
        web: "La tarjeta es `dialog` sin modal y recibe el foco en cada paso.",
        app: "La hoja toma el foco y se lee entera; no hay recortes que explicar.",
      },
      soloApp: {
        web: "No existe en la web: lo nuevo se cuenta en el recorrido mismo.",
        app: "La hoja «Novedades» y, en Android, el consejo persistente de `RichTooltip`.",
      },
      soloWeb: {
        web: "El velo, el anillo, la barra de avance y `advanceOnTargetClick`.",
        app: "No existen en la app: el velo no aguanta el giro, la letra grande ni VoiceOver.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Enseñar haciendo, con consejos junto al control mejor que un recorrido.", url: "https://developer.apple.com/design/human-interface-guidelines/onboarding" },
      { system: "Material 3", how: "`RichTooltip` con título, texto, una acción e `isPersistent`, en Expo UI para Android.", url: "https://docs.expo.dev/versions/v58.0.0/sdk/ui/jetpack-compose/tooltip/" },
      { system: "Atlassian", how: "Un paso idealmente, 3 o 4 como mucho, siempre cerrable y sin pulso al entrar.", url: "https://atlassian.design/components/onboarding/usage" },
    ],
  },

  "color-picker": {
    aspects: {
      medidas: {
        web: "Área de 128 px de alto, matiz de 12, mangos de 16, muestras de 28 y muestra actual de 36.",
        app: "Muestras de 44 pt. En Android, área de 200 dp, matiz de 32 y mangos de 28.",
      },
      tocar: {
        web: "Arrastrar con puntero o dedo, flechas del teclado (con Mayús, de 10 en 10) o escribir el HEX.",
        app: "En iOS, tocar el pozo abre el selector del sistema; en Android, arrastrar en la hoja. La muestra vibra «selección».",
      },
      estados: {
        web: "Color elegido, muestra activa y HEX mal escrito.",
        app: "Los mismos, más el aviso de contraste bajo antes de guardar.",
      },
      disposicion: {
        web: "Todo en línea dentro del formulario: muestras, área, matiz y HEX.",
        app: "Una fila con el pozo y las muestras; el selector abre en la hoja del sistema o en una de Vaho.",
      },
      lector: {
        web: "Dos `slider` con `aria-valuetext` («Saturación 80 %, brillo 60 %» y «210°»).",
        app: "Se lee el nombre del color y su HEX, como «Azul, #1E40AF».",
      },
      soloApp: {
        web: "No existe en la web: los colores guardados son del navegador, no del sistema.",
        app: "El selector del sistema en iOS, con los colores que la persona guardó en otras apps.",
      },
      soloWeb: {
        web: "Las flechas con Mayús y el área con cursor en cruz.",
        app: "No existen en la app: no hay teclado físico ni cursor.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El pozo abre el selector del sistema, familiar y con los colores guardados entre apps.", url: "https://developer.apple.com/design/human-interface-guidelines/color-wells" },
      { system: "Expo UI", how: "`ColorPicker` de SwiftUI con `selection` en HEX, solo iOS y en Expo Go.", url: "https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/colorpicker/" },
      { system: "Material 3", how: "No hay selector de color entre los componentes de Material.", url: "https://github.com/material-components/material-components-android/tree/master/docs/components" },
      { system: "Polaris", how: "Elegir a ojo o escribir el HEX, para el color de acento de la tienda.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/color-picker.mdx" },
    ],
  },

  "condition-builder": {
    aspects: {
      medidas: {
        web: "Filas de `Select` de 36 px con 144 de base, el «y» de 16 de ancho y la ✕ de 28.",
        app: "En su lugar, chips de filtro de 32 pt con toque de 44 y la frase del grupo en letra de 15.",
      },
      tocar: {
        web: "Clic en cada `Select`, añadir condición o grupo y quitar con la ✕.",
        app: "Tocar un grupo guardado lo aplica. La frase se lee, no se edita.",
      },
      estados: {
        web: "Vacío, a medio llenar, con grupos y lleno al llegar al máximo.",
        app: "Grupo aplicado y sin aplicar. Los grupos con condiciones dicen «Se edita en la web».",
      },
      disposicion: {
        web: "Filas en un cajón; bajo 1024 px, una condición por fila con los tres campos apilados.",
        app: "Los grupos guardados en la fila de chips de la lista, con la condición en una frase bajo el título.",
      },
      lector: {
        web: "Cada fila es `group` con «Condición 2» y cada `Select` lleva su nombre.",
        app: "El chip se lee con la frase entera, como «Fieles: visitas al menos 5 y sin cita».",
      },
      soloApp: {
        web: "No existe en la web: allí el grupo se arma, no solo se aplica.",
        app: "Nada propio: usa los chips de filtro y la frase del grupo guardado.",
      },
      soloWeb: {
        web: "Armar y editar condiciones, el «o» y los grupos anidados.",
        app: "No existen en la app: armar lógica con «y» y «o» es trabajo de escritorio.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La hoja es para una tarea corta; armar un grupo de clientes no lo es.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Material 3", how: "Los chips de filtro afinan una lista con opciones sueltas, sin lógica entre ellas.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md" },
      { system: "Polaris", how: "Promueve 2 o 3 filtros y pide pensar cada filtro para la pantalla chica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/filters.mdx" },
      { system: "LogRocket", how: "Filtros rápidos arriba con un toque, áreas grandes y pantalla completa para los complejos.", url: "https://blog.logrocket.com/ux-design/best-practices-mobile-search-filter" },
    ],
  },

  field: {
    aspects: {
      medidas: {
        web: "Etiqueta de 14 en negrita, ayuda y error de 13 y 6 px entre cada parte.",
        app: "Etiqueta de 15 media, ayuda de 15, 6 pt entre partes y la fila `row` de 44 como mínimo.",
      },
      tocar: {
        web: "Clic en la etiqueta enfoca el control por `htmlFor`.",
        app: "Tocar la etiqueta enfoca el control. El retorno del teclado dice «Siguiente» o el del envío.",
      },
      estados: {
        web: "Vacío, con ayuda, con error y desactivado.",
        app: "Los mismos, más el foco al primer error al enviar y la etiqueta en varias líneas con letra grande.",
      },
      disposicion: {
        web: "Siempre apilado: etiqueta, control y debajo la ayuda o el error.",
        app: "Apilado, o en fila con `layout=\"row\"` para `Switch` y `Checkbox`.",
      },
      lector: {
        web: "El error va en `aria-describedby` y no se anuncia al aparecer. El asterisco es `aria-hidden`.",
        app: "El control lleva nombre y pista, dice «obligatorio» con palabra y el error se anuncia una vez.",
      },
      soloApp: {
        web: "No existen en la web: no hay fila ni orden de foco entre campos.",
        app: "`layout=\"row\"`, `FormFocusScope` y el icono junto al error.",
      },
      soloWeb: {
        web: "`FieldLabel`, `FieldDescription` y `FieldError` sueltos, y el `id` inyectado al control.",
        app: "No existen en la app: el control lee el contexto de `Field` y no hace falta un `id`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El placeholder se va al escribir: conviene una etiqueta aparte.", url: "https://developer.apple.com/design/human-interface-guidelines/text-fields" },
      { system: "Material 3", how: "Ayuda debajo; el error la reemplaza y se anuncia como región viva educada.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md" },
      { system: "Polaris", how: "Muestra la etiqueta casi siempre; ocultarla es la excepción y el lector la sigue leyendo.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx" },
      { system: "Ant Design Mobile", how: "`Form.Item` con etiqueta, ayuda y error, en vertical o en horizontal.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/form/index.en.md" },
    ],
  },
};
