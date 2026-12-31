import * as React from "react";
import { cn } from "@/lib/utils";
import {
  ActionFab,
  ActionRailShell,
  AnimatedActionItem,
  CompactActionsRow,
  DataListActionRail,
  DrawerActionRail,
  DrawerRailButton,
  RailButton,
  RailDivider,
  RailDragHandle,
  RailGroupShimmer,
  RailOverflowMenu,
  RailPrimaryAction,
  RailSelectionChip,
  RailSettingsMenu,
  useContextChangeKey,
  type RailActionSpec,
} from "@/components/action-rail";
import { Heading } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ThemaIcon, iconComponent } from "@/icons";
import type { DocVisual } from "../../types";
import { RailBar, RailFrame } from "../railDemo";
import { ClientRows, CollapsedShell, HISTORY_MOLD, Mark, NOOP, STILL_GRIP, primaryIcon, railIcon, useClientSelection } from "./shared";
import { FabFloatingMenuStill, FabPlaceStill } from "./stillMenus";

/**
 * Las fichas de las barras completas: ActionRailShell, DataListActionRail, ActionFab y
 * DrawerActionRail. En Tipos y Estados la barra va en línea (RailBar o un RailFrame que contiene
 * su `fixed`), nunca pegada al borde de la ventana.
 */

/* ── ActionRailShell ───────────────────────────────────────────────────────────────────── */

const SCREEN_BAR = (
  <RailBar>
    <RailDragHandle {...STILL_GRIP} />
    <RailSettingsMenu />
    <RailDivider />
    <RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} />
    <RailPrimaryAction icon={primaryIcon()} label="Nuevo" />
  </RailBar>
);

const SELECTION_BAR = (
  <RailBar>
    <RailSelectionChip count={2} gender="m" onClear={NOOP} />
    <RailButton icon={railIcon("calendarAdd")} label="Agendar" onClick={NOOP} />
    <RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} />
  </RailBar>
);

function ShellAnatomy() {
  return (
    <RailBar className="mt-4">
      <Mark n={1}><RailDragHandle {...STILL_GRIP} /></Mark>
      <Mark n={2}><RailSettingsMenu /></Mark>
      <RailDivider />
      <Mark n={3}><span className="flex items-center gap-2"><RailSelectionChip count={2} gender="m" onClear={NOOP} /><RailButton icon={railIcon("calendarAdd")} label="Agendar" onClick={NOOP} /></span></Mark>
      <Mark n={4}><RailDivider /></Mark>
      <Mark n={5}><span className="flex items-center gap-2"><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon()} label="Nuevo" /></span></Mark>
    </RailBar>
  );
}

/** La lista de clientes del día con la barra de verdad: marcar filas cambia su grupo contextual. */
function ShellScene() {
  const { selected, toggle, clear } = useClientSelection();
  const hasSelection = selected.length > 0;
  const animKey = useContextChangeKey(hasSelection ? "selection" : "none");
  const [last, setLast] = React.useState<string | null>(null);
  const run = (what: string) => () => {
    setLast(what);
    clear();
  };
  return (
    <div className="w-full max-w-xl space-y-2">
      <RailFrame height={300}>
        <ClientRows selected={selected} onToggle={toggle} className="p-4" />
        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          <ActionRailShell
            keepOpen={hasSelection}
            contextual={
              hasSelection ? (
                <>
                  <RailGroupShimmer animKey={animKey} />
                  <AnimatedActionItem animKey={animKey} staggerIndex={0} skipColorFlash>
                    <RailSelectionChip count={selected.length} gender="m" onClear={clear} />
                  </AnimatedActionItem>
                  <AnimatedActionItem animKey={animKey} staggerIndex={1}>
                    <RailButton icon={railIcon("mail")} label="Enviar recordatorio" onClick={run("Recordatorio enviado")} />
                  </AnimatedActionItem>
                  <AnimatedActionItem animKey={animKey} staggerIndex={2}>
                    <RailButton icon={railIcon("close")} label="Cancelar citas" tone="danger" onClick={run("Citas canceladas")} />
                  </AnimatedActionItem>
                </>
              ) : null
            }
            persistent={
              <>
                <RailButton icon={railIcon("download")} label="Exportar el día" onClick={() => setLast("Agenda exportada")} />
                <RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" onClick={() => setLast("Arma la cita")} />
              </>
            }
          />
        </div>
      </RailFrame>
      <p key={last ?? "none"} className="dos-rise text-xs text-text-muted">{last ?? "Marca un cliente: entran el recuento y lo que se hace con él."}</p>
    </div>
  );
}

