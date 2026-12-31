import * as React from "react";
import { ThemaIcon } from "@/icons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { alertDialogExtras, commandExtras, contextMenuExtras, dialogExtras, dropdownMenuExtras, hoverCardExtras, popoverExtras, sheetExtras } from "./overlayVisuals2";

/**
 * Los bloques visuales de los overlays. «En acción» abre el overlay de verdad; las reglas lo
 * dibujan como tarjeta estática (`MiniPanel`) para que quepa en el comparador.
 */

/* ── Piezas comunes ────────────────────────────────────────────────────────────────────── */

/** Un panel flotante pintado quieto: la forma del overlay, sin portal ni velo. */
function MiniPanel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex w-[260px] flex-col gap-3 rounded-xl bg-popover p-4 text-sm text-popover-foreground shadow-premium ring-1 ring-foreground/10", className)}>
      {children}
    </div>
  );
}

function MiniTitle({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-semibold text-text-primary">{children}</p>;
}

function MiniText({ children }: { children: React.ReactNode }) {
  return <p className="text-xs leading-relaxed text-text-secondary">{children}</p>;
}

function MiniFooter({ children }: { children: React.ReactNode }) {
  return <div className="flex justify-end gap-2 pt-1">{children}</div>;
}

/** Una línea de menú pintada quieta. */
function MiniItem({ icon, label, shortcut, tone }: { icon?: React.ComponentProps<typeof ThemaIcon>["name"]; label: string; shortcut?: string; tone?: "destructive" | "active" }) {
  return (
    <span className={cn("flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm", tone === "destructive" && "text-destructive", tone === "active" && "bg-accent text-accent-foreground", !tone && "text-text-primary")}>
      {icon && <ThemaIcon name={icon} className="size-4" />}
      <span className="flex-1">{label}</span>
      {shortcut && <span className="text-xs tracking-widest text-text-muted">{shortcut}</span>}
    </span>
  );
}

function MiniMenu({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("flex w-[200px] flex-col gap-0.5 rounded-xl bg-popover p-1 shadow-premium ring-1 ring-foreground/10", className)}>{children}</div>;
}

function MiniSeparator() {
  return <span className="-mx-1 my-1 h-px bg-border" />;
}

/** El trozo de pantalla sobre el que se monta una regla: una fila de la agenda. */
function MiniRow({ name, time, children }: { name: string; time: string; children?: React.ReactNode }) {
  return (
    <div className="flex w-[260px] items-center justify-between gap-3 rounded-2xl border border-border/60 bg-surface px-4 py-3">
      <span className="flex flex-col">
        <span className="text-sm font-medium text-text-primary">{name}</span>
        <span className="text-xs tabular-nums text-text-muted">{time}</span>
      </span>
      {children}
    </div>
  );
}

/* ── Dialog ────────────────────────────────────────────────────────────────────────────── */

function RenameServiceDialog() {
  const [name, setName] = React.useState("Corte clásico");
  const [draft, setDraft] = React.useState(name);
  const [open, setOpen] = React.useState(false);
  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) return;
    setName(draft.trim());
    setOpen(false);
  };
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <span className="flex flex-col">
        <span key={name} className="dos-rise text-sm font-semibold text-text-primary">{name}</span>
        <span className="text-xs text-text-muted">45 min · $30.000</span>
      </span>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setDraft(name);
        }}
      >
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <ThemaIcon name="edit" />
            Renombrar
          </Button>
        </DialogTrigger>
        <DialogContent>
          <form onSubmit={save} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Renombrar el servicio</DialogTitle>
              <DialogDescription>El nombre nuevo se ve en la agenda y en la reserva online.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="service-name">Nombre</Label>
              <Input id="service-name" value={draft} onChange={(event) => setDraft(event.target.value)} autoFocus />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancelar</Button>
              </DialogClose>
              <Button type="submit" disabled={!draft.trim()}>Guardar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export const dialogVisual: DocVisual = {
  ...dialogExtras,
  inAction: {
    lead: "Una tarea corta que no merece otra pantalla: renombrar un servicio sin salir del catálogo.",
    hint: "Toca «Renombrar» (Esc cierra)",
    render: () => <RenameServiceDialog />,
  },
  rules: [
    {
      title: "El título dice la tarea",
      bad: { note: "«Atención» o «Editar» no dicen qué se va a hacer ni con qué.", render: () => <MiniPanel><MiniTitle>Editar</MiniTitle><MiniText>Completa los campos.</MiniText><MiniFooter><Button size="sm">Aceptar</Button></MiniFooter></MiniPanel> },
      good: { note: "Verbo y objeto en el título; el botón repite el verbo.", render: () => <MiniPanel><MiniTitle>Renombrar el servicio</MiniTitle><MiniText>El nombre nuevo se ve en la agenda y en la reserva online.</MiniText><MiniFooter><Button size="sm" variant="outline">Cancelar</Button><Button size="sm">Guardar</Button></MiniFooter></MiniPanel> },
    },
    {
      title: "Corto, o no es un diálogo",
      bad: { note: "Un formulario largo en un modal obliga a desplazarse dentro de una caja.", render: () => <MiniPanel><MiniTitle>Nuevo cliente</MiniTitle>{["Nombre", "Celular", "Correo", "Cumpleaños", "Barbero", "Notas"].map((field) => <span key={field} className="h-7 rounded-md border border-border bg-background px-2 text-xs leading-7 text-text-muted">{field}</span>)}</MiniPanel> },
      good: { note: "Uno o dos campos en el diálogo; lo largo va a un drawer o a su pantalla.", render: () => <MiniPanel><MiniTitle>Nuevo cliente</MiniTitle><span className="h-7 rounded-md border border-border bg-background px-2 text-xs leading-7 text-text-muted">Nombre</span><span className="h-7 rounded-md border border-border bg-background px-2 text-xs leading-7 text-text-muted">Celular</span><MiniFooter><Button size="sm">Crear</Button></MiniFooter></MiniPanel> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-dialog` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }, { date: "23 dic 2026", title: "El velo ya no se come el siguiente toque", body: "Al cerrar, el velo tarda un poco más que el panel en irse. Mientras se va, lo que tocas llega a la pantalla." }, { date: "22 dic 2026", title: "Llega `compactAs`", body: "Bajo 1024 px un diálogo hecho a mano puede ser hoja o pantalla entera." }],
};

/* ── AlertDialog ───────────────────────────────────────────────────────────────────────── */

function CancelAppointment() {
  const [cancelled, setCancelled] = React.useState(false);
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-text-primary">Andrés Gómez</span>
        <span className="text-xs tabular-nums text-text-muted">Hoy · 10:30 · Corte y barba</span>
      </span>
      {cancelled ? (
        <span className="dos-rise flex items-center gap-2">
          <Badge variant="negative">Cancelada</Badge>
          <Button variant="ghost" size="xs" onClick={() => setCancelled(false)}>Deshacer</Button>
        </span>
      ) : (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm">Cancelar cita</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Cancelar la cita de Andrés?</AlertDialogTitle>
              <AlertDialogDescription>Hoy a las 10:30 con Mateo. Le llega un SMS y el hueco queda libre en la agenda.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Mantener la cita</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => setCancelled(true)}>Cancelar la cita</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}

export const alertDialogVisual: DocVisual = {
  history: [{ date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-dialog` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }],
  ...alertDialogExtras,
  inAction: {
    lead: "Antes de algo que avisa a otra persona o no se deshace solo: cancelar una cita confirmada.",
    hint: "Toca «Cancelar cita»",
    render: () => <CancelAppointment />,
  },
  rules: [
    {
      title: "Los botones dicen qué pasa",
      bad: { note: "«Sí / No» obliga a releer la pregunta para saber qué botón hace qué.", render: () => <MiniPanel><MiniTitle>¿Estás seguro?</MiniTitle><MiniText>Esta acción no se puede deshacer.</MiniText><MiniFooter><Button size="sm" variant="outline">No</Button><Button size="sm">Sí</Button></MiniFooter></MiniPanel> },
      good: { note: "Cada botón nombra su resultado; el que destruye va en rojo.", render: () => <MiniPanel><MiniTitle>¿Cancelar la cita de Andrés?</MiniTitle><MiniText>Hoy a las 10:30. Le llega un SMS.</MiniText><MiniFooter><Button size="sm" variant="outline">Mantener</Button><Button size="sm" variant="destructive">Cancelar la cita</Button></MiniFooter></MiniPanel> },
    },
    {
      title: "Solo para lo que pesa",
      bad: { note: "Confirmar cada cosa pequeña enseña a aceptar sin leer.", render: () => <MiniPanel><MiniTitle>¿Marcar como atendido?</MiniTitle><MiniFooter><Button size="sm" variant="outline">Cancelar</Button><Button size="sm">Confirmar</Button></MiniFooter></MiniPanel> },
      good: { note: "Lo que se deshace se hace directo y ofrece «Deshacer».", render: () => <MiniRow name="Carlos Rojas" time="09:00"><span className="flex items-center gap-2"><Badge variant="positive">Atendido</Badge><Button variant="ghost" size="xs">Deshacer</Button></span></MiniRow> },
    },
  ],
};

/* ── Sheet ─────────────────────────────────────────────────────────────────────────────── */

const VISITS = [
  { date: "2 dic", service: "Corte y barba", barber: "Mateo", amount: "$45.000" },
  { date: "4 nov", service: "Corte clásico", barber: "Mateo", amount: "$30.000" },
  { date: "7 oct", service: "Corte y barba", barber: "Daniela", amount: "$45.000" },
] as const;

function ClientSheet() {
  return (
    <div className="w-full max-w-sm">
      <MiniRow name="Carlos Rojas" time="Cliente frecuente · cada 4 semanas">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">Abrir ficha</Button>
          </SheetTrigger>
          <SheetContent side="right" className="sm:max-w-sm">
            <SheetHeader>
              <SheetTitle>Carlos Rojas</SheetTitle>
              <SheetDescription>Viene cada 4 semanas, casi siempre con Mateo. Le toca volver la semana que viene.</SheetDescription>
            </SheetHeader>
            <ul className="flex flex-col divide-y divide-border/60 px-4">
              {VISITS.map((visit) => (
                <li key={visit.date} className="flex items-center justify-between gap-3 py-3">
                  <span className="flex flex-col">
                    <span className="text-sm font-medium text-text-primary">{visit.service}</span>
                    <span className="text-xs text-text-muted">{visit.date} · {visit.barber}</span>
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-text-primary">{visit.amount}</span>
                </li>
              ))}
            </ul>
            <SheetFooter>
              <Button>
                <ThemaIcon name="calendarAdd" />
                Agendar su próxima cita
              </Button>
              <SheetClose asChild>
                <Button variant="outline">Cerrar</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </MiniRow>
    </div>
  );
}

/** Un cajón pintado quieto, pegado al borde de una pantalla en miniatura. */
function MiniSheetFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-[170px] w-[280px] overflow-hidden rounded-2xl border border-border/60 bg-surface">
      <div className="flex flex-1 flex-col gap-2 p-3 opacity-60">
        {[0, 1, 2, 3].map((row) => <span key={row} className="h-5 rounded-md bg-muted" />)}
      </div>
      <div className="flex w-[150px] flex-col gap-2 border-l border-border/60 bg-popover p-3 shadow-drawer">{children}</div>
    </div>
  );
}

