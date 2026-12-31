import * as React from "react";
import { CompactActionsRow, type CompactSearch, type RailActionSpec } from "@/components/action-rail";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { NOOP, primaryIcon, railIcon } from "./shared";
import { FabFloatingMenuStill } from "./stillMenus";

/** La ficha de CompactActionsRow: siempre al ancho de un teléfono, que es donde sale. */

const PHONE = "w-[320px] max-w-full";

export function rowActions(onRun: (what: string) => void): readonly RailActionSpec[] {
  const run = (what: string) => () => onRun(what);
  return [
    { id: "create", label: "Crear cliente", icon: primaryIcon("userAdd"), scope: ["screen"], primary: true, onSelect: run("Se abre el cliente nuevo") },
    { id: "export", label: "Exportar", icon: railIcon("download"), scope: ["screen"], onSelect: run("Lista exportada") },
    { id: "import", label: "Cargar clientes", icon: railIcon("upload"), scope: ["screen"], onSelect: run("Se abre la carga") },
    { id: "rules", label: "Reglas de fidelidad", icon: railIcon("sliders"), scope: ["screen"], group: "settings", onSelect: run("Se abren las reglas") },
  ];
}

const ACTIONS = rowActions(NOOP);
const [CREATE, EXPORT, ...REST] = ACTIONS;
const BLOCKED: readonly RailActionSpec[] = [{ ...CREATE, blockedReason: "Sin conexión no se puede crear" }, EXPORT, ...REST];

export const RowFilters = ({ onClick = NOOP }: { onClick?: () => void }) => (
  <Button variant="outline" size="icon" className="size-11" aria-label="Filtros" onClick={onClick}>
    <ThemaIcon name="filter" size="sm" />
  </Button>
);

/** El buscador de muestra: el icono, su campo y «Cancelar». */
export function useRowSearch(initial = ""): CompactSearch {
  const [text, setText] = React.useState(initial);
  return {
    label: "Buscar por nombre o celular",
    isActive: text !== "",
    onClear: () => setText(""),
    field: ({ onClose, autoFocus }) => (
      <span className="flex w-full items-center gap-2">
        <Input className="h-11 min-w-0 flex-1" value={text} onChange={(event) => setText(event.target.value)} autoFocus={autoFocus} placeholder="Nombre o celular" aria-label="Nombre o celular" />
        <Button variant="ghost" size="sm" onClick={onClose}>Cancelar</Button>
      </span>
    ),
  };
}

function SearchRow({ initial, ...props }: Omit<React.ComponentProps<typeof CompactActionsRow>, "search"> & { initial?: string }) {
  return <Row {...props} search={useRowSearch(initial)} />;
}

const Row = (props: React.ComponentProps<typeof CompactActionsRow>) => (
  <div className={PHONE}>
    <CompactActionsRow {...props} />
  </div>
);

/** Cuatro botones con el mismo peso: lo que la fila evita. */
const Crowded = () => (
  <div className={`${PHONE} flex flex-wrap gap-2`}>
    {ACTIONS.map((action) => (
      <Button key={action.id}>{action.label}</Button>
    ))}
  </div>
);

function RowScene() {
  const [last, setLast] = React.useState("Toca un icono.");
  const actions = React.useMemo(() => rowActions(setLast), []);
  const search = useRowSearch();
  return (
    <div className={`${PHONE} space-y-3`}>
      <CompactActionsRow actions={actions} filters={<RowFilters onClick={() => setLast("Se abren los filtros")} />} search={search} />
      <p key={last} className="dos-rise text-xs text-text-muted">{last}</p>
    </div>
  );
}

