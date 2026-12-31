import type { MobileOnlyPiece } from "./types";

/** Las que dan forma a una pantalla del teléfono: hojas, cabecera, pie, listas. */
export const SCREEN_PIECES: readonly MobileOnlyPiece[] = [
  {
    id: "bottom-sheet",
    name: "BottomSheet",
    group: "overlays",
    description: {
      es: "La hoja que sube desde abajo. En la app hace el trabajo de los modales y los cajones de la web, y es una ruta de la pila.",
      en: "The sheet that rises from the bottom. In the app it does the work of the web's modals and drawers, and it is a stack route.",
    },
    tags: ["hoja inferior", "modal", "cajón", "drawer", "sheet"],
    choose: {
      when: ["Una tarea corta sobre lo que ya se está viendo: cobrar, cambiar una cita, filtrar.", "Algo que en la web es un modal o un cajón."],
      instead: [
        { need: "Elegir una acción entre pocas, sin contenido", use: "dropdown-menu" },
        { need: "Confirmar algo que no se puede deshacer", use: "confirm-dialog" },
        { need: "Leer una ficha entera, con sus partes", use: "detail-drawer" },
      ],
      pitfalls: ["Es una ruta: los datos viajan por la URL o por un almacén, no por props.", "Un formulario va solo a `full`: con una altura media, el teclado tapa los campos."],
    },
    guidelines: {
      do: ["Ponle un título con lo que se va a hacer: «Cobrar cita».", "Pregunta antes de cerrar si hay cambios sin guardar. `FormSheet` ya lo hace."],
      dont: ["Abrir una hoja encima de otra para seguir un paso: usa una página dentro de la misma.", "Meter en una hoja una lista larga que se recorre a diario."],
    },
    example: `// app/_layout.tsx
import { sheetScreenOptions } from "~/vaho/overlays";

<Stack.Screen name="cita/[id]/cobrar" options={sheetScreenOptions({ detents: ["full"] })} />

// Desde la cita
router.push({ pathname: "/cita/[id]/cobrar", params: { id } });`,
    props: [
      { name: "detents", type: '("fit" | "half" | "full" | number)[]', default: '["half", "full"]', description: "Las alturas donde se para. `fit` es lo que mida el contenido." },
      { name: "initialDetent", type: "number", default: "0", description: "En cuál de ellas se abre." },
      { name: "grabber", type: "boolean", default: "true", description: "El asa de arriba, que dice que se puede arrastrar." },
    ],
    related: ["action-sheet", "keyboard-footer", "modal-shell", "form-drawer"],
  },
  {
    id: "action-sheet",
    name: "ActionSheet",
    group: "overlays",
    description: {
      es: "Elegir una acción entre varias desde abajo. Es la hoja de acciones del sistema: el menú «⋯» de la web, a la altura del pulgar.",
      en: "Pick one action from a few, from the bottom. It is the system action sheet: the web's “⋯” menu, within thumb reach.",
    },
    tags: ["hoja de acciones", "menú", "opciones", "más acciones"],
    choose: {
      when: ["De dos a seis acciones sobre una misma cosa: una cita, una foto, una fila.", "Lo que en la web abre el botón «⋯»."],
      instead: [
        { need: "Elegir un valor que queda puesto en un campo", use: "select" },
        { need: "Preguntar si seguir o no", use: "confirm-dialog" },
        { need: "Las acciones de una pantalla entera", use: "action-rail-shell" },
      ],
      pitfalls: ["Una acción que hoy no se puede hacer se quita de la hoja: iOS no sabe decir por qué está apagada."],
    },
    guidelines: {
      do: ["Empieza cada opción con su verbo: «Llamar», «Cambiar la hora».", "Marca con `destructive` lo que borra o cancela. Va aparte y en rojo."],
      dont: ["Repetir «Cancelar» entre las opciones: la salida ya la pone la hoja.", "Pasar de seis opciones. Con más, es una pantalla."],
    },
    example: `import { useActionSheet } from "~/vaho/overlays";

const { show } = useActionSheet();

show({
  title: "Mateo Ruiz, 10:30",
  options: [
    { label: "Llamar", onPress: call },
    { label: "Cambiar la hora", onPress: move },
    { label: "Cancelar la cita", destructive: true, onPress: cancel },
  ],
});`,
    props: [
      { name: "title", type: "string", description: "Sobre qué son las acciones, en una línea." },
      { name: "message", type: "string", description: "Una frase más, si hace falta para decidir." },
      { name: "options", type: "ActionSheetOption[]", description: "Las acciones, de la más usada a la menos." },
      { name: "options.destructive", type: "boolean", default: "false", description: "Borra, quita o cancela. En iOS va en rojo y separada." },
      { name: "options.disabled", type: "boolean", default: "false", description: "No se puede ahora. La hoja la quita." },
      { name: "cancelLabel", type: "string", default: '"Cancelar"', description: "El texto de la salida sin hacer nada." },
    ],
    related: ["bottom-sheet", "swipe-row", "dropdown-menu", "row-actions-menu"],
  },
  {
    id: "screen-header",
    name: "ScreenHeader",
    group: "layout",
    description: {
      es: "La cabecera de pantalla del sistema. En iOS, el título grande que se pliega al bajar; en Android, la barra de Material. Vaho pone el color y la letra.",
      en: "The system's screen header. On iOS, the large title that collapses on scroll; on Android, the Material bar. Vaho sets the color and the type.",
    },
    tags: ["cabecera", "título", "header", "barra superior", "volver"],
    choose: {
      when: ["Toda pantalla de la pila. Se pone una vez, en el `Stack`."],
      instead: [
        { need: "La cabecera de un módulo con sus acciones ya puestas", use: "module-shell" },
        { need: "Separar una parte dentro de la pantalla", use: "section-header" },
      ],
      pitfalls: ["El título grande solo se pliega si el primer hijo de la pantalla es lo que se desplaza."],
    },
    guidelines: {
      do: ["Usa el título grande solo en la primera pantalla de cada pestaña.", "Deja «volver» al sistema: también trae el gesto desde el borde."],
      dont: ["Dibujar una cabecera a mano encima de la pantalla.", "Poner más de dos acciones arriba. Las demás van a la barra."],
    },
    example: `import { Stack } from "expo-router";
import { screenHeaderOptions } from "~/vaho/navigation";
import { useVahoTheme } from "~/vaho/theme";

const { theme } = useVahoTheme();

<Stack screenOptions={screenHeaderOptions(theme)}>
  <Stack.Screen name="index" options={{ title: "Clientes" }} />
</Stack>`,
    props: [
      { name: "theme", type: "NativeTheme", description: "El tema activo, de `useVahoTheme`." },
      { name: "large", type: "boolean", default: "true", description: "El título grande que se pliega en iOS. Apágalo en las pantallas de detalle." },
    ],
    related: ["pull-to-refresh", "bottom-sheet", "module-shell", "page-header"],
  },
  {
    id: "keyboard-footer",
    name: "KeyboardFooter",
    group: "forms",
    description: {
      es: "El pie con la acción principal, que sube con el teclado. Así «Guardar» se toca sin cerrarlo.",
      en: "The footer with the main action, which rises with the keyboard. “Save” stays within reach without closing it.",
    },
    tags: ["pie", "teclado", "botón fijo", "guardar", "footer"],
    choose: {
      when: ["Una pantalla propia con campos y un botón que la termina."],
      instead: [
        { need: "Un formulario en una hoja, con su pie y su validación", use: "form-drawer" },
        { need: "El pie con dos acciones y un aviso", use: "action-footer" },
      ],
      pitfalls: ["Dentro de una hoja de iOS sobra: el sistema ya la sube con el teclado.", "Pide `KeyboardProvider` en la raíz. La app ya lo trae."],
    },
    guidelines: {
      do: ["Deja un solo botón principal, a todo el ancho.", "Pasa en `offset` lo que mide la barra de pestañas si queda debajo."],
      dont: ["Meter campos en el pie.", "Mover el pie a mano midiendo el teclado."],
    },
    example: `import { KeyboardFooter } from "~/vaho/overlays";

<ScrollView>{fields}</ScrollView>
<KeyboardFooter>
  <Button fullWidth onPress={save}>Guardar</Button>
</KeyboardFooter>`,
    props: [
      { name: "children", type: "ReactNode", description: "La acción principal." },
      { name: "safeArea", type: "boolean", default: "true", description: "Deja libre la barra de inicio del iPhone cuando el teclado está cerrado." },
      { name: "offset", type: "number", default: "0", description: "Lo que hay debajo del pie y el teclado tapa igual, en píxeles." },
      { name: "className", type: "string", description: "Clases del pie." },
    ],
    related: ["bottom-sheet", "action-footer", "form-drawer"],
  },
  {
    id: "selection-screen",
    name: "SelectionScreen",
    group: "selection",
    description: {
      es: "La pantalla para elegir entre muchas opciones: un barbero, un servicio, un país. Trae buscador cuando pasan de diez.",
      en: "The screen for choosing among many options: a barber, a service, a country. It brings a search field past ten.",
    },
    tags: ["elegir", "selector", "lista de opciones", "buscador", "select"],
    choose: {
      when: ["Ocho opciones o más, o que llevan foto o detalle.", "Marcar varias de una lista larga."],
      instead: [
        { need: "Un campo que decide solo entre menú y pantalla", use: "select" },
        { need: "Elegir varias desde un campo", use: "multi-select" },
        { need: "Dos o tres opciones siempre a la vista", use: "segmented-control" },
      ],
      pitfalls: ["En la múltiple cada toque se guarda al momento: volver atrás no deshace nada."],
    },
    guidelines: {
      do: ["Usa `Select` y `MultiSelect`: la abren solos cuando toca.", "Ábrela con `sheet` si ya se está dentro de una hoja."],
      dont: ["Pasar las opciones por la URL: viajan por `openSelection`.", "Pedir que confirmen una elección simple. Tocar ya elige y vuelve."],
    },
    example: `import { openSelection } from "~/vaho/selection";

openSelection({
  title: "Barbero",
  mode: "single",
  options: barbers.map(({ id, name }) => ({ value: id, label: name })),
  value: barberId,
  onChange: (value) => setBarberId(value as string),
});`,
    props: [
      { name: "title", type: "string", description: "Qué se elige: «Barbero»." },
      { name: "mode", type: '"single" | "multiple"', description: "Una y vuelve, o varias con «Listo»." },
      { name: "options", type: "SelectOption[]", description: "Las opciones, con su texto y, si ayuda, foto o detalle." },
      { name: "value", type: "string | string[] | null", description: "Lo que ya está elegido." },
      { name: "onChange", type: "(value) => void", description: "Se llama en cada toque." },
      { name: "search", type: "boolean", description: "Fuerza el buscador. Sin decirlo, sale desde 11 opciones." },
      { name: "searchPlaceholder", type: "string", description: "Qué se puede buscar: «Nombre o celular»." },
      { name: "emptyMessage", type: "string", description: "Lo que se lee cuando nada coincide." },
      { name: "presentation", type: '"push" | "sheet"', default: '"push"', description: "Segundo argumento: pantalla de la pila u hoja." },
    ],
    related: ["bottom-sheet", "select", "multi-select", "searchable-select"],
  },
  {
    id: "swipe-row",
    name: "SwipeRow",
    group: "data-display",
    description: {
      es: "Las acciones de una fila al deslizarla. Hasta dos por lado, y siempre hay otra forma de llegar a ellas.",
      en: "A row's actions on swipe. Up to two per side, and there is always another way to reach them.",
    },
    tags: ["deslizar", "gesto", "fila", "swipe", "acciones rápidas"],
    choose: {
      when: ["Una lista que se resuelve a diario, fila por fila: tareas, mensajes por aprobar."],
      instead: [
        { need: "La fila sola, sin gestos", use: "list-item" },
        { need: "Una lista completa con búsqueda, selección y sus deslizamientos", use: "data-list-block" },
        { need: "Todas las acciones de la fila", use: "row-actions-menu" },
      ],
      pitfalls: ["En modo selección no se desliza: pasa `disabled`.", "`fullSwipe` ejecuta sin preguntar. Úsalo solo con lo que se puede deshacer."],
    },
    guidelines: {
      do: ["Repite las mismas acciones en el «⋯» de la fila.", "Ofrece «Deshacer» en el aviso después de un deslizamiento completo."],
      dont: ["Poner una acción que solo exista al deslizar.", "Borrar con un deslizamiento completo."],
    },
    example: `import { ListItem, SwipeRow } from "~/vaho/lists";

<SwipeRow
  rowLabel="Mateo Ruiz, volver a llamar"
  leading={[{ id: "done", label: "Hecha", icon: "check", tone: "positive", onPress: markDone }]}
  trailing={[{ id: "later", label: "Mañana", icon: "clock", onPress: postpone }]}
  fullSwipe
>
  <ListItem title="Mateo Ruiz" description="Volver a llamar" />
</SwipeRow>`,
    props: [
      { name: "rowLabel", type: "string", description: "La fila en una frase, para el lector de pantalla." },
      { name: "rowId", type: "string", description: "El registro que pinta. Hace falta en una lista que reutiliza filas: al cambiar, la fila se cierra." },
      { name: "leading", type: "SwipeAction[]", default: "[]", description: "Las de la izquierda, hasta dos. Aquí va lo que resuelve." },
      { name: "trailing", type: "SwipeAction[]", default: "[]", description: "Las de la derecha, hasta dos. La destructiva, la última." },
      { name: "fullSwipe", type: "boolean", default: "false", description: "Deslizar del todo ejecuta la primera del lado." },
      { name: "disabled", type: "boolean", default: "false", description: "Quita el gesto, por ejemplo al seleccionar." },
      { name: "onPress", type: "() => void", description: "Tocar la fila." },
      { name: "children", type: "ReactNode", description: "La fila, casi siempre un `ListItem`." },
    ],
    related: ["pull-to-refresh", "action-sheet", "list-item", "data-list-block"],
  },
  {
    id: "pull-to-refresh",
    name: "PullToRefresh",
    group: "data-display",
    description: {
      es: "Tirar de la lista hacia abajo para traer lo último. Es la prop `onRefresh` de `DataList`, no una pieza que se monte aparte.",
      en: "Pull the list down to fetch the latest. It is `DataList`'s `onRefresh` prop, not a piece you mount on its own.",
    },
    tags: ["actualizar", "recargar", "deslizar", "refresh", "lista"],
    choose: {
      when: ["Listas y tableros cuyos datos cambia otra persona: la agenda, la caja, los clientes."],
      instead: [
        { need: "El botón de actualizar de la pantalla", use: "action-rail-shell" },
        { need: "La primera carga, cuando aún no hay nada", use: "screen-skeletons" },
      ],
      pitfalls: ["El lector de pantalla no lo encuentra solo: deja también «Actualizar» en las acciones."],
    },
    guidelines: {
      do: ["Devuelve la promesa de la petición: el círculo gira hasta que termina.", "Mantén a la vista lo que ya había mientras llega lo nuevo."],
      dont: ["Usarlo en un formulario: borraría lo escrito.", "Avisar con un mensaje de que se actualizó."],
    },
    example: `import { DataList } from "~/vaho/lists";

<DataList
  rows={customers}
  getRowId={(row) => row.id}
  item={(row) => ({ title: row.name })}
  noun="cliente"
  onRefresh={() => query.refetch()}
/>`,
    props: [{ name: "onRefresh", type: "() => Promise<unknown>", description: "Trae los datos de nuevo. Sin ella, el gesto no existe." }],
    related: ["swipe-row", "offline-banner", "data-list-block", "screen-skeletons"],
  },
];
