import * as React from "react";
import type { GlyphIcon } from "@/icons/glyphs";
import { ThemaIcon, type IconName } from "@/icons";
import { iconComponent } from "@/icons/iconComponent";
import { ConfirmDialog, DrawerSection, DrawerShell, ModalShell, RecordModal, SidePanelShell } from "@/components/overlays";
import { TemplateCatalogDrawer, TemplateTile, type TemplateDefinition, type TemplateGroup } from "@/components/templates";
import { SkeletonPanel } from "@/components/feedback/Skeletons";
import { Text } from "@/components/typography";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/feedback/Spinner";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../types";

/**
 * Los bloques visuales de los overlays de producto. Un overlay abierto en la ficha taparía la
 * página, así que Tipos y Estados lo pintan quieto (MiniPanel, la misma forma sin portal ni velo)
 * y «En acción» lo abre de verdad desde su disparador. DrawerSection y TruncationTooltip no flotan:
 * van en línea, tal cual.
 */

const CARD = "w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";
const HISTORY_MOLD = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };
const NOOP = () => undefined;

/** DrawerSection y las plantillas piden el icono como componente: el del registro, con su forma. */
function sectionIcon(name: IconName): GlyphIcon {
  return iconComponent(name) as unknown as GlyphIcon;
}

function initials(name: string): string {
  return name.split(" ").map((part) => part[0]).slice(0, 2).join("");
}

function Face({ name }: { name: string }) {
  return <Avatar><AvatarFallback className="text-xs font-semibold">{initials(name)}</AvatarFallback></Avatar>;
}

/* ── Piezas quietas ────────────────────────────────────────────────────────────────────── */

interface MiniPanelProps {
  title: string;
  description?: string;
  leading?: React.ReactNode;
  headerActions?: React.ReactNode;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  /** Pinta la cabecera y el pie con la franja gris del DrawerShell. */
  tinted?: boolean;
  /** En la Anatomía: qué número de marca lleva cada parte (`data-anatomy-part`). */
  anatomy?: Partial<Record<MiniPanelPart, string>>;
}

type MiniPanelPart = "header" | "leading" | "title" | "description" | "headerActions" | "close" | "body" | "actions";

/** Un panel flotante pintado quieto: cabecera, cuerpo y pie, sin portal ni velo. */
function MiniPanel({ title, description, leading, headerActions, children, actions, className, tinted, anatomy }: MiniPanelProps) {
  const part = (name: MiniPanelPart) => (anatomy?.[name] ? { "data-anatomy-part": anatomy[name] } : {});
  return (
    <div className={cn("flex w-[280px] flex-col overflow-hidden rounded-xl bg-popover text-sm text-popover-foreground shadow-premium ring-1 ring-foreground/10", className)}>
      <div {...part("header")} className={cn("flex items-center gap-3 px-4 py-3", tinted && "border-b border-border bg-muted/30")}>
        {leading && <span {...part("leading")} className="flex shrink-0">{leading}</span>}
        <div className="min-w-0 flex-1">
          <p {...part("title")} className="truncate font-semibold text-text-primary">{title}</p>
          {description && <p {...part("description")} className="truncate text-xs text-text-secondary">{description}</p>}
        </div>
        {headerActions && <span {...part("headerActions")} className="flex shrink-0">{headerActions}</span>}
        <span {...part("close")} className="flex shrink-0"><ThemaIcon name="close" className="size-4 text-text-muted" /></span>
      </div>
      {children && <div {...part("body")} className="flex flex-col gap-2 px-4 py-3">{children}</div>}
      {actions && <div {...part("actions")} className={cn("flex justify-end gap-2 px-4 py-3", tinted && "border-t border-border bg-muted/30")}>{actions}</div>}
    </div>
  );
}

function MiniLine({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex min-w-0 items-center justify-between gap-3 whitespace-nowrap text-xs">
      <span className="truncate text-text-muted">{label}</span>
      <span className="shrink-0 font-medium text-text-primary">{value}</span>
    </span>
  );
}

/** Una pantalla en miniatura con el panel pegado a un lado: dónde aparece. */
function MiniScreen({ side, children }: { side: "right" | "left" | "bottom"; children: React.ReactNode }) {
  return (
    <div className="relative h-[150px] w-[300px] overflow-hidden rounded-xl bg-surface-subtle ring-1 ring-border/60">
      <div className="flex flex-col gap-1.5 p-3" aria-hidden="true">
        {[70, 52, 60, 44].map((width) => <span key={width} className="h-2 rounded-full bg-border/70" style={{ width: `${width}%` }} />)}
      </div>
      <div className="absolute inset-0 bg-foreground/10" aria-hidden="true" />
      <div className={cn("absolute flex flex-col gap-1.5 bg-surface p-3 shadow-drawer", side === "right" && "inset-y-0 right-0 w-[62%] rounded-l-lg", side === "left" && "inset-y-0 left-0 w-[62%] rounded-r-lg", side === "bottom" && "inset-x-0 bottom-0 h-[55%] rounded-t-xl")}>
        {children}
      </div>
    </div>
  );
}

/* ── ConfirmDialog ─────────────────────────────────────────────────────────────────────── */

function ConfirmMini({ variant = "default", title, description, confirm, secondary, typed, loading }: { variant?: "default" | "warning" | "destructive"; title: string; description: string; confirm: string; secondary?: string; typed?: string; loading?: boolean }) {
  return (
    <div className="flex w-[300px] flex-col gap-3 rounded-xl bg-popover p-4 text-sm shadow-premium ring-1 ring-foreground/10">
      <p data-anatomy-part="1" className={cn("font-semibold", variant === "destructive" ? "text-destructive" : "text-text-primary")}>{title}</p>
      <p data-anatomy-part="2" className="text-xs leading-relaxed text-text-secondary">{description}</p>
      {typed && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-text-muted">Escribe <span className="font-semibold text-text-primary">{typed}</span> para confirmar</span>
          <Input aria-label={`Escribe ${typed} para confirmar`} defaultValue="" />
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2 pt-1">
        <Button data-anatomy-part="3" size="sm" variant="outline" disabled={loading}>Cancelar</Button>
        {secondary && <Button size="sm" variant="destructive" disabled={loading}>{secondary}</Button>}
        <Button data-anatomy-part="4" size="sm" variant={variant === "destructive" ? "destructive" : "default"} disabled={loading || Boolean(typed)}>{loading && <Spinner size="sm" tone="inverse" />}{confirm}</Button>
      </div>
    </div>
  );
}

function CancelScene() {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [cancelled, setCancelled] = React.useState(false);
  const confirm = () => {
    setLoading(true);
    window.setTimeout(() => { setLoading(false); setOpen(false); setCancelled(true); }, 900);
  };
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className={cn("text-sm font-semibold text-text-primary", cancelled && "text-text-muted line-through")}>Andrés Gómez</span>
          <span className="text-xs text-text-muted">Hoy · 10:30 · con Mateo</span>
        </span>
        {cancelled ? (
          <Button size="sm" variant="outline" onClick={() => setCancelled(false)}>Deshacer</Button>
        ) : (
          <ConfirmDialog
            open={open}
            onOpenChange={setOpen}
            trigger={<Button size="sm" variant="outline">Cancelar cita</Button>}
            variant="destructive"
            title="¿Cancelar la cita de Andrés?"
            description="Le llega un SMS y el hueco de las 10:30 queda libre en la agenda."
            cancelLabel="Mantener la cita"
            confirmLabel="Cancelar la cita"
            loading={loading}
            onConfirm={confirm}
          />
        )}
      </div>
      <p key={String(cancelled)} className="dos-rise mt-3 text-sm text-text-secondary">{cancelled ? "Cancelada: el hueco ya se ve libre." : "Toca «Cancelar cita»: el diálogo pide confirmar."}</p>
    </div>
  );
}