export const actionRailShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma pastilla en todas las pantallas; cambia lo que lleva dentro. Toca una.",
    items: [
      { id: "screen", label: "Solo la pantalla", note: "Sin nada marcado: asa, ajustes y las acciones persistentes con la principal al final.", code: "<ActionRailShell persistent={<ScreenActions />} />", render: () => SCREEN_BAR },
      { id: "selection", label: "Con selección", note: "El grupo contextual entra delante, separado por una divisoria; keepOpen la deja abierta.", code: "<ActionRailShell contextual={<SelectionActions />} persistent={…} keepOpen />", render: () => SELECTION_BAR },
      { id: "vertical", label: "De pie", note: "La orientación es una preferencia de la persona: la barra se pone vertical junto al borde derecho.", code: 'setRailOrientation("vertical")', render: () => <RailBar orientation="vertical"><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon()} label="Nuevo cliente" /></RailBar> },
      { id: "collapsed", label: "Recogida", note: "Con isBlocked (o con auto-ocultar) se queda en su pastilla y no responde.", code: "<ActionRailShell isBlocked={panelOpen} … />", render: () => <CollapsedShell /> },
    ],
  },
  anatomy: {
    lead: "El shell pone el asa, los ajustes y las divisorias; la pantalla solo llena los dos grupos.",
    render: () => <ShellAnatomy />,
    marks: [
      "Asa: arrastra la barra a cualquier punto; doble clic la devuelve a su sitio.",
      "Ajustes: orientación, auto-ocultar y dónde van las acciones.",
      "Grupo contextual (`contextual`): el recuento y lo que se hace con lo marcado. Con null desaparece.",
      "Divisoria: solo existe cuando hay dos grupos que separar.",
      "Grupo persistente (`persistent`): lo de la pantalla, con una sola RailPrimaryAction al final.",
    ],
  },
  states: {
    lead: "La barra no tiene estados propios más allá de abierta o recogida; el resto lo dicen sus botones.",
    items: [
      { id: "open", label: "Abierta", note: "Sin selección, lista para la pantalla.", render: () => SCREEN_BAR },
      { id: "selection", label: "Con selección", note: "El grupo contextual se suma delante.", render: () => SELECTION_BAR },
      { id: "blocked-action", label: "Una acción bloqueada", note: "blockedReason apaga el botón y su tooltip dice por qué.", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailButton icon={railIcon("filter")} label="Filtrar" blockedReason="No hay filtros para esta vista" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon()} label="Nuevo" /></RailBar> },
      { id: "collapsed", label: "Recogida", note: "Un panel modal tomó la pantalla (isBlocked).", render: () => <CollapsedShell height={140} /> },
    ],
  },
  rules: [
    {
      title: "La selección sustituye, no se suma",
      bad: { note: "Lo de la pantalla sigue al lado: siete botones y ninguno manda.", render: () => <RailBar><RailSelectionChip count={2} gender="m" onClear={NOOP} /><RailButton icon={railIcon("calendarAdd")} label="Agendar" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon()} label="Nuevo" /></RailBar> },
      good: { note: "Con marcas, solo el recuento y lo que se hace con ellas.", render: () => SELECTION_BAR },
    },
    {
      title: "Sin selección, nada apagado colgando",
      bad: { note: "Agendar y eliminar apagados esperando marcas: ruido.", render: () => <RailBar><RailButton icon={railIcon("calendarAdd")} label="Agendar" blockedReason="Marca un cliente" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Eliminar" tone="danger" blockedReason="Marca un cliente" onClick={NOOP} /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon()} label="Nuevo" /></RailBar> },
      good: { note: "contextual en null: el grupo y su divisoria se van.", render: () => SCREEN_BAR },
    },
  ],
  inAction: { lead: "La agenda de hoy: marca clientes y la barra suma el recuento, el recordatorio y cancelar; sin marcas vuelve a lo de la pantalla.", hint: "Marca uno o varios clientes", render: () => <ShellScene /> },
  keyboard: [
    { key: "Tab", does: "recorre el asa, los ajustes y cada acción, en orden" },
    { key: "Shift + Tab", does: "vuelve a la anterior" },
    { key: "Enter / Espacio", does: "ejecuta la acción enfocada o abre su menú" },
    { key: "Escape", does: "cierra el menú de ajustes o el popover de crear abierto" },
  ],
  checks: [
    { id: "one", title: "Un solo shell por pantalla", detail: "Cambia su contenido, no montes otra barra; para el lector es siempre la misma.", code: "<ShellRailSlot><ActionRailShell … /></ShellRailSlot>" },
    { id: "keep", title: "Abierta mientras haya selección", detail: "Una acción sobre lo marcado no puede esconderse al mover el puntero.", code: "keepOpen={selected.length > 0}" },
    { id: "null", title: "Sin selección, contextual es null", detail: "Nada de botones apagados colgando: el grupo y su divisoria se van.", code: "contextual={hasSelection ? <Acciones /> : null}" },
    { id: "names", title: "Cada icono tiene nombre", detail: "Todos los RailButton llevan label: es su aria-label y su tooltip.", code: 'label="Enviar recordatorio"' },
    { id: "primary", title: "Una sola principal", detail: "Solo una RailPrimaryAction por barra; dos compiten por la mirada.", code: '<RailPrimaryAction label="Nueva cita" />' },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace ActionRailShell", body: "La pastilla flotante compartida con asa, ajustes, orientación y auto-ocultar." },
  ],
};

