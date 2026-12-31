import { CheckCircle2 } from "@/icons/glyphs/CheckCircle2";
import { Copy } from "@/icons/glyphs/Copy";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { Upload } from "@/icons/glyphs/Upload";
import { ActionFab, type RailActionSpec } from "@/components/action-rail";
import { defineEntry, definePlayground } from "../types";
import { DemoTable, useDemoSelection } from "./railDemo";
import { actionFabVisual } from "./visuals/shellVisuals";

const ICON = "size-5";

const ACTIONS: readonly RailActionSpec[] = [
  { id: "import", label: "Cargar citas", icon: <Upload className={ICON} strokeWidth={2} />, scope: ["screen"] },
  { id: "create", label: "Nueva cita", icon: <Plus className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true },
  { id: "edit", label: "Editar", icon: <Pencil className={ICON} strokeWidth={2} />, scope: ["single"] },
  { id: "duplicate", label: "Duplicar", icon: <Copy className={ICON} strokeWidth={2} />, scope: ["single", "bulk"], countInLabel: true },
  { id: "close", label: "Confirmar", icon: <CheckCircle2 className={ICON} strokeWidth={2} />, scope: ["single", "bulk"], countInLabel: true },
  { id: "delete", label: "Eliminar", icon: <Trash2 className={ICON} strokeWidth={2} />, scope: ["single", "bulk"], tone: "danger", countInLabel: true },
];

/** Un teléfono de mentira: el botón vive anclado abajo a la derecha, como en la app. */
function FabDemo({ actions = ACTIONS }: { actions?: readonly RailActionSpec[] }) {
  const { selected, toggle, clear } = useDemoSelection([]);
  return (
    <div className="relative mx-auto h-[420px] w-full max-w-[320px] overflow-hidden rounded-2xl border border-border bg-background p-4">
      <DemoTable selected={selected} onToggle={toggle} className="w-full" />
      <p className="mt-stack text-xs text-text-muted">
        {selected.length === 0
          ? "Marca una fila para ver cómo cambia lo que ofrece."
          : "El botón se fue: manda la barra de selección."}
      </p>
      <div className="absolute inset-x-0 bottom-0">
        <ActionFab actions={actions} selectedCount={selected.length} onClearSelection={clear} gender="f" />
      </div>
    </div>
  );
}

export const actionFabEntry = defineEntry({
  id: "action-fab",
  name: "ActionFab",
  group: "action-rail",
  description:
    "La acción principal de una pantalla chica que lo llena todo, como la agenda: un botón redondo abajo a la derecha. Tocarlo la hace; no despliega nada. En las demás pantallas la principal va en la fila de acciones (CompactActionsRow). Con filas marcadas el botón se va y sale la barra de selección. Se esconde con el teclado y con una hoja abierta. No hace falta montarlo a mano: DataListActionRail lo pone por debajo de 1024px con `roundPrimary`.",
  importPath: 'import { ActionFab } from "@/components/action-rail"',
  sourcePath: "src/components/action-rail/ActionFab.tsx",
  status: "stable",
  tags: ["móvil", "flotante", "acciones"],
  playground: definePlayground({
    controls: {
      bloqueada: { type: "boolean", label: "Una acción bloqueada", default: false },
    },
    layout: "stretch",
    render: ({ bloqueada }) => (
      <FabDemo
        actions={
          bloqueada
            ? ACTIONS.map((action) =>
                action.id === "delete"
                  ? { ...action, blockedReason: "Una cita en curso no se puede borrar." }
                  : action
              )
            : ACTIONS
        }
      />
    ),
    code: () => `<ActionFab
  actions={acciones}
  selectedCount={selected.size}
  onClearSelection={() => setSelected(new Set())}
  gender="f"
/>`,
  }),
  examples: [
    {
      id: "modes",
      title: "Con filas marcadas",
      description:
        "Marca una fila y luego otra: el botón deja su sitio a la barra de selección, con el recuento, la salida y hasta tres acciones. El resto va en su «⋮». El reparto es el mismo de la barra de escritorio.",
      layout: "stretch",
      frameClassName: "min-h-[460px]",
      code: `<ActionFab actions={acciones} selectedCount={selected.size} onClearSelection={clear} gender="f" />`,
      render: () => <FabDemo />,
    },
  ],
  props: [
    { name: "actions", type: "RailActionSpec[]", description: "Las mismas que recibe la barra, con su `scope`. El botón enseña la `primary`; sin ella no se pinta. Las demás las enseña la pantalla: en la agenda, los botones junto a la fecha." },
    { name: "selectedCount", type: "number", description: "Cuántos registros hay marcados. Con uno o más, la barra de selección sustituye al botón." },
    { name: "onClearSelection", type: "() => void", description: "La ✕ de la barra de selección: suelta las marcas." },
    { name: "gender", type: '"f" | "m"', default: '"m"', description: "Concordancia del recuento: «3 seleccionadas» frente a «3 seleccionados»." },
    { name: "className", type: "string", description: "Clases del contenedor anclado." },
  ],
  choose: {
    when: ["En el celular, el contenido llena la pantalla y no deja sitio a una fila de acciones: la agenda."],
    instead: [
      { need: "Una lista, una ficha o un tablero", use: "compact-actions-row" },
      { need: "Es escritorio", use: "button" },
    ],
  },
  guidelines: {
    do: [
      "Déjalo dentro del ancla del rail del shell: se posiciona solo abajo a la derecha, sobre el contenido.",
      "Elige un icono que diga qué hace: el botón no lleva texto. El nombre lo lee el lector de pantalla.",
      "Marca la acción principal con `primary`: es la única que sale en el botón. Sin ella no hay botón.",
      "Si no se puede hacer, di por qué en `blockedReason`: se ve apagada y al tocarla un aviso cuenta el motivo.",
    ],
    dont: [
      "No lo montes a la vez que la barra: `DataListActionRail` ya elige uno u otro según el ancho.",
      "No lo uses para abrir un menú: hace una sola cosa.",
    ],
  },
  visual: actionFabVisual,
  related: ["data-list-action-rail", "action-rail-shell", "rail-button"],
});
