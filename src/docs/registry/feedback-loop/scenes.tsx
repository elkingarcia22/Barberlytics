import * as React from "react";
import { FEEDBACK_LAUNCHER_TARGET, FeedbackCampaign, FeedbackDialog, GuidedTour, campaignKey, type FeedbackCampaignConfig, type TourStep } from "@/components/feedback-loop";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * Las escenas «En acción» del circuito de feedback: la agenda del día de la barbería, donde se estrena
 * algo, se presenta con un recorrido y se recoge lo que opinan los barberos.
 */

interface AgendaRow {
  time: string;
  client: string;
  service: string;
  barber: string;
  paid?: boolean;
}

const AGENDA: readonly AgendaRow[] = [
  { time: "9:00", client: "Andrés Rojas", service: "Corte + barba", barber: "Kevin", paid: true },
  { time: "9:45", client: "Camilo Duarte", service: "Corte clásico", barber: "Brayan" },
  { time: "10:30", client: "Felipe Arango", service: "Afeitado con toalla", barber: "Kevin" },
  { time: "11:15", client: "Mateo Salazar", service: "Corte niño", barber: "Jhon" },
];

const BARBERS = ["Todos", "Kevin", "Brayan", "Jhon"] as const;

/** Tarda un poco y acierta: en la doc nada sale a la red. */
const simulatedSubmit = (): Promise<void> => new Promise<void>((resolve) => window.setTimeout(resolve, 700));