/* ── DataListActionRail ────────────────────────────────────────────────────────────────── */

const SCREEN_MODE = (
  <RailBar>
    <RailOverflowMenu items={[{ id: "rules", label: "Reglas de fidelidad", icon: railIcon("sliders"), onClick: NOOP }]} />
    <RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} />
    <RailButton icon={railIcon("upload")} label="Cargar clientes" onClick={NOOP} />
    <RailPrimaryAction icon={primaryIcon("userAdd")} label="Nuevo" />
  </RailBar>
);

const SINGLE_MODE = (
  <RailBar>
    <RailSelectionChip count={1} gender="m" onClear={NOOP} />
    <RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} />
    <RailButton icon={railIcon("calendarAdd")} label="Agendar" onClick={NOOP} />
    <RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} />
  </RailBar>
);

const BULK_MODE = (
  <RailBar>
    <RailSelectionChip count={3} gender="m" onClear={NOOP} />
    <RailButton icon={railIcon("mail")} label="Enviar mensaje (3)" onClick={NOOP} />
    <RailButton icon={railIcon("close")} label="Eliminar (3)" tone="danger" onClick={NOOP} />
  </RailBar>
);

function TiersAnatomy() {
  return (
    <RailBar className="mt-4">
      <Mark n={1}><RailOverflowMenu items={[{ id: "rules", label: "Reglas de fidelidad", icon: railIcon("sliders"), onClick: NOOP }]} /></Mark>
      <Mark n={2}><span className="flex items-center gap-2"><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailButton icon={railIcon("upload")} label="Cargar clientes" onClick={NOOP} /></span></Mark>
      <Mark n={3}><RailPrimaryAction icon={primaryIcon("userAdd")} label="Nuevo cliente" /></Mark>
    </RailBar>
  );
}

function clientActions(onRun: (what: string) => void): readonly RailActionSpec[] {
  const run = (what: string) => () => onRun(what);
  return [
    { id: "export", label: "Exportar", icon: railIcon("download"), scope: ["screen"], onSelect: run("Lista exportada") },
    { id: "rules", label: "Reglas de fidelidad", icon: railIcon("sliders"), scope: ["screen"], overflow: true, onSelect: run("Reglas abiertas") },
    { id: "create", label: "Nuevo cliente", icon: primaryIcon("userAdd"), scope: ["screen"], primary: true, onSelect: run("Alta de cliente") },
    { id: "edit", label: "Editar", icon: railIcon("edit"), scope: ["single"], onSelect: run("Ficha en edición") },
    { id: "book", label: "Agendar", icon: railIcon("calendarAdd"), scope: ["single"], onSelect: run("Arma la cita") },
    { id: "message", label: "Enviar mensaje", icon: railIcon("mail"), scope: ["single", "bulk"], countInLabel: true, onSelect: run("Mensaje enviado") },
    { id: "delete", label: "Eliminar", icon: railIcon("close"), scope: ["single", "bulk"], tone: "danger", countInLabel: true, onSelect: run("Clientes eliminados") },
  ];
}

function DataListScene() {
  const { selected, toggle, clear } = useClientSelection();
  const [last, setLast] = React.useState<string | null>(null);
  const actions = React.useMemo(() => clientActions(setLast), []);
  return (
    <div className="w-full max-w-xl space-y-2">
      <RailFrame height={320}>
        <ClientRows selected={selected} onToggle={toggle} className="p-4" />
        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          <DataListActionRail actions={actions} selectedCount={selected.length} onClearSelection={clear} layoutKey="doc-clientes" />
        </div>
      </RailFrame>
      <p key={last ?? "none"} className="dos-rise text-xs text-text-muted">{last ?? "Sin marcas: lo de la pantalla. Marca uno y luego otro."}</p>
    </div>
  );
}