export const sheetVisual: DocVisual = {
  ...sheetExtras,
  inAction: {
    lead: "Consultar sin perder el sitio: la ficha del cliente se abre al lado y la lista sigue detrás.",
    hint: "Toca «Abrir ficha»",
    render: () => <ClientSheet />,
  },
  rules: [
    {
      title: "Un cajón a la vez",
      bad: { note: "Un cajón que abre otro encima: nadie sabe a cuál vuelve al cerrar.", render: () => <div className="relative h-[170px] w-[280px] overflow-hidden rounded-2xl border border-border/60 bg-surface"><div className="absolute inset-y-0 right-0 w-[160px] border-l border-border/60 bg-popover p-3 shadow-drawer"><MiniTitle>Carlos Rojas</MiniTitle></div><div className="absolute inset-y-0 right-0 w-[120px] border-l border-border/60 bg-popover p-3 shadow-drawer"><MiniTitle>Editar visita</MiniTitle></div></div> },
      good: { note: "Lo siguiente se abre como página dentro del mismo cajón, con «Atrás».", render: () => <MiniSheetFrame><span className="flex items-center gap-1 text-xs text-text-muted"><ThemaIcon name="chevronLeft" className="size-3.5" />Carlos Rojas</span><MiniTitle>Editar visita</MiniTitle><span className="h-6 rounded-md border border-border bg-background" /><span className="mt-auto"><Button size="xs" className="w-full">Guardar</Button></span></MiniSheetFrame> },
    },
    {
      title: "Un solo botón principal, abajo",
      bad: { note: "Tres botones del mismo peso arriba: no se sabe cuál es el paso.", render: () => <MiniSheetFrame><div className="flex flex-wrap gap-1"><Button size="xs">Cobrar</Button><Button size="xs">Mover</Button><Button size="xs">SMS</Button></div><MiniTitle>Andrés Gómez</MiniTitle></MiniSheetFrame> },
      good: { note: "La acción siguiente, sola y abajo; lo demás, en el menú «Más».", render: () => <MiniSheetFrame><MiniTitle>Andrés Gómez</MiniTitle><MiniText>10:30 · Corte y barba</MiniText><span className="mt-auto flex gap-1"><Button size="xs" className="flex-1">Cobrar</Button><Button size="icon-xs" variant="outline" aria-label="Más"><ThemaIcon name="more" /></Button></span></MiniSheetFrame> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-dialog` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }, { date: "23 dic 2026", title: "El velo ya no se come el siguiente toque", body: "Al cerrar, el velo tarda un poco más que el panel en irse. Mientras se va, lo que tocas llega a la pantalla." }, { date: "22 dic 2026", title: "Nunca una hoja sobre otra", body: "Bajo 1024 px el segundo paso reemplaza al primero y trae «Volver». La cabecera entera se arrastra para cerrar." }],
};

/* ── Popover ───────────────────────────────────────────────────────────────────────────── */

const DURATIONS = [30, 45, 60, 90] as const;

function DurationPopover() {
  const [minutes, setMinutes] = React.useState<number>(45);
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-text-primary">Corte y barba</span>
        <span key={minutes} className="dos-rise text-xs tabular-nums text-text-muted">{minutes} min · $45.000</span>
      </span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">
            <ThemaIcon name="clock" />
            {minutes} min
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-64">
          <PopoverHeader>
            <PopoverTitle>Duración</PopoverTitle>
            <PopoverDescription>Cuánto bloquea en la agenda.</PopoverDescription>
          </PopoverHeader>
          <div role="radiogroup" aria-label="Duración" className="mt-3 grid grid-cols-4 gap-1.5">
            {DURATIONS.map((value) => (
              <Button
                key={value}
                role="radio"
                aria-checked={minutes === value}
                size="sm"
                variant={minutes === value ? "default" : "outline"}
                onClick={() => {
                  setMinutes(value);
                  setOpen(false);
                }}
              >
                {value}
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export const popoverVisual: DocVisual = {
  ...popoverExtras,
  inAction: {
    lead: "Un ajuste pequeño junto a lo que cambia: la duración de un servicio, sin abrir un formulario.",
    hint: "Toca la duración",
    render: () => <DurationPopover />,
  },
  rules: [
    {
      title: "Ajustes pequeños, no formularios",
      bad: { note: "Un formulario entero en un popover se corta en pantallas bajas y se cierra al tocar fuera.", render: () => <MiniPanel className="w-[220px]"><MiniTitle>Nuevo servicio</MiniTitle>{["Nombre", "Precio", "Duración", "Categoría", "Descripción"].map((field) => <span key={field} className="h-6 rounded-md border border-border bg-background px-2 text-[11px] leading-6 text-text-muted">{field}</span>)}</MiniPanel> },
      good: { note: "Una decisión, dos como mucho; el formulario va a un drawer.", render: () => <MiniPanel className="w-[220px]"><MiniTitle>Duración</MiniTitle><div className="grid grid-cols-4 gap-1">{DURATIONS.map((value) => <Button key={value} size="xs" variant={value === 45 ? "default" : "outline"}>{value}</Button>)}</div></MiniPanel> },
    },
    {
      title: "Sale de lo que lo abre",
      bad: { note: "Un panel lejos del botón: no se ve qué lo abrió ni qué cambia.", render: () => <div className="flex w-[260px] flex-col items-start gap-6"><MiniPanel className="w-[150px] self-end"><MiniTitle>Duración</MiniTitle></MiniPanel><Button size="sm" variant="outline"><ThemaIcon name="clock" />45 min</Button></div> },
      good: { note: "Pegado al disparador y alineado con él.", render: () => <div className="flex w-[260px] flex-col items-end gap-1"><Button size="sm" variant="outline"><ThemaIcon name="clock" />45 min</Button><MiniPanel className="w-[150px]"><MiniTitle>Duración</MiniTitle></MiniPanel></div> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-popover` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }, { date: "22 dic 2026", title: "Bajo 1024 px se abre como hoja", body: "Con título, cierre y todo el ancho. `anchored` lo deja como globo." }],
};

/* ── HoverCard ─────────────────────────────────────────────────────────────────────────── */

function BarberMention() {
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 text-sm leading-relaxed text-text-secondary shadow-premium">
      Andrés reservó corte y barba con{" "}
      <HoverCard openDelay={150} closeDelay={100}>
        <HoverCardTrigger asChild>
          <a href="#equipo-mateo" onClick={(event) => event.preventDefault()} className="font-semibold text-text-primary underline decoration-dotted underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Mateo Ruiz
          </a>
        </HoverCardTrigger>
        <HoverCardContent className="w-64">
          <div className="flex gap-3">
            <Avatar size="lg">
              <AvatarImage src={TEAM_PHOTOS["team-04"]} alt="Mateo Ruiz" />
              <AvatarFallback>MR</AvatarFallback>
            </Avatar>
            <span className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-text-primary">Mateo Ruiz</span>
              <span className="text-xs text-text-muted">Barbero · Sede Chapinero</span>
              <span className="text-xs text-text-secondary">Hoy: 9 de 11 citas · libre a las 16:00</span>
            </span>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      para mañana a las 10:30.
    </div>
  );
}