export const confirmDialogVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una pregunta antes de algo que cuesta deshacer. Pintados quietos; el de verdad está en acción.",
    items: [
      { id: "default", label: "default", note: "Confirmar algo normal que conviene repasar.", code: '<ConfirmDialog title="¿Enviar el recordatorio?" confirmLabel="Enviar" />', render: () => <ConfirmMini title="¿Enviar el recordatorio a 14 clientes?" description="Les llega un SMS con la hora de mañana." confirm="Enviar" /> },
      { id: "destructive", label: "destructive", note: "Borra o cancela: título y botón en rojo.", code: '<ConfirmDialog variant="destructive" title="¿Cancelar la cita?" confirmLabel="Cancelar la cita" />', render: () => <ConfirmMini variant="destructive" title="¿Cancelar la cita de Andrés?" description="Le llega un SMS y el hueco queda libre." confirm="Cancelar la cita" /> },
      { id: "typed", label: "Escribir para confirmar", note: "confirmationText: el botón espera el nombre exacto.", code: '<ConfirmDialog variant="destructive" confirmationText="Sucursal Norte" />', render: () => <ConfirmMini variant="destructive" title="¿Borrar la Sucursal Norte?" description="Se borran su horario y sus 3 sillas." confirm="Borrar sucursal" typed="Sucursal Norte" /> },
      { id: "three", label: "Tres salidas", note: "secondaryLabel: guardar, salir sin guardar o seguir editando.", code: '<ConfirmDialog secondaryLabel="Salir sin guardar" secondaryVariant="destructive" confirmLabel="Guardar y salir" />', render: () => <ConfirmMini title="Tienes cambios sin guardar" description="El precio nuevo del corte no se ha guardado." confirm="Guardar y salir" secondary="Salir sin guardar" /> },
    ],
  },
  anatomy: {
    lead: "Un AlertDialog: no se cierra tocando fuera, solo eligiendo.",
    render: () => <ConfirmMini variant="destructive" title="¿Cancelar la cita de Andrés?" description="Le llega un SMS y el hueco de las 10:30 queda libre en la agenda." confirm="Cancelar la cita" />,
    marks: [
      "El título es la pregunta, con el objeto: «¿Cancelar la cita de Andrés?».",
      "La descripción dice qué pasa después.",
      "Cancelar, a la izquierda: es la salida segura y la que recibe Escape.",
      "La acción repite el verbo del título.",
    ],
  },
  states: {
    items: [
      { id: "ready", label: "Listo", render: () => <ConfirmMini variant="destructive" title="¿Cancelar la cita?" description="El hueco queda libre." confirm="Cancelar la cita" /> },
      { id: "typed", label: "Esperando el texto", note: "El botón sigue apagado hasta escribir el nombre exacto.", render: () => <ConfirmMini variant="destructive" title="¿Borrar la Sucursal Norte?" description="Se borran su horario y sus sillas." confirm="Borrar sucursal" typed="Sucursal Norte" /> },
      { id: "loading", label: "Trabajando", note: "loading: los botones se apagan y la acción gira.", render: () => <ConfirmMini variant="destructive" title="¿Cancelar la cita?" description="El hueco queda libre." confirm="Cancelando…" loading /> },
    ],
  },
  inAction: { lead: "Cancelar una cita desde la agenda: pide confirmar, trabaja y deja deshacer.", hint: "Toca «Cancelar cita» (Esc cierra)", render: () => <CancelScene /> },
  rules: [
    {
      title: "El botón repite el verbo",
      bad: { note: "«¿Estás seguro?» y «Aceptar»: no dice qué se va a hacer.", render: () => <ConfirmMini variant="destructive" title="¿Estás seguro?" description="Esta acción no se puede deshacer." confirm="Aceptar" /> },
      good: { note: "La pregunta con el objeto y el botón con el mismo verbo.", render: () => <ConfirmMini variant="destructive" title="¿Cancelar la cita de Andrés?" description="Le llega un SMS y el hueco de las 10:30 queda libre." confirm="Cancelar la cita" /> },
    },
    {
      title: "Rojo solo si destruye",
      bad: { note: "Enviar un recordatorio en rojo asusta sin motivo.", render: () => <ConfirmMini variant="destructive" title="¿Enviar el recordatorio a 14 clientes?" description="Les llega un SMS con la hora de mañana." confirm="Enviar" /> },
      good: { note: "Lo normal va en default; el rojo queda para borrar o cancelar.", render: () => <ConfirmMini title="¿Enviar el recordatorio a 14 clientes?" description="Les llega un SMS con la hora de mañana." confirm="Enviar" /> },
    },
    {
      title: "Escribir solo para lo irreversible",
      bad: { note: "Pedir que escriba el nombre para cancelar una cita: fricción de más.", render: () => <ConfirmMini variant="destructive" title="¿Cancelar la cita de Andrés?" description="El hueco queda libre." confirm="Cancelar la cita" typed="Andrés Gómez" /> },
      good: { note: "confirmationText para borrar una sucursal entera, que no vuelve.", render: () => <ConfirmMini variant="destructive" title="¿Borrar la Sucursal Norte?" description="Se borran su horario y sus 3 sillas." confirm="Borrar sucursal" typed="Sucursal Norte" /> },
    },
  ],
  keyboard: [
    { key: "Tab / Shift + Tab", does: "recorren los botones sin salir del diálogo" },
    { key: "Enter / Espacio", does: "activan el botón con el foco" },
    { key: "Enter", does: "con confirmationText, en el campo: confirma si el texto coincide" },
    { key: "Escape", does: "cancela y devuelve el foco al disparador" },
  ],
  checks: [
    { id: "question", title: "El título pregunta con el objeto", detail: "«¿Cancelar la cita de Andrés?», no «¿Estás seguro?».", code: 'title="¿Cancelar la cita de Andrés?"' },
    { id: "verb", title: "El botón repite el verbo", detail: "«Cancelar la cita», no «Aceptar» ni «Sí».", code: 'confirmLabel="Cancelar la cita"' },
    { id: "close", title: "Ciérralo al terminar", detail: "Con onConfirm asíncrono no se cierra solo: pon open en false al acabar.", code: "setOpen(false)" },
    { id: "typed", title: "Escribir solo para lo irreversible", detail: "confirmationText para borrar una sucursal, no para cancelar una cita.", code: 'confirmationText="Sucursal Norte"' },
    { id: "undo", title: "Si se puede deshacer, no preguntes", detail: "Para lo reversible, hazlo y ofrece Deshacer en un toast.", code: 'toast("Cita cancelada", { action: "Deshacer" })' },
  ],
  history: [{ date: "30 dic 2026", title: "Desde una hoja, pregunta la misma hoja", body: "Bajo 1024 px ya no sale una alerta encima de otra ventana. La pregunta sube en el pie de la hoja y lo demás se atenúa." }, { date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, { date: "22 dic 2026", title: "Los dos botones, en una línea", body: "En pantalla chica miden lo mismo y van lado a lado. Solo se apilan si el texto no cabe." }, HISTORY_MOLD],
};

/* ── DrawerShell ───────────────────────────────────────────────────────────────────────── */

const CLIENT_MINI = (
  <>
    <MiniLine label="Celular" value="300 123 4567" />
    <MiniLine label="Última visita" value="12 dic" />
    <MiniLine label="Barbero" value="Mateo" />
  </>
);

function DrawerScene() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Clientes de hoy</p>
      <button type="button" onClick={() => setOpen(true)} className="mt-3 flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
        <Face name="Santiago Pérez" />
        <span className="flex flex-col"><span className="text-sm font-medium text-text-primary">Santiago Pérez</span><span className="text-xs text-text-muted">10:30 · Corte + barba</span></span>
      </button>
      <DrawerShell
        open={open}
        onOpenChange={setOpen}
        title="Santiago Pérez"
        description="Cliente desde marzo · 7 visitas"
        leading={<Face name="Santiago Pérez" />}
        size="md"
        actions={<><Button variant="outline" onClick={() => setOpen(false)}>Cerrar</Button><Button onClick={() => setOpen(false)}>Agendar otra</Button></>}
      >
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-text-secondary">Prefiere degradado bajo y que no le pasen máquina en la nuca.</p>
          <p className="text-text-secondary">Próxima visita sugerida: 28 dic.</p>
        </div>
      </DrawerShell>
    </div>
  );
}