export const dataListActionRailVisual: DocVisual = {
  variants: {
    layout: "wide",
    title: "Los modos",
    lead: "La barra decide qué enseñar con lo marcado; tú solo declaras el ámbito de cada acción. Toca uno.",
    items: [
      { id: "screen", label: "Sin selección", note: "Las de la pantalla en sus tres pesos: ⋮, las de a diario y la principal.", code: 'scope: ["screen"]', render: () => SCREEN_MODE },
      { id: "single", label: "Un registro", note: "Las de la pantalla se van y entran el recuento y lo que vale para uno.", code: 'scope: ["single"]', render: () => SINGLE_MODE },
      { id: "bulk", label: "Varios", note: "Se caen las individuales; countInLabel suma el recuento a la etiqueta.", code: 'scope: ["single", "bulk"], countInLabel: true', render: () => BULK_MODE },
      { id: "fab", label: "Pantalla estrecha", note: "Por debajo de 1024 px las acciones van en iconos dentro de la pantalla: la principal a la derecha y «⋮» con el resto.", code: "useCompactViewport() → <CompactActionsRow />", render: () => <div className="w-[260px]"><CompactActionsRow actions={clientActions(NOOP)} /></div> },
    ],
  },
  anatomy: {
    lead: "Sin nada marcado la fila va de menor a mayor peso.",
    render: () => <TiersAnatomy />,
    marks: [
      "⋮: lo que se configura una vez (`overflow`). Sigue ahí, pero no compite.",
      "Las de a diario, a la vista: hasta inlineLimit; lo que sobra se pliega.",
      "La principal (`primary`) cierra la fila. Solo una.",
    ],
  },
  states: {
    items: [
      { id: "screen", label: "Sin selección", render: () => SCREEN_MODE },
      { id: "blocked", label: "Acción bloqueada", note: "blockedReason la deja a la vista, apagada y explicada.", render: () => <RailBar><RailSelectionChip count={1} gender="m" onClear={NOOP} /><RailButton icon={railIcon("calendarAdd")} label="Agendar" blockedReason="Ya tiene una cita hoy" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} /></RailBar> },
      { id: "filter", label: "Filtro rápido puesto", note: "Un filtro elegido en «Editar acciones» se ve pulsado.", render: () => <RailBar><RailButton icon={railIcon("filter")} label="Sin confirmar" pressed onClick={NOOP} /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("userAdd")} label="Nuevo" /></RailBar> },
      { id: "collapsed", label: "Bloqueada por un panel", note: "isBlocked: se recoge y no responde.", render: () => <CollapsedShell height={140} /> },
    ],
  },
  rules: [
    {
      title: "Con varios, se caen las individuales",
      bad: { note: "Editar y agendar con tres marcados: ¿a cuál de los tres?", render: () => <RailBar><RailSelectionChip count={3} gender="m" onClear={NOOP} /><RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} /><RailButton icon={railIcon("calendarAdd")} label="Agendar" onClick={NOOP} /><RailButton icon={railIcon("mail")} label="Enviar mensaje" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} /></RailBar> },
      good: { note: "Solo lo que vale para todos, con su número.", render: () => BULK_MODE },
    },
    {
      title: "La barra manda; la cabecera no repite",
      bad: { note: "«Nuevo cliente» arriba y abajo: dos sitios para lo mismo.", render: () => <HeaderWithRail duplicated /> },
      good: { note: "La cabecera solo dice dónde estás; las acciones, en la barra.", render: () => <HeaderWithRail duplicated={false} /> },
    },
    {
      title: "Explicar, no esconder",
      bad: { note: "Agendar desaparece y nadie sabe por qué.", render: () => <RailBar><RailSelectionChip count={1} gender="m" onClear={NOOP} /><RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} /></RailBar> },
      good: { note: "Se queda apagado; el tooltip dice «Ya tiene una cita hoy».", render: () => <RailBar><RailSelectionChip count={1} gender="m" onClear={NOOP} /><RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} /><RailButton icon={railIcon("calendarAdd")} label="Agendar" blockedReason="Ya tiene una cita hoy" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} /></RailBar> },
    },
  ],
  inAction: { lead: "La lista de clientes: sin marcas ofrece exportar y dar de alta; con uno, editar y agendar; con varios, mensaje y eliminar con su número.", hint: "Marca uno, luego varios", render: () => <DataListScene /> },
  keyboard: [
    { key: "Tab", does: "recorre las acciones a la vista, el ⋮ y la principal" },
    { key: "Enter / Espacio", does: "ejecuta la acción o abre el menú de plegadas" },
    { key: "Escape", does: "cierra el menú «más acciones» o los ajustes" },
  ],
  checks: [
    { id: "scope", title: "Cada acción con su ámbito", detail: "Lo que vale para uno es single; lo que actúa sobre todo lo marcado, bulk.", code: 'scope: ["single", "bulk"]' },
    { id: "count", title: "El recuento en lo masivo", detail: "countInLabel dice a cuántos afecta antes de pulsar.", code: "countInLabel: true" },
    { id: "primary", title: "Una sola primary", detail: "Y solo en el modo pantalla.", code: 'primary: true, scope: ["screen"]' },
    { id: "blocked", title: "Explicar, no esconder", detail: "Lo que no se puede ahora lleva blockedReason con el porqué.", code: 'blockedReason: "Ya tiene una cita hoy"' },
    { id: "header", title: "Sin botones duplicados en la cabecera", detail: "Si la barra manda, la cabecera de la pantalla no repite acciones.", code: "<ScreenHeaderActions />" },
    { id: "narrow", title: "Probada a 375 px", detail: "La principal cierra la fila, con color, y el resto está en «⋮».", code: "resize_window({ preset: \"mobile\" })" },
  ],
  history: [
    { date: "30 dic 2026", title: "En pantalla chica, una fila", body: "Se van el «⋯» de la cabecera y el botón redondo: buscar, filtros, «⋮» y la principal van juntos, en iconos, al lado del título. La agenda conserva el botón redondo con `roundPrimary`.", breaking: "Pon `hostsScreenActions` en la DataListBlock de la pantalla para que la fila salga con su buscador. Si la pantalla lo llena todo, usa `roundPrimary`." },
    HISTORY_MOLD,
    { date: "22 dic 2026", title: "En pantalla chica, un botón y una hoja", body: "La principal es el botón redondo de abajo y las demás van al «⋯» de la cabecera, por grupos. `group` y `value` dicen dónde sale cada una." },
    { date: "22 sep 2026", title: "Nace DataListActionRail", body: "La barra de lista ya cableada: modos por selección, plegado y botón flotante en móvil." },
  ],
};