export const hoverCardVisual: DocVisual = {
  history: [{ date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-popover` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }],
  ...hoverCardExtras,
  inAction: {
    lead: "Un vistazo sin salir del texto: quién es el barbero y cómo va su día.",
    hint: "Pasa el cursor o enfoca el nombre con Tab",
    render: () => <BarberMention />,
  },
  rules: [
    {
      title: "Solo un adelanto; nada que tocar",
      bad: { note: "Botones dentro de algo que se cierra al mover el ratón, y que en el celular no aparece.", render: () => <MiniPanel className="w-[220px]"><MiniTitle>Mateo Ruiz</MiniTitle><MiniText>Barbero · Chapinero</MiniText><div className="flex gap-1"><Button size="xs">Agendar</Button><Button size="xs" variant="outline">Editar</Button></div></MiniPanel> },
      good: { note: "Lectura de paso; las acciones, en su ficha, a un toque del nombre.", render: () => <MiniPanel className="w-[220px]"><MiniTitle>Mateo Ruiz</MiniTitle><MiniText>Barbero · Chapinero</MiniText><MiniText>Hoy: 9 de 11 citas</MiniText></MiniPanel> },
    },
  ],
};

/* ── DropdownMenu ──────────────────────────────────────────────────────────────────────── */

function AppointmentMenu() {
  const [last, setLast] = React.useState<string | null>(null);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <MiniRow name="Julián Mora" time="Hoy · 11:15 · Corte clásico">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Acciones de la cita">
              <ThemaIcon name="more" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Cita de Julián</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => setLast("Recordatorio enviado por SMS")}>
              <ThemaIcon name="send" />
              Enviar recordatorio
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setLast("Abriste «Reagendar»")}>
              <ThemaIcon name="calendarAdd" />
              Reagendar
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setLast("Enlace copiado")}>
              <ThemaIcon name="copy" />
              Copiar enlace de pago
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setLast("Marcada como «No vino»")}>
              <ThemaIcon name="close" />
              No vino
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </MiniRow>
      <p aria-live="polite" className="min-h-5 px-1 text-xs text-text-muted">
        {last && <span key={last} className="dos-rise inline-block">{last}</span>}
      </p>
    </div>
  );
}

export const dropdownMenuVisual: DocVisual = {
  ...dropdownMenuExtras,
  inAction: {
    lead: "Las acciones secundarias de una cita, guardadas en «Más» para que la fila respire.",
    hint: "Toca los tres puntos (las flechas recorren el menú)",
    render: () => <AppointmentMenu />,
  },
  rules: [
    {
      title: "Lo que destruye va al final, aparte",
      bad: { note: "«Borrar» entre las acciones normales se toca sin querer.", render: () => <MiniMenu><MiniItem icon="send" label="Enviar recordatorio" /><MiniItem icon="close" label="Borrar cita" tone="destructive" /><MiniItem icon="calendarAdd" label="Reagendar" /><MiniItem icon="copy" label="Copiar enlace" /></MiniMenu> },
      good: { note: "Separado por una línea, en rojo y el último.", render: () => <MiniMenu><MiniItem icon="send" label="Enviar recordatorio" /><MiniItem icon="calendarAdd" label="Reagendar" /><MiniItem icon="copy" label="Copiar enlace" /><MiniSeparator /><MiniItem icon="close" label="Eliminar cita" tone="destructive" /></MiniMenu> },
    },
    {
      title: "La acción principal no se esconde",
      bad: { note: "Cobrar, lo que se hace siempre, queda detrás de tres puntos.", render: () => <MiniRow name="Andrés Gómez" time="10:30"><Button variant="ghost" size="icon-sm" aria-label="Más"><ThemaIcon name="more" /></Button></MiniRow> },
      good: { note: "La principal a la vista; el menú, para lo de vez en cuando.", render: () => <MiniRow name="Andrés Gómez" time="10:30"><span className="flex items-center gap-1"><Button size="sm">Cobrar</Button><Button variant="ghost" size="icon-sm" aria-label="Más"><ThemaIcon name="more" /></Button></span></MiniRow> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-popover` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }, { date: "22 dic 2026", title: "Bajo 1024 px es la hoja de acciones", body: "Filas de 48 px y «Cancelar», como en la app." }],
};

