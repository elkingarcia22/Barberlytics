import { CompactActionsRow } from "@/components/action-rail";
import { NOOP } from "./visuals/shared";
import { defineEntry, definePlayground } from "../types";
import { compactActionsRowVisual, RowFilters, rowActions, useRowSearch } from "./visuals/compactActionsRowVisuals";

const ACTIONS = rowActions(NOOP);

function PlayRow({ principal, otras, filtros, buscador }: { principal: boolean; otras: number; filtros: boolean; buscador: boolean }) {
  const search = useRowSearch();
  return (
    <div className="mx-auto w-[343px] max-w-full">
      <CompactActionsRow actions={[...(principal ? [ACTIONS[0]] : []), ...ACTIONS.slice(1, 1 + otras)]} filters={filtros ? <RowFilters /> : undefined} search={buscador ? search : undefined} />
    </div>
  );
}

export const compactActionsRowEntry = defineEntry({
  id: "compact-actions-row",
  name: "CompactActionsRow",
  group: "action-rail",
  description:
    "Las acciones de una pantalla por debajo de 1024 px, juntas, en iconos y a la derecha del título. De derecha a izquierda van la principal, «⋮» con las demás, los filtros y el buscador. Una pantalla no la monta a mano: declara sus acciones y la ponen DataListBlock, ModuleShell o PageHeader.",
  importPath: 'import { CompactActionsRow } from "@/components/action-rail"',
  sourcePath: "src/components/action-rail/CompactActionsRow.tsx",
  status: "beta",
  tags: ["móvil", "acciones", "fila", "filtros", "buscador"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      principal: { type: "boolean", label: "Con principal", default: true },
      otras: { type: "number", label: "Cuántas más", default: 3, min: 0, max: 3, step: 1 },
      filtros: { type: "boolean", label: "Con filtros", default: true },
      buscador: { type: "boolean", label: "Con buscador", default: true },
    },
    render: (values) => <PlayRow {...values} />,
    code: ({ filtros, buscador }) => `<CompactActionsRow
  actions={acciones}${filtros ? "\n  filters={<BotonDeFiltros />}" : ""}${buscador ? "\n  search={{ label, isActive: texto !== \"\", onClear: vaciar, field: (opciones) => <Buscador {...opciones} /> }}" : ""}
/>`,
  }),
  examples: [
    {
      id: "list",
      title: "En una lista de verdad",
      description: "La pantalla publica sus acciones con ScreenActions y la lista las recibe con hostsScreenActions.",
      layout: "stretch",
      code: `<ScreenActions actions={[
  { id: "create", label: "Crear cliente", icon: <UserPlus />, scope: ["screen"], primary: true, onSelect: crear },
  { id: "export", label: "Exportar", icon: <Download />, scope: ["screen"], onSelect: exportar },
]} />
<DataListBlock hostsScreenActions … />`,
      render: () => <PlayRow principal otras={3} filtros buscador />,
    },
  ],
  props: [
    { name: "actions", type: "RailActionSpec[]", description: "Las de la pantalla. La `primary` cierra la fila, a la derecha y con color; las demás van en «⋮», por `group`. Si solo hay una más, va directa." },
    { name: "filters", type: "ReactNode", description: "El botón de filtros, entre buscar y «⋮»." },
    { name: "search", type: "{ label, isActive, onClear, field }", description: "El buscador: un icono que abre su campo debajo. `field` recibe `onClose` y `autoFocus`; con `isActive` el campo se queda a la vista." },
    { name: "className", type: "string", description: "Clases del contenedor. Con `contents`, los iconos se colocan en la fila de quien la monta, como el título de una lista." },
  ],
  choose: {
    when: ["Una pantalla propia, fuera de ModuleShell y DataListBlock, tiene acciones en el celular."],
    instead: [
      { need: "Una lista con sus acciones", use: "data-list-block" },
      { need: "Una pantalla con pestañas o ficha", use: "module-shell" },
      { need: "Una pantalla que lo llena todo, como la agenda", use: "action-fab" },
      { need: "El pie de un caso o de una hoja", use: "action-footer" },
    ],
    pitfalls: ["No mira el ancho: quien la monta decide cuándo sale.", "Con DataListBlock no la pongas a mano: usa `hostsScreenActions`."],
  },
  guidelines: {
    do: ["Elige un icono que se entienda solo: el nombre lo lee el lector, pero en el teléfono no se ve.", "Marca una sola acción con `primary`.", "Di por qué no se puede en `blockedReason`: se ve apagada y al tocarla lo explica."],
    dont: ["No pongas acciones en la cabecera del teléfono: ahí van el título y la cuenta."],
  },
  visual: compactActionsRowVisual,
  related: ["data-list-action-rail", "action-fab", "data-list-block", "module-shell"],
});