/* ── ActionFab ─────────────────────────────────────────────────────────────────────────── */

function FabTile({ selectedCount, actions = clientActions(NOOP) }: { selectedCount: number; actions?: readonly RailActionSpec[] }) {
  // Marcada es una barra a lo ancho del teléfono: se dibuja a 320 px y se reduce para que quepa en la muestra.
  return (
    <div className={selectedCount > 0 ? "w-[320px]" : "w-[200px]"} style={selectedCount > 0 ? { zoom: 0.62 } : undefined}>
      <ActionFab actions={actions} selectedCount={selectedCount} onClearSelection={NOOP} />
    </div>
  );
}

const BLOCKED_ONE: readonly RailActionSpec[] = [{ id: "create", label: "Nueva cita", icon: primaryIcon("calendarAdd"), scope: ["screen"], primary: true, blockedReason: "La caja está cerrada" }];
const ONLY_ONE: readonly RailActionSpec[] = [{ id: "create", label: "Nueva cita", icon: primaryIcon("calendarAdd"), scope: ["screen"], primary: true }];

function FabScene() {
  const { selected, toggle, clear } = useClientSelection();
  const [last, setLast] = React.useState<string | null>(null);
  const actions = React.useMemo(() => clientActions(setLast), []);
  return (
    <div className="w-full max-w-[340px] space-y-2">
      <RailFrame height={440} className="rounded-2xl">
        <ClientRows selected={selected} onToggle={toggle} className="p-3" />
        <div className="absolute inset-x-0 bottom-0">
          <ActionFab actions={actions} selectedCount={selected.length} onClearSelection={clear} />
        </div>
      </RailFrame>
      <p key={last ?? "none"} className="dos-rise text-xs text-text-muted">{last ?? "Toca el botón; luego marca un cliente."}</p>
    </div>
  );
}

