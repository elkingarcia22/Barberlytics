import type { PieceSpecs } from "../spec";

const HIG = "https://developer.apple.com/design/human-interface-guidelines";
const MDC = "https://github.com/material-components/material-components-android/blob/master/docs/components";
const ADM = "https://github.com/ant-design/ant-design-mobile/blob/master/src/components";
const POLARIS = "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components";

/** Lote 02: la barra de acciones y el cajón del agente. Investigación en `docs/movil/piezas/<id>.md`. */
export const SPECS_LOTE02: PieceSpecs = {
  "compact-actions-row": {
    aspects: {
      medidas: {
        web: "Iconos de 44 px y 8 entre ellos, a la derecha del título. El campo de buscar, debajo, también de 44.",
        app: "Iconos de 44 pt (48 dp en Android), a la derecha del recuento.",
      },
      tocar: {
        web: "Tocar la principal la hace. «⋮» abre una hoja por grupos y la lupa, el campo.",
        app: "Igual: la principal se hace, «⋮» abre la hoja y la lupa, el campo.",
      },
      estados: {
        web: "Disponible, apagada con su motivo y, en los filtros, con cifra.",
        app: "Disponible, apagada con su motivo, en curso y, en los filtros, con un punto.",
      },
      disposicion: {
        web: "Dentro de la pantalla: encima de la lista, o bajo las pestañas. En una ficha, antes de las pestañas.",
        app: "En el mismo sitio. Al seleccionar filas se va y sale la barra de abajo.",
      },
      lector: {
        web: "Cada botón dice su nombre; «⋮» se llama «Más acciones».",
        app: "Igual. Si no se puede, el motivo se lee como pista.",
      },
      soloApp: {
        web: "No existe en la web: los filtros llegan siempre por `filters`.",
        app: "La acción con id `filters` sale con su icono al final de la fila.",
      },
      soloWeb: {
        web: "`search` trae el campo: la fila lo abre y lo guarda.",
        app: "No existe en la app: `search` es solo el icono y el campo lo pone `DataList`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Una sola acción principal; lo menos importante en el menú «Más».", url: `${HIG}/toolbars` },
      { system: "Material 3", how: "El FAB es la acción principal, flotante. Vaho lo deja solo en la agenda: en las demás pantallas va con los otros iconos y no tapa la lista.", url: `${MDC}/FloatingActionButton.md` },
      { system: "Polaris", how: "Las acciones en lote solo se quitan en pantallas chicas si no son esenciales. Aquí ninguna se quita: pasan a «⋮».", url: `${POLARIS}/tables/index-table.mdx` },
    ],
  },

  "action-fab": {
    aspects: {
      medidas: {
        web: "Botón redondo de 56 px con icono de 24, a 16 del borde. La barra de selección mide 56 y sus botones, 44.",
        app: "Botón redondo de 56 con icono de 24, a 16 del borde. Mide lo mismo en iPhone y en Android.",
      },
      tocar: {
        web: "Un toque hace la acción principal. No despliega nada.",
        app: "Un toque hace la acción principal. Si no se puede ahora, un aviso dice por qué. Vibra el resultado, no el botón.",
      },
      estados: {
        web: "A la vista, bloqueado y atenuado, y oculto con el teclado, con una hoja abierta o con filas marcadas.",
        app: "A la vista, bloqueado, y oculto con el teclado o en modo selección. No hay «abierto»: no tiene acciones dentro.",
      },
      disposicion: {
        web: "Abajo a la derecha, sobre las pestañas, por debajo de 1024 px. La lista deja libre su alto al final.",
        app: "Abajo a la derecha, sobre las pestañas, en iPhone y en Android. La lista deja libre su alto al final.",
      },
      lector: {
        web: "`aria-label` con el nombre de la acción, como «Nueva cita».",
        app: "VoiceOver y TalkBack leen el nombre de la acción, como «Nueva cita».",
      },
      soloApp: {
        web: "No existe en la web: el motivo de un bloqueo sale en el `title`.",
        app: "El aviso que explica por qué no se puede ahora.",
      },
      soloWeb: {
        web: "La barra de selección sale de la misma pieza: con filas marcadas, sustituye al botón.",
        app: "No existe en esta pieza: en la app la selección tiene la suya, `SelectionToolbar`.",
      },
    },
    references: [
      { system: "Material 3", how: "El FAB es la acción principal de la pantalla; mide 56 dp y el extendido lleva su texto al lector.", url: `${MDC}/FloatingActionButton.md` },
      { system: "Apple HIG", how: "Pone las acciones en la barra de herramientas. Vaho baja la principal al pulgar también en iPhone, para que esté siempre en el mismo sitio.", url: `${HIG}/toolbars` },
      { system: "Ant Design Mobile", how: "`FloatingBubble` flota en el borde y se arrastra; Vaho no lo copia, el sitio es fijo.", url: `${ADM}/floating-bubble/index.en.md` },
    ],
  },

  "action-rail-shell": {
    aspects: {
      medidas: {
        web: "Barra oscura de 56 px de alto y hasta 800 de ancho, con `rounded-3xl` y botones de 40. En vertical, 56 de ancho.",
        app: "Barra de Vaho a lo ancho, igual en iOS y Android. Cada botón mide 48 de alto como mínimo y respeta la barra de inicio.",
      },
      tocar: {
        web: "Clic en los botones, arrastre desde el asa y doble clic para devolverla a su sitio. Teclado con Tab.",
        app: "Toque en los botones, sin arrastre. Entra al marcar la primera fila y sale con «Listo» o al soltar todo.",
      },
      estados: {
        web: "Con acciones de pantalla, en selección, horizontal, vertical, oculta a la espera y recogida en una raya.",
        app: "Oculta sin selección, visible al marcar, con una acción bloqueada y con una acción en curso. No gira ni se recoge.",
      },
      disposicion: {
        web: "Flota abajo al centro, o a un lado en vertical. Bajo 1024 px la sustituye `CompactActionsRow`.",
        app: "Abajo, en lugar de las pestañas mientras dura la selección. Tres botones en iPhone, cuatro en Android y el resto en «⋯».",
      },
      lector: {
        web: "Es un `toolbar` y cada botón dice su nombre en `aria-label`, con tooltip.",
        app: "Al entrar anuncia «Modo selección, 3 seleccionadas». Cada botón dice verbo y número, como «Confirmar 3 citas».",
      },
      soloApp: {
        web: "No existe en la web: la barra no tapa la navegación al seleccionar.",
        app: "Ocultar las pestañas mientras se selecciona, como Fotos y Mail, para que la barra quede junto al pulgar.",
      },
      soloWeb: {
        web: "Arrastrar, girar a vertical, ocultarse sola y «Editar acciones».",
        app: "No existen en la app: en el teléfono la barra tiene un solo sitio y nada que ajustar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La barra de herramientas actúa sobre la vista; pocas acciones y lo menos usado en un menú «Más».", url: `${HIG}/toolbars` },
      { system: "Apple HIG", how: "La barra de pestañas es para navegar; las acciones sobre el contenido van en una barra de herramientas.", url: `${HIG}/tab-bars` },
      { system: "Material 3", how: "Barra flotante horizontal con desborde automático, que puede ir junto a un FAB y ocultarse al bajar.", url: `${MDC}/FloatingToolbar.md` },
      { system: "Polaris", how: "Las acciones en lote solo se quitan en pantallas chicas si no son esenciales.", url: `${POLARIS}/tables/index-table.mdx` },
    ],
  },

  "confirm-action-popover": {
    aspects: {
      medidas: {
        web: "Globo de 288 px con `rounded-2xl`, título de 13 y texto de 12. Sus dos botones miden unos 28 de alto.",
        app: "Alerta del sistema de 270 pt en iOS y diálogo de 280 dp como mínimo en Android, con botones de 44 pt o 48 dp.",
      },
      tocar: {
        web: "Clic en el botón de la barra abre el globo; clic fuera o `Escape` lo cierra sin hacer nada.",
        app: "Un toque abre la alerta, que bloquea lo de atrás. «Cancelar» o el gesto de volver la cierran.",
      },
      estados: {
        web: "Cerrado, abierto, confirmando con el botón en primario, aviso o peligro, y bloqueado con su motivo.",
        app: "Abierta o cerrada. Solo lo destructivo cambia de color: la alerta no tiene tonos de aviso.",
      },
      disposicion: {
        web: "Anclado al botón, del lado que diga `side`, con los botones en fila a la derecha.",
        app: "Centrada sobre la pantalla atenuada. Con más de una salida, hoja de acciones abajo con «Cancelar» al final.",
      },
      lector: {
        web: "Popover de Radix: el foco entra al abrir y vuelve al botón al cerrar.",
        app: "El sistema lee el título y el mensaje, y marca el botón destructivo como tal.",
      },
      soloApp: {
        web: "No existe en la web: el globo no impide tocar el resto de la pantalla.",
        app: "La alerta modal del sistema y el estilo destructivo que iOS pinta en rojo.",
      },
      soloWeb: {
        web: "El globo anclado, el `side` y los tonos de aviso y primario del botón de confirmar.",
        app: "No existen en la app: Apple desaconseja globos en anchos compactos y la confirmación es del sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "No muestres globos en vistas compactas; en el teléfono usa una hoja o la pantalla entera.", url: `${HIG}/popovers` },
      { system: "Apple HIG", how: "Alerta solo para lo destructivo que no se deshace, con hasta tres botones.", url: `${HIG}/alerts` },
      { system: "Apple HIG", how: "Hoja de acciones para elegir dentro de una acción ya empezada, lo destructivo arriba y «Cancelar» abajo.", url: `${HIG}/action-sheets` },
      { system: "Material 3", how: "Diálogo de confirmación con acciones de texto abajo a la derecha.", url: `${MDC}/Dialog.md` },
      { system: "Ant Design Mobile", how: "`Dialog.confirm` en el centro y `Popover` solo como menú corto junto a su ancla.", url: `${ADM}/dialog/index.en.md` },
    ],
  },

  "data-list-action-rail": {
    aspects: {
      medidas: {
        web: "La barra de 56 px de `ActionRailShell`, con botones de 40 y la principal de 40 con texto de 13.",
        app: "Sin selección, una fila de 44 encima de la lista. Con ella, la barra de selección.",
      },
      tocar: {
        web: "Clic en cada acción; las que no caben van al «⋯». Bajo 1024 px, una fila de iconos: la principal a la derecha y el resto en «⋮».",
        app: "Toque en la principal o en «⋮», que abre una hoja por grupos. Mantener pulsada una fila entra en selección.",
      },
      estados: {
        web: "Sin selección, con selección, bloqueada por una hoja (`isBlocked`) y con acciones en el «⋯».",
        app: "Sin selección, con selección en la barra de abajo y con una acción bloqueada. No hay «bloqueada por hoja».",
      },
      disposicion: {
        web: "Barra flotante abajo de la lista, que en selección sustituye las acciones de pantalla por las del lote.",
        app: "`ModuleScreen` pone la principal a la derecha y el resto en «⋮»; al marcar filas, `SelectionToolbar` ocupa el sitio de las pestañas.",
      },
      lector: {
        web: "Cada botón dice su nombre; el «⋯» se llama «Más acciones».",
        app: "Cada acción de lote dice verbo y número. Al cambiar de modo se anuncia el modo nuevo.",
      },
      soloApp: {
        web: "No existe en la web: en escritorio la acción principal es un botón más de la barra.",
        app: "`group` y `value` ordenan la hoja de «⋮»: lo que cambia la vista, lo que se hace y los ajustes.",
      },
      soloWeb: {
        web: "`isBlocked`, que atenúa la barra, y `layoutKey`, que guarda «Editar acciones».",
        app: "No existen en la app: la hoja ya tapa la barra y no hay edición de acciones.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Una sola acción destacada por contexto y las demás en un menú «Más».", url: `${HIG}/toolbars` },
      { system: "Material 3", how: "La barra flotante agrupa acciones del contenido y desborda lo que no cabe a un menú.", url: `${MDC}/FloatingToolbar.md` },
      { system: "Material 3", how: "El FAB es la acción principal de la pantalla, separado de las demás.", url: `${MDC}/FloatingActionButton.md` },
      { system: "Polaris", how: "La tabla en pantalla chica conserva la selección y las acciones en lote si son esenciales.", url: `${POLARIS}/tables/index-table.mdx` },
    ],
  },

  "drawer-action-rail": {
    aspects: {
      medidas: {
        web: "Zona de 72 px al pie del cajón con una barra de 56. Sus botones miden 36 de alto con texto de 12,5.",
        app: "`KeyboardFooter` con el botón principal a lo ancho, de 44 pt o 48 dp y letra de 17, y el «⋯» de 44.",
      },
      tocar: {
        web: "Clic en cada botón del pie; la barra se recoge en una raya cuando no hace falta.",
        app: "Toque en el principal o en el «⋯». El pie sube con el teclado cuadro a cuadro.",
      },
      estados: {
        web: "Abierta, recogida en raya, con pista de texto, con herramientas y con botones solo icono.",
        app: "Con teclado, sin teclado y con el principal en curso. No se recoge: el pie siempre está.",
      },
      disposicion: {
        web: "Barra flotante centrada al pie del cajón, con pista, herramientas y acciones separadas por rayas.",
        app: "Pie fijo de la hoja o de la pantalla, sobre el área segura. Lo secundario va al «⋯».",
      },
      lector: {
        web: "Cada `DrawerRailButton` lleva `aria-label`; la pista es texto visible sin anuncio.",
        app: "El principal dice su verbo; el «⋯» se llama «Más acciones». La pista se lee antes de los botones.",
      },
      soloApp: {
        web: "No existe en la web: el teclado no empuja el pie del cajón.",
        app: "Seguir al teclado con `KeyboardStickyView`, para que el botón nunca quede tapado.",
      },
      soloWeb: {
        web: "La raya recogida, las herramientas sueltas y las cuatro variantes de `DrawerRailButton`.",
        app: "No existen en la app: un solo principal y el resto en el menú del sistema.",
      },
    },
    references: [
      { system: "Apple HIG", how: "En una hoja, la acción principal confirma y «Cancelar» va arriba a la izquierda.", url: `${HIG}/sheets` },
      { system: "Material 3", how: "La hoja de abajo lleva su contenido y acciones; el asa es opcional.", url: `${MDC}/BottomSheet.md` },
      { system: "Ant Design Mobile", how: "`ActionSheet` reúne las acciones secundarias de una tarea con su «Cancelar».", url: `${ADM}/action-sheet/index.en.md` },
    ],
  },

  "rail-button": {
    aspects: {
      medidas: {
        web: "Botón de icono de 40 × 40 px con `rounded-xl` e icono de 20. `RailPrimaryAction` mide 40 de alto con texto de 13.",
        app: "Botón de 48 pt de alto y 64 de ancho como mínimo, con icono de 24 y el nombre siempre debajo.",
      },
      tocar: {
        web: "Clic o Intro; al pasar el puntero, el tooltip dice el nombre o el motivo del bloqueo.",
        app: "Toque con la respuesta visual del sistema. No vibra al tocar: vibra el resultado.",
      },
      estados: {
        web: "Reposo, encima, foco, pulsado (`pressed`), desactivado con motivo y peligro.",
        app: "Reposo, pulsado, en curso con giro, bloqueado con motivo y peligro. No hay encima ni `pressed`.",
      },
      disposicion: {
        web: "En fila dentro de la barra flotante, o en columna con la barra en vertical.",
        app: "En fila repartida a lo ancho de la barra de selección, junto al «⋯».",
      },
      lector: {
        web: "`aria-label` con el nombre y `aria-pressed` cuando es un filtro que se enciende.",
        app: "`accessibilityLabel` con verbo y número; desactivado, el lector añade el motivo como pista.",
      },
      soloApp: {
        web: "No existe en la web: el motivo del bloqueo se lee al pasar el puntero.",
        app: "Al tocar un botón bloqueado sale un aviso con `blockedReason`, porque el dedo no tiene tooltip.",
      },
      soloWeb: {
        web: "El tooltip, `pressed` y el destello de color al cambiar de contexto.",
        app: "No existen en la app: la barra de selección no tiene botones que se queden prendidos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Ítems de la barra con símbolos claros, o texto si el icono no se entiende.", url: `${HIG}/toolbars` },
      { system: "Apple HIG", how: "Un ítem no disponible se ve atenuado y no responde.", url: `${HIG}/menus` },
      { system: "Material 3", how: "Los botones de la barra flotante desbordan a un menú cuando no caben.", url: `${MDC}/FloatingToolbar.md` },
    ],
  },

  "rail-drag-handle": {
    aspects: {
      medidas: {
        web: "Asa de 40 × 40 px con `rounded-xl` e icono de 18, en el extremo de la barra.",
        app: "No hay asa de barra. La única asa es el `grabber` de la hoja del sistema, de 36 × 5 pt.",
      },
      tocar: {
        web: "Arrastrar con el puntero y el cursor de agarrar; doble clic devuelve la barra a su sitio.",
        app: "No hay arrastre: la barra de selección va siempre abajo, al alcance del pulgar.",
      },
      estados: {
        web: "Reposo, encima, foco y arrastrando.",
        app: "No tiene estados: la pieza no se pinta en el teléfono.",
      },
      disposicion: {
        web: "Primer elemento de la barra flotante; se oculta bajo 1024 px.",
        app: "La barra de selección fija abajo ocupa su lugar en todos los anchos.",
      },
      lector: {
        web: "`aria-label` «Mover barra de acciones», con tooltip.",
        app: "Nada que anunciar: no hay control de mover la barra.",
      },
      soloApp: {
        web: "No aplica: la web no suma nada en el teléfono, la oculta.",
        app: "No aplica: la app no tiene ninguna barra que se pueda mover.",
      },
      soloWeb: {
        web: "Mover la barra a cualquier borde y recordarlo entre visitas.",
        app: "No existe en la app: en el teléfono la barra tiene un solo sitio, abajo.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El `grabber` es solo para cambiar el alto de una hoja, y funciona con VoiceOver.", url: `${HIG}/sheets` },
      { system: "Material 3", how: "El asa de arrastre va en la hoja de abajo, con comandos para TalkBack.", url: `${MDC}/BottomSheet.md` },
      { system: "Ant Design Mobile", how: "`FloatingBubble` sí se arrastra al borde; para una barra de acciones Vaho prefiere sitio fijo.", url: `${ADM}/floating-bubble/index.en.md` },
    ],
  },

  "rail-overflow-menu": {
    aspects: {
      medidas: {
        web: "Botón «⋯» de 40 px y menú de 248 de ancho con `rounded-2xl`. Cada fila lleva icono de 32 y texto de 13.",
        app: "El menú del sistema: filas de 44 pt con letra de 17 en iOS y de 48 dp con letra de 16 en Android.",
      },
      tocar: {
        web: "Clic abre el menú; flechas, Intro y `Escape` con teclado. Los submenús se abren al pasar o con flecha derecha.",
        app: "Un toque abre el menú. En iOS se puede mantener y deslizar hasta la opción, y soltar la elige.",
      },
      estados: {
        web: "Cerrado, abierto, con submenú, con opciones bloqueadas y con opción de peligro.",
        app: "Cerrado, abierto, opción desactivada y destructiva en rojo. Los submenús son del sistema.",
      },
      disposicion: {
        web: "Al final de la barra flotante, con el menú anclado al botón. Bajo 1024 px no se pinta.",
        app: "A la derecha de la cabecera o al final de la barra de selección. iOS lo ancla; Android lo cuelga del botón.",
      },
      lector: {
        web: "Menú de Radix con `role=\"menu\"`; el botón dice su `label` y la fila bloqueada su motivo.",
        app: "El sistema lee «Más acciones, menú» y cada opción; desactivada, dice «atenuado».",
      },
      soloApp: {
        web: "No existe en la web: no se elige deslizando sin soltar.",
        app: "Mantener y deslizar para elegir en iOS, y el aviso con el motivo al tocar una opción bloqueada.",
      },
      soloWeb: {
        web: "Submenús propios de 220 px, iconos en pastilla y el tooltip con el motivo.",
        app: "No existen en la app: el menú lo dibuja el sistema con sus símbolos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Un menú «Más» guarda lo menos usado; las opciones no disponibles se atenúan.", url: `${HIG}/menus` },
      { system: "Material 3", how: "Menú desplegable anclado a su botón, con filas de 48 dp.", url: `${MDC}/Menu.md` },
      { system: "Ant Design Mobile", how: "`Popover.Menu` como menú corto junto al botón en la web móvil.", url: `${ADM}/popover/index.en.md` },
      { system: "Polaris", how: "El menú de acciones sale en un `Popover`, que en pantalla chica se lee como hoja.", url: `${POLARIS}/overlays/popover.mdx` },
    ],
  },

  "rail-selection-chip": {
    aspects: {
      medidas: {
        web: "Texto de 13 en negrita y una ✕ de 32 × 32 px. En vertical, la cifra va en una insignia de 32.",
        app: "Título de la cabecera de 17 pt en negrita, y «Listo» a la derecha, que se toca en 44.",
      },
      tocar: {
        web: "Clic en la ✕ desmarca las filas sin tocarlas.",
        app: "«Listo» suelta lo marcado y sale del modo. El gesto de volver también sale.",
      },
      estados: {
        web: "Horizontal con la frase y vertical con la cifra en insignia y la frase en tooltip.",
        app: "En modo selección con la cifra, que cambia con cada fila. Fuera del modo no se ve: vuelve el título de la pantalla.",
      },
      disposicion: {
        web: "Al principio de la barra flotante, antes de las acciones de lote.",
        app: "En el lugar del título de la cabecera mientras dura la selección.",
      },
      lector: {
        web: "La ✕ se llama «Limpiar selección»; la cifra es texto visible.",
        app: "Oye «2 clientes seleccionados» cada vez que cambia la cuenta, con el sustantivo de `noun`.",
      },
      soloApp: {
        web: "No existe en la web: la cuenta no se anuncia al cambiar.",
        app: "El anuncio con sustantivo y la salida con el gesto de volver.",
      },
      soloWeb: {
        web: "`gender` para «seleccionadas» o «seleccionados» y la insignia en vertical.",
        app: "No existen en la app: el título dice siempre «seleccionados» y la barra no gira.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Al editar, la barra ofrece los controles del contexto y al salir vuelven los de siempre.", url: `${HIG}/toolbars` },
      { system: "Material 3", how: "La barra superior pasa a modo contextual con la cuenta y la salida.", url: `${MDC}/TopAppBar.md` },
      { system: "Polaris", how: "La tabla dice cuántos hay marcados y deja soltarlos desde la misma cabecera.", url: `${POLARIS}/tables/index-table.mdx` },
    ],
  },

  "rail-settings-menu": {
    aspects: {
      medidas: {
        web: "Botón de engranaje de 40 px y menú de 240 con `rounded-2xl`; filas con icono de 32 y palomita de 16.",
        app: "No tiene medidas propias: no se pinta. La preferencia de dónde van las acciones vive en Ajustes, en filas de 44 pt.",
      },
      tocar: {
        web: "Clic abre el menú; cada opción se elige con clic o Intro y marca la palomita.",
        app: "No hay menú que tocar: la barra de selección no se ajusta.",
      },
      estados: {
        web: "Cerrado y abierto, con la opción elegida de cada grupo marcada.",
        app: "No tiene estados: la pieza no existe en el teléfono.",
      },
      disposicion: {
        web: "En la barra flotante, con tres grupos: Acciones, Visibilidad y Dónde van las acciones.",
        app: "Sin sitio en la pantalla. Lo que el dueño quiera fijar va a Ajustes, no a la barra.",
      },
      lector: {
        web: "El botón se llama «Ajustes de la barra»; cada opción lleva `aria-pressed`.",
        app: "Nada que anunciar: no hay control de ajustes en la barra.",
      },
      soloApp: {
        web: "No aplica: la web lo oculta bajo 1024 px y no suma nada.",
        app: "No aplica: la app no tiene ajustes de barra, el sistema decide dónde va.",
      },
      soloWeb: {
        web: "Elegir eje, fijar u ocultar la barra, «Editar acciones» y barra o cabecera.",
        app: "No existe en la app: la barra va abajo y solo aparece al seleccionar.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Personalizar la barra de herramientas es para iPad y Mac, no para el iPhone.", url: `${HIG}/toolbars` },
      { system: "Material 3", how: "La barra flotante se oculta sola al bajar, sin ajustes de quien la usa.", url: `${MDC}/FloatingToolbar.md` },
      { system: "Ant Design Mobile", how: "Sus barras flotantes no traen menú de ajustes; la posición la fija la página.", url: `${ADM}/floating-bubble/index.en.md` },
    ],
  },

  "ai-agent-drawer": {
    aspects: {
      medidas: {
        web: "Panel de 400 px o el 45 % del ancho, a 12 del borde. Orbe de 32, título de 13, cerrar de 28 y botones redondos de 40.",
        app: "La pantalla del chat a pantalla completa, con letra de 17 y una caja de escribir de 44 pt que crece.",
      },
      tocar: {
        web: "Clic en una sugerencia rellena la caja; Intro envía y la ✕ cierra el panel.",
        app: "Toque en una sugerencia o escribir y «Enviar». Para salir, otra pestaña.",
      },
      estados: {
        web: "Abierto y cerrado, con la caja vacía o con texto. No tiene cargando ni error propios.",
        app: "Vacío con sugerencias, escribiendo, contestando, error con «Intentar de nuevo» y sin conexión.",
      },
      disposicion: {
        web: "Columna a la derecha que empuja la pantalla; bajo 1024 px pasaría a la hoja de abajo.",
        app: "La pestaña del centro, `/clipper`, con `chat-screen`.",
      },
      lector: {
        web: "El panel lleva `aria-hidden` al cerrarse y la ✕ se llama «Cerrar».",
        app: "El campo se llama «Pregunta a Clipper» y cada respuesta se anuncia al llegar.",
      },
      soloApp: {
        web: "No existe en la web: el panel no tiene voz ni fotos.",
        app: "La voz y las fotos de la galería, que trae `chat-screen`.",
      },
      soloWeb: {
        web: "El menú de acciones por módulo y sus textos, que son de otro producto.",
        app: "No se porta: tiene cero usos y textos como «¿Qué deseas hacer con tus encuestas?».",
      },
    },
    references: [
      { system: "Apple HIG", how: "En el iPhone, lo que en pantalla ancha es panel va en una hoja o a pantalla completa.", url: `${HIG}/sheets` },
      { system: "Material 3", how: "La hoja lateral es para pantallas anchas; en el teléfono pasa a hoja de abajo.", url: `${MDC}/SideSheet.md` },
      { system: "Material 3", how: "La hoja de abajo modal cubre el contenido y se cierra arrastrando.", url: `${MDC}/BottomSheet.md` },
    ],
  },
};
