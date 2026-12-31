import type * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { ClosingTable, OverlayDecision, OverlaySizes } from "./ventanas/VentanasElegir";
import { OverlayDemos } from "./ventanas/VentanasDemos";
import { PeekDemo, RecordPanelDemo, SideOrDrawer } from "./ventanas/PanelRegistro";

/**
 * Cuándo una ventana, cuándo un panel, cuándo un aviso. Todo con las piezas de overlays del
 * sistema; la decisión es la que cambia. La pregunta de siempre: ¿la persona necesita seguir
 * viendo la página de fondo?
 */

/* ── Piezas pequeñas para pintar los casos de «Haz y evita» ────────────────────────────── */

function Screen({ children, veil = false }: { children?: React.ReactNode; veil?: boolean }) {
  return (
    <div className="relative aspect-[16/10] w-full max-w-md overflow-hidden rounded-2xl border border-border/60 bg-card">
      <div className="space-y-2 p-4">
        <div className="h-3 w-24 rounded-full bg-border/80" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="h-6 rounded-lg bg-border/40" />
        ))}
      </div>
      {veil && <div className="absolute inset-0 bg-background/60" />}
      {children}
    </div>
  );
}

function Win({ title, children, className, close = true }: { title: string; children?: React.ReactNode; className?: string; close?: boolean }) {
  return (
    <div className={cn("absolute rounded-xl border border-border/60 bg-surface p-3 shadow-premium", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-semibold text-text-primary">{title}</span>
        {close && <ThemaIcon name="close" className="size-3.5 shrink-0 text-text-muted" />}
      </div>
      {children}
    </div>
  );
}

function Lines({ count = 2 }: { count?: number }) {
  return (
    <div className="mt-2 space-y-1.5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-2 rounded-full bg-border/80" style={{ width: `${85 - i * 12}%` }} />
      ))}
    </div>
  );
}

function Fields({ count }: { count: number }) {
  return (
    <div className="mt-2 space-y-1.5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-4 rounded-md border border-border/70" />
      ))}
    </div>
  );
}

function Foot({ children }: { children: React.ReactNode }) {
  return <div className="mt-3 flex justify-end gap-1.5">{children}</div>;
}

const CENTER = "left-1/2 top-1/2 w-3/5 -translate-x-1/2 -translate-y-1/2";
const SIDE = "inset-y-2 right-2 w-1/2";

