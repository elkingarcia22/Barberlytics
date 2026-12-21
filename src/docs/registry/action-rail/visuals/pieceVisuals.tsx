import * as React from "react";
import {
  RailButton,
  RailConfirmButton,
  RailCreateOption,
  RailDivider,
  RailDragHandle,
  RailOverflowMenu,
  RailPrimaryAction,
  RailSelectionChip,
  RailSettingsMenu,
  railButtonClass,
  useDraggableRail,
  useRailAutoHide,
  useRailOrientation,
  type ConfirmTone,
  type RailOverflowItem,
} from "@/components/action-rail";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { RailBar, RailFrame } from "../railDemo";
import { ClientRows, HISTORY_MOLD, Mark, NOOP, STILL_GRIP, primaryIcon, railIcon, useClientSelection } from "./shared";
import { ConfirmStill, OpenAbove, OverflowMenuStill, RailTooltipStill, SettingsMenuStill } from "./stillMenus";

/**
 * Las fichas de las piezas sueltas de la barra: RailButton, ConfirmActionPopover,
 * RailOverflowMenu, RailSettingsMenu, RailSelectionChip y RailDragHandle. Siempre dentro de una
 * RailBar en línea; los popovers se ven abiertos solo cuando alguien los toca.
 */

/* ── RailButton ────────────────────────────────────────────────────────────────────────── */

function CreateScene() {
  const [open, setOpen] = React.useState(false);
  const [created, setCreated] = React.useState<string | null>(null);
  const choose = (kind: string) => () => {
    setCreated(kind);
    setOpen(false);
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <RailBar>
        <RailButton icon={railIcon("download")} label="Exportar el día" onClick={() => setCreated("Agenda exportada")} />
        <RailButton icon={railIcon("filter")} label="Solo huecos" pressed={created === "Solo huecos"} onClick={() => setCreated(created === "Solo huecos" ? null : "Solo huecos")} />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" />
          </PopoverTrigger>
          <PopoverContent side="top" align="end" sideOffset={12} collisionPadding={16} className="w-72 flex-col gap-0 rounded-2xl border-white/10 bg-surface-nav p-2 shadow-rail">
            <RailCreateOption icon={railIcon("calendarAdd")} title="Arma la cita" description="Cliente, servicio, barbero y hora." onClick={choose("Arma la cita")} />
            <RailCreateOption icon={railIcon("sparkles")} title="Con Clipper" description="Dile quién y cuándo; propone el hueco." onClick={choose("Clipper propone un hueco")} />
          </PopoverContent>
        </Popover>
      </RailBar>
      <p key={created ?? "none"} className="dos-rise text-xs text-text-muted">{created ?? "Pulsa «Nueva cita» o el filtro de huecos."}</p>
    </div>
  );
}

/** Las tres formas de botón en una barra y el tooltip del primero, pintado quieto. */
function RailButtonAnatomy() {
  return (
    <div className="flex flex-col items-start gap-5">
      <RailTooltipStill part="4" label="Exportar el día" />
      <RailBar>
        <Mark n={1}><RailButton icon={railIcon("download")} label="Exportar el día" onClick={NOOP} /></Mark>
        <Mark n={2}><RailButton icon={railIcon("filter")} label="Solo huecos" pressed onClick={NOOP} /></Mark>
        <Mark n={3}><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /></Mark>
      </RailBar>
    </div>
  );
}