export const actionFabVisual: DocVisual = {
  variants: {
    lead: "Una acción o una selección. Toca uno.",
    items: [
      { id: "primary", label: "Con la principal", note: "Sin marcas: el botón hace la acción primary.", code: "<ActionFab actions={acciones} selectedCount={0} … />", render: () => <FabTile selectedCount={0} /> },
      { id: "count", label: "Con filas marcadas", note: "El botón se va y manda la barra: cuántas, soltar y qué hacer con ellas.", code: "selectedCount={2}", render: () => <FabTile selectedCount={2} /> },
      { id: "only", label: "Una sola acción", note: "Es igual: el botón la hace.", code: "actions={[nuevaCita]}", render: () => <FabTile selectedCount={0} actions={ONLY_ONE} /> },
    ],
  },
  anatomy: {
    lead: "En la agenda: la principal, abajo; lo demás, junto a la fecha.",
    render: () => <FabPlaceStill />,
    marks: [
      "El botón redondo de 56 px, con el icono de la acción principal.",
      "Los botones junto a la fecha: filtros, ajustes de la vista y «⋮» con las demás.",
      "El menú de abajo: el botón queda encima, sin taparlo.",
    ],
  },
  states: {
    items: [
      { id: "idle", label: "A la vista", render: () => <FabTile selectedCount={0} /> },
      { id: "count", label: "Con selección", note: "La barra sustituye al botón.", render: () => <FabTile selectedCount={3} /> },
      { id: "blocked", label: "No se puede ahora", note: "Se queda a la vista, apagado.", render: () => <FabTile selectedCount={0} actions={BLOCKED_ONE} /> },
    ],
  },
  rules: [
    {
      title: "Un botón, una acción",
      bad: { note: "Un «⋮» flotante no dice qué hace y pide otro toque.", render: () => <FabFloatingMenuStill /> },
      good: { note: "El icono dice qué pasa al tocarlo.", render: () => <FabTile selectedCount={0} /> },
    },
    {
      title: "No a la vez que la barra",
      bad: { note: "Botón y barra juntos en el celular: las acciones salen dos veces.", render: () => <FabWithBar /> },
      good: { note: "En lo estrecho, solo el botón con las mismas acciones.", render: () => <FabTile selectedCount={0} /> },
    },
  ],
  inAction: { lead: "Crear está a un toque y, al marcar, manda la selección.", hint: "Toca el botón y luego marca un cliente", render: () => <FabScene /> },
  keyboard: [
    { key: "Tab", does: "llega al botón o recorre la barra de selección" },
    { key: "Enter / Espacio", does: "hace la acción enfocada" },
  ],
  checks: [
    { id: "name", title: "El icono dice qué hace", detail: "Sin texto a la vista, el nombre lo lee el lector de pantalla.", code: 'label: "Nueva cita"' },
    { id: "primary", title: "Una principal marcada", detail: "Sin ella no hay botón.", code: "primary: true" },
    { id: "not-both", title: "No a la vez que la barra", detail: "DataListActionRail ya elige uno u otro por ancho.", code: "<DataListActionRail roundPrimary … />" },
    { id: "room", title: "La lista deja su alto", detail: "La última fila tiene que poder verse entera por encima del botón.", code: "resize_window 375" },
    { id: "gender", title: "El recuento concuerda", detail: "«2 seleccionados» para clientes.", code: 'gender="m"' },
  ],
  history: [
    { date: "30 dic 2026", title: "Solo en la agenda", body: "En las demás pantallas la principal va en la fila de acciones, al lado del título.", breaking: "DataListActionRail ya no lo pone solo: pídelo con `roundPrimary`." },
    { date: "24 dic 2026", title: "Bloqueada, dice por qué", body: "Al tocarla sale un aviso con el motivo, como en la app. Antes estaba en un `title` que el dedo no abre." },
    { date: "23 dic 2026", title: "El icono se lee", body: "Va oscuro sobre el dorado, como en la app. Antes salía blanco y se perdía." },
    HISTORY_MOLD,
    { date: "22 dic 2026", title: "Una sola acción, sin abanico", body: "El botón hace la acción principal. Las demás pasan al «⋯» de la cabecera y la selección tiene su barra.", breaking: "Marca con `primary` la acción principal de cada pantalla: sin ella no hay botón." },
    { date: "22 sep 2026", title: "Nace ActionFab", body: "El botón flotante que sustituye a la barra por debajo de 1024 px." },
  ],
};

/* ── DrawerActionRail ──────────────────────────────────────────────────────────────────── */

const ICON_BACK = iconComponent("arrowLeft");
const ICON_NEXT = iconComponent("arrowRight");
const ICON_WALLET = iconComponent("wallet");
const ICON_MAGIC = iconComponent("magicWand");
const ICON_CHECK = iconComponent("check");
const ICON_CLOSE = iconComponent("close");
const ICON_CASH = iconComponent("cashRegister");

function DrawerTile({ minimal, hint, tools, actions }: { minimal?: boolean; hint?: string; tools?: boolean; actions?: "step" | "decide" | "none" }) {
  // La completa no cabe en la tarjeta: con su ancho real, la caja la encoge en vez de cortarla por los lados.
  return (
    <div className={cn("w-full", tools && "min-w-[460px]")}>
      <DrawerActionRail
        keepOpen
        minimal={minimal}
        hint={hint}
        tools={tools ? <DrawerRailButton icon={ICON_WALLET} label="Usar saldo a favor" iconOnly onClick={NOOP} /> : undefined}
        actions={
          actions === "none" ? null : actions === "decide" ? (
            <>
              <DrawerRailButton icon={ICON_CLOSE} label="Descartar" variant="danger" onClick={NOOP} />
              <DrawerRailButton icon={ICON_CHECK} label="Aplicar" variant="primary" onClick={NOOP} />
            </>
          ) : (
            <DrawerRailButton icon={ICON_NEXT} label="Cobrar" variant="primary" onClick={NOOP} />
          )
        }
      />
    </div>
  );
}

function DrawerAnatomy() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 rounded-3xl border border-primary/15 bg-surface-nav px-3 py-2.5 shadow-rail">
      <Mark n={1}><span className="max-w-[18ch] truncate px-1 text-[12px] font-medium text-nav-foreground/70">Falta elegir cómo paga</span></Mark>
      <Mark n={2}><DrawerRailButton icon={ICON_WALLET} label="Usar saldo a favor" iconOnly onClick={NOOP} /></Mark>
      <Mark n={3}><span className="flex gap-2"><DrawerRailButton icon={ICON_BACK} label="Atrás" onClick={NOOP} /><DrawerRailButton icon={ICON_NEXT} label="Cobrar" variant="primary" onClick={NOOP} /></span></Mark>
    </div>
  );
}