const RULES: readonly DosCase[] = [
  {
    title: "Un solo panel abierto en toda la app",
    bad: {
      node: (
        <Screen>
          <Win title="Personalización" className="inset-y-2 right-[36%] w-[32%]"><Lines /></Win>
          <Win title="Crear cita" className="inset-y-2 right-2 w-[32%]"><Lines /></Win>
        </Screen>
      ),
      note: "Dos paneles: la página queda en una franja y nadie sabe cuál manda.",
    },
    good: {
      node: (
        <Screen>
          <Win title="Personalización" className="inset-y-2 right-2 w-2/5"><Lines count={3} /></Win>
        </Screen>
      ),
      note: "Abrir un panel cierra el anterior. Un cajón tapa al de debajo y, al cerrarse, lo devuelve como estaba.",
    },
  },
  {
    title: "Una descripción, una línea",
    bad: {
      node: (
        <Screen veil>
          <Win title="Reglas del seguimiento" className={SIDE}>
            <p className="mt-1 text-[10px] leading-snug text-text-secondary">Qué se le manda a cada cliente que se aleja, cuándo, si sale solo y quién lo firma.</p>
          </Win>
        </Screen>
      ),
      note: "Dos o tres líneas bajo el título: empuja lo que se vino a hacer.",
    },
    good: {
      node: (
        <Screen veil>
          <Win title="Reglas del seguimiento" className={SIDE}>
            <p className="mt-1 truncate text-[10px] text-text-secondary">Qué se le manda a cada cliente que se aleja, cuándo, si sale solo y quién lo firma.</p>
          </Win>
        </Screen>
      ),
      note: "Se corta con «…» y el texto entero sale en el tooltip. En el teléfono se lee completa. Una confirmación nunca se corta.",
    },
  },
  {
    title: "Un modal no se abre encima de otro",
    bad: {
      node: (
        <Screen veil>
          <Win title="Editar servicio" className="left-[12%] top-[14%] w-3/5"><Lines /></Win>
          <Win title="Elegir barbero" className="left-[30%] top-[34%] w-3/5"><Lines /></Win>
        </Screen>
      ),
      note: "Dos ventanas apiladas: nadie sabe cuál cierra qué.",
    },
    good: {
      node: (
        <Screen veil>
          <Win title="Editar servicio" className={SIDE}>
            <Lines />
            <p className="mt-3 flex items-center gap-1 text-[10px] text-text-secondary"><ThemaIcon name="chevronRight" className="size-3" />Elegir barbero</p>
          </Win>
        </Screen>
      ),
      note: "Si hace falta un segundo nivel, es un drawer y el nivel va dentro.",
    },
  },
  {
    title: "Un formulario largo va en drawer",
    bad: { node: <Screen veil><Win title="Nuevo cliente" className={CENTER}><Fields count={6} /></Win></Screen>, note: "Seis campos en un modal: tapa la página y se queda sin sitio." },
    good: { node: <Screen veil><Win title="Nuevo cliente" className={SIDE}><Fields count={6} /></Win></Screen>, note: "El drawer da altura y deja ver la página de fondo." },
  },
  {
    title: "La ventana de alerta no tiene X",
    bad: {
      node: <Screen veil><Win title="¿Borrar «Corte clásico»?" className={CENTER}><Lines count={1} /></Win></Screen>,
      note: "Con X o clic afuera, se sale sin decidir por accidente.",
    },
    good: {
      node: (
        <Screen veil>
          <Win title="¿Borrar «Corte clásico»?" close={false} className={CENTER}>
            <Lines count={1} />
            <Foot><Button size="xs" variant="outline">Cancelar</Button><Button size="xs" variant="destructive">Eliminar</Button></Foot>
          </Win>
        </Screen>
      ),
      note: "Hay que elegir un botón. Para borrar algo con nombre, se pide escribirlo.",
    },
  },
  {
    title: "El título se entiende solo",
    bad: { node: <Screen veil><Win title="Confirmación" className={CENTER}><Foot><Button size="xs" variant="outline">Cancelar</Button><Button size="xs">Aceptar</Button></Foot></Win></Screen>, note: "«Confirmación» y «Aceptar»: no dice qué va a pasar." },
    good: { node: <Screen veil><Win title="¿Mover 3 citas a mañana?" className={CENTER}><Foot><Button size="xs" variant="outline">Cancelar</Button><Button size="xs">Mover citas</Button></Foot></Win></Screen>, note: "Si hay que decidir, en forma de pregunta; el botón repite el verbo." },
  },
  {
    title: "Un solo primario en el pie, a la derecha",
    bad: { node: <Screen veil><Win title="Bloquear horario" className={CENTER}><Lines /><Foot><Button size="xs">Guardar</Button><Button size="xs">Cancelar</Button></Foot></Win></Screen>, note: "Dos primarios y Cancelar al final: se toca el que no es." },
    good: { node: <Screen veil><Win title="Bloquear horario" className={CENTER}><Lines /><Foot><Button size="xs" variant="outline">Cancelar</Button><Button size="xs">Guardar</Button></Foot></Win></Screen>, note: "Cancelar como secundario a la izquierda; el principal a la derecha." },
  },
  {
    title: "Después del éxito, un toast",
    bad: { node: <Screen veil><Win title="¡Listo!" className={CENTER}><Lines count={1} /><Foot><Button size="xs">OK</Button></Foot></Win></Screen>, note: "Otra ventana solo para decir que salió bien: un clic de más." },
    good: {
      node: (
        <Screen>
          <div className="absolute bottom-3 right-3 flex items-center gap-2 rounded-xl border border-border/60 bg-surface px-3 py-2 shadow-premium">
            <ThemaIcon name="success" className="size-3.5 text-success" />
            <span className="text-[11px] font-medium text-text-primary">Horario bloqueado</span>
          </div>
        </Screen>
      ),
      note: "Un aviso que se va solo; la persona sigue en lo suyo.",
    },
  },
  {
    title: "En un panel, el formulario es una página",
    bad: {
      node: (
        <Screen>
          <Win title="Cita · Julián Mora" className="inset-y-0 right-0 w-[45%] rounded-none"><Lines count={3} /></Win>
          <div className="absolute inset-0 bg-background/60" />
          <Win title="Reagendar" className="left-[18%] top-1/2 w-1/2 -translate-y-1/2"><Fields count={2} /></Win>
        </Screen>
      ),
      note: "Un modal encima del panel de la cita tapa la agenda que hacía falta ver.",
    },
    good: {
      node: (
        <Screen>
          <Win title="Reagendar" className="inset-y-0 right-0 w-[45%] rounded-none">
            <p className="mt-1 flex items-center gap-1 text-[10px] text-text-muted"><ThemaIcon name="arrowLeft" className="size-3" />Cita · Julián Mora</p>
            <Fields count={2} />
            <Foot><Button size="xs">Reagendar</Button></Foot>
          </Win>
        </Screen>
      ),
      note: "Reagendar o enviar un recibo es otra página del mismo panel, con un único botón principal.",
    },
  },
  {
    title: "Nada se abre solo al cargar",
    bad: { node: <Screen veil><Win title="Conoce la nueva agenda" className={CENTER}><Lines /></Win></Screen>, note: "Una ventana que nadie pidió, encima de lo que se venía a hacer." },
    good: {
      node: (
        <Screen>
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-border/60 bg-surface px-2 py-1 text-[10px] font-medium text-text-secondary">
            <ThemaIcon name="sparkles" className="size-3 text-primary" />
            Novedades
          </span>
        </Screen>
      ),
      note: "Se abre cuando la persona lo pide. La única excepción: la sesión por expirar.",
    },
  },
];