export const railButtonVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Las piezas con las que se llena la barra. Toca una.",
    items: [
      { id: "icon", label: "Icono", note: "RailButton: icono de 20 px; el rótulo vive en el tooltip.", code: '<RailButton icon={…} label="Exportar" onClick={…} />', render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailButton icon={railIcon("mail")} label="Enviar recordatorio" onClick={NOOP} /></RailBar> },
      { id: "danger", label: "Destructiva", note: "tone=\"danger\" solo para lo que no se deshace.", code: 'tone="danger"', render: () => <RailBar><RailButton icon={railIcon("close")} label="Cancelar cita" tone="danger" onClick={NOOP} /></RailBar> },
      { id: "pressed", label: "Pulsada", note: "pressed para un filtro rápido encendido (aria-pressed).", code: "pressed", render: () => <RailBar><RailButton icon={railIcon("filter")} label="Solo huecos" pressed onClick={NOOP} /></RailBar> },
      { id: "primary", label: "Principal", note: "RailPrimaryAction: la única rellena de la barra; de pie pierde el rótulo.", code: '<RailPrimaryAction icon={…} label="Nueva cita" />', render: () => <RailBar><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /></RailBar> },
      { id: "create", label: "Opción de crear", note: "RailCreateOption: la fila de un popover de creación, sobre surface-nav.", code: '<RailCreateOption icon={…} title="Arma la cita" description="…" onClick={…} />', render: () => <div className="w-64 rounded-2xl bg-surface-nav p-2 shadow-rail"><RailCreateOption icon={railIcon("calendarAdd")} title="Arma la cita" description="Cliente, servicio, barbero y hora." onClick={NOOP} /></div> },
    ],
  },
  anatomy: {
    lead: "Tres formas de botón en la misma pastilla, y el tooltip que les pone nombre.",
    render: () => <RailButtonAnatomy />,
    marks: [
      "RailButton: solo el icono, a 20 px; label es su aria-label y su tooltip.",
      "pressed: un filtro rápido encendido, con aria-pressed y el fondo claro.",
      "RailPrimaryAction: la única rellena, con icono de 16 px y su rótulo escrito.",
      "El tooltip: dice el label al pasar el puntero o al llegar con Tab; con blockedReason, dice el porqué.",
    ],
  },
  states: {
    items: [
      { id: "rest", label: "Reposo", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailButton icon={railIcon("mail")} label="Recordar" onClick={NOOP} /></RailBar> },
      { id: "focus", label: "Foco", note: "El anillo claro sobre la barra oscura.", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><span className="rounded-xl ring-2 ring-nav-foreground/30"><RailButton icon={railIcon("mail")} label="Recordar" onClick={NOOP} /></span></RailBar> },
      { id: "pressed", label: "Pulsada", render: () => <RailBar><RailButton icon={railIcon("filter")} label="Solo huecos" pressed onClick={NOOP} /></RailBar> },
      { id: "blocked", label: "Bloqueada", note: "blockedReason: apagada, y el tooltip dice el porqué.", render: () => <RailBar><RailButton icon={railIcon("calendarAdd")} label="Agendar" blockedReason="Marca un cliente primero" onClick={NOOP} /></RailBar> },
    ],
  },
  rules: [
    {
      title: "Una sola rellena",
      bad: { note: "Dos principales: ninguna dice qué va primero.", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("userAdd")} label="Cliente" /><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Cita" /></RailBar> },
      good: { note: "Una rellena; la otra, icono con su tooltip.", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailButton icon={railIcon("userAdd")} label="Nuevo cliente" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /></RailBar> },
    },
    {
      title: "Iconos al mismo tamaño",
      bad: { note: "Cada icono a su tamaño: la barra se ve remendada.", render: () => <MixedIconBar /> },
      good: { note: "Todos a 20 px: la fila se lee como una sola pieza.", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailButton icon={railIcon("mail")} label="Recordar" onClick={NOOP} /><RailButton icon={railIcon("filter")} label="Solo huecos" onClick={NOOP} /></RailBar> },
    },
    {
      title: "Rojo solo para lo que no se deshace",
      bad: { note: "Quitar un filtro en rojo asusta, y se deshace con otro toque.", render: () => <RailBar><RailButton icon={railIcon("filter")} label="Quitar filtro" tone="danger" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Cancelar cita" tone="danger" onClick={NOOP} /></RailBar> },
      good: { note: "El filtro va pulsado; el rojo queda para cancelar la cita.", render: () => <RailBar><RailButton icon={railIcon("filter")} label="Solo huecos" pressed onClick={NOOP} /><RailButton icon={railIcon("close")} label="Cancelar cita" tone="danger" onClick={NOOP} /></RailBar> },
    },
  ],
  inAction: { lead: "La barra de la agenda: exportar, un filtro que se enciende y la principal que abre las dos formas de crear la cita.", hint: "Pulsa «Nueva cita»", render: () => <CreateScene /> },
  keyboard: [
    { key: "Tab", does: "pasa al siguiente botón; el foco muestra su tooltip" },
    { key: "Enter / Espacio", does: "ejecuta la acción (no con blockedReason)" },
    { key: "Escape", does: "cierra el tooltip o el popover de crear" },
  ],
  checks: [
    { id: "label", title: "label en todos", detail: "Es el aria-label y el tooltip: sin él el botón queda mudo.", code: 'label="Enviar recordatorio"' },
    { id: "size", title: "Iconos a 20 px", detail: "El mismo tamaño en toda la barra; la principal, a 16 px.", code: '<ThemaIcon name="mail" className="size-5" />' },
    { id: "one-primary", title: "Una RailPrimaryAction", detail: "Solo una rellena por barra.", code: '<RailPrimaryAction label="Nueva cita" />' },
    { id: "blocked", title: "Bloquear, no esconder", detail: "blockedReason mantiene la forma de la barra y explica.", code: 'blockedReason="Marca un cliente primero"' },
    { id: "danger", title: "danger solo si no se deshace", detail: "Limpiar una selección no es destructivo.", code: 'tone="danger"' },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nacen RailButton y RailPrimaryAction", body: "Botón de icono, acción rellena, opción de crear y entrada escalonada." },
  ],
};

/* ── ConfirmActionPopover ──────────────────────────────────────────────────────────────── */

function ToneCase({ tone, label, title, description, icon }: { tone: ConfirmTone; label: string; title: string; description: string; icon: "close" | "mail" | "check" }) {
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-2">
      <RailBar>
        <RailConfirmButton
          icon={railIcon(icon)}
          label={label}
          tone={tone === "destructive" ? "danger" : "default"}
          open={open}
          onOpenChange={setOpen}
          title={title}
          description={description}
          confirmLabel={label}
          confirmTone={tone}
          onConfirm={() => {
            setDone(true);
            setOpen(false);
          }}
        />
      </RailBar>
      <p className="text-xs text-text-muted">{done ? "Hecho" : "Pulsa el icono"}</p>
    </div>
  );
}

function CancelScene() {
  const { selected, toggle, clear } = useClientSelection(["c2"]);
  const [open, setOpen] = React.useState(false);
  const [cancelled, setCancelled] = React.useState(0);
  const count = selected.length;
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <ClientRows selected={selected} onToggle={toggle} className="w-full" />
      <RailBar>
        <RailSelectionChip count={count} gender="f" onClear={clear} />
        <RailConfirmButton
          icon={railIcon("close")}
          label="Cancelar citas"
          tone="danger"
          blockedReason={count === 0 ? "Marca al menos una cita" : null}
          open={open}
          onOpenChange={setOpen}
          title={count === 1 ? "¿Cancelar 1 cita?" : `¿Cancelar ${count} citas?`}
          description="Se libera el hueco y se avisa al cliente por SMS."
          confirmLabel="Cancelar citas"
          confirmTone="destructive"
          onConfirm={() => {
            setCancelled((value) => value + count);
            clear();
            setOpen(false);
          }}
        />
      </RailBar>
      <p className="text-xs text-text-muted">Canceladas hoy: {cancelled}</p>
    </div>
  );
}