export const drawerShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "De qué lado sale y qué lleva. Pintados quietos; el de verdad está en acción.",
    items: [
      { id: "right", label: "Derecha", note: "El de siempre: la ficha o el formulario de lo que se tocó.", code: '<DrawerShell side="right" title="Santiago Pérez">…</DrawerShell>', render: () => <MiniScreen side="right"><p className="text-xs font-semibold text-text-primary">Santiago Pérez</p>{CLIENT_MINI}</MiniScreen> },
      { id: "bottom", label: "Abajo", note: "En el celular: la hoja sube al alcance del pulgar.", code: '<DrawerShell side="bottom" …>', render: () => <MiniScreen side="bottom"><p className="text-xs font-semibold text-text-primary">Elegir barbero</p><MiniLine label="Mateo" value="6 citas" /></MiniScreen> },
      { id: "left", label: "Izquierda", note: "Para navegar o filtrar, del lado del menú.", code: '<DrawerShell side="left" …>', render: () => <MiniScreen side="left"><p className="text-xs font-semibold text-text-primary">Filtros</p><MiniLine label="Sede" value="Centro" /></MiniScreen> },
      { id: "full", label: "Con todo", note: "leading, headerActions y actions al pie.", code: '<DrawerShell leading={<Avatar />} headerActions={…} actions={…}>', render: () => <MiniPanel tinted title="Santiago Pérez" description="Cliente desde marzo" leading={<Face name="Santiago Pérez" />} actions={<><Button size="sm" variant="outline">Cerrar</Button><Button size="sm">Agendar otra</Button></>}>{CLIENT_MINI}</MiniPanel> },
    ],
  },
  anatomy: {
    lead: "Cabecera, cuerpo con su propio scroll y pie con las acciones.",
    render: () => <MiniPanel tinted anatomy={{ leading: "1", title: "2", description: "2", close: "3", body: "4", actions: "5" }} title="Santiago Pérez" description="Cliente desde marzo · 7 visitas" leading={<Face name="Santiago Pérez" />} actions={<><Button size="sm" variant="outline">Cerrar</Button><Button size="sm">Agendar otra</Button></>}>{CLIENT_MINI}</MiniPanel>,
    marks: [
      "leading: quién o qué se abrió.",
      "Título y descripción: SheetTitle y SheetDescription, que nombran el diálogo.",
      "El cierre en la esquina; headerActions le dejan su sitio.",
      "El cuerpo: hace scroll solo y reserva el hueco de la barra.",
      "actions: secundaria y principal a la derecha, sin estirarse.",
    ],
  },
  sizes: {
    lead: "size fija el ancho máximo del panel lateral.",
    items: [
      { id: "sm", label: "sm", note: "Un dato o un aviso", render: () => <MiniPanel title="Nota rápida" className="w-[200px]" /> },
      { id: "md", label: "md", note: "Fichas y formularios cortos", render: () => <MiniPanel title="Santiago Pérez" className="w-[250px]" /> },
      { id: "lg", label: "lg", note: "Formularios con secciones", render: () => <MiniPanel title="Nuevo servicio" className="w-[300px]" /> },
    ],
  },
  states: {
    items: [
      { id: "content", label: "Con contenido", render: () => <MiniPanel tinted title="Santiago Pérez" description="Cliente desde marzo">{CLIENT_MINI}</MiniPanel> },
      { id: "loading", label: "Cargando", note: "loading: la cabecera se queda y el cuerpo es el skeleton del panel.", render: () => <MiniPanel tinted title="Santiago Pérez" description="Cargando la ficha…"><SkeletonPanel className="w-full" /></MiniPanel> },
    ],
  },
  inAction: { lead: "Abrir la ficha de un cliente sin salir de la lista del día.", hint: "Toca a Santiago (Esc cierra)", render: () => <DrawerScene /> },
  rules: [
    {
      title: "Una sola principal, al pie",
      bad: { note: "Dos botones llenos: ¿cuál es el que toca?", render: () => <MiniPanel tinted title="Santiago Pérez" description="Cliente desde marzo" leading={<Face name="Santiago Pérez" />} actions={<><Button size="sm">Guardar</Button><Button size="sm">Agendar otra</Button></>}>{CLIENT_MINI}</MiniPanel> },
      good: { note: "La secundaria en contorno y la principal a la derecha.", render: () => <MiniPanel tinted title="Santiago Pérez" description="Cliente desde marzo" leading={<Face name="Santiago Pérez" />} actions={<><Button size="sm" variant="outline">Guardar</Button><Button size="sm">Agendar otra</Button></>}>{CLIENT_MINI}</MiniPanel> },
    },
    {
      title: "El «⋮» va al pie, no en la cabecera",
      bad: { note: "El menú junto al cierre: la cabecera deja de decir solo quién es.", render: () => <MiniPanel tinted title="Santiago Pérez" description="Cliente desde marzo" leading={<Face name="Santiago Pérez" />} headerActions={<Button size="icon-xs" variant="ghost" aria-label="Más acciones"><ThemaIcon name="more" /></Button>} actions={<Button size="sm">Agendar otra</Button>}>{CLIENT_MINI}</MiniPanel> },
      good: { note: "Lo demás en el «⋮» del pie, junto a las acciones.", render: () => <MiniPanel tinted title="Santiago Pérez" description="Cliente desde marzo" leading={<Face name="Santiago Pérez" />} actions={<><Button size="icon-sm" variant="outline" aria-label="Más acciones"><ThemaIcon name="more" /></Button><Button size="sm">Agendar otra</Button></>}>{CLIENT_MINI}</MiniPanel> },
    },
    {
      title: "El título dice qué se abrió",
      bad: { note: "«Detalle» a secas: no se sabe de quién es el panel.", render: () => <MiniPanel tinted title="Detalle" actions={<Button size="sm">Agendar otra</Button>}>{CLIENT_MINI}</MiniPanel> },
      good: { note: "Nombre, contexto y avatar: se sabe de un vistazo.", render: () => <MiniPanel tinted title="Santiago Pérez" description="Cliente desde marzo · 7 visitas" leading={<Face name="Santiago Pérez" />} actions={<Button size="sm">Agendar otra</Button>}>{CLIENT_MINI}</MiniPanel> },
    },
  ],
  keyboard: [
    { key: "Tab / Shift + Tab", does: "recorren lo de dentro sin salir del panel" },
    { key: "Escape", does: "cierra y devuelve el foco a lo que lo abrió" },
  ],
  checks: [
    { id: "title", title: "Siempre con título", detail: "El título nombra el diálogo para el lector; sin él, Radix avisa.", code: 'title="Santiago Pérez"' },
    { id: "focus", title: "El foco al abrir", detail: "Si lo primero es un buscador, en el celular sube el teclado: decide dónde cae.", code: "onOpenAutoFocus={(e) => e.preventDefault()}" },
    { id: "actions", title: "Una principal", detail: "En actions, la secundaria y luego la principal; nunca dos primarias.", code: 'actions={<><Button variant="outline">…</Button><Button>…</Button></>}' },
    { id: "forms", title: "Formularios como páginas del panel", detail: "Reagendar o enviar un recibo es una página dentro, no un modal encima.", code: "<DrawerShell>{page === 'reagendar' && …}</DrawerShell>" },
    { id: "mobile", title: "Abajo en el celular", detail: "Revísalo a 375 px: side=bottom o SidePanelShell lo hacen solo.", code: 'side="bottom"' },
  ],
  history: [{ date: "30 dic 2026", title: "Lo de adentro entra de lado", body: "En pantalla chica, una hoja sube desde abajo. La pantalla de detalle, el segundo paso y las páginas de `compactBack` entran desde la derecha y vuelven por ahí." }, { date: "30 dic 2026", title: "Pestañas fijas bajo el título", body: "Con `tabs`, las pestañas quedan fuera del scroll: al bajar por el contenido siguen a la vista." }, { date: "23 dic 2026", title: "El «atrás» del teléfono la cierra", body: "En la web, cierra la ventana de encima, una por vez, y pregunta si hay algo escrito. El historial no cambia." }, { date: "22 dic 2026", title: "En pantalla chica: hoja, formulario o pantalla", body: "`compactAs` elige hoja al alto de su contenido, formulario completo o pantalla con «Volver». El pie es una línea con un solo principal y sube con el teclado." }, HISTORY_MOLD, { date: "21 dic 2026", title: "Hoja de abajo en pantalla chica", body: "Por debajo de 1024 px el cajón sube desde abajo, pegado al borde, con un asa que se arrastra para cerrar. Al abrir no levanta el teclado: el foco va a la hoja. Con `onOpenAutoFocus` se sigue eligiendo." }],
};

/* ── DrawerSection ─────────────────────────────────────────────────────────────────────── */

const SECTION_ICONS = { services: sectionIcon("scissors"), team: sectionIcon("users"), ai: sectionIcon("sparkles"), clock: sectionIcon("clock") };

function ServicesSection({ collapsible, sticky }: { collapsible?: boolean; sticky?: boolean }) {
  return (
    <DrawerSection icon={SECTION_ICONS.services} tone="brand" title="Servicios de la cita" hint="Lo que se le hace hoy." badge="2" action={<Button data-anatomy-part="4" size="xs" variant="outline"><ThemaIcon name="plus" />Agregar</Button>} collapsible={collapsible} defaultOpen stickyHeader={sticky} className="w-full max-w-sm">
      <ul className="flex flex-col gap-2 text-sm">
        <li className="flex justify-between"><span className="text-text-primary">Corte clásico</span><span className="tabular-nums text-text-muted">30 min</span></li>
        <li className="flex justify-between"><span className="text-text-primary">Perfilado de barba</span><span className="tabular-nums text-text-muted">20 min</span></li>
      </ul>
    </DrawerSection>
  );
}

function SectionScene() {
  const [services, setServices] = React.useState(["Corte clásico"]);
  const extra = ["Perfilado de barba", "Lavado", "Mascarilla"];
  const next = extra.find((name) => !services.includes(name));
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <DrawerSection icon={SECTION_ICONS.services} tone="brand" title="Servicios de la cita" hint="Mateo Rojas · con Camilo" badge={String(services.length)} action={<Button size="xs" variant="outline" disabled={!next} onClick={() => next && setServices((prev) => [...prev, next])}><ThemaIcon name="plus" />Agregar</Button>}>
        <ul className="flex flex-col gap-2 text-sm">
          {services.map((name) => (
            <li key={name} className="dos-rise flex items-center justify-between gap-2">
              <span className="text-text-primary">{name}</span>
              <Button size="icon-xs" variant="ghost" aria-label={`Quitar ${name}`} disabled={services.length === 1} onClick={() => setServices((prev) => prev.filter((item) => item !== name))}><ThemaIcon name="close" /></Button>
            </li>
          ))}
        </ul>
      </DrawerSection>
      <DrawerSection icon={SECTION_ICONS.clock} tone="neutral" title="Horario fijo de la sucursal" hint="De referencia: se abre si hace falta." collapsible>
        <p className="text-sm text-text-secondary">Martes a sábado, 9:00 a 19:00.</p>
      </DrawerSection>
    </div>
  );
}

const BARBERS_TODAY = <p className="text-sm text-text-secondary">Mateo, Daniela y Camilo.</p>;