const STEP_LINES = [
  { name: "Fade y barba · Mateo", price: 45000 },
  { name: "Cera para peinar", price: 28000 },
] as const;

function DrawerScene() {
  const [step, setStep] = React.useState(2);
  const [credit, setCredit] = React.useState(false);
  const [paid, setPaid] = React.useState(false);
  const total = STEP_LINES.reduce((sum, line) => sum + line.price, 0) - (credit ? 20000 : 0);
  return (
    <RailFrame height={340} className="max-w-xl">
      <div className="flex h-full flex-col">
        <header className="border-b border-border/60 px-5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">Paso {step} de 3</p>
          <h3 className="text-sm font-bold text-text-primary">Cobrar a Santiago Pérez</h3>
        </header>
        <div className="flex-1 space-y-2 overflow-y-auto px-5 py-4 text-[13px]">
          {STEP_LINES.map((line) => (
            <div key={line.name} className="flex items-center justify-between">
              <span className="text-text-secondary">{line.name}</span>
              <span className="tabular-nums text-text-primary">$ {line.price.toLocaleString("es-CO")}</span>
            </div>
          ))}
          {credit && <div className="dos-rise flex items-center justify-between text-success-text"><span>Saldo a favor</span><span className="tabular-nums">− $ 20.000</span></div>}
          <div className="flex items-center justify-between border-t border-border/60 pt-2 font-semibold text-text-primary"><span>Total</span><span className="tabular-nums">$ {total.toLocaleString("es-CO")}</span></div>
        </div>
        <DrawerActionRail
          keepOpen={!credit}
          hint={paid ? "Cuenta cobrada" : credit ? "Saldo aplicado" : "Tiene $ 20.000 a su favor"}
          tools={<DrawerRailButton icon={ICON_WALLET} label="Usar saldo a favor" iconOnly disabled={credit || paid} onClick={() => setCredit(true)} />}
          actions={
            <>
              <DrawerRailButton icon={ICON_BACK} label="Atrás" disabled={step === 1} onClick={() => setStep((value) => Math.max(1, value - 1))} />
              <DrawerRailButton icon={ICON_CASH} label={paid ? "Cobrada" : "Cobrar"} variant="primary" disabled={paid} onClick={() => { setPaid(true); setStep(3); }} />
            </>
          }
        />
      </div>
    </RailFrame>
  );
}