export const compactActionsRowVisual: DocVisual = {
  variants: {
    lead: "La fila se arma con lo que la pantalla sabe hacer.",
    items: [
      { id: "list", label: "En una lista", note: "Buscar, filtros, «⋮» y la principal.", code: "<CompactActionsRow actions={acciones} filters={…} search={…} />", render: () => <SearchRow actions={ACTIONS} filters={<RowFilters />} /> },
      { id: "screen", label: "Sin lista", note: "En una ficha o un tablero: la principal y «⋮».", code: "<CompactActionsRow actions={acciones} />", render: () => <Row actions={ACTIONS} /> },
      { id: "search", label: "Buscando", note: "El campo sale debajo y se queda mientras haya algo escrito.", code: "search={{ isActive: true, … }}", render: () => <SearchRow initial="Mateo" actions={ACTIONS} filters={<RowFilters />} /> },
    ],
  },
  anatomy: {
    lead: "De derecha a izquierda, de lo que más se usa a lo que menos.",
    render: () => <SearchRow actions={ACTIONS} filters={<RowFilters />} />,
    parts: ["[data-testid=screen-primary]", "[data-testid=screen-menu]", "[aria-label=Filtros]", "[data-testid=screen-search]"],
    marks: [
      "La principal: la única con color, donde llega el pulgar.",
      "«⋮»: abre una hoja con las demás, por grupos.",
      "Los filtros. Con algo puesto, el botón lleva la cifra.",
      "Buscar: abre su campo debajo, con el teclado listo.",
    ],
  },
  cases: {
    items: [
      { id: "direct", label: "Una sola más", note: "Va directa: un menú de una opción sobra.", code: "actions={[crear, exportar]}", render: () => <Row actions={[CREATE, EXPORT]} /> },
      { id: "alone", label: "Una sola acción", note: "Un solo icono, en el mismo sitio.", code: "actions={[exportar]}", render: () => <Row actions={[EXPORT]} /> },
    ],
  },
  states: {
    items: [
      { id: "ready", label: "Disponible", render: () => <Row actions={ACTIONS} /> },
      { id: "blocked", label: "No se puede ahora", note: "Se queda a la vista, apagada. Al tocarla, un aviso dice por qué.", code: 'blockedReason: "Sin conexión…"', render: () => <Row actions={BLOCKED} /> },
    ],
  },
  rules: [
    {
      title: "Una manda",
      bad: { note: "Cuatro botones iguales: ninguno dice qué toca.", render: () => <Crowded /> },
      good: { note: "Una con color; el resto, a un toque.", render: () => <Row actions={ACTIONS} /> },
    },
    {
      title: "Dentro de la pantalla",
      bad: { note: "Un «⋮» suelto no dice qué hace ni cuál es la principal.", render: () => <FabFloatingMenuStill /> },
      good: { note: "La principal lleva color y su icono dice qué hace.", render: () => <Row actions={ACTIONS} filters={<RowFilters />} /> },
    },
  ],
  inAction: { lead: "La lista de clientes en el celular.", hint: "Abre «⋮» y elige una", render: () => <RowScene /> },
  keyboard: [
    { key: "Tab", does: "pasa por buscar, los filtros, «⋮» y la principal" },
    { key: "Enter / Espacio", does: "hace la acción o abre la hoja" },
    { key: "Escape", does: "cierra la hoja o el buscador y devuelve el foco a su icono" },
  ],
  checks: [
    { id: "primary", title: "Una principal marcada", detail: "Es la única con color.", code: "primary: true" },
    { id: "label", title: "El icono se entiende solo", detail: "En el teléfono no se ve el nombre; el lector de pantalla sí lo lee.", code: 'label: "Crear cliente"' },
    { id: "once", title: "Una sola fila por pantalla", detail: "Si la lista la lleva, el marco no la repite.", code: "<DataListBlock hostsScreenActions … />" },
  ],
  history: [{ date: "30 dic 2026", title: "Nace CompactActionsRow", body: "En pantalla chica las acciones estaban en dos sitios: el «⋯» de la cabecera y un botón redondo. Ahora van juntas, en iconos, a la derecha del título. El buscador también es un icono. La agenda conserva el botón redondo." }],
};
