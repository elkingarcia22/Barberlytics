import type { PageMobileNotes } from "./types";

/** Empezar y Patrones. `paridad` no está: es la lista de la web y la app. */
export const GUIDE_NOTES: Readonly<Record<string, PageMobileNotes>> = {
  "como-usar": {
    lead: "Las cinco reglas valen igual; en la app cambia de dónde se importa.",
    items: [
      { id: "importar", title: "De dónde se importa", web: "`@/components/…`", app: "`~/vaho/…`, dentro de `apps/mobile`. Lo que es solo lógica se lee de `@/`.", piece: "button" },
      { id: "elegir", title: "Elegir la pieza", web: "La ficha y su «Cuándo usarla».", app: "La misma ficha con la vista «Móvil»: enseña la pieza real y en qué cambia.", piece: "list-item" },
      { id: "sistema", title: "Primero, lo del sistema", web: "Primero, lo que ya tiene Vaho.", app: "Antes de dibujar una hoja, un menú o una fecha, se usa la del teléfono con el tema de Vaho.", piece: "date-picker" },
    ],
  },
  "flujo-de-trabajo": {
    lead: "La app va en su carpeta, con su propia instalación y sus pruebas en iOS y Android.",
    items: [
      { id: "carpeta", title: "Dónde se trabaja", web: "La raíz del repo, con Node 20.", app: "`apps/mobile`, con Node 22 y su propio `npm ci`." },
      { id: "orden", title: "El orden de una pieza", web: "Buscar en el catálogo, construir y documentar.", app: "Leer su investigación en `docs/movil/piezas`, construir, sumar su demo y compilar la doc con `npm run docs:export`." },
      { id: "probar", title: "Cómo se prueba", web: "`npm run verify` y la pantalla a 375 px.", app: "`npm run verify` en su carpeta. Hojas, teclado, vibración y lector se miran en el teléfono." },
    ],
  },
  "trabajar-con-ia": {
    lead: "La IA sabe las dos: cada ficha y cada resumen para copiar traen su parte de móvil.",
    items: [
      { id: "ficha", title: "La ficha para copiar", web: "«Copiar para IA» lleva las reglas y las props.", app: "El mismo botón ofrece la versión de la app, con su import y sus cambios." },
      { id: "habilidad", title: "Construir una pieza", web: "La habilidad `documentar-componente`.", app: "La habilidad `construir-pieza-movil`: parte de cómo lo resuelven Apple y Material." },
      { id: "pedir", title: "Cómo pedirlo", web: "«Haz la pantalla de gastos».", app: "Di dónde: «en la app» o «en la web a 375 px». No son lo mismo." },
    ],
  },
  cambios: {
    lead: "Un cambio dice si toca la web, la app o las dos.",
    items: [
      { id: "tokens", title: "Si cambia un token", web: "Se ve al recargar.", app: "Llega a la app sin tocarla. Hay que compilar la doc para verlo en las fichas." },
      { id: "pieza", title: "Si cambia una pieza", web: "Se anota en el historial de su ficha.", app: "Se cambia aparte: comparten nombre y reglas, no el archivo." },
      { id: "publicar", title: "Cuándo le llega a la gente", web: "Al publicar.", app: "Cuando actualiza la app. Por eso un cambio que rompe algo espera a las dos." },
    ],
  },
  botones: {
    lead: "El principal baja a la zona del pulgar, a lo ancho; arriba queda una sola acción.",
    items: [
      { id: "principal", title: "El principal", web: "Al final de la fila, con 32 px de alto.", app: "En el pie, a lo ancho y con 44. Con el teclado abierto, sube con él.", piece: "keyboard-footer" },
      { id: "cabecera", title: "Acciones de la pantalla", web: "Varias en la cabecera.", app: "Una con texto y el resto en el «⋯».", piece: "page-header" },
      { id: "crear", title: "Crear", web: "«Nueva cita» arriba a la derecha.", app: "En Android, un botón flotante. En iPhone, en la cabecera.", piece: "action-fab" },
      { id: "cargando", title: "Mientras guarda", web: "El botón gira y no responde.", app: "Igual, con su texto: «Cobrando…». El resultado vibra; el botón, no.", piece: "button" },
      { id: "ia", title: "El botón de IA", web: "Con destello y degradado.", app: "El mismo, con 44 de alto.", piece: "ai-button" },
    ],
  },
  ventanas: {
    lead: "Casi todo es una hoja que sube. La alerta del sistema queda para lo que no se puede deshacer.",
    items: [
      { id: "modal", title: "Modal", web: "Ventana centrada; bajo 1024 px, hoja de abajo.", app: "Hoja a la altura de su contenido. Se cierra tirando de ella.", piece: "bottom-sheet" },
      { id: "cajon", title: "Cajón", web: "A la derecha, sin tapar la página.", app: "Hoja con dos alturas: media para mirar, completa para trabajar.", piece: "detail-drawer" },
      { id: "confirmar", title: "Confirmar", web: "Diálogo con el verbo en el botón.", app: "La alerta del sistema, con el mismo verbo. Si algo se borra, vibra «aviso».", piece: "confirm-dialog" },
      { id: "menu", title: "Menú", web: "Se abre pegado a su botón.", app: "Menú del sistema en iPhone; hoja de acciones en Android.", piece: "action-sheet" },
      { id: "sin-guardar", title: "Cambios sin guardar", web: "Pregunta al cerrar.", app: "También pregunta si tiras de la hoja: «¿Descartar los cambios?».", piece: "form-drawer" },
    ],
  },
  estados: {
    lead: "Los mismos cuatro estados y uno más, muy de teléfono: quedarse sin conexión.",
    items: [
      { id: "avisos", title: "Avisos", web: "Arriba a la derecha.", app: "Arriba al centro, para no tapar las pestañas. Se quitan hacia arriba y vibran con el resultado.", piece: "thema-toaster" },
      { id: "conexion", title: "Sin conexión", web: "El error sale al intentar algo.", app: "Una franja fija lo dice, y lo ya cargado se sigue viendo.", piece: "offline-banner" },
      { id: "actualizar", title: "Volver a cargar", web: "Recargar la página o el botón.", app: "Jalar la lista. No se vacía mientras llega lo nuevo.", piece: "pull-to-refresh" },
      { id: "vacio", title: "Vacío", web: "Tarjeta con línea punteada.", app: "En el centro del hueco, sin tarjeta, con su acción de 44.", piece: "empty-state" },
      { id: "carga", title: "Carga", web: "La silueta de la pantalla que llega.", app: "Casi siempre filas: es lo que llega.", piece: "skeleton" },
    ],
  },
  formularios: {
    lead: "Una columna, el teclado correcto en cada campo y el botón encima del teclado.",
    items: [
      { id: "teclado", title: "El teclado de cada campo", web: "`inputMode` y `type`.", app: "También el botón de retorno: «Siguiente» entre campos y el verbo en el último.", piece: "input" },
      { id: "pie", title: "Guardar a la mano", web: "En el pie del cajón.", app: "El pie sube con el teclado: el botón nunca queda debajo.", piece: "keyboard-footer" },
      { id: "elegir", title: "Elegir de una lista", web: "Se despliega bajo el campo.", app: "Hasta siete opciones, un menú. Desde ocho, una pantalla con buscador.", piece: "select" },
      { id: "fecha", title: "Fecha y hora", web: "El calendario de Vaho; bajo 1024 px, el del navegador.", app: "La fecha es del sistema. La hora es la lista de Vaho: sabe cuáles están ocupadas.", piece: "time-picker" },
      { id: "error", title: "Al fallar", web: "El error bajo su campo.", app: "Igual, y el foco va al primero. El lector dice cuántos faltan.", piece: "field" },
      { id: "codigo", title: "Código de acceso", web: "Se pega o se escribe.", app: "El teclado ofrece el que llegó por mensaje.", piece: "input-otp" },
    ],
  },
  modulo: {
    lead: "El menú lateral son pestañas abajo; las del módulo quedan bajo el título.",
    items: [
      { id: "menu", title: "El menú", web: "Lateral; bajo 1024 px, pestañas abajo.", app: "De cuatro a cinco pestañas según el rol; el resto, en «Más».", piece: "thema-mobile-tab-bar" },
      { id: "titulo", title: "El título", web: "Arriba, con las migas.", app: "En la cabecera del sistema: grande al llegar y pequeño al desplazarte. No hay migas, hay «Atrás».", piece: "module-shell" },
      { id: "pestanas", title: "Las pestañas del módulo", web: "Una tira bajo el título.", app: "Un segmentado si caben; si no, una tira que se desliza.", piece: "thema-tabs" },
      { id: "sin-permiso", title: "Sin permiso", web: "Un candado con el motivo.", app: "La pestaña no sale. Si llegas por un enlace, dice el motivo.", piece: "page-header" },
    ],
  },
  filtrar: {
    lead: "La búsqueda sube a la cabecera, los filtros van en una hoja y lo puesto queda en chips.",
    items: [
      { id: "buscar", title: "Buscar en la lista", web: "El campo, junto a la tabla.", app: "En la cabecera del sistema. Al escribir, la lista cambia y el lector dice cuántos quedan.", piece: "search-field" },
      { id: "filtros", title: "Los filtros", web: "Un panel que sale del botón.", app: "Una hoja con el resultado en el pie: «Ver 12 clientes».", piece: "filter-panel" },
      { id: "puestos", title: "Lo que está puesto", web: "Chips con una ✕ pequeña.", app: "Tocar el chip entero lo quita.", piece: "filter-bar" },
      { id: "columnas", title: "Filtrar por columna", web: "Desde la cabecera de la tabla.", app: "No aplica: no hay columnas. Cada criterio está en la hoja.", piece: "data-list-block" },
      { id: "todo", title: "Buscar en toda la app", web: "⌘K en cualquier pantalla.", app: "La lupa de la cabecera abre una pantalla con lo último que buscaste.", piece: "global-search" },
    ],
  },
  tableros: {
    lead: "Una columna: dos cifras por fila, una gráfica a lo ancho y el dedo para leerla.",
    items: [
      { id: "cifras", title: "Las cifras", web: "De dos a cuatro por fila.", app: "Dos, si son cortas. Con letra grande, una.", piece: "metric-row" },
      { id: "leer", title: "Leer una gráfica", web: "Pasar el puntero abre un globo.", app: "Arrastrar el dedo cambia la línea fija de arriba: el dedo no tapa la cifra.", piece: "area-chart" },
      { id: "alto", title: "El tamaño", web: "300 px de alto.", app: "200 puntos y cuatro rótulos. Una por fila.", piece: "chart-card" },
      { id: "comparar", title: "Comparar partes", web: "Dona con su leyenda al lado.", app: "La leyenda baja y se toca: marca su parte.", piece: "composition-donut" },
      { id: "periodo", title: "El periodo", web: "En la cabecera del tablero.", app: "Arriba. También cambia deslizando el contenido de lado.", piece: "period-navigator" },
    ],
  },
  detalle: {
    lead: "Tocar una cifra sube una hoja; tocar a una persona abre su pantalla.",
    items: [
      { id: "cifra", title: "Desde una cifra", web: "Un cajón a la derecha.", app: "Una hoja a media altura. Si la subes, sale la gráfica grande.", piece: "detail-drawer" },
      { id: "ficha", title: "Desde una fila", web: "Un cajón con el resumen y luego la ficha.", app: "Entra de lado a la ficha. «Atrás» te deja en la misma fila.", piece: "list-item" },
      { id: "grafica", title: "Desde una gráfica", web: "Tocar la gráfica abre su cajón.", app: "El dedo ya la recorre: el detalle va en «Ver detalle».", piece: "chart-card" },
      { id: "dentro", title: "Un paso más adentro", web: "Una página dentro del mismo cajón.", app: "El contenido cambia dentro de la misma hoja, con «Atrás» arriba.", piece: "panel-subpage" },
    ],
  },
  seguimiento: {
    lead: "Lo que toca hacer hoy, en una lista que se resuelve con el pulgar.",
    items: [
      { id: "atender", title: "Por atender", web: "Un acordeón sobre la lista.", app: "Una tarjeta arriba que entra a sus temas y de ahí a cada caso.", piece: "attention-center" },
      { id: "resolver", title: "Resolver un caso", web: "El botón de la fila.", app: "El botón o deslizar la fila. Se puede deshacer desde el aviso.", piece: "swipe-row" },
      { id: "caso", title: "El caso", web: "Un panel al lado de la lista.", app: "Una hoja: la lista sigue detrás.", piece: "task-panel" },
      { id: "avisar", title: "Que no se pase", web: "Un punto en el menú.", app: "Una notificación, si la persona dijo que sí.", piece: "notification-prompt" },
    ],
  },
  "ia-operacion": {
    lead: "Clipper es una pantalla completa y se le puede hablar; las propuestas siguen en su sitio.",
    items: [
      { id: "abrir", title: "Hablar con Clipper", web: "Un panel al lado de la página.", app: "Una pantalla que se cierra hacia abajo, con la caja pegada al teclado.", piece: "chat-screen" },
      { id: "voz", title: "Con la voz", web: "El micrófono de la caja.", app: "Una pantalla propia, para usarla con las manos ocupadas.", piece: "chat-voice-mode" },
      { id: "aprobar", title: "Aprobar una propuesta", web: "Tarjeta con lo que va a cambiar y dos botones.", app: "La misma tarjeta, con los botones a lo ancho. Al confirmar, vibra el resultado.", piece: "chat-action-card" },
      { id: "hallazgo", title: "Un hallazgo", web: "En rejilla.", app: "Uno debajo de otro. La acción es una fila entera, al pie.", piece: "ai-insight-card" },
    ],
  },
};