export const drawerActionRailVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El pie de un drawer de pasos como dock. Toca uno.",
    items: [
      { id: "full", label: "Completa", note: "Pista del paso, una herramienta y la acción que lo cierra.", code: '<DrawerActionRail hint="…" tools={…} actions={…} />', render: () => <DrawerTile hint="Falta elegir cómo paga" tools actions="step" /> },
      { id: "minimal", label: "minimal", note: "Solo decidir: sin asa, ajustes, pista ni herramientas.", code: "<DrawerActionRail minimal actions={…} />", render: () => <DrawerTile minimal actions="decide" /> },
      { id: "hint-only", label: "Sin acciones", note: "actions={null} hasta que haya algo que hacer: el grupo se cae entero.", code: "actions={count > 0 ? <… /> : null}", render: () => <DrawerTile hint="Marca a quién avisar" actions="none" /> },
    ],
  },
  anatomy: {
    lead: "Cada grupo lleva su divisoria solo si existe.",
    render: () => <DrawerAnatomy />,
    marks: [
      "La pista (`hint`): dónde está el paso, en una línea de 34 caracteres.",
      "Las herramientas (`tools`): arreglan el paso; en iconOnly con su tooltip.",
      "Las acciones (`actions`): lo que cierra el paso. Una sola primary.",
    ],
  },
  states: {
    items: [
      { id: "open", label: "Abierta", render: () => <DrawerTile hint="Falta elegir cómo paga" tools actions="step" /> },
      { id: "disabled", label: "Continuar apagado", note: "La acción espera a que el paso cuadre.", render: () => <DrawerActionRail keepOpen hint="Falta elegir cómo paga" actions={<DrawerRailButton icon={ICON_NEXT} label="Cobrar" variant="primary" disabled onClick={NOOP} />} /> },
      { id: "warning", label: "Aviso", note: "variant=\"warning\" para lo que hay que revisar.", render: () => <DrawerActionRail keepOpen hint="La propina supera el 20 %" actions={<DrawerRailButton icon={ICON_MAGIC} label="Revisar propina" variant="warning" onClick={NOOP} />} /> },
      { id: "blocked", label: "Bloqueada", note: "isBlocked: nada seguro que hacer todavía.", render: () => <DrawerActionRail isBlocked actions={<DrawerRailButton icon={ICON_NEXT} label="Cobrar" variant="primary" onClick={NOOP} />} /> },
    ],
  },
  rules: [
    {
      title: "Una sola primary",
      bad: { note: "Cobrar y enviar recibo rellenos: ¿cuál cierra el paso?", render: () => <DrawerRuleCase actions={<><DrawerRailButton icon={ICON_CHECK} label="Enviar recibo" variant="primary" onClick={NOOP} /><DrawerRailButton icon={ICON_CASH} label="Cobrar" variant="primary" onClick={NOOP} /></>} /> },
      good: { note: "Atrás y una sola principal: Cobrar.", render: () => <DrawerRuleCase actions={<><DrawerRailButton icon={ICON_BACK} label="Atrás" onClick={NOOP} /><DrawerRailButton icon={ICON_CASH} label="Cobrar" variant="primary" onClick={NOOP} /></>} /> },
    },
    {
      title: "Un solo lenguaje",
      bad: { note: "Un RailButton de icono entre los botones con rótulo.", render: () => <DrawerRuleCase actions={<><RailButton icon={railIcon("arrowLeft")} label="Atrás" onClick={NOOP} /><DrawerRailButton icon={ICON_CASH} label="Cobrar" variant="primary" onClick={NOOP} /></>} /> },
      good: { note: "DrawerRailButton para todo lo de esta barra.", render: () => <DrawerRuleCase actions={<><DrawerRailButton icon={ICON_BACK} label="Atrás" onClick={NOOP} /><DrawerRailButton icon={ICON_CASH} label="Cobrar" variant="primary" onClick={NOOP} /></>} /> },
    },
    {
      title: "Pista de una línea",
      bad: { note: "Una frase entera no cabe: se corta y no se entiende.", render: () => <DrawerRuleCase hint="Antes de cobrar revisa que Santiago tiene saldo a su favor de la visita anterior" /> },
      good: { note: "Lo justo para saber qué falta.", render: () => <DrawerRuleCase hint="Tiene $ 20.000 a su favor" /> },
    },
  ],
  inAction: { lead: "Cobrar una cuenta: la pista avisa del saldo a favor, la herramienta lo aplica y «Cobrar» cierra el paso.", hint: "Aplica el saldo y cobra", render: () => <DrawerScene /> },
  keyboard: [
    { key: "Tab", does: "recorre asa, ajustes, herramientas y acciones" },
    { key: "Enter / Espacio", does: "ejecuta el botón enfocado" },
    { key: "Escape", does: "cierra el menú de ajustes" },
  ],
  checks: [
    { id: "footer", title: "En la franja del pie", detail: "No sobre el contenido: nada queda tapado.", code: "<DrawerActionRail /> // último hijo del drawer" },
    { id: "icononly", title: "Herramientas en iconOnly", detail: "Con label: es su tooltip y su aria-label.", code: '<DrawerRailButton iconOnly label="Usar saldo a favor" />' },
    { id: "two", title: "Dos acciones de cierre, máximo", detail: "Lo demás son herramientas.", code: "actions={<><Atrás /><Cobrar /></>}" },
    { id: "keep", title: "keepOpen para avisos", detail: "Si la pista se resuelve desde aquí, que no se esconda.", code: "keepOpen={!credit}" },
    { id: "mix", title: "Un solo lenguaje", detail: "DrawerRailButton, no RailButton, en esta barra.", code: "<DrawerRailButton variant=\"primary\" />" },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace DrawerActionRail", body: "El pie de los drawers de pasos pasa a ser el mismo dock que la pantalla." },
  ],
};

/* ── Haz y evita: piezas de los casos ──────────────────────────────────────────────────── */

/** Las mismas acciones de clientes, sin ninguna marcada como principal. */

/** El título de la pantalla con la barra debajo; con `duplicated`, el alta también arriba. */
function HeaderWithRail({ duplicated }: { duplicated: boolean }) {
  return (
    <div className="flex w-[280px] flex-col items-center gap-4">
      <div className="flex w-full items-center justify-between gap-2">
        <Heading level={4}>Clientes</Heading>
        {duplicated && <Button size="sm"><ThemaIcon name="userAdd" size="sm" />Nuevo cliente</Button>}
      </div>
      {SCREEN_MODE}
    </div>
  );
}

/** El botón flotante y, debajo, la barra de escritorio a la vez. */
function FabWithBar() {
  return (
    <div className="flex w-[240px] flex-col items-end gap-2">
      <FabTile selectedCount={0} />
      {SCREEN_MODE}
    </div>
  );
}

/** El pie del cobro, con la pista y las acciones que se le pasen. */
function DrawerRuleCase({ hint = "Falta elegir cómo paga", actions }: { hint?: string; actions?: React.ReactNode }) {
  return (
    <div className="w-[300px]">
      <DrawerActionRail
        keepOpen
        hint={hint}
        actions={actions ?? <><DrawerRailButton icon={ICON_BACK} label="Atrás" onClick={NOOP} /><DrawerRailButton icon={ICON_CASH} label="Cobrar" variant="primary" onClick={NOOP} /></>}
      />
    </div>
  );
}
