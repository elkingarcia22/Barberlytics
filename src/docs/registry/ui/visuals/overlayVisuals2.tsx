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
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut } from "@/components/ui/command";
import { ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@/components/ui/context-menu";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Spinner } from "@/components/feedback/Spinner";
import { SERVICE_PHOTOS, TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { AnatomyPin, MOLD_HISTORY } from "./displayVisuals";

/**
 * La segunda mitad de las fichas de los overlays: tipos con su disparador (el overlay de verdad
 * se abre al tocarlo), anatomía pintada quieta con sus partes, estados, teclado, lista de
 * accesibilidad e historial. `overlayVisuals.tsx` las suma a cada visual con `...`.
 */

type IconName = React.ComponentProps<typeof ThemaIcon>["name"];

/* ── Dibujos quietos (sin portal ni velo) ──────────────────────────────────────────────── */

function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("relative flex w-[260px] flex-col gap-3 rounded-xl bg-popover p-4 text-sm text-popover-foreground shadow-premium ring-1 ring-foreground/10", className)}>{children}</div>;
}

function Line({ icon, label, shortcut, tone }: { icon?: IconName; label: string; shortcut?: string; tone?: "destructive" | "active" | "disabled" }) {
  return (
    <span className={cn("flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm", tone === "destructive" && "text-destructive", tone === "active" && "bg-accent text-accent-foreground", tone === "disabled" && "text-text-primary opacity-50", !tone && "text-text-primary")}>
      {icon && <ThemaIcon name={icon} className="size-4" />}
      <span className="flex-1">{label}</span>
      {shortcut && <span className="text-xs tracking-widest text-text-muted">{shortcut}</span>}
    </span>
  );
}

function Menu({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("relative flex w-[210px] flex-col gap-0.5 rounded-xl bg-popover p-1 shadow-premium ring-1 ring-foreground/10", className)}>{children}</div>;
}

const Rule = () => <span className="-mx-1 my-1 h-px bg-border" />;

/* ── Dialog ────────────────────────────────────────────────────────────────────────────── */

