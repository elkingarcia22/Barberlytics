import { GlobalSearch } from "@/components/search";
import { defineEntry, definePlayground } from "../types";
import { globalSearchVisual } from "./visuals";

const OBJECTS = [
  { id: "c1", title: "Santiago Pérez", meta: ["cliente", "14 visitas", "Sede Centro"], keywords: ["300 123 4567"], onSelect: () => {} },
  { id: "c2", title: "Mateo Rojas", meta: ["cliente", "12 visitas"], keywords: ["311 222 3344"], onSelect: () => {} },
];

const DESTINATIONS = [
  { id: "clientes", path: ["Clientes"], onSelect: () => {} },
  { id: "nomina", path: ["Más", "Nómina"], onSelect: () => {} },
  { id: "servicios", path: ["Más", "Servicios"], onSelect: () => {} },
];

const INDEX_CODE = `const objects = [
  { id: "c1", title: "Santiago Pérez", meta: ["cliente", "14 visitas", "Sede Centro"], onSelect: abrirCliente },
  { id: "c2", title: "Mateo Rojas", meta: ["cliente", "12 visitas"], onSelect: abrirCliente },
];

const navigate = [
  { id: "clientes", path: ["Clientes"], onSelect: () => navigate("/clientes") },
];`;

export const globalSearchEntry = defineEntry({
  id: "global-search",
  name: "GlobalSearch",
  group: "navigation",
  description:
    "La búsqueda general del producto: un solo campo para abrir un registro, ir a una pantalla o preguntar al agente. Quien la monta le pasa el índice: sus registros y su árbol de navegación. El componente se encarga del filtrado sin tildes, de las pestañas de alcance, del recuento y de los atajos. En el shell ya viene puesta en la cabecera y se abre con ⌘K. En la aplicación lleva su propio motor: encuentra pantallas, clientes, equipo, servicios, productos y ajustes según el rol, aunque se escriba con un error.",
  importPath: 'import { GlobalSearch } from "@/components/search"',
  sourcePath: "src/components/search/GlobalSearch.tsx",
  status: "stable",
  tags: ["cmdk", "⌘K", "dialog", "ia"],
  playground: definePlayground({
    controls: {
      ask: { type: "boolean", label: "Preguntar a Clipper", default: true },
      scope: { type: "text", label: "Alcance", default: "Barbería El Poste" },
      triggerLabel: { type: "text", label: "Texto del disparador", default: "Buscar o preguntar" },
    },
    render: ({ ask, scope, triggerLabel }) => (
      <GlobalSearch
        objects={OBJECTS}
        navigate={DESTINATIONS}
        scope={scope || undefined}
        triggerLabel={triggerLabel}
        onAsk={ask ? () => {} : undefined}
        askHint={ask ? "Se responde en el panel de Clipper" : undefined}
      />
    ),
    code: ({ ask, scope, triggerLabel }) =>
      `<GlobalSearch
  objects={objects}
  navigate={destinations}${scope ? `\n  scope="${scope}"` : ""}
  triggerLabel="${triggerLabel}"${ask ? `\n  onAsk={(pregunta) => agente.preguntar(pregunta)}\n  askHint="Se responde en el panel de Clipper"` : ""}
/>`,
  }),
  examples: [
    {
      id: "index",
      title: "El índice",
      description:
        "Dos listas y sus acciones. Los objetos se buscan por título, por su contexto y por palabras clave que no se pintan; los destinos, por cualquier tramo de su ruta.",
      code: INDEX_CODE,
      render: () => <GlobalSearch objects={OBJECTS} navigate={DESTINATIONS} triggerLabel="Ver el índice de ejemplo" />,
    },
    {
      id: "en-la-pagina",
      title: "En la página",
      description:
        "Con `variant=\"inline\"` es un campo grande: se escribe en él y los resultados crecen debajo, sobre la página, sin abrir una ventana. Es la entrada del Inicio de esta documentación. `idleHint` es lo que se lee mientras nadie lo usa y, con `hasShortcut`, ⌘K y «/» llevan a él.",
      code: `<GlobalSearch
  variant="inline"
  hasShortcut
  engine={buscador}
  placeholder="Busca o pregunta algo"
  idleHint="Busca un botón primario"
/>`,
      render: () => (
        <div className="flex min-h-96 w-full max-w-2xl items-start">
          <GlobalSearch variant="inline" objects={OBJECTS} navigate={DESTINATIONS} recentsKey={null} placeholder="Busca un cliente o una pantalla" idleHint="Busca a Santiago" className="shadow-card" />
        </div>
      ),
    },
    {
      id: "sin-agente",
      title: "Sin agente",
      description:
        "Sin `onAsk` desaparecen la pestaña y el grupo de preguntas. La marca del campo pasa del gradiente de IA al de marca: la búsqueda no promete algo que no puede hacer. Es como la monta la documentación.",
      code: `<GlobalSearch
  objects={componentes}
  navigate={fundamentos}
  placeholder="Busca un componente o un fundamento"
  scope="Sistema de diseño · v0.1"
/>`,
      render: () => (
        <GlobalSearch
          objects={OBJECTS}
          navigate={DESTINATIONS}
          placeholder="Busca un componente o un fundamento"
          scope="Sistema de diseño · v0.1"
          triggerLabel="Buscar en el sistema…"
        />
      ),
    },
    {
      id: "en-el-shell",
      title: "En el shell",
      description:
        "`AdminShell` ya la pone en la cabecera con los registros de demostración y los destinos derivados de su árbol de navegación, y preguntar abre el panel del agente. Para cambiar el índice se pasa `search` en su configuración; `chrome.search: false` la quita.",
      code: `<AdminShell
  config={{
    search: {
      objects: misRegistros,
      scope: sucursalActiva.name,
    },
  }}
>
  …
</AdminShell>`,
      render: () => <GlobalSearch objects={OBJECTS} navigate={DESTINATIONS} onAsk={() => {}} askHint="Se responde en el panel de Clipper" scope="Barbería El Poste" />,
    },
  ],
  props: [
    { name: "objects", type: "SearchObjectItem[]", description: "Registros del producto. Cada uno con `title`, `meta` visible, `keywords` invisibles y su `onSelect`." },
    { name: "navigate", type: "SearchNavigateItem[]", description: "Destinos. `path` es la ruta legible completa: se pinta como migas y se busca por cualquier tramo." },
    { name: "engine", type: "SearchEngine", description: "Un buscador propio en lugar del filtro por palabras: `search(query)` devuelve la respuesta, los grupos y lo corregido. `load` prepara el índice al abrir y `examples` son las búsquedas de muestra. Con `isQuestion`, preguntar al agente va primero; `isPending` espera lo que falta y `notice` avisa de lo que no cargó. Un grupo dice con `maxInAll` cuántos enseña en «Todo». Lo usan la aplicación y la documentación." },
    { name: "onAsk", type: "(question: string) => void", description: "Habilita preguntar al agente con lo escrito. Sin esto no hay grupo de preguntas." },
    { name: "askHint", type: "string", description: "Una línea que explica dónde responde la pregunta." },
    { name: "askSuggestions", type: "string[]", description: "Preguntas que se ofrecen antes de escribir (hasta dos). Pásale las de la pantalla en la que se está." },
    { name: "actions", type: "SearchActionItem[]", description: "Acciones que se ofrecen siempre. Las de la pantalla abierta no hace falta pasarlas: llegan solas desde su barra de acciones (`usePublishSearchActions`)." },
    { name: "contextLabel", type: "string", description: "El nombre de la pantalla actual; rotula el grupo «Acciones rápidas · Calendario»." },
    { name: "recentsKey", type: "string | null", default: '"thema.search.recents"', description: "Dónde se recuerdan en el navegador los últimos resultados abiertos. `null` para no recordarlos." },
    { name: "scope", type: "string", description: "Sobre qué se busca; se muestra en la barra inferior como «Alcance»." },
    { name: "placeholder", type: "string", default: '"Buscar o preguntar"', description: "Texto del campo." },
    { name: "triggerLabel", type: "string", description: "Texto del disparador en la cabecera; por defecto, el del campo." },
    { name: "hideTrigger", type: "boolean", default: "false", description: "Quita su botón cuando la pantalla ya trae uno propio, que la abre con `openGlobalSearch()`. ⌘K sigue igual." },
    { name: "variant", type: '"dialog" | "inline"', default: '"dialog"', description: "`inline` es un campo en la página con los resultados debajo, sin ventana. `className` va en su superficie." },
    { name: "idleHint", type: "React.ReactNode", description: "En `inline`, lo que se lee en el campo mientras nadie lo usa: un ejemplo de búsqueda." },
    { name: "hasShortcut", type: "boolean", default: "false", description: "En `inline`, ⌘K, «/» y `openGlobalSearch()` llevan a este campo en vez de abrir la ventana de la cabecera. Uno por página." },
    { name: "mark", type: "React.ReactNode", description: "Glifo del campo. Por defecto la chispa de IA si se puede preguntar, y la lupa si no." },
  ],
  choose: {
    when: ["Se busca en todo el producto: un registro, una pantalla o una pregunta."],
    instead: [
      { need: "Se filtra una lista que ya se ve", use: "search-field" },
      { need: "Se elige un valor en un formulario", use: "searchable-select" },
    ],
    pitfalls: ["Bajo 1024 px ocupa la pantalla, con el campo arriba y los resultados sobre el teclado.", "Filtra en el navegador: con más de unos cientos de registros, filtra en el servidor y pasa el resultado.", "Con `engine`, `objects` y `navigate` no se usan: todo lo que se encuentra lo da el motor.", "El motor no sabe de permisos: pásale solo lo que puede ver quien busca."],
  },
  guidelines: {
    do: [
      "Con el campo vacío deja que hable el contexto: acciones de la pantalla, una pregunta sobre ella y lo último abierto. El índice entero llega al escribir.",
      "Deja que el shell la monte: así el atajo ⌘K y su sitio en la cabecera son los mismos en todo el producto.",
      "Pon en `meta` lo que distingue a dos registros con el mismo nombre: tipo, estado, cifras.",
      "Usa `keywords` para alias y jerga que la gente escribe pero que no quieres pintar en la fila.",
      "Usa `variant=\"inline\"` en una portada o una pantalla que gira en torno a buscar. En las demás, la de la cabecera.",
      "Pasa `scope` cuando la búsqueda no abarque todo: la sucursal o el espacio activo.",
    ],
    dont: [
      "No pases `onAsk` si no hay un agente que responda; la fila de preguntas prometería algo que no ocurre.",
    ],
  },
  visual: globalSearchVisual,
  related: ["thema-product-header", "admin-shell", "command"],
});