export const confirmActionPopoverVisual: DocVisual = {
  variants: {
    lead: "El sí/no va pegado al botón que lo pide. Aquí sus disparadores; tócalos en Casos para abrirlos.",
    items: [
      { id: "rail", label: "Botón de la barra", note: "RailConfirmButton: icono con tooltip y popover sobre el mismo botón.", code: '<RailConfirmButton icon={…} label="Cancelar citas" tone="danger" … />', render: () => <RailBar><RailConfirmButton icon={railIcon("close")} label="Cancelar citas" tone="danger" open={false} onOpenChange={NOOP} title="¿Cancelar?" description="" confirmLabel="Cancelar" confirmTone="destructive" onConfirm={NOOP} /></RailBar> },
      { id: "labelled", label: "Con rótulo", note: "ConfirmActionPopover con un <button> crudo y railButtonClass, para el pie de un drawer.", code: 'trigger={<button className={railButtonClass("primary", false)}>…</button>}', render: () => <RailBar><button type="button" className={railButtonClass("primary", false)}><ThemaIcon name="send" className="size-4" />Enviar campaña</button></RailBar> },
      { id: "blocked", label: "Bloqueado", note: "Con blockedReason no abre: el tooltip dice qué falta.", code: 'blockedReason="Marca al menos una cita"', render: () => <RailBar><RailConfirmButton icon={railIcon("close")} label="Cancelar citas" tone="danger" blockedReason="Marca al menos una cita" open={false} onOpenChange={NOOP} title="" description="" confirmLabel="Cancelar" confirmTone="destructive" onConfirm={NOOP} /></RailBar> },
    ],
  },
  anatomy: {
    lead: "Lo que abre al tocar: una pregunta, su consecuencia y dos botones.",
    render: () => <OpenAbove menu={<ConfirmStill />}><RailBar className="mt-4"><Mark n={1}><RailConfirmButton icon={railIcon("close")} label="Cancelar citas" tone="danger" open={false} onOpenChange={NOOP} title="" description="" confirmLabel="Cancelar" confirmTone="destructive" onConfirm={NOOP} /></Mark></RailBar></OpenAbove>,
    marks: [
      "El disparador: el botón de la barra; el popover abre lejos de ella.",
      "El título: la pregunta con el número («¿Cancelar 2 citas?»).",
      "La descripción: qué pasa después, en una línea.",
      "«Cancelar» siempre a la izquierda y el botón de confirmar con el color de su gravedad (confirmTone).",
    ],
  },
  cases: {
    lead: "Los tres tonos de confirmación. Tócalos: abren de verdad.",
    items: [
      { id: "destructive", label: "destructive", note: "Lo que no se deshace: cancelar citas, borrar.", code: 'confirmTone="destructive"', render: () => <ToneCase tone="destructive" icon="close" label="Cancelar citas" title="¿Cancelar 2 citas?" description="Se libera el hueco y se avisa al cliente." /> },
      { id: "warning", label: "warning", note: "Algo que se puede revisar después.", code: 'confirmTone="warning"', render: () => <ToneCase tone="warning" icon="mail" label="Reenviar" title="¿Reenviar el recordatorio?" description="Ya se envió uno hoy a las 9:00 a. m." /> },
      { id: "primary", label: "primary", note: "Publicar o enviar: grave pero no destructivo.", code: 'confirmTone="primary"', render: () => <ToneCase tone="primary" icon="check" label="Publicar" title="¿Publicar el horario?" description="Los barberos lo verán en su app al instante." /> },
    ],
  },
  states: {
    items: [
      { id: "closed", label: "Cerrado", render: () => <RailBar><RailButton icon={railIcon("mail")} label="Recordar" onClick={NOOP} /><RailConfirmButton icon={railIcon("close")} label="Cancelar citas" tone="danger" open={false} onOpenChange={NOOP} title="" description="" confirmLabel="Cancelar" confirmTone="destructive" onConfirm={NOOP} /></RailBar> },
      { id: "blocked", label: "Bloqueado", note: "Sin selección no hay nada que confirmar.", render: () => <RailBar><RailConfirmButton icon={railIcon("close")} label="Cancelar citas" tone="danger" blockedReason="Marca al menos una cita" open={false} onOpenChange={NOOP} title="" description="" confirmLabel="Cancelar" confirmTone="destructive" onConfirm={NOOP} /></RailBar> },
    ],
  },
  rules: [
    {
      title: "El color dice la gravedad",
      bad: { note: "Cancelar dos citas con el mismo tono que exportar.", render: () => <RailBar><RailSelectionChip count={2} gender="f" onClear={NOOP} /><ConfirmTrigger tone="default" /></RailBar> },
      good: { note: "En rojo: se ve que no tiene vuelta antes de tocarlo.", render: () => <RailBar><RailSelectionChip count={2} gender="f" onClear={NOOP} /><ConfirmTrigger tone="danger" /></RailBar> },
    },
    {
      title: "Sin marcas, apagado y explicado",
      bad: { note: "Nada marcado y el botón sigue vivo: ¿cancelar qué?", render: () => <ConfirmWithRows blocked={false} /> },
      good: { note: "Apagado; su tooltip dice «Marca al menos una cita».", render: () => <ConfirmWithRows blocked /> },
    },
  ],
  inAction: { lead: "Cancelar citas marcadas: el título cuenta cuántas, y sin marcas el botón explica qué falta.", hint: "Pulsa la ✕ de la barra", render: () => <CancelScene /> },
  keyboard: [
    { key: "Enter / Espacio", does: "abre la pregunta desde el botón enfocado" },
    { key: "Tab", does: "dentro del popover, pasa de «Cancelar» a confirmar" },
    { key: "Escape", does: "cierra sin hacer nada y devuelve el foco al botón" },
  ],
  checks: [
    { id: "count", title: "El número en el título", detail: "«¿Cancelar 2 citas?» dice más que «¿Estás seguro?».", code: "title={`¿Cancelar ${count} citas?`}" },
    { id: "close", title: "Cierra tú en onConfirm", detail: "El componente no lo cierra por ti.", code: "onConfirm={() => { cancel(); setOpen(false); }}" },
    { id: "tone", title: "El color dice la gravedad", detail: "Borrar es destructive, nunca primary.", code: 'confirmTone="destructive"' },
    { id: "tooltip", title: "Sin Tooltip propio alrededor", detail: "Usa la prop tooltip o el popover no abre.", code: 'tooltip="Cancelar citas"' },
    { id: "when", title: "Solo cuando no se deshace", detail: "Para lo reversible, actúa y ofrece deshacer.", code: "toast({ action: deshacer })" },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace ConfirmActionPopover", body: "El sí/no anclado al botón de la barra en vez de un diálogo centrado." },
  ],
};