function ServicesList({ boxed }: { boxed?: boolean }) {
  const list = (
    <ul className="flex flex-col gap-2 text-sm">
      <li className="flex justify-between"><span className="text-text-primary">Fade bajo</span><span className="tabular-nums text-text-muted">$38.000</span></li>
      <li className="flex justify-between"><span className="text-text-primary">Cejas</span><span className="tabular-nums text-text-muted">$11.100</span></li>
    </ul>
  );
  return boxed ? <div className="rounded-xl border border-border bg-surface-subtle p-3">{list}</div> : list;
}

export const drawerSectionVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La tarjeta con la que se parte el cuerpo de un panel. Toca una.",
    items: [
      { id: "action", label: "Con acción", note: "La acción del contenido a la derecha del título, con su recuento.", code: '<DrawerSection icon={Icon} tone="brand" title="Servicios" hint="…" badge="2" action={<Button size="xs">Agregar</Button>}>', render: () => <ServicesSection /> },
      { id: "plain", label: "Solo lectura", note: "Sin acción: el título y la pista bastan.", code: '<DrawerSection icon={Icon} tone="neutral" title="Equipo" hint="…">', render: () => <DrawerSection icon={SECTION_ICONS.team} tone="neutral" title="Quién atiende" hint="Barberos de la Sucursal Centro hoy." className="w-full max-w-sm"><p className="text-sm text-text-secondary">Mateo, Daniela y Camilo.</p></DrawerSection> },
      { id: "collapsible", label: "Plegable", note: "La cabecera abre y cierra lo que no hace falta ver siempre.", code: "<DrawerSection collapsible defaultOpen={false} …>", render: () => <DrawerSection icon={SECTION_ICONS.clock} tone="neutral" title="Horario fijo de la sucursal" hint="De referencia." collapsible className="w-full max-w-sm"><p className="text-sm text-text-secondary">Martes a sábado, 9:00 a 19:00.</p></DrawerSection> },
      { id: "ai", label: "tone ai", note: "Lo que propone Clipper, con el tono de IA.", code: '<DrawerSection tone="ai" …>', render: () => <DrawerSection icon={SECTION_ICONS.ai} tone="ai" title="Sugerencia de Clipper" hint="Según sus últimas visitas." className="w-full max-w-sm"><p className="text-sm text-text-secondary">Ofrecerle el perfilado de barba: lo pidió 5 de 7 veces.</p></DrawerSection> },
    ],
  },
  anatomy: {
    lead: "La misma anatomía en todos los paneles: por eso vive en un solo archivo.",
    render: () => <ServicesSection />,
    marks: [
      "El icono en su ficha de tono: dice de qué va la tarjeta.",
      "El título, con el recuento al lado (badge).",
      "La pista: una línea sobre lo que hay dentro.",
      "La acción del contenido, a la derecha.",
      "La divisoria y el contenido debajo.",
    ],
    parts: ["header > span:first-child", "header > div > div:first-child", "header > div > p", null, "section > div + div"],
  },
  states: {
    items: [
      { id: "open", label: "Abierta", render: () => <ServicesSection collapsible /> },
      { id: "closed", label: "Plegada", note: "Solo la cabecera y el chevrón.", render: () => <DrawerSection icon={SECTION_ICONS.clock} tone="neutral" title="Horario fijo de la sucursal" hint="De referencia." collapsible className="w-full max-w-sm"><p className="text-sm">—</p></DrawerSection> },
      { id: "sticky", label: "Cabecera fija", note: "stickyHeader: la acción sigue a mano en una tarjeta larga.", render: () => <ServicesSection sticky /> },
    ],
  },
  inAction: { lead: "Armar los servicios de una cita: el recuento sigue a la lista y el horario espera plegado.", hint: "Agrega o quita un servicio", render: () => <SectionScene /> },
  rules: [
    {
      title: "El tono dice qué es",
      bad: { note: "Un color distinto por tarjeta, solo por variar: la de IA ya no destaca.", render: () => <div className="flex w-[280px] flex-col gap-2"><DrawerSection icon={SECTION_ICONS.team} tone="warning" title="Quién atiende" hint="Sede Centro hoy.">{BARBERS_TODAY}</DrawerSection><DrawerSection icon={SECTION_ICONS.ai} tone="positive" title="Sugerencia de Clipper" hint="Según sus visitas."><p className="text-sm text-text-secondary">Ofrecerle el perfilado de barba.</p></DrawerSection></div> },
      good: { note: "Neutro para lo de siempre; ai solo para lo que propone Clipper.", render: () => <div className="flex w-[280px] flex-col gap-2"><DrawerSection icon={SECTION_ICONS.team} tone="neutral" title="Quién atiende" hint="Sede Centro hoy.">{BARBERS_TODAY}</DrawerSection><DrawerSection icon={SECTION_ICONS.ai} tone="ai" title="Sugerencia de Clipper" hint="Según sus visitas."><p className="text-sm text-text-secondary">Ofrecerle el perfilado de barba.</p></DrawerSection></div> },
    },
    {
      title: "Sin otra caja dentro",
      bad: { note: "Una caja con borde dentro de la tarjeta: dos marcos para lo mismo.", render: () => <DrawerSection icon={SECTION_ICONS.services} tone="brand" title="Servicios de la cita" hint="Lo que se le hace hoy." badge="2" className="w-[280px]"><ServicesList boxed /></DrawerSection> },
      good: { note: "La tarjeta ya pone el borde: la lista va suelta.", render: () => <DrawerSection icon={SECTION_ICONS.services} tone="brand" title="Servicios de la cita" hint="Lo que se le hace hoy." badge="2" className="w-[280px]"><ServicesList /></DrawerSection> },
    },
    {
      title: "Plegado, solo lo de referencia",
      bad: { note: "Los servicios de la cita, plegados: hay que abrirlos para trabajar.", render: () => <div className="flex w-[280px] flex-col gap-2"><DrawerSection icon={SECTION_ICONS.services} tone="brand" title="Servicios de la cita" hint="Lo que se le hace hoy." badge="2" collapsible><ServicesList /></DrawerSection><DrawerSection icon={SECTION_ICONS.clock} tone="neutral" title="Horario de la sucursal" hint="De referencia." collapsible defaultOpen><p className="text-sm text-text-secondary">Martes a sábado, 9:00 a 19:00.</p></DrawerSection></div> },
      good: { note: "Lo de la tarea, abierto; el horario espera plegado.", render: () => <div className="flex w-[280px] flex-col gap-2"><DrawerSection icon={SECTION_ICONS.services} tone="brand" title="Servicios de la cita" hint="Lo que se le hace hoy." badge="2"><ServicesList /></DrawerSection><DrawerSection icon={SECTION_ICONS.clock} tone="neutral" title="Horario de la sucursal" hint="De referencia." collapsible><p className="text-sm text-text-secondary">Martes a sábado, 9:00 a 19:00.</p></DrawerSection></div> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "llega a la cabecera (si es plegable), a su acción y a lo de dentro" },
    { key: "Enter / Espacio", does: "pliega o despliega la sección plegable" },
  ],
  checks: [
    { id: "box", title: "Sin otra caja dentro", detail: "La tarjeta ya pone borde y fondo: el contenido va suelto.", code: "<DrawerSection><ul>…</ul></DrawerSection>" },
    { id: "class", title: "className solo para el layout", detail: "Cómo ocupa el panel, nunca su color ni su borde.", code: 'className="flex-1 min-h-0"' },
    { id: "collapsible", title: "Plegable solo para referencia", detail: "La cabecera plegable recibe foco y se abre con Enter o Espacio; aun así, no pliegues lo que hace falta para la tarea.", code: "collapsible" },
    { id: "sticky", title: "stickyHeader solo con acción", detail: "Una cabecera fija sin acción tapa contenido sin dar nada.", code: "stickyHeader action={…}" },
    { id: "hint", title: "La pista dice qué hay dentro", detail: "«Lo que se le hace hoy», no repetir el título.", code: 'hint="Lo que se le hace hoy."' },
  ],
  history: [HISTORY_MOLD],
};

/* ── ModalShell ────────────────────────────────────────────────────────────────────────── */

function ModalScene() {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("Corte clásico");
  const [draft, setDraft] = React.useState(name);
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col"><span key={name} className="dos-rise text-sm font-semibold text-text-primary">{name}</span><span className="text-xs text-text-muted">30 min · $35.000</span></span>
        <ModalShell
          open={open}
          onOpenChange={(next) => { setOpen(next); if (next) setDraft(name); }}
          trigger={<Button size="sm" variant="outline">Renombrar</Button>}
          title="Renombrar el servicio"
          description="El nombre nuevo se ve en la agenda y en la reserva online."
          size="sm"
          actions={<><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button disabled={!draft.trim()} onClick={() => { setName(draft.trim()); setOpen(false); }}>Guardar</Button></>}
        >
          <Input aria-label="Nombre del servicio" value={draft} onChange={(event) => setDraft(event.target.value)} />
        </ModalShell>
      </div>
    </div>
  );
}

const MODAL_ACTIONS = <><Button size="sm" variant="outline">Cancelar</Button><Button size="sm">Guardar</Button></>;

