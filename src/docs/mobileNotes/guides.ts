import type { PageMobileNotes } from "./types";

/** Empezar y Patrones. `paridad` no está: es la lista de la web y la app. */
export const GUIDE_NOTES: Readonly<Record<string, PageMobileNotes>> = {
  "como-usar": {
    lead: "Las cinco reglas valen igual; en la app cambia de dónde se importa.",
    items: [
      { id: "importar", title: "De dónde se importa", web: "`@/components/…`", app: "`~/vaho/…`, dentro de `apps/mobile`. Lo que es solo lógica se lee de `@/`.", piece: "button", scene: "tipos.default" },
      { id: "elegir", title: "Elegir la pieza", web: "La ficha y su «Cuándo usarla».", app: "La misma ficha con la vista «Móvil»: enseña la pieza real y en qué cambia.", piece: "list-item", scene: "tipos.clickable" },
      { id: "sistema", title: "Primero, lo del sistema", web: "Primero, lo que ya tiene Vaho.", app: "Antes de dibujar una hoja, un menú o una fecha, se usa la del teléfono con el tema de Vaho.", piece: "date-picker", scene: "casos.basic" },
    ],
  },
  "flujo-de-trabajo": {
    lead: "La app va en su carpeta, con su propia instalación y sus pruebas en iOS y Android.",
    items: [
      { id: "carpeta", title: "Dónde se trabaja", web: "La raíz del repo, con Node 20.", app: "`apps/mobile`, con Node 22 y su propio `npm ci`.", stage: "flujo.carpeta" },
      { id: "orden", title: "El orden de una pieza", web: "Buscar en el catálogo, construir y documentar.", app: "Leer su investigación en `docs/movil/piezas`, construir, sumar su demo y compilar la doc con `npm run docs:export`.", stage: "flujo.orden" },
      { id: "probar", title: "Cómo se prueba", web: "`npm run verify` y la pantalla a 375 px.", app: "`npm run verify` en su carpeta. Hojas, teclado, vibración y lector se miran en el teléfono.", stage: "flujo.probar" },
    ],
  },
  "trabajar-con-ia": {
    lead: "La IA sabe las dos: cada ficha y cada resumen para copiar traen su parte de móvil.",
    items: [
      { id: "ficha", title: "La ficha para copiar", web: "«Copiar para IA» lleva las reglas y las props.", app: "El mismo botón ofrece la versión de la app, con su import y sus cambios.", stage: "ia.ficha" },
      { id: "habilidad", title: "Construir una pieza", web: "La habilidad `documentar-componente`.", app: "La habilidad `construir-pieza-movil`: parte de cómo lo resuelven Apple y Material.", stage: "ia.habilidad" },
      { id: "pedir", title: "Cómo pedirlo", web: "«Haz la pantalla de gastos».", app: "Di dónde: «en la app» o «en la web a 375 px». No son lo mismo.", stage: "ia.pedir" },
    ],
  },
  cambios: {
    lead: "Un cambio dice si toca la web, la app o las dos.",
    items: [
      { id: "tokens", title: "Si cambia un token", web: "Se ve al recargar.", app: "Llega a la app sin tocarla. Hay que compilar la doc para verlo en las fichas.", stage: "cambio.token" },
      { id: "pieza", title: "Si cambia una pieza", web: "Se anota en el historial de su ficha.", app: "Se cambia aparte: comparten nombre y reglas, no el archivo.", stage: "cambio.pieza" },
      { id: "publicar", title: "Cuándo le llega a la gente", web: "Al publicar.", app: "Cuando actualiza la app. Por eso un cambio que rompe algo espera a las dos.", stage: "cambio.publicar" },
    ],
  },
  botones: {
    lead: "En la cabecera solo queda el título; las acciones van juntas, dentro de la pantalla.",
    items: [
      { id: "principal", title: "El principal", web: "Al final de la fila, con 32 px de alto.", app: "En el pie, a lo ancho y con 44. Con el teclado abierto, sube con él.", piece: "keyboard-footer", webPiece: "action-footer" },
      { id: "cabecera", title: "Acciones de la pantalla", web: "Varias en la cabecera.", app: "En iconos, a la derecha: buscar, filtros, «⋮» con las demás y la principal. Igual en la web chica.", piece: "page-header", scene: "tipos.actions" },
      { id: "fila", title: "Editar desde la lista", web: "El lápiz de cada fila.", app: "Tocar la fila abre lo suyo para cambiarlo. A la derecha queda solo lo que no se adivina, como borrar. Igual en la web chica.", piece: "list-item", scene: "tipos.clickable" },
      { id: "crear", title: "Crear", web: "«Nueva cita» arriba a la derecha.", app: "En su icono, con color, al final de la fila. En la agenda, un botón redondo abajo a la derecha.", piece: "compact-actions-row", scene: "tipos.screen" },
      { id: "cargando", title: "Mientras guarda", web: "El botón gira y no responde.", app: "Igual, con su texto: «Cobrando…». El resultado vibra; el botón, no.", piece: "button", scene: "estados.loading" },
      { id: "ia", title: "El botón de IA", web: "Con destello y degradado.", app: "El mismo, con 44 de alto.", piece: "ai-button", scene: "tipos.primary" },
    ],
  },
  ventanas: {
    lead: "Lo que se llena es una hoja; lo que se mira, una pantalla. La alerta queda para lo que no se puede deshacer.",
    items: [
      { id: "modal", title: "Modal", web: "Ventana centrada; bajo 1024 px, hoja de abajo.", app: "Hoja a la altura de su contenido. Se cierra tirando de ella.", piece: "bottom-sheet", webPiece: "modal-shell" },
      { id: "cajon", title: "Cajón", web: "A la derecha. Bajo 1024 px, hoja si se llena y pantalla con «Volver» si solo se mira.", app: "Un formulario es una hoja completa. Un detalle es una pantalla con «Atrás».", piece: "detail-drawer", scene: "casos.single" },
      { id: "confirmar", title: "Confirmar", web: "Diálogo con el verbo en el botón.", app: "La alerta del sistema, con el mismo verbo. Si algo se borra, vibra «aviso».", piece: "confirm-dialog", scene: "casos.destructive" },
      { id: "menu", title: "Menú", web: "Se abre pegado a su botón. Bajo 1024 px, hoja de acciones.", app: "Menú del sistema en iPhone; hoja de acciones en Android.", piece: "action-sheet", webPiece: "dropdown-menu" },
      { id: "sin-guardar", title: "Cambios sin guardar", web: "Pregunta al cerrar.", app: "También pregunta si tiras de la hoja: «¿Descartar los cambios?». Dos toques seguidos en «Cancelar» cuentan como uno.", piece: "form-drawer" },
      { id: "segundo-paso", title: "Un segundo paso", web: "Una página dentro del mismo cajón. Bajo 1024 px, otra ventana reemplaza a la primera, con «Volver».", app: "Nunca una hoja sobre otra: el paso nuevo ocupa su sitio, con «Atrás». Solo la alerta y la hoja de acciones salen encima.", piece: "panel-subpage", scene: "tipos.flow" },
      { id: "cancelar", title: "Dónde va «Cancelar»", web: "En el pie. Bajo 1024 px, arriba a la derecha: la izquierda es de «Volver».", app: "Arriba a la izquierda, como en el resto del teléfono.", piece: "form-drawer" },
      { id: "pie", title: "El pie", web: "Los botones, a la derecha. Bajo 1024 px, una línea: el principal se lleva el ancho.", app: "Un solo botón a lo ancho. Sube con el teclado.", piece: "keyboard-footer", webPiece: "action-footer" },
    ],
  },
  estados: {
    lead: "Los mismos cuatro estados y uno más, muy de teléfono: quedarse sin conexión.",
    items: [
      { id: "avisos", title: "Avisos", web: "Arriba a la derecha.", app: "Arriba al centro, para no tapar las pestañas. Se quitan hacia arriba y vibran con el resultado.", piece: "thema-toaster", scene: "tipos.success" },
      { id: "conexion", title: "Sin conexión", web: "El error sale al intentar algo.", app: "Una franja fija lo dice, y lo ya cargado se sigue viendo.", piece: "offline-banner", webPiece: "thema-toaster", webScene: "tipos.error" },
      { id: "actualizar", title: "Volver a cargar", web: "Recargar la página o el botón.", app: "Jalar la lista. No se vacía mientras llega lo nuevo.", piece: "pull-to-refresh" },
      { id: "vacio", title: "Vacío", web: "Tarjeta con línea punteada.", app: "En el centro del hueco, sin tarjeta, con su acción de 44.", piece: "empty-state", scene: "tipos.first" },
      { id: "carga", title: "Carga", web: "La silueta de la pantalla que llega.", app: "Casi siempre filas: es lo que llega.", piece: "skeleton", scene: "tipos.skeleton-list" },
    ],
  },
  formularios: {
    lead: "Una columna, el teclado correcto en cada campo y el botón encima del teclado.",
    items: [
      { id: "teclado", title: "El teclado de cada campo", web: "`inputMode` y `type`.", app: "También el botón de retorno: «Siguiente» entre campos y el verbo en el último.", piece: "input", scene: "tipos.tel" },
      { id: "pie", title: "Guardar a la mano", web: "En el pie del cajón.", app: "El pie sube con el teclado: el botón nunca queda debajo.", piece: "keyboard-footer", webPiece: "action-footer" },
      { id: "cambio", title: "Guardar, cuando hay algo", web: "El botón está siempre y se apaga si nada cambió.", app: "En una pantalla que se mira más de lo que se cambia, el pie no sale hasta el primer cambio. Igual en la web chica.", piece: "keyboard-footer", webPiece: "action-footer" },
      { id: "elegir", title: "Elegir de una lista", web: "Se despliega bajo el campo.", app: "Hasta siete opciones, un menú. Desde ocho, una pantalla con buscador.", piece: "select", scene: "tipos.simple" },
      { id: "archivo", title: "Fotos y archivos", web: "Se arrastran a una zona. Bajo 1024 px, la zona dice «Toca para elegir».", app: "Un botón que ofrece cámara, fotos o archivos.", piece: "file-upload", scene: "casos.single", webPiece: "upload-zone" },
      { id: "nombre-archivo", title: "El nombre de un archivo", web: "Se corta por el medio: la extensión siempre se ve.", app: "También por el medio. El nombre entero sale al abrir el archivo.", piece: "file-preview", scene: "tipos.row" },
      { id: "varias", title: "Marcar varias", web: "Botones pegados en una fila.", app: "Se ven todas: los chips pasan a otra línea y los siete días se reparten el ancho. Nada se esconde al deslizar.", piece: "toggle-group", scene: "casos.working-days" },
      { id: "cantidad", title: "Poner una cantidad", web: "Un deslizador, si basta con un valor aproximado.", app: "Una cifra con − y +. El dedo tapa el deslizador y no acierta el número.", piece: "number-field", scene: "tipos.percent", webPiece: "slider" },
      { id: "fecha", title: "Fecha y hora", web: "El calendario de Vaho; bajo 1024 px, el del navegador.", app: "La fecha es del sistema. La hora es la lista de Vaho: sabe cuáles están ocupadas.", piece: "time-picker", scene: "tipos.taken" },
      { id: "error", title: "Al fallar", web: "El error bajo su campo.", app: "Igual, y el foco va al primero. El lector dice cuántos faltan.", piece: "field", scene: "estados.error" },
      { id: "codigo", title: "Código de acceso", web: "Se pega o se escribe.", app: "El teclado ofrece el que llegó por mensaje.", piece: "input-otp", scene: "tipos.six" },
    ],
  },
  modulo: {
    lead: "El menú lateral son pestañas abajo; las del módulo quedan bajo el título.",
    items: [
      { id: "menu", title: "El menú", web: "Lateral; bajo 1024 px, pestañas abajo.", app: "De cuatro a cinco pestañas según el rol; el resto, en «Más».", piece: "thema-mobile-tab-bar", scene: "casos.basic" },
      { id: "titulo", title: "El título", web: "Arriba, con las migas.", app: "Entero, en la cabecera, con «Atrás» si hay de dónde volver o la cuenta en las pestañas. No hay migas ni botón de menú.", piece: "module-shell", scene: "tipos.module" },
      { id: "pestanas", title: "Las pestañas del módulo", web: "Una tira bajo el título.", app: "Un segmentado si caben; si no, una tira que se desliza.", piece: "thema-tabs", scene: "tipos.toned" },
      { id: "agenda-dia", title: "La agenda: el día", web: "Todo el equipo en columnas; la fecha, la vista y los filtros en la barra.", app: "Una fila con la fecha. Tocarla abre el calendario y deslizar la agenda pasa de día.", piece: "period-stepper", webScene: "tipos.toolbar" },
      { id: "agenda-persona", title: "La agenda: de quién", web: "Una columna por barbero y un selector de equipo.", app: "Una persona a la vez, elegida en la tira. El barbero no la tiene: solo ve su día.", piece: "resource-day-grid" },
      { id: "agenda-filtro", title: "La agenda: un filtro puesto", web: "El número en el botón «Filtros».", app: "Un chip sobre la agenda que se quita de un toque. Sin él, la agenda atenuada parece vacía. Lo que se abre desde otra pantalla, como «Solo esta ausencia», también lleva el suyo.", piece: "filter-bar", scene: "tipos.active" },
      { id: "vistas", title: "Más de cuatro opciones", web: "Todas en la tira, a la vista.", app: "Un campo que dice cuál está abierta: roles, públicos, periodos. En una tira, las últimas no se ven. Igual en la web chica.", piece: "select", scene: "tipos.simple", webPiece: "thema-tabs" },
      { id: "linea", title: "La línea bajo el título", web: "Para qué sirve la pantalla.", app: "Solo si cuenta algo que no se ve, como cuántos faltan. En la web chica la cambia o la quita `phoneDescription`.", piece: "module-shell", scene: "tipos.module" },
      { id: "sin-permiso", title: "Sin permiso", web: "Un candado con el motivo.", app: "La pestaña no sale. Si llegas por un enlace, dice el motivo.", piece: "module-shell", scene: "estados.forbidden" },
    ],
  },
  filtrar: {
    lead: "La búsqueda sube a la cabecera, los filtros van en una hoja y lo puesto queda en chips.",
    items: [
      { id: "buscar", title: "Buscar en la lista", web: "El campo, junto a la tabla.", app: "En la cabecera del sistema. Al escribir, la lista cambia y el lector dice cuántos quedan.", piece: "search-field", scene: "estados.typed" },
      { id: "filtros", title: "Los filtros", web: "Un panel que sale del botón.", app: "Una hoja con el resultado en el pie: «Ver 12 clientes».", piece: "filter-panel", scene: "estados.open" },
      { id: "puestos", title: "Lo que está puesto", web: "Chips con una ✕ pequeña.", app: "Tocar el chip entero lo quita.", piece: "filter-bar", scene: "tipos.active" },
      { id: "columnas", title: "Filtrar por columna", web: "Desde la cabecera de la tabla.", app: "No aplica: no hay columnas. Cada criterio está en la hoja.", piece: "data-list-block", scene: "tipos.full" },
      { id: "ancha", title: "Una tabla ancha", web: "Una columna por dato.", app: "Una fila de lista: quién, la cifra que importa a la derecha y el resto escrito debajo con su nombre. No se arrastra de lado. Igual en la web chica.", piece: "list-item", scene: "tipos.clickable" },
      { id: "todo", title: "Buscar en toda la app", web: "⌘K en cualquier pantalla.", app: "La lupa de la cabecera abre una pantalla con lo último que buscaste.", piece: "global-search", scene: "tipos.trigger" },
    ],
  },
  tableros: {
    lead: "Las cifras primero, un tema a la vez y todos los filtros en un botón.",
    items: [
      { id: "filtros", title: "Los filtros del tablero", web: "Sucursal, periodo y barbero, a la vista.", app: "Un botón «Filtros» con cuántos hay puestos abre una hoja. Al lado, una línea dice de qué son las cifras. Un filtro que no cambia las cifras no se enseña.", piece: "filter-panel", scene: "estados.open" },
      { id: "partes", title: "Un tablero largo", web: "Todos los temas, uno debajo de otro.", app: "En el teléfono, un tema a la vez, con sus pestañas debajo de las cifras.", stage: "tablero.partes" },
      { id: "resumen", title: "Cifras encima de una lista", web: "Una fila de tarjetas.", app: "En el teléfono, una línea que se toca y abre las tarjetas en una hoja: la lista empieza en la primera pantalla.", stage: "tablero.resumen" },
      { id: "ancha", title: "Una tabla ancha", web: "El nombre es la primera columna.", app: "En el teléfono, el nombre va encima de sus celdas: caben todas sin deslizar de lado y se siguen comparando hacia abajo.", stage: "tablero.ancha" },
      { id: "cifras", title: "Las cifras", web: "De dos a cuatro por fila; bajo 1024 px, dos.", app: "Dos, si son cortas. Con letra grande, una.", piece: "metric-row", scene: "tipos.four" },
      { id: "primera", title: "Cuál va primero", web: "En orden de cuenta: vendiste, descuentos, te queda.", app: "La que se viene a ver, sola y arriba: cuánto te queda. Las demás la explican. Igual en la web chica.", piece: "metric-row", scene: "tipos.four" },
      { id: "semana", title: "La semana del equipo", web: "Una rejilla: personas por días.", app: "Un día a la vez: los siete arriba y debajo quién trabaja y quién está libre. Igual en la web chica.", piece: "day-strip", scene: "casos.marked" },
      { id: "leer", title: "Leer una gráfica", web: "Pasar el puntero abre un globo.", app: "Arrastrar el dedo cambia la línea fija de arriba: el dedo no tapa la cifra.", piece: "area-chart", scene: "tipos.daily" },
      { id: "alto", title: "El tamaño", web: "300 px de alto.", app: "200 puntos y cuatro rótulos. Una por fila.", piece: "chart-card", scene: "tipos.title" },
      { id: "comparar", title: "Comparar partes", web: "Dona con su leyenda al lado.", app: "La leyenda baja y se toca: marca su parte.", piece: "composition-donut", scene: "tipos.card" },
      { id: "nombres", title: "Los nombres largos", web: "Al lado de la barra; bajo 1024 px, encima.", app: "Encima de la barra y enteros. Nada se corta para que quepa el dibujo.", piece: "bar-list", scene: "tipos.card" },
      { id: "se-abre", title: "Saber qué se abre", web: "El fondo cambia al pasar el puntero.", app: "Una flecha en la fila o en la tarjeta. Sin flecha, solo se lee.", piece: "bar-list", scene: "estados.clickable" },
      { id: "ayuda", title: "La ayuda de una cifra", web: "Un globo en el «?». Con el dedo, un toque lo abre.", app: "Tocar la «i» abre un aviso con qué mide.", piece: "metric-card", scene: "casos.pulso" },
      { id: "periodo", title: "El periodo", web: "En la cabecera del tablero.", app: "Arriba. También cambia deslizando el contenido de lado. El rótulo va corto, «Mié 18 nov», y el lector dice la fecha entera.", piece: "period-navigator", scene: "tipos.week" },
    ],
  },
  detalle: {
    lead: "Un detalle es una pantalla con «Atrás», venga de una cifra o de una persona.",
    items: [
      { id: "cifra", title: "Desde una cifra", web: "Un cajón a la derecha. Bajo 1024 px, una pantalla con «Volver».", app: "Una pantalla que entra de lado, con «Atrás».", piece: "detail-drawer", scene: "casos.single" },
      { id: "ficha", title: "Desde una fila", web: "Un cajón con el resumen y luego la ficha.", app: "Entra de lado a la ficha. «Atrás» te deja en la misma fila.", piece: "list-item", scene: "tipos.clickable" },
      { id: "grafica", title: "Desde una gráfica", web: "Tocar la gráfica abre su cajón.", app: "El dedo ya la recorre: el detalle va en «Ver detalle».", piece: "chart-card", scene: "tipos.actions" },
      { id: "dentro", title: "Un paso más adentro", web: "Una página dentro del mismo cajón.", app: "Otra pantalla, o el mismo sitio si ya hay una hoja. Siempre con «Atrás» arriba.", piece: "panel-subpage", scene: "tipos.flow" },
    ],
  },
  seguimiento: {
    lead: "Lo que toca hacer hoy, en una lista que se resuelve con el pulgar.",
    items: [
      { id: "atender", title: "Por atender", web: "Un acordeón sobre la lista.", app: "Una tarjeta arriba que entra a sus temas y de ahí a cada caso.", piece: "attention-center", scene: "tipos.closed" },
      { id: "resolver", title: "Resolver un caso", web: "El botón de la fila.", app: "El botón o deslizar la fila. Se puede deshacer desde el aviso.", piece: "swipe-row", webPiece: "list-item", webScene: "tipos.actions" },
      { id: "caso", title: "El caso", web: "Un panel al lado de la lista. Bajo 1024 px, una pantalla con «Volver».", app: "Una pantalla que sube, con sus pasos dentro y un solo botón final.", piece: "task-panel", scene: "casos.tone" },
      { id: "avisar", title: "Que no se pase", web: "Un punto en el menú.", app: "Una notificación, si la persona dijo que sí.", piece: "notification-prompt", webPiece: "thema-tabs", webScene: "estados.badge" },
    ],
  },
  "ia-operacion": {
    lead: "Clipper es una pantalla completa y se le puede hablar; las propuestas siguen en su sitio.",
    items: [
      { id: "abrir", title: "Hablar con Clipper", web: "Un panel al lado de la página.", app: "Una pantalla que se cierra hacia abajo, con la caja pegada al teclado.", piece: "chat-screen", scene: "tipos.conversation" },
      { id: "voz", title: "Con la voz", web: "El micrófono de la caja.", app: "Una pantalla propia, para usarla con las manos ocupadas.", piece: "chat-voice-mode", scene: "tipos.page" },
      { id: "aprobar", title: "Aprobar una propuesta", web: "Tarjeta con lo que va a cambiar y dos botones.", app: "La misma tarjeta, con los botones a lo ancho. Al confirmar, vibra el resultado.", piece: "chat-action-card", scene: "tipos.plain" },
      { id: "hallazgo", title: "Un hallazgo", web: "En rejilla.", app: "Uno debajo de otro. La acción es una fila entera, al pie.", piece: "ai-insight-card", scene: "tipos.insight" },
    ],
  },
};