/* ── RailOverflowMenu ──────────────────────────────────────────────────────────────────── */

function overflowItems(run: (what: string) => () => void, withSub = false): readonly RailOverflowItem[] {
  return [
    { id: "duplicate", label: "Duplicar servicio", icon: <ThemaIcon name="copy" className="size-4" />, onClick: run("Servicio duplicado") },
    withSub
      ? { id: "share", label: "Compartir", icon: <ThemaIcon name="share" className="size-4" />, onClick: run("Compartir"), subItems: [
          { id: "link", label: "Copiar enlace de reserva", icon: <ThemaIcon name="link" className="size-4" />, onClick: run("Enlace copiado") },
          { id: "instagram", label: "Publicar en Instagram", icon: <ThemaIcon name="instagram" className="size-4" />, onClick: run("Abierto Instagram") },
        ] }
      : { id: "share", label: "Compartir", icon: <ThemaIcon name="share" className="size-4" />, onClick: run("Compartido") },
    { id: "archive", label: "Archivar", icon: <ThemaIcon name="folderAdd" className="size-4" />, onClick: run("Archivado"), blockedReason: "Tiene citas reservadas" },
    { id: "delete", label: "Eliminar", icon: <ThemaIcon name="close" className="size-4" />, onClick: run("Eliminado"), tone: "danger" },
  ];
}

const STILL_ITEMS = overflowItems(() => NOOP);

function OverflowScene() {
  const [last, setLast] = React.useState<string | null>(null);
  const run = (what: string) => () => setLast(what);
  return (
    <div className="flex flex-col items-center gap-3">
      <RailBar>
        <RailSelectionChip count={1} gender="m" onClear={() => setLast(null)} />
        <RailButton icon={railIcon("edit")} label="Editar servicio" onClick={run("Editando")} />
        <RailOverflowMenu items={overflowItems(run, true)} />
      </RailBar>
      <p key={last ?? "none"} className="dos-rise text-xs text-text-muted">{last ?? "«Fade» marcado. Abre el ⋮."}</p>
    </div>
  );
}