export const modalShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una tarea corta en el centro, o una ficha casi a pantalla completa. Pintados quietos.",
    items: [
      { id: "task", label: "Tarea corta", note: "Uno o dos campos y sus acciones.", code: '<ModalShell title="Renombrar el servicio" size="sm" actions={…}>', render: () => <MiniPanel title="Renombrar el servicio" description="Se ve en la agenda y en la reserva." actions={<><Button size="sm" variant="outline">Cancelar</Button><Button size="sm">Guardar</Button></>}><Input aria-label="Nombre del servicio" defaultValue="Corte clásico" /></MiniPanel> },
      { id: "leading", label: "Con persona", note: "titleLeading con el avatar de quien es la ficha.", code: '<ModalShell titleLeading={<Avatar />} title="Mateo Rojas">', render: () => <MiniPanel title="Mateo Rojas" description="12 visitas · Sede Centro" leading={<Face name="Mateo Rojas" />}><MiniLine label="Celular" value="311 222 3344" /></MiniPanel> },
      { id: "full", label: "full", note: "Casi toda la ventana: cabecera fija y cuerpo con scroll.", code: '<ModalShell size="full" scroll="content">', render: () => <MiniPanel title="Informe de diciembre" headerActions={<Button size="icon-xs" variant="outline" aria-label="Descargar"><ThemaIcon name="download" /></Button>} className="h-[150px] w-[300px]"><MiniLine label="Citas" value="412" /><MiniLine label="Ingresos" value="$18,4 M" /></MiniPanel> },
    ],
  },
  anatomy: {
    lead: "Un Dialog con cabecera, cuerpo y pie; en full, la cabecera se queda.",
    render: () => <MiniPanel anatomy={{ title: "1", description: "1", close: "3", body: "4", actions: "4" }} title="Renombrar el servicio" description="El nombre nuevo se ve en la agenda y en la reserva online." actions={<><Button size="sm" variant="outline">Cancelar</Button><Button size="sm">Guardar</Button></>}><Input aria-label="Nombre del servicio" defaultValue="Corte clásico" /></MiniPanel>,
    marks: [
      "El título dice la tarea; la descripción, qué cambia.",
      "headerActions a la derecha del título (solo si hay título).",
      "El cierre en la esquina.",
      "El cuerpo y, al pie, las acciones: la principal repite el verbo.",
    ],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "384 px · confirmar, renombrar", render: () => <MiniPanel title="Renombrar" className="w-[192px]" /> },
      { id: "md", label: "md", note: "448 px · por defecto", render: () => <MiniPanel title="Nuevo cliente" className="w-[224px]" /> },
      { id: "lg", label: "lg", note: "512 px · con dos columnas", render: () => <MiniPanel title="Cobrar la cita" className="w-[256px]" /> },
      { id: "xl", label: "xl", note: "576 px · tablas cortas", render: () => <MiniPanel title="Comparar periodos" className="w-[288px]" /> },
    ],
  },
  inAction: { lead: "Renombrar un servicio sin salir del catálogo.", hint: "Toca «Renombrar» (Esc cierra)", render: () => <ModalScene /> },
  rules: [
    {
      title: "Corto, o es un drawer",
      bad: { note: "Cinco campos en un modal: se vuelve un formulario apretado.", render: () => <MiniPanel title="Nuevo cliente" actions={MODAL_ACTIONS}>{["Nombre", "Celular", "Correo", "Cumpleaños", "Barbero"].map((label) => <Input key={label} aria-label={label} placeholder={label} className="h-7 text-xs" />)}</MiniPanel> },
      good: { note: "Uno o dos campos; un alta completa va en DrawerShell.", render: () => <MiniPanel title="Renombrar el servicio" description="Se ve en la agenda y en la reserva." actions={MODAL_ACTIONS}><Input aria-label="Nombre del servicio" defaultValue="Fade bajo" /></MiniPanel> },
    },
    {
      title: "El título dice la tarea",
      bad: { note: "«Editar» solo: ¿editar qué?", render: () => <MiniPanel title="Editar" actions={MODAL_ACTIONS}><Input aria-label="Valor" defaultValue="$38.000" /></MiniPanel> },
      good: { note: "Verbo y objeto, y qué cambia al guardar.", render: () => <MiniPanel title="Cambiar el precio del Fade bajo" description="El precio nuevo sale en las citas desde mañana." actions={MODAL_ACTIONS}><Input aria-label="Precio" defaultValue="$38.000" /></MiniPanel> },
    },
    {
      title: "Borrar no es un modal",
      bad: { note: "Un ModalShell con «Borrar»: se cierra tocando fuera y no avisa qué se pierde.", render: () => <MiniPanel title="Borrar servicio" actions={<><Button size="sm" variant="outline">Cancelar</Button><Button size="sm">Borrar</Button></>}><p className="text-xs text-text-secondary">Fade bajo</p></MiniPanel> },
      good: { note: "ConfirmDialog destructivo: pregunta con el objeto y solo se cierra eligiendo.", render: () => <ConfirmMini variant="destructive" title="¿Borrar el Fade bajo?" description="Deja de salir en la reserva; las citas pasadas se quedan." confirm="Borrar servicio" /> },
    },
  ],
  keyboard: [
    { key: "Tab / Shift + Tab", does: "recorren lo de dentro sin salir del modal" },
    { key: "Escape", does: "cierra y devuelve el foco al disparador" },
  ],
  checks: [
    { id: "title", title: "Título que dice la tarea", detail: "Verbo y objeto: «Renombrar el servicio».", code: 'title="Renombrar el servicio"' },
    { id: "short", title: "Corto, o es un drawer", detail: "Más de dos o tres campos van a un DrawerShell o a su pantalla.", code: "<DrawerShell>" },
    { id: "one", title: "Uno a la vez", detail: "Nunca un modal encima de otro: la segunda tarea va como página del primero.", code: "open={step === 'confirmar'}" },
    { id: "size", title: "El tamaño que pide el contenido", detail: "sm para un campo; full solo para fichas y informes.", code: 'size="sm"' },
  ],
  history: [{ date: "23 dic 2026", title: "`size=\"full\"` ocupa la pantalla del teléfono", body: "Salía corrida media pantalla y casi en blanco. También arregla `RecordModal` y el mapa ampliado." }, { date: "23 dic 2026", title: "El «atrás» del teléfono la cierra", body: "En la web, cierra la ventana de encima, una por vez, y pregunta si hay algo escrito. El historial no cambia." }, { date: "22 dic 2026", title: "En pantalla chica, una hoja con pie de una línea", body: "Cabecera fija, cuerpo con su scroll y un solo principal. «Cancelar» sube a la cabecera con `compactCancelLabel`." }, HISTORY_MOLD, { date: "21 dic 2026", title: "Hoja de abajo en pantalla chica", body: "Por debajo de 1024 px el modal deja de estar centrado: sube desde abajo, a todo el ancho y con asa. `size=\"full\"` se queda igual." }],
};

/* ── RecordModal ───────────────────────────────────────────────────────────────────────── */

const RECORDS = [
  { id: "santiago", name: "Santiago Pérez", line: "300 123 4567 · Sede Centro", visits: 7, last: "12 dic" },
  { id: "mateo", name: "Mateo Rojas", line: "311 222 3344 · Sede Norte", visits: 12, last: "9 dic" },
  { id: "andres", name: "Andrés Gómez", line: "320 555 1020 · Sede Centro", visits: 3, last: "1 dic" },
  { id: "julian", name: "Julián Torres", line: "315 900 8080 · Sede Centro", visits: 9, last: "15 dic" },
];

function RecordMini({ index, records = RECORDS, anatomy }: { index: number; records?: typeof RECORDS; anatomy?: MiniPanelProps["anatomy"] }) {
  const record = records[index];
  return (
    <MiniPanel
      anatomy={anatomy}
      title={record.name}
      description={record.line}
      leading={<Face name={record.name} />}
      headerActions={<span className="flex items-center gap-1"><Button size="icon-xs" variant="outline" aria-label="Cliente anterior" disabled={index === 0}><ThemaIcon name="chevronLeft" /></Button><span className="min-w-10 text-center text-[11px] tabular-nums text-text-muted">{index + 1} de {records.length}</span><Button size="icon-xs" variant="outline" aria-label="Cliente siguiente" disabled={index === records.length - 1}><ThemaIcon name="chevronRight" /></Button></span>}
      className="w-[340px]"
    >
      <MiniLine label="Visitas" value={String(record.visits)} />
      <MiniLine label="Última" value={record.last} />
    </MiniPanel>
  );
}

function RecordScene() {
  const [openId, setOpenId] = React.useState<string | null>(null);
  const record = RECORDS.find((item) => item.id === openId);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Clientes</p>
      <ul className="mt-2 flex flex-col">
        {RECORDS.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => setOpenId(item.id)} className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-2 text-left text-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              <span className="text-text-primary">{item.name}</span>
              <span className="tabular-nums text-text-muted">{item.visits} visitas</span>
            </button>
          </li>
        ))}
      </ul>
      <RecordModal ids={RECORDS.map((item) => item.id)} openId={openId} onOpenChange={setOpenId} title={record?.name ?? ""} titleLeading={record ? <Face name={record.name} /> : undefined} description={record?.line} prevLabel="Cliente anterior" nextLabel="Cliente siguiente">
        {record && (
          <div key={record.id} className="dos-rise flex flex-col gap-2 p-6 text-sm">
            <p className="text-text-secondary">{record.visits} visitas · la última el {record.last}.</p>
            <p className="text-text-muted">Usa ← y → para pasar al siguiente sin cerrar.</p>
          </div>
        )}
      </RecordModal>
    </div>
  );
}