function DialogType({ label, title, description, children, footer, showCloseButton }: { label: string; title: string; description: string; children?: React.ReactNode; footer?: React.ReactNode; showCloseButton?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">{label}</Button>
      </DialogTrigger>
      <DialogContent showCloseButton={showCloseButton}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}

const DIALOG_ANATOMY = (
  <Panel className="w-[280px]">
    <span className="absolute right-3 top-3 text-text-muted"><ThemaIcon name="close" className="size-4" /></span>
    <p className="pr-6 text-sm font-semibold text-text-primary">Renombrar el servicio</p>
    <p className="-mt-2 text-xs leading-relaxed text-text-secondary">El nombre nuevo se ve en la agenda y en la reserva online.</p>
    <span className="h-8 rounded-md border border-border bg-background px-2 text-xs leading-8 text-text-primary">Corte clásico</span>
    <span className="flex justify-end gap-2"><Button size="sm" variant="outline" tabIndex={-1}>Cancelar</Button><Button size="sm" tabIndex={-1}>Guardar</Button></span>
    <AnatomyPin n={1} className="-left-2.5 top-3" />
    <AnatomyPin n={2} className="-left-2.5 top-[52px]" />
    <AnatomyPin n={3} className="-left-2.5 top-[92px]" />
    <AnatomyPin n={4} className="-left-2.5 bottom-5" />
    <AnatomyPin n={5} className="-right-2.5 -top-2.5" />
  </Panel>
);

export const dialogExtras: DocVisual = {
  variants: {
    lead: "Una caja centrada sobre un velo. Toca uno: se abre el de verdad.",
    items: [
      { id: "form", label: "Tarea corta", note: "Uno o dos campos y el verbo en el botón.", code: "<DialogContent><DialogHeader>…</DialogHeader><Input /><DialogFooter>…</DialogFooter></DialogContent>", render: () => <DialogType label="Renombrar" title="Renombrar el servicio" description="El nombre nuevo se ve en la agenda y en la reserva online." footer={<><DialogClose asChild><Button variant="outline">Cancelar</Button></DialogClose><DialogClose asChild><Button>Guardar</Button></DialogClose></>}><span className="h-9 rounded-md border border-border bg-background px-3 text-sm leading-9 text-text-primary">Corte clásico</span></DialogType> },
      { id: "info", label: "Informativo", note: "Solo leer: un botón para cerrar.", code: "<DialogFooter><DialogClose asChild><Button>Entendido</Button></DialogClose></DialogFooter>", render: () => <DialogType label="Cómo se calcula" title="Cómo se calcula la comisión" description="El 40 % de cada servicio cobrado, sin contar la propina, que es toda del barbero." footer={<DialogClose asChild><Button>Entendido</Button></DialogClose>} /> },
      { id: "no-x", label: "Sin aspa", note: "showCloseButton={false} cuando el pie ya ofrece salir.", code: "<DialogContent showCloseButton={false}>", render: () => <DialogType label="Sin aspa" title="Cerrar la caja de hoy" description="Se guarda el cuadre con $1.240.000 en efectivo." showCloseButton={false} footer={<><DialogClose asChild><Button variant="outline">Seguir abierta</Button></DialogClose><DialogClose asChild><Button>Cerrar la caja</Button></DialogClose></>} /> },
    ],
  },
  anatomy: {
    lead: "Cabecera, cuerpo y pie dentro de una caja centrada; el aspa arriba a la derecha.",
    render: () => DIALOG_ANATOMY,
    marks: [
      "DialogTitle: la tarea, con verbo y objeto. Es el nombre del diálogo para el lector.",
      "DialogDescription: qué pasa al terminar; se anuncia junto al título.",
      "El cuerpo: uno o dos campos, nada más.",
      "DialogFooter: cancelar y el verbo principal, a la derecha.",
      "El aspa (showCloseButton): otra salida, además de Esc.",
    ],
  },
  states: {
    lead: "Lo que pasa dentro mientras se usa. Se recorren solos.",
    items: [
      { id: "dialog-ready", label: "Listo", note: "El botón principal se puede tocar.", render: () => <Panel><p className="text-sm font-semibold text-text-primary">Renombrar el servicio</p><span className="h-8 rounded-md border border-border bg-background px-2 text-xs leading-8 text-text-primary">Corte clásico</span><span className="flex justify-end gap-2"><Button size="sm" variant="outline">Cancelar</Button><Button size="sm">Guardar</Button></span></Panel> },
      { id: "dialog-invalid", label: "Campo vacío", note: "Guardar se apaga y el campo dice qué falta.", render: () => <Panel><p className="text-sm font-semibold text-text-primary">Renombrar el servicio</p><span className="h-8 rounded-md border border-destructive bg-background px-2 text-xs leading-8 text-text-muted">Nombre</span><span className="-mt-2 text-xs text-destructive-text">Escribe un nombre.</span><span className="flex justify-end gap-2"><Button size="sm" variant="outline">Cancelar</Button><Button size="sm" disabled>Guardar</Button></span></Panel> },
      { id: "dialog-saving", label: "Guardando", note: "El spinner vive en el botón; no se cierra a medias.", render: () => <Panel><p className="text-sm font-semibold text-text-primary">Renombrar el servicio</p><span className="h-8 rounded-md border border-border bg-background px-2 text-xs leading-8 text-text-primary">Corte premium</span><span className="flex justify-end gap-2"><Button size="sm" variant="outline" disabled>Cancelar</Button><Button size="sm" disabled><Spinner size="sm" tone="inverse" />Guardando…</Button></span></Panel> },
    ],
  },
  keyboard: [
    { key: "Tab / Shift + Tab", does: "recorre lo de dentro; el foco no sale del diálogo" },
    { key: "Esc", does: "cierra y devuelve el foco al botón que lo abrió" },
    { key: "Enter", does: "en un formulario, envía (el botón es type=\"submit\")" },
  ],
  checks: [
    { id: "title", title: "Siempre con DialogTitle", detail: "Es el nombre accesible; si no se ve, va con sr-only, nunca se omite.", code: "<DialogTitle>Renombrar el servicio</DialogTitle>" },
    { id: "focus", title: "El foco entra al primer campo", detail: "autoFocus en el campo que se va a escribir; al cerrar vuelve al disparador.", code: "<Input autoFocus />" },
    { id: "verb", title: "El botón repite el verbo", detail: "«Guardar», «Crear»; no «Aceptar».", code: "<Button>Guardar</Button>" },
    { id: "short", title: "Corto, o no es un diálogo", detail: "Formularios largos van a un drawer o a su pantalla.", code: "<Sheet>" },
    { id: "submit", title: "Un form de verdad", detail: "Enter envía; el botón principal es type=\"submit\" y se apaga si falta algo.", code: '<Button type="submit" disabled={!draft.trim()}>' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "7 oct 2026", title: "Se abre dentro del dispositivo", body: "En la reserva, la ventana vive dentro del marco del celular o la tablet." },
    { date: "29 sep 2026", title: "Overlays del marco", body: "El velo y la caja se ajustan al marco de la app." },
    { date: "20 sep 2026", title: "Nace Dialog", body: "Caja modal de Radix con cabecera, pie y aspa." },
  ],
};

/* ── AlertDialog ───────────────────────────────────────────────────────────────────────── */

function AlertType({ label, size, media, title, description, cancel, action, destructive }: { label: string; size?: "default" | "sm"; media?: IconName; title: string; description: string; cancel: string; action: string; destructive?: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent size={size}>
        <AlertDialogHeader>
          {media && <AlertDialogMedia><ThemaIcon name={media} /></AlertDialogMedia>}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancel}</AlertDialogCancel>
          <AlertDialogAction variant={destructive ? "destructive" : "default"}>{action}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export const alertDialogExtras: DocVisual = {
  variants: {
    lead: "Una pregunta que no se cierra tocando fuera. Toca uno: se abre el de verdad.",
    items: [
      { id: "destructive", label: "Destructivo", note: "Lo que no se deshace: el botón va en rojo.", code: '<AlertDialogAction variant="destructive">Cancelar la cita</AlertDialogAction>', render: () => <AlertType label="Cancelar cita" title="¿Cancelar la cita de Andrés?" description="Hoy a las 10:30 con Mateo. Le llega un SMS y el hueco queda libre." cancel="Mantener la cita" action="Cancelar la cita" destructive /> },
      { id: "confirm", label: "Confirmación", note: "Algo que avisa a otros, sin destruir nada.", code: "<AlertDialogAction>Enviar a 42 clientes</AlertDialogAction>", render: () => <AlertType label="Enviar campaña" title="¿Enviar la campaña a 42 clientes?" description="Les llega un SMS hoy a las 18:00 con el 15 % en barba." cancel="Revisar antes" action="Enviar a 42 clientes" /> },
      { id: "media", label: "Con icono", note: "AlertDialogMedia pone el icono del tema encima del título.", code: '<AlertDialogMedia><ThemaIcon name="warning" /></AlertDialogMedia>', render: () => <AlertType label="Borrar servicio" media="warning" title="¿Borrar «Barba premium»?" description="Tiene 3 citas futuras: se quedan con el servicio, pero ya no se reserva." cancel="Conservar" action="Borrar el servicio" destructive /> },
      { id: "sm", label: "Pequeño", note: "size=\"sm\": dos botones del mismo ancho, para el celular.", code: '<AlertDialogContent size="sm">', render: () => <AlertType label="Salir sin guardar" size="sm" title="¿Salir sin guardar?" description="Se pierden los cambios del horario." cancel="Seguir" action="Salir" /> },
    ],
  },
  anatomy: {
    lead: "Como un diálogo, pero sin aspa: solo se sale eligiendo.",
    render: () => (
      <Panel className="w-[280px] gap-2">
        <span className="flex size-9 items-center justify-center rounded-md bg-muted"><ThemaIcon name="warning" className="size-5" /></span>
        <p className="text-sm font-semibold text-text-primary">¿Cancelar la cita de Andrés?</p>
        <p className="text-xs leading-relaxed text-text-secondary">Hoy a las 10:30. Le llega un SMS.</p>
        <span className="-mx-4 -mb-4 mt-2 flex justify-end gap-2 rounded-b-xl border-t border-border bg-muted/40 p-3"><Button size="sm" variant="outline" tabIndex={-1}>Mantener</Button><Button size="sm" variant="destructive" tabIndex={-1}>Cancelar la cita</Button></span>
        <AnatomyPin n={1} className="-left-2.5 top-5" />
        <AnatomyPin n={2} className="-left-2.5 top-[62px]" />
        <AnatomyPin n={3} className="bottom-2 left-[46%]" />
        <AnatomyPin n={4} className="-right-2.5 bottom-6" />
      </Panel>
    ),
    marks: [
      "AlertDialogMedia, opcional: el icono que da el tono.",
      "AlertDialogTitle: la pregunta con el nombre de lo que se toca.",
      "AlertDialogCancel: la salida segura; recibe el foco al abrir.",
      "AlertDialogAction: nombra el resultado; en rojo si destruye.",
    ],
  },
  keyboard: [
    { key: "Tab / Shift + Tab", does: "pasa entre los dos botones; el foco no sale" },
    { key: "Enter / Espacio", does: "elige el botón con el foco (al abrir, el de cancelar)" },
    { key: "Esc", does: "equivale a cancelar" },
  ],
  checks: [
    { id: "buttons", title: "Los botones dicen qué pasa", detail: "«Cancelar la cita» y «Mantener la cita»; nunca «Sí / No».", code: "<AlertDialogAction>Cancelar la cita</AlertDialogAction>" },
    { id: "safe-focus", title: "El foco empieza en lo seguro", detail: "Radix enfoca AlertDialogCancel: un Enter sin leer no destruye.", code: "<AlertDialogCancel>" },
    { id: "name", title: "Nombra lo que se toca", detail: "Quién, cuándo y qué pasa después, en el título y la descripción.", code: "¿Cancelar la cita de Andrés?" },
    { id: "weight", title: "Solo para lo que pesa", detail: "Lo que se deshace se hace directo con un toast de «Deshacer».", code: 'toast("Cita movida", { action })' },
    { id: "red", title: "Rojo solo si destruye", detail: "variant=\"destructive\" para borrar o cancelar; lo demás, primario.", code: 'variant="destructive"' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "7 oct 2026", title: "Se abre dentro del dispositivo", body: "En la reserva, la pregunta vive dentro del marco del celular o la tablet." },
    { date: "20 sep 2026", title: "Nace AlertDialog", body: "Confirmación modal sin aspa, con icono y dos tamaños." },
  ],
};

/* ── Sheet ─────────────────────────────────────────────────────────────────────────────── */

function SheetType({ side, label }: { side: "top" | "right" | "bottom" | "left"; label: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">{label}</Button>
      </SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Carlos Rojas</SheetTitle>
          <SheetDescription>Viene cada 4 semanas con Mateo. Le toca volver la semana que viene.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <Button><ThemaIcon name="calendarAdd" />Agendar</Button>
          <SheetClose asChild><Button variant="outline">Cerrar</Button></SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export const sheetExtras: DocVisual = {
  variants: {
    lead: "Un panel pegado a un borde. Toca uno: se abre el de verdad.",
    items: [
      { id: "right", label: "Derecha", note: "Lo de siempre: fichas y formularios al lado de la lista.", code: '<SheetContent side="right">', render: () => <SheetType side="right" label="Abrir ficha" /> },
      { id: "bottom", label: "Abajo", note: "En el celular: la hoja sube desde abajo.", code: '<SheetContent side="bottom">', render: () => <SheetType side="bottom" label="Hoja de abajo" /> },
      { id: "left", label: "Izquierda", note: "Navegación o filtros que acompañan al menú.", code: '<SheetContent side="left">', render: () => <SheetType side="left" label="Filtros" /> },
      { id: "top", label: "Arriba", note: "Avisos que bajan de la cabecera; casi nunca.", code: '<SheetContent side="top">', render: () => <SheetType side="top" label="Desde arriba" /> },
    ],
  },
  anatomy: {
    lead: "Cabecera, cuerpo que se desplaza y pie fijo, pegados a un borde de la pantalla.",
    render: () => (
      <div className="relative flex h-[200px] w-[300px] overflow-hidden rounded-2xl border border-border/60 bg-surface">
        <div className="flex flex-1 flex-col gap-2 p-3 opacity-60">{[0, 1, 2, 3, 4].map((row) => <span key={row} className="h-5 rounded-md bg-muted" />)}</div>
        <div className="flex w-[170px] flex-col gap-2 border-l border-border/60 bg-popover p-3 shadow-drawer">
          <p className="text-sm font-semibold text-text-primary">Carlos Rojas</p>
          <p className="text-[11px] leading-snug text-text-secondary">Cada 4 semanas · Mateo</p>
          <span className="h-5 rounded-md bg-muted" />
          <span className="h-5 rounded-md bg-muted" />
          <span className="mt-auto"><Button size="xs" className="w-full" tabIndex={-1}>Agendar</Button></span>
        </div>
        <AnatomyPin n={1} className="right-2 top-2" />
        <AnatomyPin n={2} className="right-2 top-[78px]" />
        <AnatomyPin n={3} className="bottom-2 right-2" />
        <AnatomyPin n={4} className="left-2 top-2" />
      </div>
    ),
    marks: [
      "SheetHeader: SheetTitle (el nombre del cajón) y SheetDescription.",
      "El cuerpo: lo que se consulta o se edita; se desplaza solo él.",
      "SheetFooter: la acción siguiente, sola y abajo.",
      "Lo de detrás queda a la vista bajo el velo: no se pierde el sitio.",
    ],
  },
  keyboard: [
    { key: "Tab / Shift + Tab", does: "recorre el cajón; el foco no sale" },
    { key: "Esc", does: "cierra y devuelve el foco a lo que lo abrió" },
  ],
  checks: [
    { id: "title", title: "Siempre con SheetTitle", detail: "El nombre accesible del cajón; con sr-only si no se ve.", code: "<SheetTitle>Carlos Rojas</SheetTitle>" },
    { id: "one", title: "Un cajón a la vez", detail: "Lo siguiente se abre como página dentro del mismo, con «Atrás».", code: "SidePanelShell" },
    { id: "one-primary", title: "Un solo botón principal, abajo", detail: "La acción siguiente en el pie; el resto en «Más».", code: "<SheetFooter><Button>Agendar</Button></SheetFooter>" },
    { id: "side", title: "El lado según la pantalla", detail: "Derecha en escritorio; abajo en el celular.", code: 'side={isMobile ? "bottom" : "right"}' },
    { id: "close", title: "Se puede salir", detail: "Aspa, Esc y un «Cerrar» secundario en el pie.", code: '<SheetClose asChild><Button variant="outline">Cerrar</Button></SheetClose>' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "8 dic 2026", title: "Cierre secundario y acciones en el pie", body: "Los cajones llevan su «Cerrar» y las acciones abajo." },
    { date: "7 oct 2026", title: "Se abre dentro del dispositivo", body: "En la reserva, el cajón vive dentro del marco del celular o la tablet." },
    { date: "20 sep 2026", title: "Nace Sheet", body: "Cajón de Radix por los cuatro lados, flotante y redondeado." },
  ],
};

/* ── Popover ───────────────────────────────────────────────────────────────────────────── */

function PopoverType({ label, icon, align, children }: { label: string; icon?: IconName; align?: "start" | "center" | "end"; children: React.ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">{icon && <ThemaIcon name={icon} />}{label}</Button>
      </PopoverTrigger>
      <PopoverContent align={align} className="w-64">{children}</PopoverContent>
    </Popover>
  );
}

export const popoverExtras: DocVisual = {
  variants: {
    lead: "Un panel pequeño pegado a lo que lo abre. Toca uno: se abre el de verdad.",
    items: [
      { id: "header", label: "Con cabecera", note: "PopoverTitle y PopoverDescription dicen qué se ajusta.", code: "<PopoverHeader><PopoverTitle>Duración</PopoverTitle><PopoverDescription>…</PopoverDescription></PopoverHeader>", render: () => <PopoverType label="45 min" icon="clock"><PopoverHeader><PopoverTitle>Duración</PopoverTitle><PopoverDescription>Cuánto bloquea en la agenda.</PopoverDescription></PopoverHeader><div className="mt-3 grid grid-cols-4 gap-1.5">{[30, 45, 60, 90].map((value) => <Button key={value} size="sm" variant={value === 45 ? "default" : "outline"}>{value}</Button>)}</div></PopoverType> },
      { id: "info", label: "Explicación", note: "Un dato que no cabe en la fila, con su porqué.", code: '<PopoverContent align="start">…</PopoverContent>', render: () => <PopoverType label="¿Por qué $36.000?" align="start"><p className="text-sm text-text-secondary">Corte clásico $30.000 + 20 % de recargo de festivo.</p></PopoverType> },
      { id: "end", label: "Alineado al final", note: "align=\"end\" cuando el disparador está pegado a la derecha.", code: '<PopoverContent align="end">', render: () => <PopoverType label="Sede" icon="building" align="end"><div className="flex flex-col gap-1">{["Chapinero", "Centro", "Usaquén"].map((place) => <Button key={place} variant="ghost" size="sm" className="justify-start">{place}</Button>)}</div></PopoverType> },
    ],
  },
  anatomy: {
    lead: "El disparador y, pegado a él, un panel con su cabecera y una decisión.",
    render: () => (
      <div className="relative flex flex-col items-end gap-1.5">
        <Button variant="outline" size="sm" tabIndex={-1}><ThemaIcon name="clock" />45 min</Button>
        <Panel className="w-[230px] gap-2">
          <p className="text-sm font-semibold text-text-primary">Duración</p>
          <p className="-mt-1 text-xs text-text-secondary">Cuánto bloquea en la agenda.</p>
          <span className="grid grid-cols-4 gap-1">{[30, 45, 60, 90].map((value) => <Button key={value} size="xs" variant={value === 45 ? "default" : "outline"} tabIndex={-1}>{value}</Button>)}</span>
        </Panel>
        <AnatomyPin n={1} className="-right-2.5 -top-2.5" />
        <AnatomyPin n={2} className="-left-2.5 top-12" />
        <AnatomyPin n={3} className="-left-2.5 bottom-3" />
      </div>
    ),
    marks: [
      "PopoverTrigger: el botón que muestra el valor actual.",
      "PopoverHeader: título y descripción cortos.",
      "El cuerpo: una decisión, dos como mucho; elegir puede cerrarlo.",
    ],
  },
  keyboard: [
    { key: "Enter / Espacio", does: "abre el panel desde el disparador" },
    { key: "Tab", does: "entra al panel y recorre lo de dentro" },
    { key: "Esc", does: "cierra y devuelve el foco al disparador" },
  ],
  checks: [
    { id: "value", title: "El disparador muestra el valor", detail: "«45 min», no «Editar»: se ve qué cambia antes de abrir.", code: "<Button>45 min</Button>" },
    { id: "small", title: "Pequeño", detail: "Una o dos decisiones; un formulario va a un drawer.", code: 'className="w-64"' },
    { id: "close-on-pick", title: "Elegir cierra", detail: "Si la decisión es única, ciérralo al elegir con open controlado.", code: "onClick={() => { setMinutes(v); setOpen(false); }}" },
    { id: "group", title: "Las opciones, agrupadas", detail: "Botones que eligen uno llevan role=\"radio\" y aria-checked dentro de un radiogroup.", code: 'role="radiogroup" aria-label="Duración"' },
    { id: "near", title: "Pegado a su disparador", detail: "align según dónde esté el botón; no se abre lejos.", code: 'align="end"' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace Popover", body: "Panel flotante de Radix con cabecera, título y descripción." },
  ],
};

/* ── HoverCard ─────────────────────────────────────────────────────────────────────────── */

function HoverType({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <a href="#vistazo" onClick={(event) => event.preventDefault()} className="text-sm font-semibold text-text-primary underline decoration-dotted underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{label}</a>
      </HoverCardTrigger>
      <HoverCardContent className="w-64">{children}</HoverCardContent>
    </HoverCard>
  );
}

export const hoverCardExtras: DocVisual = {
  variants: {
    lead: "Un adelanto de lo que hay detrás de un nombre. Pasa el ratón o llega con Tab.",
    items: [
      { id: "person", label: "Persona", note: "Foto, rol y cómo va su día.", code: "<HoverCardContent><Avatar />…</HoverCardContent>", render: () => <HoverType label="Mateo Ruiz"><div className="flex gap-3"><Avatar size="lg"><AvatarImage src={TEAM_PHOTOS["team-04"]} alt="" /><AvatarFallback>MR</AvatarFallback></Avatar><span className="flex flex-col gap-0.5"><span className="text-sm font-semibold text-text-primary">Mateo Ruiz</span><span className="text-xs text-text-muted">Barbero · Chapinero</span><span className="text-xs text-text-secondary">Hoy: 9 de 11 citas</span></span></div></HoverType> },
      { id: "service", label: "Servicio", note: "La foto y lo esencial del catálogo.", code: '<HoverCardContent><img … />…</HoverCardContent>', render: () => <HoverType label="Fade"><img src={SERVICE_PHOTOS.svc_fade} alt="" width={232} height={120} loading="lazy" className="h-[120px] w-full rounded-md object-cover" /><span className="flex justify-between text-sm"><span className="font-semibold text-text-primary">Fade</span><span className="tabular-nums text-text-secondary">45 min · $35.000</span></span></HoverType> },
    ],
  },
  anatomy: {
    lead: "Un enlace con nombre y, al detenerse, una tarjeta de lectura.",
    render: () => (
      <div className="relative flex flex-col items-start gap-1.5">
        <span className="text-sm font-semibold text-text-primary underline decoration-dotted underline-offset-4">Mateo Ruiz</span>
        <Panel className="w-[240px] flex-row gap-3 p-3">
          <Avatar size="lg"><AvatarImage src={TEAM_PHOTOS["team-04"]} alt="" /><AvatarFallback>MR</AvatarFallback></Avatar>
          <span className="flex flex-col gap-0.5"><span className="text-sm font-semibold text-text-primary">Mateo Ruiz</span><span className="text-xs text-text-muted">Barbero · Chapinero</span></span>
        </Panel>
        <AnatomyPin n={1} className="-top-3 left-24" />
        <AnatomyPin n={2} className="-right-2.5 top-8" />
      </div>
    ),
    marks: [
      "HoverCardTrigger: un enlace de verdad (lleva a la ficha), subrayado punteado.",
      "HoverCardContent: solo lectura; se abre con retardo y se cierra al salir.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "al enfocar el enlace, la tarjeta aparece" },
    { key: "Esc", does: "la cierra" },
    { key: "Enter", does: "sigue el enlace a la ficha completa" },
  ],
  checks: [
    { id: "link", title: "El disparador lleva a algún sitio", detail: "En el celular no hay hover: tocar el nombre abre la ficha.", code: '<a href="/equipo/mateo">' },
    { id: "read-only", title: "Nada que tocar dentro", detail: "Se cierra al mover el ratón: las acciones van en la ficha.", code: "<HoverCardContent>solo lectura</HoverCardContent>" },
    { id: "delay", title: "Con retardo", detail: "openDelay evita que salte al pasar de largo.", code: "openDelay={150}" },
    { id: "alt", title: "La foto no repite el nombre", detail: "alt=\"\" si el nombre ya está escrito al lado.", code: '<AvatarImage alt="" />' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace HoverCard", body: "Tarjeta de vistazo de Radix al detenerse sobre un enlace." },
  ],
};

/* ── DropdownMenu ──────────────────────────────────────────────────────────────────────── */

function MenuTrigger({ label }: { label: string }) {
  return (
    <DropdownMenuTrigger asChild>
      <Button variant="outline" size="sm">{label}<ThemaIcon name="chevronDown" /></Button>
    </DropdownMenuTrigger>
  );
}

function ColumnsMenu() {
  const [columns, setColumns] = React.useState({ phone: true, last: true, spent: false });
  const toggle = (key: keyof typeof columns) => (checked: boolean) => setColumns((current) => ({ ...current, [key]: checked }));
  return (
    <DropdownMenu>
      <MenuTrigger label="Columnas" />
      <DropdownMenuContent className="w-52">
        <DropdownMenuLabel>Mostrar en la lista</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={columns.phone} onCheckedChange={toggle("phone")}>Celular</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={columns.last} onCheckedChange={toggle("last")}>Última visita</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={columns.spent} onCheckedChange={toggle("spent")}>Gasto del año</DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SortMenu() {
  const [sort, setSort] = React.useState("recent");
  return (
    <DropdownMenu>
      <MenuTrigger label="Ordenar" />
      <DropdownMenuContent className="w-52">
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="recent">Visita más reciente</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="name">Nombre (A–Z)</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="spent">Más gasto</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MoveMenu() {
  return (
    <DropdownMenu>
      <MenuTrigger label="Acciones" />
      <DropdownMenuContent className="w-52">
        <DropdownMenuItem><ThemaIcon name="send" />Enviar recordatorio</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger><ThemaIcon name="users" />Pasar a otro barbero</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {["Daniela", "Camilo", "Santiago"].map((barber) => <DropdownMenuItem key={barber}>{barber}</DropdownMenuItem>)}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive"><ThemaIcon name="close" />No asistió</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const dropdownMenuExtras: DocVisual = {
  variants: {
    lead: "Lo que cabe en un menú: acciones, casillas u opción única. Toca uno: se abre el de verdad.",
    items: [
      { id: "actions", label: "Acciones", note: "Con submenú y la destructiva al final.", code: "<DropdownMenuItem>…</DropdownMenuItem><DropdownMenuSub>…</DropdownMenuSub>", render: () => <MoveMenu /> },
      { id: "checkbox", label: "Casillas", note: "Varias a la vez: qué columnas ver.", code: "<DropdownMenuCheckboxItem checked onCheckedChange>", render: () => <ColumnsMenu /> },
      { id: "radio", label: "Opción única", note: "Una sola: el orden de la lista.", code: "<DropdownMenuRadioGroup value onValueChange>", render: () => <SortMenu /> },
    ],
  },
  anatomy: {
    lead: "Un disparador y una lista de filas con etiqueta, grupos y separadores.",
    render: () => (
      <Menu>
        <span className="px-2.5 py-1.5 text-xs font-medium text-text-muted">Cita de Julián</span>
        <Line icon="send" label="Enviar recordatorio" tone="active" />
        <Line icon="users" label="Pasar a otro barbero" />
        <Rule />
        <Line icon="close" label="No asistió" tone="destructive" />
        <AnatomyPin n={1} className="-left-2.5 top-1.5" />
        <AnatomyPin n={2} className="-right-2.5 top-9" />
        <AnatomyPin n={3} className="-right-2.5 top-[62px]" />
        <AnatomyPin n={4} className="-left-2.5 bottom-[38px]" />
        <AnatomyPin n={5} className="-left-2.5 bottom-2" />
      </Menu>
    ),
    marks: [
      "DropdownMenuLabel: de qué es el menú.",
      "La fila con el foco: el fondo se desliza de fila en fila.",
      "DropdownMenuSubTrigger: abre un submenú al lado (aquí, otro barbero).",
      "DropdownMenuSeparator: aparta lo que destruye.",
      "variant=\"destructive\": en rojo y el último.",
    ],
  },
  states: {
    lead: "Lo que puede pasarle a una fila. Se recorren solos.",
    items: [
      { id: "menu-rest", label: "Reposo", note: "Todas iguales.", render: () => <Menu><Line icon="send" label="Enviar recordatorio" /><Line icon="calendarAdd" label="Reagendar" /></Menu> },
      { id: "menu-focus", label: "Con foco", note: "El fondo marca la fila; Enter la elige.", render: () => <Menu><Line icon="send" label="Enviar recordatorio" /><Line icon="calendarAdd" label="Reagendar" tone="active" /></Menu> },
      { id: "menu-disabled", label: "Deshabilitada", note: "Reagendar, en una cita ya cobrada.", render: () => <Menu><Line icon="send" label="Enviar recordatorio" /><Line icon="calendarAdd" label="Reagendar" tone="disabled" /></Menu> },
    ],
  },
  keyboard: [
    { key: "Enter / Espacio / ↓", does: "abre el menú desde el disparador" },
    { key: "↑ / ↓", does: "pasa de fila en fila" },
    { key: "→ / ←", does: "abre o cierra el submenú" },
    { key: "Una letra", does: "salta a la fila que empieza por ella" },
    { key: "Esc", does: "cierra y devuelve el foco al disparador" },
  ],
  checks: [
    { id: "trigger-name", title: "El disparador tiene nombre", detail: "Tres puntos solos llevan aria-label con de qué son las acciones.", code: 'aria-label="Acciones de la cita"' },
    { id: "destructive-last", title: "Lo que destruye, al final y aparte", detail: "Separador, rojo y la última fila.", code: '<DropdownMenuItem variant="destructive">' },
    { id: "primary-visible", title: "La principal no se esconde", detail: "Cobrar va a la vista; el menú, para lo de vez en cuando.", code: "<Button>Cobrar</Button>" },
    { id: "right-item", title: "La fila correcta para cada cosa", detail: "CheckboxItem para varias, RadioItem para una: anuncian su estado.", code: "<DropdownMenuRadioItem>" },
    { id: "onselect", title: "onSelect, no onClick", detail: "onSelect funciona igual con teclado y ratón, y cierra el menú.", code: "onSelect={() => enviar()}" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "9 dic 2026", title: "Al ancho de su texto", body: "Menús y listas toman el ancho de lo que dicen; nada se corta." },
    { date: "20 sep 2026", title: "Submenús al lado", body: "Los submenús salen junto al menú padre, no encima." },
    { date: "20 sep 2026", title: "Nace DropdownMenu", body: "Menú de Radix con casillas, opción única, submenús y fondo que se desliza." },
  ],
};

/* ── ContextMenu ───────────────────────────────────────────────────────────────────────── */

function SlotArea({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div tabIndex={0} className="flex w-[220px] flex-col gap-0.5 rounded-2xl border border-dashed border-border bg-surface p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="text-sm font-medium text-text-primary">{label}</span>
          <span className="text-xs text-text-muted">Clic derecho o mantén pulsado</span>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">{children}</ContextMenuContent>
    </ContextMenu>
  );
}

function SlotChecks() {
  const [online, setOnline] = React.useState(true);
  return (
    <SlotArea label="Mateo · 16:00">
      <ContextMenuCheckboxItem checked={online} onCheckedChange={setOnline}>Reservable en línea</ContextMenuCheckboxItem>
      <ContextMenuSeparator />
      <ContextMenuItem><ThemaIcon name="lock" />Bloquear el hueco</ContextMenuItem>
    </SlotArea>
  );
}

export const contextMenuExtras: DocVisual = {
  variants: {
    lead: "Atajos sobre lo que se tocó. Clic derecho en una zona: se abre el de verdad.",
    items: [
      { id: "actions", label: "Acciones", note: "Lo que se hace con ese hueco, con sus teclas.", code: "<ContextMenuItem>Nueva cita aquí<ContextMenuShortcut>N</ContextMenuShortcut></ContextMenuItem>", render: () => <SlotArea label="Hueco libre · 16:00"><ContextMenuItem><ThemaIcon name="calendarAdd" />Nueva cita aquí</ContextMenuItem><ContextMenuItem><ThemaIcon name="queue" />Ofrecer a la lista de espera</ContextMenuItem><ContextMenuSeparator /><ContextMenuItem variant="destructive"><ThemaIcon name="lock" />Bloquear el hueco</ContextMenuItem></SlotArea> },
      { id: "checkbox", label: "Con casilla", note: "Un ajuste de ese hueco que se enciende y se apaga.", code: "<ContextMenuCheckboxItem checked onCheckedChange>", render: () => <SlotChecks /> },
    ],
  },
  anatomy: {
    lead: "Una zona que escucha el clic derecho y un menú que sale donde se tocó.",
    render: () => (
      <div className="relative flex flex-col items-start gap-1">
        <span className="rounded-2xl border border-dashed border-border bg-surface px-4 py-3 text-sm text-text-primary">Hueco libre · 16:00</span>
        <Menu className="ml-16 w-[200px]">
          <Line icon="calendarAdd" label="Nueva cita" shortcut="N" tone="active" />
          <Line icon="queue" label="Lista de espera" />
          <Rule />
          <Line icon="lock" label="Bloquear" shortcut="B" />
        </Menu>
        <AnatomyPin n={1} className="-left-2.5 -top-2.5" />
        <AnatomyPin n={2} className="left-14 top-14" />
        <AnatomyPin n={3} className="-right-2.5 top-[60px]" />
      </div>
    ),
    marks: [
      "ContextMenuTrigger: la zona (aquí, un hueco de la agenda), enfocable.",
      "ContextMenuContent: sale en el punto del clic, no en el borde de la zona.",
      "ContextMenuShortcut: la tecla de cada acción, apagada a la derecha.",
    ],
  },
  keyboard: [
    { key: "Mayús + F10 / tecla Menú", does: "abre el menú sobre la zona con el foco" },
    { key: "↑ / ↓", does: "pasa de fila en fila" },
    { key: "Enter", does: "elige la fila" },
    { key: "Esc", does: "cierra el menú" },
  ],
  checks: [
    { id: "other-path", title: "Es un atajo, no el único camino", detail: "Cada acción también está a la vista o en un menú normal: en el celular no hay clic derecho.", code: '<Button size="xs">Cita</Button>' },
    { id: "focusable", title: "La zona se alcanza con Tab", detail: "tabIndex={0} y anillo de foco, para abrirlo con el teclado.", code: "tabIndex={0}" },
    { id: "few", title: "Pocas opciones", detail: "Tres o cuatro acciones de lo que se tocó.", code: "≤ 4 filas" },
    { id: "hint", title: "Se avisa que existe", detail: "Una línea en la zona cuenta que hay atajos.", code: "Clic derecho para atajos" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "22 sep 2026", title: "Nace ContextMenu", body: "Menú de clic derecho de Radix con las variantes de Tailwind 3.4." },
  ],
};

/* ── Command ───────────────────────────────────────────────────────────────────────────── */

/** cmdk lleva al ítem marcado a la vista al montarse: por eso no hay «Estados» que se recorran solos (la página saltaría). */
function InlineCommand({ value, className }: { value?: string; className?: string }) {
  return (
    <Command className={cn("h-auto w-[280px] shadow-premium ring-1 ring-foreground/10", className)}>
      <CommandInput placeholder="Cliente o acción…" value={value} readOnly={value !== undefined} />
      <CommandList className="max-h-[200px]">
        <CommandEmpty>Nadie con ese nombre. Prueba con el celular.</CommandEmpty>
        <CommandGroup heading="Acciones">
          <CommandItem><ThemaIcon name="calendarAdd" />Nueva cita<CommandShortcut>N</CommandShortcut></CommandItem>
          <CommandItem><ThemaIcon name="cashRegister" />Cobrar<CommandShortcut>C</CommandShortcut></CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Clientes">
          {["Carlos Rojas", "Andrés Gómez", "Julián Mora"].map((client) => <CommandItem key={client}><ThemaIcon name="users" />{client}</CommandItem>)}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

export const commandExtras: DocVisual = {
  variants: {
    layout: "wide",
    lead: "En línea dentro de un panel, o en un diálogo que se abre con ⌘K. Escribe en el primero.",
    items: [
      { id: "inline", label: "En línea", note: "<Command> dentro de la página: buscadores de un panel.", code: "<Command><CommandInput /><CommandList>…</CommandList></Command>", render: () => <InlineCommand /> },
      { id: "filtered", label: "Filtrando", note: "Lo que no coincide se va; los grupos vacíos también.", code: '<CommandInput value="an" />', render: () => <InlineCommand value="an" /> },
    ],
  },
  anatomy: {
    lead: "Un campo que filtra y una lista agrupada que se recorre con las flechas.",
    render: () => (
      <Menu className="w-[260px] gap-1">
        <span className="flex h-8 items-center gap-2 rounded-lg bg-muted px-2 text-sm text-text-primary"><ThemaIcon name="search" className="size-4 opacity-50" />c</span>
        <span className="px-2 pt-1 text-[11px] font-medium text-text-muted">Acciones</span>
        <Line icon="cashRegister" label="Cobrar" shortcut="C" tone="active" />
        <span className="px-2 pt-1 text-[11px] font-medium text-text-muted">Clientes</span>
        <Line icon="users" label="Carlos Rojas" />
        <AnatomyPin n={1} className="-left-2.5 top-2.5" />
        <AnatomyPin n={2} className="-left-2.5 top-[42px]" />
        <AnatomyPin n={3} className="-left-2.5 top-[68px]" />
        <AnatomyPin n={4} className="-right-2.5 top-[68px]" />
      </Menu>
    ),
    marks: [
      "CommandInput: escribe y la lista se filtra al momento.",
      "CommandGroup con heading: cada tipo de resultado con su nombre.",
      "CommandItem: la fila; la primera que coincide queda marcada.",
      "CommandShortcut: la tecla directa de una acción.",
    ],
  },
  keyboard: [
    { key: "↑ / ↓", does: "pasa de resultado en resultado, saltando los encabezados" },
    { key: "Enter", does: "ejecuta el resultado marcado" },
    { key: "Inicio / Fin", does: "va al primer o al último resultado" },
    { key: "Esc", does: "en CommandDialog, cierra la paleta" },
  ],
  checks: [
    { id: "groups", title: "Agrupado por tipo", detail: "Acciones primero, luego personas; cada grupo con heading.", code: '<CommandGroup heading="Acciones">' },
    { id: "empty", title: "El vacío dice qué probar", detail: "CommandEmpty propone buscar por celular o crear el cliente.", code: "<CommandEmpty>Prueba con el celular.</CommandEmpty>" },
    { id: "dialog-title", title: "El diálogo tiene título", detail: "CommandDialog con title y description (se leen aunque no se vean).", code: '<CommandDialog title="Buscar" description="Clientes y acciones">' },
    { id: "placeholder", title: "El placeholder dice qué buscar", detail: "«Escribe un nombre o una acción», no «Buscar…».", code: 'placeholder="Escribe un nombre o una acción…"' },
    { id: "shortcut", title: "El atajo, a la vista", detail: "El botón que abre la paleta muestra ⌘K.", code: "<Kbd>⌘K</Kbd>" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "22 sep 2026", title: "Ajustes de la paleta", body: "Filas con el fondo que se desliza y el diálogo con título accesible." },
    { date: "20 sep 2026", title: "Nace Command", body: "cmdk con los estilos del sistema, en línea o en diálogo." },
  ],
};