export const railOverflowMenuVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo que no cabe o no se usa a diario, tras un solo botón. Toca uno.",
    items: [
      { id: "default", label: "Más acciones", note: "El ⋮ por defecto, al final de las de a diario.", code: "<RailOverflowMenu items={…} />", render: () => <RailBar><RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} /><RailOverflowMenu items={STILL_ITEMS} /></RailBar> },
      { id: "custom", label: "Icono propio", note: "Un menú de un solo tema lleva su icono y su rótulo.", code: '<RailOverflowMenu icon={<ThemaIcon name="users" />} label="Equipo" items={…} />', render: () => <RailBar><RailOverflowMenu icon={railIcon("users")} label="Equipo" items={STILL_ITEMS} /></RailBar> },
      { id: "vertical", label: "De pie", note: "En una barra vertical abre hacia la izquierda.", code: '<RailBar orientation="vertical">…</RailBar>', render: () => <RailBar orientation="vertical"><RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} /><RailOverflowMenu items={STILL_ITEMS} /></RailBar> },
    ],
  },
  anatomy: {
    lead: "Al abrirse es la continuación de la barra, en el mismo orden.",
    render: () => <OpenAbove menu={<OverflowMenuStill />}><RailBar className="mt-4"><RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} /><Mark n={1}><RailOverflowMenu items={STILL_ITEMS} /></Mark></RailBar></OpenAbove>,
    marks: [
      "El disparador: tooltip y aria-label con `label` («Más acciones»).",
      "Cada fila: icono de 16 px y su nombre escrito.",
      "La fila bloqueada: apagada, con el motivo en su title.",
      "La destructiva, al final y en rojo (`tone: \"danger\"`).",
    ],
  },
  cases: {
    lead: "Ábrelos: son de verdad.",
    items: [
      { id: "basic", label: "Con una bloqueada y una destructiva", note: "Archivar no se puede con citas reservadas.", code: "items={[duplicar, compartir, { …archivar, blockedReason }, { …eliminar, tone: \"danger\" }]}", render: () => <RailBar><RailOverflowMenu items={STILL_ITEMS} /></RailBar> },
      { id: "sub", label: "Con sub-opciones", note: "«Compartir» abre otro popover con sus formas.", code: "subItems: [enlace, instagram]", render: () => <RailBar><RailOverflowMenu items={overflowItems(() => NOOP, true)} /></RailBar> },
    ],
  },
  states: {
    items: [
      { id: "closed", label: "Cerrado", render: () => <RailBar><RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} /><RailOverflowMenu items={STILL_ITEMS} /></RailBar> },
      { id: "empty", label: "Sin acciones", note: "Con items vacío no se pinta: un ⋮ que no ofrece nada estorba.", render: () => <RailBar><RailButton icon={railIcon("edit")} label="Editar" onClick={NOOP} /><RailOverflowMenu items={[]} /></RailBar> },
    ],
  },
  rules: [
    {
      title: "Lo de a diario, a la vista",
      bad: { note: "Todo tras el ⋮: editar cuesta dos toques cada vez.", render: () => <RailBar><RailSelectionChip count={1} gender="m" onClear={NOOP} /><RailOverflowMenu items={STILL_ITEMS} /></RailBar> },
      good: { note: "Editar y agendar fuera; lo de vez en cuando, en el ⋮.", render: () => <RailBar><RailSelectionChip count={1} gender="m" onClear={NOOP} /><RailButton icon={railIcon("edit")} label="Editar servicio" onClick={NOOP} /><RailButton icon={railIcon("calendarAdd")} label="Agendar" onClick={NOOP} /><RailOverflowMenu items={STILL_ITEMS} /></RailBar> },
    },
    {
      title: "Si agrupa un tema, dilo",
      bad: { note: "Dos ⋮ iguales: no hay forma de saber cuál es el del equipo.", render: () => <RailBar><RailOverflowMenu items={STILL_ITEMS} /><RailOverflowMenu items={STILL_ITEMS} /></RailBar> },
      good: { note: "El del equipo con su icono; el ⋮ para lo demás.", render: () => <RailBar><RailOverflowMenu icon={railIcon("users")} label="Equipo" items={STILL_ITEMS} /><RailOverflowMenu items={STILL_ITEMS} /></RailBar> },
    },
  ],
  inAction: { lead: "Un servicio marcado en el catálogo: editar a la vista y lo de vez en cuando tras el ⋮.", hint: "Abre el ⋮ y prueba «Compartir»", render: () => <OverflowScene /> },
  keyboard: [
    { key: "Enter / Espacio", does: "abre el menú o ejecuta la fila enfocada" },
    { key: "Tab", does: "recorre las filas del menú abierto" },
    { key: "Escape", does: "cierra el menú (o la sub-lista) y vuelve al disparador" },
  ],
  checks: [
    { id: "order", title: "El mismo orden que la barra", detail: "El menú continúa la fila; no lo reordenes por importancia.", code: "items={folded}" },
    { id: "two", title: "Dos o más filas", detail: "Un menú de un ítem cuesta más que el icono que sustituye.", code: "items.length >= 2" },
    { id: "blocked", title: "El motivo en la bloqueada", detail: "blockedReason en vez de quitarla.", code: 'blockedReason: "Tiene citas reservadas"' },
    { id: "label", title: "Rótulo del disparador", detail: "Si agrupa un tema, dilo: «Equipo», no «Más».", code: 'label="Equipo"' },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace RailOverflowMenu", body: "El menú «más acciones» con filas bloqueadas, destructivas y sub-opciones." },
  ],
};

/* ── RailSettingsMenu ──────────────────────────────────────────────────────────────────── */

function PreferencesScene() {
  const [orientation] = useRailOrientation();
  const [autoHide] = useRailAutoHide();
  return (
    <div className="flex flex-col items-center gap-3">
      <RailBar orientation={orientation}>
        <RailSettingsMenu />
        <RailDivider />
        <RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} />
        <RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" />
      </RailBar>
      <p className="font-mono text-[11px] text-text-muted">orientación: {orientation} · ocultar sola: {String(autoHide)}</p>
    </div>
  );
}