const CENTRO_RECORDS = RECORDS.filter((record) => record.line.includes("Centro"));

/** La lista filtrada que se ve detrás y la ficha abierta encima: las flechas deben seguir esa lista. */
function ListAndRecord({ records, index }: { records: typeof RECORDS; index: number }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-text-muted">Lista filtrada: Sede Centro · {CENTRO_RECORDS.length} clientes</p>
      <RecordMini records={records} index={index} />
    </div>
  );
}

export const recordModalVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La ficha de un registro, casi a pantalla completa, con flechas para pasar al siguiente. Pintados quietos.",
    items: [
      { id: "first", label: "El primero", note: "Sin anterior: esa flecha se apaga.", code: "<RecordModal ids={ids} openId={id} onOpenChange={setId} title={name}>", render: () => <RecordMini index={0} /> },
      { id: "middle", label: "En medio", note: "Las dos flechas y el «2 de 4» que se anuncia al cambiar.", code: 'prevLabel="Cliente anterior" nextLabel="Cliente siguiente"', render: () => <RecordMini index={1} /> },
    ],
  },
  anatomy: {
    lead: "Un ModalShell full con la navegación entre registros en la cabecera.",
    render: () => <RecordMini index={1} anatomy={{ leading: "1", title: "1", description: "2", headerActions: "3", body: "4" }} />,
    marks: [
      "titleLeading y título: de quién es la ficha.",
      "description: el contacto o la sede, en una línea.",
      "Las flechas con su nombre y la posición «2 de 4» (aria-live).",
      "El cuerpo: la ficha completa del registro.",
    ],
  },
  inAction: { lead: "Revisar clientes uno tras otro sin volver a la lista.", hint: "Abre uno y usa ← →", render: () => <RecordScene /> },
  rules: [
    {
      title: "Las flechas siguen la lista que se ve",
      bad: { note: "La lista es de la Sucursal Centro, pero las flechas pasan por todos.", render: () => <ListAndRecord records={RECORDS} index={1} /> },
      good: { note: "ids con el mismo filtro y orden: «2 de 3» y nadie que no estuviera.", render: () => <ListAndRecord records={CENTRO_RECORDS} index={1} /> },
    },
    {
      title: "Título mientras carga",
      bad: { note: "Cabecera vacía: el lector anuncia un diálogo sin nombre.", render: () => <MiniPanel title="" className="w-[300px]"><SkeletonPanel className="w-full" /></MiniPanel> },
      good: { note: "«Cargando…» hasta que llegue el nombre.", render: () => <MiniPanel title="Cargando…" description="Cliente de la Sucursal Centro" className="w-[300px]"><SkeletonPanel className="w-full" /></MiniPanel> },
    },
  ],
  keyboard: [
    { key: "← / →", does: "pasan al registro anterior o siguiente (no mientras se escribe)" },
    { key: "Tab", does: "recorre lo de dentro sin salir del modal" },
    { key: "Escape", does: "cierra (openId pasa a null)" },
  ],
  checks: [
    { id: "order", title: "El orden de la lista", detail: "ids en el orden en que se ven, con sus filtros: las flechas siguen eso.", code: "ids={visibleRows.map((r) => r.id)}" },
    { id: "url", title: "El abierto en la URL", detail: "openId en la URL: el enlace se comparte y el atrás del navegador cierra.", code: "?cliente=santiago" },
    { id: "labels", title: "Flechas con nombre", detail: "«Cliente anterior», no solo «Anterior».", code: 'prevLabel="Cliente anterior"' },
    { id: "loading", title: "Título mientras carga", detail: "Algo como «Cargando…», nunca vacío.", code: 'title={client?.name ?? "Cargando…"}' },
  ],
  history: [HISTORY_MOLD],
};

/* ── SidePanelShell ────────────────────────────────────────────────────────────────────── */

function SidePanelScene() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col"><span className="text-sm font-semibold text-text-primary">Julián Torres</span><span className="text-xs text-text-muted">Hoy · 11:15 · con Camilo</span></span>
        <Button size="sm" variant="outline" onClick={() => setOpen((value) => !value)}>{open ? "Cerrar panel" : "Abrir la cita"}</Button>
      </div>
      <p className="mt-3 text-sm text-text-secondary">En pantallas anchas, el panel empuja la página en vez de taparla; en el celular sube desde abajo.</p>
      <SidePanelShell open={open} onOpenChange={setOpen} title="Cita de Julián Torres" description="Hoy · 11:15 · Corte clásico" actions={<><Button variant="outline" onClick={() => setOpen(false)}>Cerrar</Button><Button onClick={() => setOpen(false)}>Cobrar</Button></>}>
        <div className="flex flex-col gap-2 text-sm text-text-secondary">
          <p>Llegó a las 11:10. Camilo lo atiende en la silla 2.</p>
          <p>Siguiente paso: cobrar al terminar.</p>
        </div>
      </SidePanelShell>
    </div>
  );
}

/** La agenda y el panel en la misma fila: el panel empuja, no tapa. */
function SideBySide({ count = 1 }: { count?: number }) {
  return (
    <div className="flex h-[150px] w-[300px] gap-2 overflow-hidden rounded-xl bg-surface-subtle p-2 ring-1 ring-border/60">
      <div className="flex flex-1 flex-col gap-1.5 p-1" aria-hidden="true">{[80, 60, 70].map((w) => <span key={w} className="h-2 rounded-full bg-border/70" style={{ width: `${w}%` }} />)}</div>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex w-[44%] shrink-0 flex-col gap-1.5 rounded-lg bg-surface p-2.5 shadow-card">
          <p className="truncate text-xs font-semibold text-text-primary">{index === 0 ? "Cita de Julián" : "Cita de Mateo"}</p>
          <MiniLine label="Hora" value={index === 0 ? "11:15" : "12:00"} />
        </div>
      ))}
    </div>
  );
}

function PanelWithPage({ stacked }: { stacked: boolean }) {
  if (stacked) {
    return (
      <div className="relative">
        <MiniPanel title="Cita de Julián Torres" description="Hoy · 11:15"><MiniLine label="Barbero" value="Camilo" /><MiniLine label="Servicio" value="Fade bajo" /></MiniPanel>
        <div className="absolute left-8 top-10 w-[220px] rounded-xl bg-popover p-3 shadow-premium ring-1 ring-foreground/10">
          <p className="text-xs font-semibold text-text-primary">Reagendar</p>
          <Input aria-label="Nueva hora" defaultValue="Sáb 10:30" className="mt-2 h-7 text-xs" />
        </div>
      </div>
    );
  }
  return (
    <MiniPanel title="Reagendar" leading={<Button size="icon-xs" variant="ghost" aria-label="Volver a la cita"><ThemaIcon name="arrowLeft" /></Button>} actions={<Button size="sm">Guardar</Button>}>
      <Input aria-label="Nueva hora" defaultValue="Sáb 10:30" className="h-7 text-xs" />
    </MiniPanel>
  );
}