/* ── ContextMenu ───────────────────────────────────────────────────────────────────────── */

function AgendaSlot() {
  const [note, setNote] = React.useState<string | null>(null);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div tabIndex={0} className="flex flex-col gap-1 rounded-2xl border border-dashed border-border bg-surface p-4 shadow-premium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="text-xs tabular-nums text-text-muted">Mateo · 16:00 – 16:45</span>
            <span className="text-sm font-medium text-text-primary">Hueco libre</span>
            <span className="text-xs text-text-muted">Clic derecho (o mantén pulsado) para atajos</span>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-56">
          <ContextMenuItem onSelect={() => setNote("Nueva cita a las 16:00 con Mateo")}>
            <ThemaIcon name="calendarAdd" />
            Nueva cita aquí
            <ContextMenuShortcut>N</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onSelect={() => setNote("Hueco ofrecido a la lista de espera")}>
            <ThemaIcon name="queue" />
            Ofrecer a la lista de espera
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onSelect={() => setNote("Bloqueado: descanso de Mateo")}>
            <ThemaIcon name="lock" />
            Bloquear el hueco
            <ContextMenuShortcut>B</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p aria-live="polite" className="min-h-5 px-1 text-xs text-text-muted">
        {note && <span key={note} className="dos-rise inline-block">{note}</span>}
      </p>
    </div>
  );
}