const GROUPS: DosGroup[] = [
  {
    id: "elegir",
    label: "Elegir",
    sections: [
      { id: "cual-usar", title: "¿Cuál uso?", lead: "La misma pregunta cada vez: ¿la persona necesita seguir viendo la página de fondo? Elige una situación.", content: <OverlayDecision /> },
    ],
  },
  {
    id: "pruebalos",
    label: "Pruébalos",
    sections: [{ id: "en-vivo", title: "En vivo", lead: "Las piezas del sistema tal como vienen, con su código. Ábrelas.", content: <OverlayDemos /> }],
  },
  {
    id: "registro",
    label: "Panel y vistazo",
    sections: [
      { id: "al-lado-o-encima", title: "Al lado o encima", lead: "Los dos llevan lo mismo dentro. Cambia si hace falta ver la pantalla de atrás.", content: <SideOrDrawer /> },
      { id: "panel", title: "El panel de un registro", lead: "Arriba, en qué momento está; debajo, sus datos. Cambiar uno abre la lista ahí mismo y reagendar es otra página.", content: <RecordPanelDemo /> },
      { id: "vistazo", title: "El vistazo", lead: "Toca un cliente y recorre la lista con las flechas, sin cerrar. La ficha entera se abre desde el pie.", content: <PeekDemo /> },
    ],
  },
  {
    id: "medidas",
    label: "Medidas y cierre",
    sections: [
      { id: "anchos", title: "Anchos", lead: "Los tamaños reales de ModalShell y DrawerShell sobre una pantalla de 1440 px.", content: <OverlaySizes /> },
      { id: "cierre", title: "Cómo se cierra cada una", lead: "Lo que cierra y lo que no. La alerta obliga a decidir.", content: <ClosingTable /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }],
  },
];

const AI_BRIEF =
  "Ventanas en Vaho: ver o editar un registro, filtrar o un formulario largo → DrawerShell. Trabajar mirando la página (cobro con la agenda) → SidePanelShell, uno a la vez. Una tarea en un panel: TaskPanel (head: lo que va quedando en grande en la cabecera, sin repetir el nombre del panel; un solo action al pie), PanelQuestion por pregunta y PickerField para elegir en su sitio; PanelBox para lo que se lee junto y formularios como PanelSubpage. Formulario corto en cajón o modal: FormDrawer. Configurar varias reglas: SettingsDrawer. Caso con varias salidas: ActionFooter. Vistazo desde una lista: DrawerShell con flechas en headerActions y «Abrir ficha completa» al pie. Algo corto (2-3 campos) → ModalShell (sm 384 px, md 448 px). Lo irreversible → ConfirmDialog, sin X ni clic afuera, con confirmationText si hay nombre. Sí/no de la barra de acciones → ConfirmActionPopover. Contar que algo pasó → toast. Lo hace la IA sobre lo abierto → AiAgentDrawer. Título en pregunta si hay que decidir; un primario a la derecha del pie; nunca un modal sobre otro; nada se abre solo al cargar.";

export function VentanasPage() {
  return (
    <DosDocLayout
      title="Modales y drawers"
      lead="Cuándo una ventana, cuándo un panel y cuándo un aviso."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="compass" className="size-3.5" />}>Patrón</DosChip>
          <DosChip>Drawer · Modal · Alerta · Toast</DosChip>
        </>
      }
      actions={
        <>
          <Button variant="outline" asChild>
            <a href="#/components/drawer-shell">
              Ficha de Drawer
              <ThemaIcon name="arrowRight" />
            </a>
          </Button>
          <CopyAction text={AI_BRIEF} label="Copiar para IA" variant="ghost" />
        </>
      }
      groups={GROUPS}
    />
  );
}