export const sidePanelShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un panel que convive con la página: al lado en pantallas anchas, abajo en el celular. Pintados quietos.",
    items: [
      { id: "side", label: "Al lado", note: "Desde 1024 px empuja la agenda y deja tocar los dos.", code: '<SidePanelShell open={open} onOpenChange={setOpen} title="Cita de Julián">', render: () => <div className="flex h-[150px] w-[300px] gap-2 overflow-hidden rounded-xl bg-surface-subtle p-2 ring-1 ring-border/60"><div className="flex flex-1 flex-col gap-1.5 p-1" aria-hidden="true">{[80, 60, 70].map((w) => <span key={w} className="h-2 rounded-full bg-border/70" style={{ width: `${w}%` }} />)}</div><div className="flex w-[48%] flex-col gap-1.5 rounded-lg bg-surface p-2.5 shadow-card"><p className="text-xs font-semibold text-text-primary">Cita de Julián</p><MiniLine label="Hora" value="11:15" /></div></div> },
      { id: "bottom", label: "Abajo", note: "En celular y tablet, una hoja alta que deja ver la página.", code: "// el mismo componente: se decide solo", render: () => <MiniScreen side="bottom"><p className="text-xs font-semibold text-text-primary">Cita de Julián</p><MiniLine label="Hora" value="11:15" /></MiniScreen> },
    ],
  },
  anatomy: {
    lead: "La forma de un DrawerShell, pero en una columna propia del shell.",
    render: () => <MiniPanel anatomy={{ header: "1", body: "2", actions: "3" }} title="Cita de Julián Torres" description="Hoy · 11:15 · Corte clásico" actions={<><Button size="sm" variant="outline">Cerrar</Button><Button size="sm">Cobrar</Button></>}><MiniLine label="Barbero" value="Camilo" /><MiniLine label="Silla" value="2" /></MiniPanel>,
    marks: [
      "La cabecera con título (que nombra el panel) y el cierre.",
      "El cuerpo con su scroll.",
      "Las acciones al pie, la principal a la derecha.",
    ],
  },
  states: {
    items: [
      { id: "content", label: "Con contenido", render: () => <MiniPanel title="Cita de Julián Torres" description="Hoy · 11:15"><MiniLine label="Barbero" value="Camilo" /></MiniPanel> },
      { id: "loading", label: "Cargando", note: "loading: cabecera quieta, cuerpo en skeleton.", render: () => <MiniPanel title="Cita de Julián Torres" description="Cargando…"><SkeletonPanel className="w-full" /></MiniPanel> },
    ],
  },
  inAction: { lead: "Abrir una cita al lado de la agenda: la página se corre para hacerle sitio.", hint: "Toca «Abrir la cita» (Esc cierra)", render: () => <SidePanelScene /> },
  rules: [
    {
      title: "Convive con la página",
      bad: { note: "Un drawer con velo tapa la agenda que hace falta mirar.", render: () => <MiniScreen side="right"><p className="text-xs font-semibold text-text-primary">Cita de Julián</p><MiniLine label="Hora" value="11:15" /></MiniScreen> },
      good: { note: "SidePanelShell empuja la agenda: se ven y se tocan los dos.", render: () => <SideBySide /> },
    },
    {
      title: "Un panel a la vez",
      bad: { note: "Dos paneles abiertos: la agenda queda en una franja.", render: () => <SideBySide count={2} /> },
      good: { note: "Abrir otro cierra el anterior y el hueco no salta.", render: () => <SideBySide /> },
    },
    {
      title: "Formularios como páginas del panel",
      bad: { note: "Reagendar en una ventana encima del panel: dos capas para una tarea.", render: () => <PanelWithPage stacked /> },
      good: { note: "Reagendar es una página dentro, con su flecha para volver.", render: () => <PanelWithPage stacked={false} /> },
    },
  ],
  keyboard: [
    { key: "Escape", does: "cierra el panel (un menú abierto dentro se cierra primero)" },
    { key: "Tab", does: "al abrir, el foco entra al panel; la página sigue alcanzable" },
  ],
  checks: [
    { id: "one", title: "Un panel a la vez", detail: "Abrir otro cierra el anterior, venga de donde venga.", code: "open={panel === 'cita'}" },
    { id: "title", title: "Con título", detail: "Nombra el panel (aria-label de la región).", code: 'title="Cita de Julián Torres"' },
    { id: "pages", title: "Formularios como páginas", detail: "Reagendar o enviar recibo es una página dentro del panel, nunca un modal.", code: "{page === 'reagendar' && <Reagendar />}" },
    { id: "mobile", title: "Revísalo a 375 px", detail: "Abajo, la hoja no debe tapar la acción principal.", code: 'maxHeight: "calc(100dvh - 4rem)"' },
  ],
  history: [
    { date: "30 dic 2026", title: "Pestañas fijas bajo el título", body: "Con `tabs`, las pestañas quedan fuera del scroll: al bajar por el contenido siguen a la vista." }, { date: "29 dic 2026", title: "El foco solo al abrirse", body: "Con la columna abierta, la página puede repintarse sin que el panel recupere el foco: un filtro abierto al lado ya no se cierra al marcar una opción." },{ date: "24 dic 2026", title: "Un solo panel en toda la app", body: "Al abrirse cierra el que hubiera: otro panel, el chat o Clipper. Un `DrawerShell` abierto encima lo tapa y lo devuelve al cerrarse, con lo escrito." }, { date: "22 dic 2026", title: "Las mismas opciones que DrawerShell en pantalla chica", body: "Acepta `compactAs`, `compactCancelLabel`, `confirmDiscard` y `compactBack`." }, HISTORY_MOLD],
};

/* ── TemplateCatalogDrawer ─────────────────────────────────────────────────────────────── */

const CAMPAIGNS: readonly TemplateDefinition[] = [
  { id: "vuelve", label: "Vuelve", name: "Vuelve en diciembre", description: "A quien no viene hace dos meses, antes de las fiestas.", meta: "3 mensajes · 2 semanas", icon: sectionIcon("calendar"), tone: "brand", featured: true, pitch: "La que más clientes recupera: tres mensajes cortos y un cupo reservado.", items: [{ label: "SMS con el cupo de la semana", weight: 50 }, { label: "Recordatorio a los 5 días", weight: 30 }, { label: "Último aviso con descuento", weight: 20 }] },
  { id: "cumple", label: "Cumpleaños", name: "Saludo de cumpleaños", description: "Un mensaje el día y un detalle en la siguiente visita.", meta: "2 mensajes · Cada mes", icon: sectionIcon("award"), tone: "positive", items: [{ label: "Saludo el día del cumpleaños", weight: 60 }, { label: "Cortesía en la próxima cita", weight: 40 }] },
];

const RETENTION: readonly TemplateDefinition[] = [
  { id: "nuevo", label: "Cliente nuevo", name: "Bienvenida al cliente nuevo", description: "Que la segunda visita llegue antes de un mes.", meta: "2 mensajes · Mes", icon: sectionIcon("userAdd"), tone: "warning", items: [{ label: "Gracias tras la primera visita", weight: 40 }, { label: "Invitación a volver a las 3 semanas", weight: 60 }] },
];

const GROUPS: readonly TemplateGroup[] = [
  { id: "campaigns", label: "Campañas", description: "Mensajes para traer de vuelta a la clientela.", templates: CAMPAIGNS },
  { id: "retention", label: "Retención", description: "Los primeros pasos de quien llega.", templates: RETENTION },
];

function CatalogTrigger({ label, initialTemplateId }: { label: string; initialTemplateId?: string }) {
  const [open, setOpen] = React.useState(false);
  const [used, setUsed] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col items-start gap-2">
      <Button variant="outline" onClick={() => setOpen(true)}><ThemaIcon name="templates" />{label}</Button>
      {used && <p className="dos-rise text-xs text-success-text">Campaña creada desde «{used}».</p>}
      <TemplateCatalogDrawer open={open} onOpenChange={setOpen} groups={GROUPS} initialTemplateId={initialTemplateId} title="Plantillas de campaña" description="Empieza desde una y ajústala a tu barbería." onUseTemplate={(template) => { setUsed(template.name); setOpen(false); }} />
    </div>
  );
}

const PLAIN_CAMPAIGNS: readonly TemplateDefinition[] = CAMPAIGNS.map((template, index) => ({ ...template, featured: false, pitch: undefined, label: `Plantilla ${index + 1}`, name: `Plantilla ${index + 1}`, description: "Plantilla de mensajes." }));