export const contextMenuVisual: DocVisual = {
  history: [{ date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-popover` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }],
  ...contextMenuExtras,
  inAction: {
    lead: "Atajos sobre la agenda para quien la usa todo el día: clic derecho en un hueco libre.",
    hint: "Clic derecho en el hueco (o Mayús+F10 con el foco)",
    render: () => <AgendaSlot />,
  },
  rules: [
    {
      title: "Es un atajo; no el único camino",
      bad: { note: "Si «Nueva cita» solo está en el clic derecho, en el celular no existe.", render: () => <div className="flex w-[260px] flex-col gap-2"><span className="rounded-2xl border border-dashed border-border bg-surface p-3 text-sm text-text-muted">Hueco libre · 16:00</span><MiniMenu><MiniItem icon="calendarAdd" label="Nueva cita aquí" tone="active" /></MiniMenu></div> },
      good: { note: "La misma acción también está a la vista, con su botón.", render: () => <div className="flex w-[260px] items-center justify-between rounded-2xl border border-dashed border-border bg-surface p-3"><span className="text-sm text-text-muted">Hueco libre · 16:00</span><Button size="xs" variant="outline"><ThemaIcon name="plus" />Cita</Button></div> },
    },
    {
      title: "Pocas opciones, sobre lo que se tocó",
      bad: { note: "El menú del navegador entero repetido: lo útil se pierde.", render: () => <MiniMenu>{["Atrás", "Recargar", "Copiar", "Pegar", "Imprimir", "Inspeccionar", "Nueva cita"].map((label) => <MiniItem key={label} label={label} />)}</MiniMenu> },
      good: { note: "Tres o cuatro acciones de ese hueco, con sus teclas.", render: () => <MiniMenu><MiniItem icon="calendarAdd" label="Nueva cita" shortcut="N" /><MiniItem icon="queue" label="Lista de espera" /><MiniSeparator /><MiniItem icon="lock" label="Bloquear" shortcut="B" /></MiniMenu> },
    },
  ],
};

/* ── Command ───────────────────────────────────────────────────────────────────────────── */

const CLIENTS = ["Carlos Rojas", "Andrés Gómez", "Julián Mora", "Felipe Díaz"] as const;

function CommandPalette() {
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<string | null>(null);
  const run = (label: string) => {
    setPicked(label);
    setOpen(false);
  };
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-2">
      <Button variant="outline" className="w-full justify-between text-text-muted" onClick={() => setOpen(true)}>
        <span className="flex items-center gap-2">
          <ThemaIcon name="search" />
          Buscar cliente o acción
        </span>
        <kbd className="rounded-md border border-border bg-muted px-1.5 text-[11px] font-medium tracking-widest">⌘K</kbd>
      </Button>
      <p aria-live="polite" className="min-h-5 px-1 text-xs text-text-muted">
        {picked && <span key={picked} className="dos-rise inline-block">Elegiste: {picked}</span>}
      </p>
      <CommandDialog open={open} onOpenChange={setOpen} title="Buscar" description="Clientes y acciones de la barbería">
        <CommandInput placeholder="Escribe un nombre o una acción…" />
        <CommandList>
          <CommandEmpty>Nada con ese nombre. Prueba con el celular.</CommandEmpty>
          <CommandGroup heading="Acciones">
            <CommandItem onSelect={() => run("Nueva cita")}>
              <ThemaIcon name="calendarAdd" />
              Nueva cita
              <CommandShortcut>N</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run("Cobrar")}>
              <ThemaIcon name="cashRegister" />
              Cobrar
              <CommandShortcut>C</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Clientes">
            {CLIENTS.map((client) => (
              <CommandItem key={client} onSelect={() => run(client)}>
                <ThemaIcon name="users" />
                {client}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}

function MiniCommand({ query, children }: { query: string; children: React.ReactNode }) {
  return (
    <div className="flex w-[240px] flex-col gap-1 rounded-xl bg-popover p-1 shadow-premium ring-1 ring-foreground/10">
      <span className="flex h-8 items-center gap-2 rounded-lg bg-muted px-2 text-sm text-text-primary">
        <ThemaIcon name="search" className="size-4 opacity-50" />
        {query}
      </span>
      {children}
    </div>
  );
}

export const commandVisual: DocVisual = {
  ...commandExtras,
  inAction: {
    lead: "Ir a cualquier sitio escribiendo: un cliente o una acción, sin tocar el ratón.",
    hint: "Toca el buscador, escribe y elige con Enter",
    render: () => <CommandPalette />,
  },
  rules: [
    {
      title: "Agrupa por tipo de resultado",
      bad: { note: "Clientes y acciones revueltos: «Cobrar» se pierde entre nombres.", render: () => <MiniCommand query="c"><MiniItem label="Carlos Rojas" tone="active" /><MiniItem label="Cobrar" /><MiniItem label="Felipe Díaz" /><MiniItem label="Configuración" /></MiniCommand> },
      good: { note: "Acciones primero, luego personas; cada grupo con su nombre.", render: () => <MiniCommand query="c"><span className="px-2 pt-1 text-[11px] font-medium text-text-muted">Acciones</span><MiniItem icon="cashRegister" label="Cobrar" shortcut="C" tone="active" /><span className="px-2 pt-1 text-[11px] font-medium text-text-muted">Clientes</span><MiniItem icon="users" label="Carlos Rojas" /></MiniCommand> },
    },
    {
      title: "El vacío dice qué probar",
      bad: { note: "«Sin resultados» deja a la persona sin salida.", render: () => <MiniCommand query="3001234"><span className="px-2 py-4 text-center text-sm text-text-muted">Sin resultados</span></MiniCommand> },
      good: { note: "Propone otro camino o crear lo que no está.", render: () => <MiniCommand query="3001234"><span className="px-2 pt-2 text-center text-xs text-text-muted">Nadie con ese celular.</span><MiniItem icon="userAdd" label="Crear cliente 3001234…" tone="active" /></MiniCommand> },
    },
  ],
  history: [{ date: "22 dic 2026", title: "El buscador ocupa la pantalla en el teléfono", body: "Con el teclado abierto, una ventana flotante no cabía." }],
};