export const railSettingsMenuVisual: DocVisual = {
  variants: {
    lead: "Un solo botón para lo que es de la barra, no del contenido. Toca uno.",
    items: [
      { id: "flat", label: "En la barra tumbada", note: "Al frente, tras el asa; abre hacia arriba.", code: "<RailSettingsMenu />", render: () => <RailBar><RailDragHandle {...STILL_GRIP} /><RailSettingsMenu /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
      { id: "upright", label: "En la barra de pie", note: "Arriba de todo; abre hacia la izquierda.", code: '<RailBar orientation="vertical"><RailSettingsMenu />…</RailBar>', render: () => <RailBar orientation="vertical"><RailSettingsMenu /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
    ],
  },
  anatomy: {
    lead: "Lo que hay dentro al abrirlo.",
    render: () => <OpenAbove menu={<SettingsMenuStill />}><RailBar><RailSettingsMenu /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar></OpenAbove>,
    marks: [
      "«Editar acciones» (solo en DataListActionRail): la principal y hasta tres a la vista, guardado por pantalla.",
      "Orientación: tumbada o de pie, para todas las barras.",
      "Ocultar sola: la barra se recoge al salir el puntero.",
      "Dónde van las acciones: barra o cabecera de la pantalla.",
    ],
  },
  states: {
    items: [
      { id: "closed", label: "Cerrado", render: () => <RailBar><RailSettingsMenu /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
      { id: "focus", label: "Foco", render: () => <RailBar><span className="rounded-xl ring-2 ring-nav-foreground/30"><RailSettingsMenu /></span><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
    ],
  },
  rules: [
    {
      title: "Los ajustes no son acciones",
      bad: { note: "Orientación y ocultar mezcladas con exportar y crear.", render: () => <RailBar><RailButton icon={railIcon("rotateRight")} label="Poner de pie" onClick={NOOP} /><RailButton icon={railIcon("eyeOff")} label="Ocultar sola" onClick={NOOP} /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /></RailBar> },
      good: { note: "Un solo botón de ajustes al frente; luego, lo de la pantalla.", render: () => <RailBar><RailSettingsMenu /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /></RailBar> },
    },
    {
      title: "Al frente, tras el asa",
      bad: { note: "Al final compite con la principal y nadie lo busca ahí.", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /><RailSettingsMenu /></RailBar> },
      good: { note: "Asa y ajustes delante, separados de las acciones.", render: () => <RailBar><RailDragHandle {...STILL_GRIP} /><RailSettingsMenu /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /></RailBar> },
    },
  ],
  inAction: { lead: "Cambia la orientación desde los ajustes: esta barra y todas las de la app la siguen (se guarda en el navegador).", hint: "Abre los ajustes", render: () => <PreferencesScene /> },
  keyboard: [
    { key: "Enter / Espacio", does: "abre los ajustes o cambia la opción enfocada" },
    { key: "Tab", does: "recorre las opciones del menú" },
    { key: "Escape", does: "cierra el menú" },
  ],
  checks: [
    { id: "once", title: "No lo montes a mano en una pantalla", detail: "ActionRailShell y DrawerActionRail ya lo ponen al frente.", code: "<ActionRailShell … />" },
    { id: "no-mix", title: "Ajustes fuera de las acciones", detail: "Orientación y auto-ocultar no van como RailButton.", code: "useRailOrientation()" },
    { id: "pressed", title: "La opción activa se anuncia", detail: "Cada opción lleva aria-pressed.", code: "aria-pressed={active}" },
    { id: "shared", title: "Preferencia compartida", detail: "Cambiarla mueve todas las barras: no la fuerces por pantalla.", code: 'setRailOrientation("vertical")' },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace RailSettingsMenu", body: "Orientación y auto-ocultar tras un solo botón; luego sumó «Editar acciones»." },
  ],
};

/* ── RailSelectionChip ─────────────────────────────────────────────────────────────────── */

function ChipScene() {
  const { selected, toggle, clear } = useClientSelection(["c1", "c3"]);
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <ClientRows selected={selected} onToggle={toggle} className="w-full" />
      {selected.length > 0 ? (
        <RailBar>
          <RailSelectionChip count={selected.length} gender="m" onClear={clear} />
          <RailDivider />
          <RailButton icon={railIcon("mail")} label="Enviar mensaje" onClick={clear} />
        </RailBar>
      ) : (
        <p className="text-xs text-text-muted">Sin marcas no hay recuento: marca un cliente.</p>
      )}
    </div>
  );
}

export const railSelectionChipVisual: DocVisual = {
  variants: {
    lead: "Cuántos y cómo salir de la selección. Toca uno.",
    items: [
      { id: "flat", label: "Tumbado", note: "La frase entera con su ✕ para soltar.", code: '<RailSelectionChip count={3} gender="m" onClear={clear} />', render: () => <RailBar><RailSelectionChip count={3} gender="m" onClear={NOOP} /></RailBar> },
      { id: "one", label: "Uno", note: "Con 1 va en singular: «1 seleccionado».", code: "count={1}", render: () => <RailBar><RailSelectionChip count={1} gender="m" onClear={NOOP} /></RailBar> },
      { id: "feminine", label: "Femenino", note: "gender=\"f\" para citas: «2 seleccionadas».", code: 'gender="f"', render: () => <RailBar><RailSelectionChip count={2} gender="f" onClear={NOOP} /></RailBar> },
      { id: "upright", label: "De pie", note: "El número como badge; la frase pasa al tooltip.", code: '<RailBar orientation="vertical">…</RailBar>', render: () => <RailBar orientation="vertical"><RailSelectionChip count={3} gender="m" onClear={NOOP} /></RailBar> },
    ],
  },
  anatomy: {
    lead: "Dos preguntas en una pieza.",
    render: () => <RailBar className="mt-4"><Mark n={1}><RailSelectionChip count={3} gender="m" onClear={NOOP} /></Mark></RailBar>,
    marks: ["El recuento: a cuántos va a afectar la siguiente acción.", "La ✕: suelta las marcas sin tocar las filas."],
    parts: ["span.whitespace-nowrap", 'button[aria-label="Limpiar selección"]'],
  },
  states: {
    items: [
      { id: "one", label: "Uno", render: () => <RailBar><RailSelectionChip count={1} gender="m" onClear={NOOP} /></RailBar> },
      { id: "many", label: "Varios", render: () => <RailBar><RailSelectionChip count={12} gender="m" onClear={NOOP} /></RailBar> },
      { id: "upright", label: "De pie", render: () => <RailBar orientation="vertical"><RailSelectionChip count={12} gender="m" onClear={NOOP} /></RailBar> },
    ],
  },
  rules: [
    {
      title: "Concuerda con lo contado",
      bad: { note: "Citas contadas en masculino: «2 seleccionados» chirría.", render: () => <ChipCase what="Citas de hoy" gender="m" /> },
      good: { note: "gender=\"f\" para citas: «2 seleccionadas».", render: () => <ChipCase what="Citas de hoy" gender="f" /> },
    },
    {
      title: "El recuento va primero",
      bad: { note: "El número al final: se lee después de la acción que afecta.", render: () => <RailBar><RailButton icon={railIcon("mail")} label="Enviar mensaje" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} /><RailSelectionChip count={3} gender="m" onClear={NOOP} /></RailBar> },
      good: { note: "Primero a cuántos; luego qué se hace con ellos.", render: () => <RailBar><RailSelectionChip count={3} gender="m" onClear={NOOP} /><RailDivider /><RailButton icon={railIcon("mail")} label="Enviar mensaje" onClick={NOOP} /><RailButton icon={railIcon("close")} label="Eliminar" tone="danger" onClick={NOOP} /></RailBar> },
    },
    {
      title: "Sin selección, no se pinta",
      bad: { note: "«0 seleccionados» ocupa sitio y no dice nada.", render: () => <RailBar><RailSelectionChip count={0} gender="m" onClear={NOOP} /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("userAdd")} label="Nuevo" /></RailBar> },
      good: { note: "Sin marcas, solo lo de la pantalla.", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("userAdd")} label="Nuevo" /></RailBar> },
    },
  ],
  inAction: { lead: "Marcar clientes para escribirles: el recuento sigue a las casillas y la ✕ las suelta todas.", hint: "Marca y desmarca", render: () => <ChipScene /> },
  keyboard: [
    { key: "Tab", does: "llega a la ✕ de soltar" },
    { key: "Enter / Espacio", does: "suelta toda la selección" },
  ],
  checks: [
    { id: "gender", title: "Concuerda con lo contado", detail: "Clientes en masculino, citas en femenino.", code: 'gender="m"' },
    { id: "first", title: "Va primero en el grupo contextual", detail: "Antes de las acciones que afectan a lo marcado.", code: "<RailSelectionChip /><RailButton … />" },
    { id: "clear", title: "onClear no borra filas", detail: "Solo quita las marcas.", code: "onClear={() => setSelected([])}" },
    { id: "hide", title: "Sin selección, no se pinta", detail: "Un «0 seleccionados» no dice nada.", code: "{count > 0 && <RailSelectionChip … />}" },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace RailSelectionChip", body: "El recuento con su ✕, compartido por todas las barras." },
  ],
};