/** La agenda del día: chips por barbero, citas y su botón de cobrar. `tourPrefix` pone los `data-tour`. */
function AgendaDay({ tourPrefix, header }: { tourPrefix: string; header?: React.ReactNode }) {
  const [barber, setBarber] = React.useState<(typeof BARBERS)[number]>("Todos");
  const rows = AGENDA.filter((row) => barber === "Todos" || row.barber === barber);
  return (
    <div className="w-full max-w-lg rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">Agenda de hoy</p>
          <p className="text-xs text-text-muted">Sucursal Chapinero · sábado</p>
        </div>
        <div className="flex items-center gap-2">
          {header}
          <Button size="sm" data-tour={`${tourPrefix}-crear`}>
            <ThemaIcon name="calendarAdd" /> Crear cita
          </Button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5" data-tour={`${tourPrefix}-barberos`} role="group" aria-label="Filtrar por barbero">
        {BARBERS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={barber === name}
            onClick={() => setBarber(name)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              barber === name ? "border-primary bg-primary/10 text-text-primary" : "border-border/60 text-text-secondary hover:bg-surface-subtle"
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <ul className="mt-3 divide-y divide-border/60">
        {rows.map((row, index) => (
          <li key={row.time} className="flex items-center gap-3 py-2.5">
            <span className="w-11 shrink-0 text-xs tabular-nums text-text-muted">{row.time}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-text-primary">{row.client}</p>
              <p className="truncate text-xs text-text-secondary">
                {row.service} · {row.barber}
              </p>
            </div>
            {row.paid ? (
              <span className="text-xs text-text-muted">Cobrada</span>
            ) : (
              <Button size="xs" variant="outline" data-tour={index === 1 ? `${tourPrefix}-cobrar` : undefined}>
                <ThemaIcon name="cashRegister" /> Cobrar
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── GuidedTour ────────────────────────────────────────────────────────────────────────── */

const TOUR_STEPS: TourStep[] = [
  { id: "hola", icon: "rocket", title: "La agenda cambió", description: "Tres cosas nuevas en un minuto. Sal cuando quieras con Escape." },
  { id: "barberos", icon: "filter", target: '[data-tour="escena-tour-barberos"]', title: "Filtra por barbero", description: "Kevin, Brayan o Jhon: la agenda recuerda tu elección." },
  { id: "cobrar", icon: "cashRegister", target: '[data-tour="escena-tour-cobrar"]', title: "Cobra desde la cita", description: "Sin salir del calendario: el cobro queda en la caja del día." },
  {
    id: "crear",
    icon: "pointer",
    target: '[data-tour="escena-tour-crear"]',
    advanceOnTargetClick: true,
    title: "Pruébalo tú",
    description: "Pulsa «Crear cita» para terminar el recorrido.",
  },
];

/** El sábado por la mañana: el dueño estrena la agenda y la presenta a su equipo. */
export function TourScene() {
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <AgendaDay
        tourPrefix="escena-tour"
        header={
          <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
            <ThemaIcon name="help" /> Qué cambió
          </Button>
        }
      />
      <p className="text-xs text-text-muted" aria-live="polite">
        {done ? "Recorrido completado: no vuelve a salir solo." : "«Qué cambió» relanza el recorrido cuando se quiera."}
      </p>
      <GuidedTour steps={TOUR_STEPS} open={open} onOpenChange={setOpen} onComplete={() => setDone(true)} />
    </div>
  );
}

/* ── FeedbackDialog ────────────────────────────────────────────────────────────────────── */

const DIALOG_SECTIONS = [
  { value: "agenda", label: "Calendario y agenda" },
  { value: "cobro", label: "Cobro" },
  { value: "falta", label: "Algo que falta" },
];

/** Un barbero ve algo raro al cobrar y lo cuenta sin salir de la agenda. */
export function DialogScene() {
  const [open, setOpen] = React.useState(false);
  const [sent, setSent] = React.useState(0);
  const submit = async () => {
    await simulatedSubmit();
    setSent((count) => count + 1);
  };
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <AgendaDay
        tourPrefix="escena-dialogo"
        header={
          <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
            <ThemaIcon name="feedback" /> Comentarios
          </Button>
        }
      />
      <p className="text-xs text-text-muted" aria-live="polite">
        {sent > 0 ? `${sent} comentario${sent === 1 ? "" : "s"} enviado${sent === 1 ? "" : "s"} desde Calendario.` : "El diálogo ya sabe que estás en Calendario."}
      </p>
      <FeedbackDialog open={open} onOpenChange={setOpen} sections={DIALOG_SECTIONS} defaultSection="cobro" context="Calendario" onSubmit={submit} />
    </div>
  );
}

/* ── FeedbackCampaign ──────────────────────────────────────────────────────────────────── */

const CAMPAIGN: FeedbackCampaignConfig = {
  id: "doc-escena-agenda-2026-12",
  name: "Agenda nueva",
  sections: DIALOG_SECTIONS,
  tour: [
    { id: "hola", icon: "rocket", title: "Estrenamos agenda", description: "Recórrela este sábado y dinos qué cambiarías." },
    { id: "barberos", icon: "filter", target: '[data-tour="escena-campana-barberos"]', title: "Filtra por barbero", description: "Cada uno ve lo suyo con un toque." },
    { id: "boton", icon: "feedback", target: FEEDBACK_LAUNCHER_TARGET, title: "Tu opinión, aquí", description: "Este botón te acompaña en todas las páginas mientras dure la campaña." },
  ],
};

function forgetCampaign(id: string) {
  try {
    window.localStorage.removeItem(campaignKey(id, "tour"));
    window.localStorage.removeItem(campaignKey(id, "opened"));
  } catch {
    /* sin almacenamiento no hay nada que borrar */
  }
}

/** El lanzamiento de la agenda nueva: recorrido la primera vez, botón en la esquina y diálogo. */
export function CampaignScene() {
  const [launched, setLaunched] = React.useState(false);
  const [round, setRound] = React.useState(0);
  const launch = () => {
    forgetCampaign(CAMPAIGN.id);
    setRound((value) => value + 1);
    setLaunched(true);
  };
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <AgendaDay
        tourPrefix="escena-campana"
        header={
          launched ? (
            <Button size="sm" variant="ghost" onClick={() => setLaunched(false)}>
              Cerrar campaña
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={launch}>
              <ThemaIcon name="rocket" /> Lanzar
            </Button>
          )
        }
      />
      <p className="text-xs text-text-muted" aria-live="polite">
        {launched ? "El botón de la campaña está en la esquina de la ventana." : "«Lanzar» la estrena como si fuera la primera vez."}
      </p>
      {launched && <FeedbackCampaign key={round} campaign={CAMPAIGN} context="Calendario" onSubmit={simulatedSubmit} />}
    </div>
  );
}