export const templateCatalogDrawerVisual: DocVisual = {
  variants: {
    lead: "Se abre en la galería o directo en la ficha de una plantilla. Toca un disparador: abre el de verdad.",
    items: [
      { id: "gallery", label: "En la galería", note: "La destacada arriba y los estantes debajo.", code: '<TemplateCatalogDrawer open={open} onOpenChange={setOpen} groups={groups} onUseTemplate={usar} />', render: () => <CatalogTrigger label="Ver plantillas" /> },
      { id: "detail", label: "Directo a una ficha", note: "initialTemplateId: un atajo de fuera cae en la que señala.", code: 'initialTemplateId="cumple"', render: () => <CatalogTrigger label="Usar «Cumpleaños»" initialTemplateId="cumple" /> },
    ],
  },
  anatomy: {
    lead: "Cada plantilla se ve como ficha; el panel las ordena por estantes.",
    render: () => <div className="flex w-full max-w-md flex-col gap-3"><div data-anatomy-part="1"><TemplateTile template={CAMPAIGNS[0]} variant="card" onClick={NOOP} /></div><div data-anatomy-part="2"><TemplateTile template={CAMPAIGNS[1]} variant="row" onClick={NOOP} /></div></div>,
    marks: [
      "La destacada (featured) arriba, con su pitch: por qué empezar por esa.",
      "Cada ficha con icono, nombre, para qué sirve y su medida (meta).",
      "La miniatura dibuja el peso de cada línea de la plantilla.",
      "Al abrir una, su detalle y el botón para usarla.",
    ],
    parts: [null, null, '[data-anatomy-part="1"] button > span:first-child', null],
  },
  cases: {
    lead: "Las fichas que pinta el catálogo, también sueltas.",
    items: [
      { id: "compact", label: "compact", note: "En un estante, junto a sus vecinas.", code: '<TemplateTile template={t} variant="compact" onClick={abrir} />', render: () => <TemplateTile template={CAMPAIGNS[1]} onClick={NOOP} /> },
      { id: "row", label: "row", note: "En una lista, a todo el ancho.", code: '<TemplateTile template={t} variant="row" onClick={abrir} />', render: () => <TemplateTile template={RETENTION[0]} variant="row" onClick={NOOP} className="w-[440px] shrink-0" /> },
    ],
  },
  inAction: { lead: "Crear una campaña desde una plantilla: se elige, se usa y el panel se cierra.", hint: "Abre el catálogo y usa una", render: () => <CatalogTrigger label="Nueva campaña desde plantilla" /> },
  rules: [
    {
      title: "Una destacada",
      bad: { note: "Dos fichas iguales: la primera decisión queda en blanco.", render: () => <div className="grid w-[300px] grid-cols-2 gap-2">{CAMPAIGNS.map((template) => <TemplateTile key={template.id} template={{ ...template, featured: false }} onClick={NOOP} />)}</div> },
      good: { note: "featured con su pitch arriba; las demás como fila.", render: () => <div className="flex w-[300px] flex-col gap-2"><TemplateTile template={CAMPAIGNS[0]} variant="card" onClick={NOOP} /><TemplateTile template={CAMPAIGNS[1]} variant="row" onClick={NOOP} /></div> },
    },
    {
      title: "Nombres del producto",
      bad: { note: "«Plantilla 1», «Plantilla 2»: hay que abrirlas para saber qué son.", render: () => <div className="flex w-[300px] flex-col gap-2">{PLAIN_CAMPAIGNS.map((template) => <TemplateTile key={template.id} template={template} variant="row" onClick={NOOP} />)}</div> },
      good: { note: "El nombre y para qué sirve: se elige sin abrir.", render: () => <div className="flex w-[300px] flex-col gap-2">{CAMPAIGNS.map((template) => <TemplateTile key={template.id} template={{ ...template, featured: false }} variant="row" onClick={NOOP} />)}</div> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre buscador, estantes y fichas sin salir del panel" },
    { key: "Enter / Espacio", does: "abre la ficha o usa la plantilla" },
    { key: "Escape", does: "cierra el catálogo" },
  ],
  checks: [
    { id: "meta", title: "La medida la escribe quien sabe", detail: "meta ya compuesta: «3 mensajes · 2 semanas».", code: 'meta: "3 mensajes · 2 semanas"' },
    { id: "featured", title: "Una destacada", detail: "featured y su pitch: la primera decisión no queda en blanco.", code: "featured: true, pitch: \"…\"" },
    { id: "use", title: "Usar cierra el panel", detail: "onUseTemplate crea lo que toque y cierra.", code: "onUseTemplate={(t) => { crear(t); setOpen(false); }}" },
    { id: "names", title: "Nombres del producto", detail: "«Vuelve en diciembre», no «Plantilla 1».", code: 'name: "Vuelve en diciembre"' },
  ],
  history: [HISTORY_MOLD],
};

/* ── TruncationTooltip ─────────────────────────────────────────────────────────────────── */

const LONG_SERVICE = "Corte clásico con degradado bajo, perfilado de barba con navaja y toalla caliente";

function CutText({ width, lines }: { width: number; lines?: boolean }) {
  return (
    <div className="flex flex-col gap-1" style={{ width }}>
      {lines ? (
        <p className="line-clamp-2 text-sm text-text-primary">Prefiere que no le pasen la máquina por la nuca. Pide que se le avise por SMS si el barbero se retrasa más de diez minutos.</p>
      ) : (
        <Text weight="medium" truncate>{LONG_SERVICE}</Text>
      )}
      <Text size="sm" tone="secondary" truncate>Daniela · 45 min</Text>
    </div>
  );
}

function WidthScene() {
  const [narrow, setNarrow] = React.useState(true);
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-text-primary">Servicio de la cita</p>
        <Button size="xs" variant="outline" onClick={() => setNarrow((value) => !value)}>{narrow ? "Ensanchar" : "Angostar"}</Button>
      </div>
      <div className="mt-3">
        <CutText width={narrow ? 180 : 320} />
      </div>
      <p className="mt-3 text-xs text-text-muted">{narrow ? "Cortado: pasa el ratón y sale completo." : "Cabe entero: no sale tooltip."}</p>
    </div>
  );
}

/** Una fila de servicio: el nombre se corta; el precio decide si se corta con él. */
function ServiceRow({ priceInside }: { priceInside: boolean }) {
  return (
    <div className="flex w-[220px] items-center gap-2 rounded-xl border border-border/60 bg-surface px-3 py-2">
      {priceInside ? (
        <Text weight="medium" truncate>{LONG_SERVICE} · $38.000</Text>
      ) : (
        <>
          <Text weight="medium" truncate className="min-w-0 flex-1">{LONG_SERVICE}</Text>
          <Text weight="semibold" tabular className="shrink-0">$38.000</Text>
        </>
      )}
    </div>
  );
}

/** Un avatar y un nombre en flex: sin min-w-0 el bloque de texto no encoge y se sale. */
function PersonRow({ shrink }: { shrink: boolean }) {
  return (
    <div className="flex w-[200px] items-center gap-2 rounded-xl border border-border/60 bg-surface px-3 py-2">
      <Face name="Santiago Pérez" />
      <div className={cn("flex flex-col", shrink && "min-w-0")}>
        <p className="truncate whitespace-nowrap text-sm font-medium text-text-primary">Santiago Pérez Gómez de la Torre</p>
        <p className="truncate whitespace-nowrap text-xs text-text-muted">Fade bajo · con Mateo · Sucursal Centro</p>
      </div>
    </div>
  );
}

/** El tooltip que sale al pasar el ratón, pintado quieto y en línea: el de verdad va en un portal. */
function TruncationAnatomy() {
  return (
    <div className="flex flex-col items-start gap-2">
      <div data-anatomy-part="2" className="relative ml-6 max-w-[260px] rounded-md bg-foreground px-3 py-1.5 text-xs text-background shadow-premium">
        {LONG_SERVICE}
        <span aria-hidden="true" className="absolute -bottom-1 left-8 size-2.5 rotate-45 rounded-[2px] bg-foreground" />
      </div>
      <div className="flex w-[240px] items-center gap-2 rounded-xl border border-border/60 bg-surface px-3 py-2">
        <span data-anatomy-part="1" className="flex min-w-0 flex-1"><Text weight="medium" truncate>{LONG_SERVICE}</Text></span>
        <span data-anatomy-part="3" className="shrink-0"><Text weight="semibold" tabular>$38.000</Text></span>
      </div>
    </div>
  );
}

export const truncationTooltipVisual: DocVisual = {
  variants: {
    lead: "Cualquier texto que se corta muestra el completo al pasar el ratón o llegar con el teclado. Pásale el ratón.",
    items: [
      { id: "truncate", label: "Una línea", note: "<Text truncate> o la clase truncate.", code: "<Text truncate>{service.name}</Text>", render: () => <CutText width={200} /> },
      { id: "clamp", label: "Varias líneas", note: "line-clamp-2: corta en la segunda línea.", code: '<p className="line-clamp-2">{client.note}</p>', render: () => <CutText width={220} lines /> },
      { id: "fits", label: "Cabe", note: "Si no se corta, no hay tooltip.", code: "<Text truncate>Corte clásico</Text>", render: () => <div style={{ width: 200 }}><Text weight="medium" truncate>Corte clásico</Text></div> },
    ],
  },
  anatomy: {
    lead: "No es una pieza que se monte: es una regla que vigila el texto cortado. Así se ve cuando actúa.",
    render: () => <TruncationAnatomy />,
    marks: [
      "El texto cortado: truncate (o line-clamp-*) con un ancho que lo limite, min-w-0 si va en flex.",
      "El tooltip con el texto entero: sale al pasar el ratón o al llegar con Tab, y solo si de verdad sobra texto.",
      "Lo que no se corta: el precio va aparte con shrink-0, fuera del texto que se recorta.",
    ],
  },
  inAction: { lead: "Angostar la tarjeta: el tooltip aparece solo cuando el nombre deja de caber.", hint: "Pasa el ratón por el nombre", render: () => <WidthScene /> },
  rules: [
    {
      title: "Lo importante no se corta",
      bad: { note: "El precio va al final del texto cortado: desaparece.", render: () => <ServiceRow priceInside /> },
      good: { note: "El nombre se recorta; el precio va aparte con shrink-0.", render: () => <ServiceRow priceInside={false} /> },
    },
    {
      title: "El texto necesita un límite",
      bad: { note: "Sin min-w-0 en el flex, el nombre no se corta: se sale de la tarjeta.", render: () => <PersonRow shrink={false} /> },
      good: { note: "Con min-w-0 se corta dentro y el tooltip enseña el resto.", render: () => <PersonRow shrink /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "si el texto cortado está en algo enfocable, el tooltip sale con el foco visible" },
    { key: "Escape", does: "esconde el tooltip" },
  ],
  checks: [
    { id: "once", title: "Montado una sola vez", detail: "Ya va en los providers de la app: no lo montes en cada pantalla.", code: "<TruncationTooltip /> // app/providers.tsx" },
    { id: "classes", title: "Usa las clases del sistema", detail: "truncate, text-ellipsis o line-clamp-*: así lo detecta solo.", code: 'className="truncate"' },
    { id: "important", title: "Lo importante no se corta", detail: "El precio o la hora no van en un texto que se recorta.", code: "shrink-0" },
    { id: "mobile", title: "En el celular no hay ratón", detail: "Lo que se corta tiene que poder abrirse (ficha, detalle).", code: "onClick={abrirFicha}" },
  ],
  history: [HISTORY_MOLD],
};