/* ── RailDragHandle ────────────────────────────────────────────────────────────────────── */

function DragScene() {
  const { barRef, position, isDragging, gripHandlers, resetPosition } = useDraggableRail();
  const isFloating = position != null;
  return (
    <RailFrame height={260} className="max-w-xl">
      <div className="absolute inset-x-0 top-4 flex flex-col items-center gap-2 text-center">
        <p className="text-xs text-text-muted">{isFloating ? "Suelta donde no tape la agenda. Doble clic al asa la devuelve." : "Coge el asa y lleva la barra a otro sitio."}</p>
        {isFloating && (
          <button type="button" onClick={resetPosition} className="rounded-lg border border-border/60 bg-surface px-2.5 py-1 text-[11px] font-semibold text-text-primary hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Volver a su sitio
          </button>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-4">
        <div ref={barRef} className={cn("pointer-events-auto flex flex-col items-center", isFloating && "fixed z-[60]")} style={position ? { left: position.x, top: position.y, transform: "translateX(-50%)" } : undefined}>
          <RailBar className={cn(isDragging && "ring-2 ring-primary/40")}>
            <RailDragHandle isDragging={isDragging} {...gripHandlers} />
            <RailDivider />
            <RailButton icon={railIcon("download")} label="Exportar el día" onClick={NOOP} />
            <RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" />
          </RailBar>
        </div>
      </div>
    </RailFrame>
  );
}

/** El asa al frente de su barra, con su divisoria y el tooltip que la nombra. */
function DragHandleAnatomy() {
  return (
    <div className="flex flex-col items-start gap-5">
      <RailTooltipStill part="3" label="Mover barra de acciones" />
      <RailBar>
        <Mark n={1}><RailDragHandle {...STILL_GRIP} /></Mark>
        <Mark n={2} className="self-stretch"><RailDivider /></Mark>
        <RailButton icon={railIcon("download")} label="Exportar el día" onClick={NOOP} />
        <RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" />
      </RailBar>
    </div>
  );
}

export const railDragHandleVisual: DocVisual = {
  variants: {
    lead: "El asa se pone de través a la barra, como un asa que se coge de verdad. Toca una.",
    items: [
      { id: "flat", label: "Tumbada", note: "Barras verticales en el icono: se coge de lado.", code: "<RailDragHandle isDragging={isDragging} {...gripHandlers} />", render: () => <RailBar><RailDragHandle {...STILL_GRIP} /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
      { id: "upright", label: "De pie", note: "En la barra vertical el icono gira.", code: '<RailBar orientation="vertical">…</RailBar>', render: () => <RailBar orientation="vertical"><RailDragHandle {...STILL_GRIP} /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
      { id: "grabbing", label: "Agarrada", note: "isDragging pinta el asa como cogida.", code: "isDragging", render: () => <RailBar className="ring-2 ring-primary/40"><RailDragHandle {...STILL_GRIP} isDragging /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
    ],
  },
  anatomy: {
    lead: "Un asa al frente de la barra: se coge con el puntero y se suelta donde no estorbe.",
    render: () => <DragHandleAnatomy />,
    marks: [
      "El asa: el icono de agarre, de través a la barra; con isDragging se pinta cogida.",
      "La divisoria: separa el asa de las acciones para que no parezca un botón más.",
      "El tooltip «Mover barra de acciones»: es también su aria-label, por el que el marco la reconoce.",
    ],
  },
  states: {
    items: [
      { id: "rest", label: "Reposo", render: () => <RailBar><RailDragHandle {...STILL_GRIP} /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
      { id: "grabbing", label: "Arrastrando", note: "La barra se rodea con el anillo de marca mientras se mueve.", render: () => <RailBar className="ring-2 ring-primary/40"><RailDragHandle {...STILL_GRIP} isDragging /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
    ],
  },
  rules: [
    {
      title: "El asa, al frente",
      bad: { note: "En medio de las acciones se confunde con un botón más.", render: () => <RailBar><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailDragHandle {...STILL_GRIP} /><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /></RailBar> },
      good: { note: "Primera y con su divisoria: se ve que es de la barra.", render: () => <RailBar><RailDragHandle {...STILL_GRIP} /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /><RailPrimaryAction icon={primaryIcon("calendarAdd")} label="Nueva cita" /></RailBar> },
    },
    {
      title: "Mientras se arrastra, se nota",
      bad: { note: "La barra se mueve sin señal: parece que se escapa sola.", render: () => <RailBar><RailDragHandle {...STILL_GRIP} isDragging /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
      good: { note: "El anillo de marca dice «la llevas tú».", render: () => <RailBar className="ring-2 ring-primary/40"><RailDragHandle {...STILL_GRIP} isDragging /><RailDivider /><RailButton icon={railIcon("download")} label="Exportar" onClick={NOOP} /></RailBar> },
    },
  ],
  inAction: { lead: "Mover la barra de la agenda para que no tape la última cita; doble clic al asa la devuelve a su sitio.", hint: "Arrastra el asa", render: () => <DragScene /> },
  keyboard: [
    { key: "Tab", does: "enfoca el asa y muestra su tooltip «Mover barra de acciones»; moverla es con puntero" },
  ],
  checks: [
    { id: "handlers", title: "Todos los manejadores", detail: "Pasa gripHandlers entero: sin pointercancel el gesto queda colgado.", code: "{...gripHandlers}" },
    { id: "ref", title: "barRef en la caja que se mueve", detail: "No en la RailBar interna.", code: "<div ref={barRef}>…</div>" },
    { id: "reset", title: "Un camino de vuelta", detail: "Doble clic o un botón con resetPosition.", code: "onDoubleClick={resetPosition}" },
    { id: "name", title: "El asa tiene nombre", detail: "aria-label «Mover barra de acciones»; no lo cambies: el marco lo reconoce.", code: 'aria-label="Mover barra de acciones"' },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace RailDragHandle", body: "El asa y useDraggableRail, con la posición compartida entre barras." },
  ],
};

/* ── Haz y evita: piezas de los casos ──────────────────────────────────────────────────── */

/** La barra con un icono de cada tamaño: el error que se ve al copiar iconos de otro sitio. */
function MixedIconBar() {
  return (
    <RailBar>
      <RailButton icon={<ThemaIcon name="download" className="size-4" />} label="Exportar" onClick={NOOP} />
      <RailButton icon={<ThemaIcon name="mail" className="size-7" />} label="Recordar" onClick={NOOP} />
      <RailButton icon={<ThemaIcon name="filter" className="size-3" />} label="Solo huecos" onClick={NOOP} />
    </RailBar>
  );
}

/** El disparador de cancelar citas, quieto, con el tono que se le pase. */
function ConfirmTrigger({ tone, blocked = false }: { tone: "default" | "danger"; blocked?: boolean }) {
  return (
    <RailConfirmButton
      icon={railIcon("close")}
      label="Cancelar citas"
      tone={tone}
      blockedReason={blocked ? "Marca al menos una cita" : null}
      open={false}
      onOpenChange={NOOP}
      title="¿Cancelar 2 citas?"
      description="Se libera el hueco y se avisa al cliente."
      confirmLabel="Cancelar citas"
      confirmTone="destructive"
      onConfirm={NOOP}
    />
  );
}

/** Dos filas sin marcar y la barra con cancelar: activo o bloqueado. */
function ConfirmWithRows({ blocked }: { blocked: boolean }) {
  return (
    <div className="flex w-[260px] flex-col items-center gap-2">
      <ClientRows selected={[]} onToggle={NOOP} rows={2} className="w-full" />
      <RailBar>
        <RailButton icon={railIcon("mail")} label="Recordar" onClick={NOOP} />
        <ConfirmTrigger tone="danger" blocked={blocked} />
      </RailBar>
    </div>
  );
}

/** El recuento con el nombre de lo que cuenta encima. */
function ChipCase({ what, gender }: { what: string; gender: "m" | "f" }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs font-medium text-text-muted">{what}</span>
      <RailBar>
        <RailSelectionChip count={2} gender={gender} onClear={NOOP} />
        <RailDivider />
        <RailButton icon={railIcon("close")} label="Cancelar" tone="danger" onClick={NOOP} />
      </RailBar>
    </div>
  );
}
