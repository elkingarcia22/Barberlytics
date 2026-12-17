import * as React from "react";
import { ThemaIcon } from "@/icons";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { FluidHighlight } from "@/components/ui/fluid-highlight";
import { MagicCard } from "@/components/ui/magic-card";
import { MovingBorderBeam } from "@/components/ui/moving-border-beam";
import { ThemaLogo } from "@/components/ui/ThemaLogo";
import type { Tone } from "@/lib/tone";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";

/**
 * Los bloques visuales de los efectos y los logos (BorderBeam, MovingBorderBeam, MagicCard,
 * FluidHighlight, BarberlyticsLogo y ThemaLogo). Un efecto en una pantalla de producto es fondo,
 * no protagonista: uno por pantalla y nunca sobre datos densos.
 */

const ACTION_CARD = "w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";

const BRAND_FROM = "hsl(var(--primary))";
const BRAND_TO = "hsl(var(--info))";

/* ── BorderBeam ─────────────────────────────────────────────────────────────────────────── */

function BeamTile({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("relative w-[220px] rounded-2xl border border-border/60 bg-surface p-4 shadow-card", className)}>{children}</div>;
}

function PlanText({ title, body }: { title: string; body: string }) {
  return (
    <>
      <p className="text-sm font-semibold text-text-primary">{title}</p>
      <p className="mt-1 text-xs text-text-secondary">{body}</p>
    </>
  );
}

const PLANS = [
  { id: "basic", name: "Básico", price: "$89.000", body: "1 sede · agenda y caja" },
  { id: "pro", name: "Pro", price: "$149.000", body: "Hasta 3 sedes · nómina y campañas" },
  { id: "full", name: "Cadena", price: "$290.000", body: "Sedes ilimitadas · roles y API" },
] as const;

function PlanPicker() {
  const [recommended, setRecommended] = React.useState<string>("pro");
  return (
    <div className={cn(ACTION_CARD, "flex flex-col gap-3")}>
      <p className="text-sm font-semibold text-text-primary">Elige el plan de tu barbería</p>
      <div className="flex flex-col gap-2">
        {PLANS.map((plan) => (
          <div key={plan.id} className="relative flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-surface px-4 py-3">
            <span className="flex flex-col">
              <span className="text-sm font-medium text-text-primary">{plan.name}</span>
              <span className="text-xs text-text-secondary">{plan.body}</span>
            </span>
            <span className="text-sm font-semibold tabular-nums text-text-primary">{plan.price}</span>
            {recommended === plan.id && <BorderBeam duration={10} colorFrom={BRAND_FROM} colorTo={BRAND_TO} />}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
        <span>Recomendar:</span>
        {PLANS.map((plan) => (
          <Button key={plan.id} size="xs" variant={recommended === plan.id ? "secondary" : "ghost"} onClick={() => setRecommended(plan.id)}>
            {plan.name}
          </Button>
        ))}
      </div>
    </div>
  );
}

export const borderBeamVisual: DocVisual = {
  variants: {
    lead: "Un haz que recorre el borde. Cambian los colores y el ritmo, no el componente.",
    items: [
      {
        id: "border-beam-brand",
        label: "Con la marca",
        note: "El uso normal: los colores del tema, que siguen al modo claro y oscuro.",
        code: '<BorderBeam colorFrom="hsl(var(--primary))" colorTo="hsl(var(--info))" />',
        render: () => (
          <BeamTile>
            <PlanText title="Plan Pro" body="El que más eligen las barberías de 2 sedes." />
            <BorderBeam duration={10} colorFrom={BRAND_FROM} colorTo={BRAND_TO} />
          </BeamTile>
        ),
      },
      {
        id: "border-beam-default",
        label: "Por defecto",
        note: "Naranja a violeta. Solo en la landing o en material de lanzamiento.",
        code: "<BorderBeam />",
        render: () => (
          <BeamTile>
            <PlanText title="Novedad" body="Llega la reserva por WhatsApp." />
            <BorderBeam duration={10} />
          </BeamTile>
        ),
      },
      {
        id: "border-beam-slow",
        label: "Lento",
        note: "Una vuelta cada 20 s: casi quieto, para algo que se queda a la vista mucho rato.",
        code: "<BorderBeam duration={20} />",
        render: () => (
          <BeamTile>
            <PlanText title="Cierre del mes" body="Tu resumen está listo." />
            <BorderBeam duration={20} colorFrom={BRAND_FROM} colorTo={BRAND_TO} />
          </BeamTile>
        ),
      },
      {
        id: "border-beam-double",
        label: "Doble",
        note: "Dos haces desfasados medio ciclo. Más ruido: solo en piezas de marca.",
        code: "<BorderBeam duration={12} />\n<BorderBeam duration={12} delay={6} />",
        render: () => (
          <BeamTile>
            <PlanText title="Barberlytics 3.0" body="Lo nuevo, en una página." />
            <BorderBeam duration={12} colorFrom={BRAND_FROM} colorTo={BRAND_TO} />
            <BorderBeam duration={12} delay={6} colorFrom={BRAND_TO} colorTo={BRAND_FROM} />
          </BeamTile>
        ),
      },
    ],
  },
  sizes: {
    lead: "El grosor del borde iluminado. 1,5 px es el que se usa; más grueso pesa.",
    items: [1, 1.5, 3].map((width) => ({
      id: `border-beam-w-${width}`,
      label: `${String(width).replace(".", ",")} px`,
      code: `<BorderBeam borderWidth={${width}} />`,
      render: () => (
        <BeamTile className="w-[160px]">
          <p className="text-xs font-medium text-text-primary">Plan Pro</p>
          <BorderBeam duration={10} borderWidth={width} colorFrom={BRAND_FROM} colorTo={BRAND_TO} />
        </BeamTile>
      ),
    })),
  },
  inAction: {
    lead: "La página de planes: el haz marca el recomendado y solo ese. Cámbialo y verás que se mueve, no se suma.",
    hint: "Elige otro plan",
    render: () => <PlanPicker />,
  },
  rules: [
    {
      title: "Un solo haz por pantalla",
      bad: {
        note: "Tres tarjetas con haz: ninguna es la recomendada y la vista vibra.",
        render: () => (
          <div className="flex gap-2">
            {PLANS.map((plan) => (
              <div key={plan.id} className="relative rounded-xl border border-border/60 bg-surface px-3 py-2 text-xs font-medium text-text-primary">
                {plan.name}
                <BorderBeam duration={6} />
              </div>
            ))}
          </div>
        ),
      },
      good: {
        note: "El haz en la única que se quiere destacar; las demás, quietas.",
        render: () => (
          <div className="flex gap-2">
            {PLANS.map((plan) => (
              <div key={plan.id} className="relative rounded-xl border border-border/60 bg-surface px-3 py-2 text-xs font-medium text-text-primary">
                {plan.name}
                {plan.id === "pro" && <BorderBeam duration={10} colorFrom={BRAND_FROM} colorTo={BRAND_TO} />}
              </div>
            ))}
          </div>
        ),
      },
    },
    {
      title: "Nunca sobre datos densos",
      bad: {
        note: "Un haz alrededor de una tabla de caja: distrae de las cifras que hay que leer.",
        render: () => (
          <div className="relative w-[240px] rounded-xl border border-border/60 bg-surface p-3">
            {["Efectivo · $412.000", "Tarjeta · $1.180.000", "Transferencia · $260.000"].map((row) => (
              <p key={row} className="border-b border-border/60 py-1 text-xs tabular-nums text-text-secondary last:border-0">{row}</p>
            ))}
            <BorderBeam duration={6} />
          </div>
        ),
      },
      good: {
        note: "Los datos van quietos; el haz se queda para una tarjeta suelta de marca.",
        render: () => (
          <div className="w-[240px] rounded-xl border border-border/60 bg-surface p-3">
            {["Efectivo · $412.000", "Tarjeta · $1.180.000", "Transferencia · $260.000"].map((row) => (
              <p key={row} className="border-b border-border/60 py-1 text-xs tabular-nums text-text-secondary last:border-0">{row}</p>
            ))}
          </div>
        ),
      },
    },
  ],
};

/* ── MovingBorderBeam ───────────────────────────────────────────────────────────────────── */

function SummarizeWithAi() {
  const [state, setState] = React.useState<"idle" | "working" | "done">("idle");
  const run = () => {
    setState("working");
    window.setTimeout(() => setState("done"), 1400);
  };
  return (
    <div className={cn(ACTION_CARD, "flex flex-col gap-3")}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">Andrés Gómez</p>
          <p className="text-xs text-text-muted">14 visitas · última hace 5 semanas</p>
        </div>
        {state !== "done" && (
          <button
            type="button"
            onClick={run}
            disabled={state === "working"}
            className="relative inline-flex h-9 items-center gap-2 rounded-full bg-surface px-4 text-sm font-medium text-text-primary shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-80"
          >
            <MovingBorderBeam mode="line" rx={18} ry={18} borderWidth={2} duration={state === "working" ? 1800 : 5000} />
            <ThemaIcon name="sparkles" className="size-4 text-ai-gradient-start" />
            {state === "working" ? "Resumiendo…" : "Resumir con IA"}
          </button>
        )}
      </div>
      {state === "done" && (
        <p className="dos-rise rounded-xl bg-muted/60 p-3 text-xs text-text-secondary">
          Viene cada 3 semanas a corte y barba con Mateo Ruiz; esta vez lleva 5. Le gusta el sábado temprano. Vale la pena escribirle.
        </p>
      )}
    </div>
  );
}

export const movingBorderBeamVisual: DocVisual = {
  variants: {
    lead: "Dos modos según la forma: el cometa para lo casi cuadrado, el trazo para lo ancho.",
    items: [
      {
        id: "moving-border-beam-line",
        label: "Trazo (line)",
        note: "Píldoras y tarjetas anchas: el trazo solo puede estar en un sitio.",
        code: '<MovingBorderBeam mode="line" rx={20} ry={20} />',
        render: () => (
          <div className="relative inline-flex h-10 items-center gap-2 rounded-full bg-surface px-5 text-sm font-medium text-text-primary shadow-card">
            <MovingBorderBeam mode="line" rx={20} ry={20} borderWidth={2} duration={5000} />
            <ThemaIcon name="sparkles" className="size-4 text-ai-gradient-start" /> Resumir con IA
          </div>
        ),
      },
      {
        id: "moving-border-beam-glow",
        label: "Cometa (glow)",
        note: "Botones de icono de 40 px, como los del rail de acciones.",
        code: '<MovingBorderBeam mode="glow" rx={12} ry={12} beamSize={90} />',
        render: () => (
          <button type="button" aria-label="Abrir Clipper" className="relative flex size-10 items-center justify-center rounded-[12px] bg-surface text-text-primary shadow-card">
            <MovingBorderBeam mode="glow" rx={12} ry={12} beamSize={90} duration={4000} />
            <ThemaIcon name="sparkles" className="relative size-4" />
          </button>
        ),
      },
    ],
  },
  sizes: {
    lead: "El ritmo dice cuánto está pasando: lento en reposo, rápido mientras la IA trabaja.",
    items: [
      { id: "moving-border-beam-rest", label: "Reposo · 6 s", ms: 6000 },
      { id: "moving-border-beam-normal", label: "Normal · 4 s", ms: 4000 },
      { id: "moving-border-beam-working", label: "Trabajando · 1,8 s", ms: 1800 },
    ].map((speed) => ({
      id: speed.id,
      label: speed.label,
      code: `<MovingBorderBeam mode="line" duration={${speed.ms}} />`,
      render: () => (
        <div className="relative inline-flex h-9 items-center gap-2 rounded-full bg-surface px-4 text-xs font-medium text-text-primary shadow-card">
          <MovingBorderBeam mode="line" rx={18} ry={18} borderWidth={2} duration={speed.ms} />
          <ThemaIcon name="sparkles" className="size-3.5 text-ai-gradient-start" /> Clipper
        </div>
      ),
    })),
  },
  inAction: {
    lead: "La ficha de un cliente: el haz dice «esto lo hace la IA» y acelera mientras resume. Al terminar se va.",
    hint: "Toca «Resumir con IA»",
    render: () => <SummarizeWithAi />,
  },
  rules: [
    {
      title: "Solo para lo que hace la IA",
      bad: {
        note: "En «Guardar» el haz promete algo que el botón no hace.",
        render: () => (
          <div className="relative inline-flex h-9 items-center rounded-full bg-surface px-4 text-sm font-medium text-text-primary shadow-card">
            <MovingBorderBeam mode="line" rx={18} ry={18} borderWidth={2} />
            Guardar cambios
          </div>
        ),
      },
      good: {
        note: "Guardar es un botón normal; el haz queda para la acción de IA.",
        render: () => (
          <div className="flex items-center gap-2">
            <Button size="sm">Guardar cambios</Button>
            <div className="relative inline-flex h-9 items-center gap-2 rounded-full bg-surface px-4 text-sm font-medium text-text-primary shadow-card">
              <MovingBorderBeam mode="line" rx={18} ry={18} borderWidth={2} />
              <ThemaIcon name="sparkles" className="size-4 text-ai-gradient-start" /> Redactar
            </div>
          </div>
        ),
      },
    },
    {
      title: "El modo según la forma",
      bad: {
        note: "El cometa en una píldora ancha toca arriba y abajo a la vez: parece partido.",
        render: () => (
          <div className="relative inline-flex h-10 w-[200px] items-center justify-center rounded-full bg-surface text-sm font-medium text-text-primary shadow-card">
            <MovingBorderBeam mode="glow" rx={20} ry={20} beamSize={160} />
            Resumir con IA
          </div>
        ),
      },
      good: {
        note: "En la píldora, el trazo; el cometa, para el botón cuadrado.",
        render: () => (
          <div className="relative inline-flex h-10 w-[200px] items-center justify-center rounded-full bg-surface text-sm font-medium text-text-primary shadow-card">
            <MovingBorderBeam mode="line" rx={20} ry={20} borderWidth={2} />
            Resumir con IA
          </div>
        ),
      },
    },
  ],
};

/* ── MagicCard ──────────────────────────────────────────────────────────────────────────── */

interface ChoiceProps {
  icon: React.ComponentProps<typeof ThemaIcon>["name"];
  title: string;
  hint: string;
}

function Choice({ icon, title, hint }: ChoiceProps) {
  return (
    <>
      <span className="tone-reveal-chip flex size-8 items-center justify-center rounded-lg">
        <ThemaIcon name={icon} className="size-4" />
      </span>
      <span className="text-sm font-semibold">{title}</span>
      <span className="text-xs text-text-secondary">{hint}</span>
    </>
  );
}

const CAMPAIGN_KINDS: { id: string; tone: Tone; icon: ChoiceProps["icon"]; title: string; hint: string }[] = [
  { id: "return", tone: "brand", icon: "loyalClients", title: "Que vuelvan", hint: "Clientes que pasaron su ritmo." },
  { id: "birthday", tone: "positive", icon: "award", title: "Cumpleaños", hint: "Un detalle la semana de su día." },
  { id: "review", tone: "warning", icon: "star", title: "Reseña", hint: "Pedirla al día siguiente." },
];

function CampaignKindPicker() {
  const [kind, setKind] = React.useState("return");
  const picked = CAMPAIGN_KINDS.find((item) => item.id === kind);
  return (
    <div className={cn(ACTION_CARD, "flex flex-col gap-3")}>
      <p className="text-sm font-semibold text-text-primary">¿Qué campaña quieres lanzar?</p>
      <div className="flex flex-col gap-2" role="radiogroup" aria-label="Tipo de campaña">
        {CAMPAIGN_KINDS.map((item) => (
          <MagicCard
            key={item.id}
            role="radio"
            aria-checked={kind === item.id}
            tone={item.tone}
            isSelected={kind === item.id}
            onClick={() => setKind(item.id)}
            contentClassName="flex-col items-start gap-1.5"
          >
            <Choice icon={item.icon} title={item.title} hint={item.hint} />
          </MagicCard>
        ))}
      </div>
      <p key={kind} className="dos-rise text-xs text-text-muted">Siguiente: a quién se envía «{picked?.title}».</p>
    </div>
  );
}

function SelectableCard({ children, ...props }: React.ComponentProps<typeof MagicCard>) {
  const [selected, setSelected] = React.useState(false);
  return (
    <MagicCard {...props} isSelected={selected} onClick={() => setSelected((value) => !value)}>
      {children}
    </MagicCard>
  );
}

export const magicCardVisual: DocVisual = {
  variants: {
    lead: "Una tarjeta que se elige. Toca cada una: cambia el color con el que queda elegida.",
    items: [
      {
        id: "magic-card-primary",
        label: "Marca",
        note: "Una opción sola o un par sí/no: se elige en el azul de la marca.",
        code: "<MagicCard isSelected={selected}>…</MagicCard>",
        render: () => (
          <SelectableCard className="w-[200px]" contentClassName="flex-col items-start gap-2">
            <Choice icon="calendar" title="Agenda por días" hint="Lo que ve el barbero." />
          </SelectableCard>
        ),
      },
      {
        id: "magic-card-tone",
        label: "Con tono",
        note: "Cuando cada opción ya tiene su color en el producto.",
        code: '<MagicCard tone="positive" isSelected={selected}>…</MagicCard>',
        render: () => (
          <SelectableCard tone="positive" className="w-[200px]" contentClassName="flex-col items-start gap-2">
            <Choice icon="award" title="Cumpleaños" hint="Un detalle en su semana." />
          </SelectableCard>
        ),
      },
      {
        id: "magic-card-ai",
        label: "IA",
        note: "La opción que hace la IA, con su malla. Ignora `tone`.",
        code: '<MagicCard variant="ai" isSelected={selected}>…</MagicCard>',
        render: () => (
          <SelectableCard variant="ai" className="w-[200px]" contentClassName="flex-col items-start gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <ThemaIcon name="sparkles" className="size-4" /> Que Clipper la arme
            </span>
            <span className="text-xs text-text-secondary">A partir de tu objetivo.</span>
          </SelectableCard>
        ),
      },
    ],
  },
  states: {
    lead: "En reposo, al pasar y elegida. El borde de 1,5 px ya está reservado: nada salta.",
    items: [
      {
        id: "magic-card-rest",
        label: "Reposo",
        render: () => (
          <MagicCard className="w-[200px]" contentClassName="flex-col items-start gap-2">
            <Choice icon="star" title="Reseña" hint="Pedirla al día siguiente." />
          </MagicCard>
        ),
      },
      {
        id: "magic-card-selected",
        label: "Elegida",
        render: () => (
          <MagicCard isSelected className="w-[200px]" contentClassName="flex-col items-start gap-2">
            <Choice icon="star" title="Reseña" hint="Pedirla al día siguiente." />
          </MagicCard>
        ),
      },
      {
        id: "magic-card-selected-tone",
        label: "Elegida con tono",
        render: () => (
          <MagicCard isSelected tone="warning" className="w-[200px]" contentClassName="flex-col items-start gap-2">
            <Choice icon="star" title="Reseña" hint="Pedirla al día siguiente." />
          </MagicCard>
        ),
      },
    ],
  },
  inAction: {
    lead: "Crear una campaña: tres caminos, cada uno en su color. Se elige uno y el siguiente paso lo nombra.",
    hint: "Elige un tipo",
    render: () => <CampaignKindPicker />,
  },
  rules: [
    {
      title: "Se elige, no se lee",
      bad: {
        note: "Una cifra en MagicCard: parece que se puede tocar y no hace nada.",
        render: () => (
          <MagicCard className="w-[200px]" contentClassName="flex-col items-start gap-1">
            <span className="text-xs text-text-muted">Ingresos de hoy</span>
            <span className="text-lg font-semibold tabular-nums text-text-primary">$1.852.000</span>
          </MagicCard>
        ),
      },
      good: {
        note: "Las cifras van en una tarjeta quieta; MagicCard es para elegir.",
        render: () => (
          <div className="flex w-[200px] flex-col gap-1 rounded-xl border border-border/60 bg-surface p-4">
            <span className="text-xs text-text-muted">Ingresos de hoy</span>
            <span className="text-lg font-semibold tabular-nums text-text-primary">$1.852.000</span>
          </div>
        ),
      },
    },
    {
      title: "Corta: icono, título y una línea",
      bad: {
        note: "Un párrafo y un botón dentro: ya es un botón, no cabe otro.",
        render: () => (
          <MagicCard className="w-[220px]" contentClassName="flex-col items-start gap-2">
            <span className="text-sm font-semibold">Que vuelvan</span>
            <span className="text-xs text-text-secondary">Enviamos un mensaje a los clientes que superaron su ritmo habitual de visita, con un enlace para reservar y, si quieres, un descuento.</span>
            <span className="rounded-md bg-primary px-2 py-1 text-xs text-primary-foreground">Configurar</span>
          </MagicCard>
        ),
      },
      good: {
        note: "Lo justo para decidir; el detalle viene en el paso siguiente.",
        render: () => (
          <MagicCard tone="brand" className="w-[220px]" contentClassName="flex-col items-start gap-2">
            <Choice icon="loyalClients" title="Que vuelvan" hint="Clientes que pasaron su ritmo." />
          </MagicCard>
        ),
      },
    },
  ],
};

/* ── FluidHighlight ─────────────────────────────────────────────────────────────────────── */

const HIGHLIGHT_ITEM =
  "relative z-[1] flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-text-primary outline-none [&_svg]:size-4";

interface HighlightAction {
  icon: React.ComponentProps<typeof ThemaIcon>["name"];
  label: string;
  isDestructive?: boolean;
}

const APPOINTMENT_ACTIONS: HighlightAction[] = [
  { icon: "check", label: "Marcar como atendida" },
  { icon: "calendar", label: "Reagendar" },
  { icon: "send", label: "Enviar recordatorio" },
  { icon: "close", label: "Cancelar cita", isDestructive: true },
];

function HighlightMenu({ actions, className, onPick }: { actions: HighlightAction[]; className?: string; onPick?: (label: string) => void }) {
  const [active, setActive] = React.useState<number | null>(null);
  return (
    <div className={cn("relative w-56 rounded-xl bg-popover p-1.5 border border-border/60 shadow-drawer", className)} onPointerLeave={() => setActive(null)}>
      <FluidHighlight />
      {actions.map((action, index) => (
        <button
          key={action.label}
          type="button"
          data-highlighted={active === index ? "" : undefined}
          data-variant={action.isDestructive ? "destructive" : undefined}
          onPointerEnter={() => setActive(index)}
          onFocus={() => setActive(index)}
          onClick={() => onPick?.(action.label)}
          className={cn(HIGHLIGHT_ITEM, action.isDestructive && "text-destructive-text [&_svg]:text-destructive-text")}
        >
          <ThemaIcon name={action.icon} /> {action.label}
        </button>
      ))}
    </div>
  );
}

function AppointmentMenu() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <div className={cn(ACTION_CARD, "flex flex-col gap-3")}>
      <div>
        <p className="text-sm font-semibold text-text-primary">10:30 · Andrés Gómez</p>
        <p className="mt-1 text-xs text-text-muted">Corte clásico y barba con Mateo Ruiz · $45.000</p>
        {picked && <p key={picked} className="dos-rise mt-3 text-xs text-text-secondary">Elegiste: {picked}</p>}
      </div>
      <HighlightMenu actions={APPOINTMENT_ACTIONS} onPick={setPicked} className="w-full" />
    </div>
  );
}

export const fluidHighlightVisual: DocVisual = {
  variants: {
    lead: "La píldora que sigue al ítem activo. Pasa el cursor: se desliza, no salta.",
    items: [
      {
        id: "fluid-highlight-default",
        label: "Normal",
        note: "El fondo del ítem activo en menús, selects y comandos.",
        code: "<FluidHighlight />",
        render: () => <HighlightMenu actions={APPOINTMENT_ACTIONS.slice(0, 3)} className="w-52" />,
      },
      {
        id: "fluid-highlight-destructive",
        label: "Destructiva",
        note: 'En un ítem con data-variant="destructive" la píldora se tiñe de rojo.',
        code: '<div data-highlighted data-variant="destructive">Cancelar cita</div>',
        render: () => <HighlightMenu actions={APPOINTMENT_ACTIONS.slice(2)} className="w-52" />,
      },
    ],
  },
  inAction: {
    lead: "Las acciones de una cita en la agenda: la píldora acompaña al cursor y se pone roja en «Cancelar».",
    hint: "Pasa el cursor por el menú",
    render: () => <AppointmentMenu />,
  },
  rules: [
    {
      title: "Los ítems no pintan su propio hover",
      bad: {
        note: "Con hover:bg en cada ítem se ven dos fondos y la píldora no se nota.",
        render: () => (
          <div className="relative w-52 rounded-xl bg-popover p-1.5 border border-border/60">
            {APPOINTMENT_ACTIONS.slice(0, 3).map((action, index) => (
              <div key={action.label} className={cn(HIGHLIGHT_ITEM, "hover:bg-muted", index === 1 && "bg-muted")}>
                <ThemaIcon name={action.icon} /> {action.label}
              </div>
            ))}
          </div>
        ),
      },
      good: {
        note: "Los ítems sin fondo; la única píldora es la que se desliza.",
        render: () => <HighlightMenu actions={APPOINTMENT_ACTIONS.slice(0, 3)} className="w-52" />,
      },
    },
    {
      title: "Ya viene en menús, selects y comandos",
      bad: {
        note: "Montar otra FluidHighlight dentro de un DropdownMenu duplica la píldora.",
        render: () => (
          <div className="relative w-52 rounded-xl bg-popover p-1.5 border border-border/60">
            <span className="absolute inset-x-1.5 top-1.5 h-8 rounded-lg bg-accent" />
            <span className="absolute inset-x-2.5 top-2.5 h-8 rounded-lg bg-accent/70" />
            {APPOINTMENT_ACTIONS.slice(0, 3).map((action) => (
              <div key={action.label} className={HIGHLIGHT_ITEM}>
                <ThemaIcon name={action.icon} /> {action.label}
              </div>
            ))}
          </div>
        ),
      },
      good: {
        note: "Úsala a mano solo en listas propias; en las del sistema ya está.",
        render: () => <HighlightMenu actions={APPOINTMENT_ACTIONS.slice(0, 3)} className="w-52" />,
      },
    },
  ],
};

/* ── BarberlyticsLogo ───────────────────────────────────────────────────────────────────── */

function LogoSurface({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-center rounded-xl border border-border/60 bg-surface px-5 py-4 text-text-primary", className)}>{children}</div>;
}

function NavChrome({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-center rounded-xl bg-surface-nav px-5 py-4 text-nav-foreground", className)}>{children}</div>;
}

type LogoPlace = "login" | "rail" | "receipt";

const LOGO_PLACES: { id: LogoPlace; label: string }[] = [
  { id: "login", label: "Entrada" },
  { id: "rail", label: "Rail" },
  { id: "receipt", label: "Recibo" },
];

function LogoInPlace() {
  const [place, setPlace] = React.useState<LogoPlace>("login");
  return (
    <div className={cn(ACTION_CARD, "flex flex-col gap-3")}>
      <div className="flex gap-1" role="tablist" aria-label="Dónde va el logo">
        {LOGO_PLACES.map((item) => (
          <Button key={item.id} role="tab" aria-selected={place === item.id} size="xs" variant={place === item.id ? "secondary" : "ghost"} onClick={() => setPlace(item.id)}>
            {item.label}
          </Button>
        ))}
      </div>
      <div key={place} className="dos-rise">
        {place === "login" && (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-border/60 bg-surface p-6 text-text-primary">
            <BarberlyticsLogo height={32} />
            <p className="text-sm text-text-secondary">Entra con tu celular</p>
            <div className="h-9 w-full max-w-[220px] rounded-md border border-border/60 bg-muted" />
          </div>
        )}
        {place === "rail" && (
          <div className="flex gap-3">
            <NavChrome className="flex-col gap-4 px-3 py-4">
              <BarberlyticsLogo variant="mark" height={20} />
              {(["calendar", "users", "cashRegister"] as const).map((icon) => (
                <ThemaIcon key={icon} name={icon} className="size-4 opacity-70" />
              ))}
            </NavChrome>
            <div className="flex-1 rounded-2xl border border-dashed border-border/60" />
          </div>
        )}
        {place === "receipt" && (
          <div className="flex flex-col gap-2 rounded-2xl border border-border/60 bg-surface p-6 text-text-primary">
            <BarberlyticsLogo gradient="mono" height={18} className="text-text-muted" />
            <p className="mt-2 text-sm font-semibold">Recibo · Corte y barba</p>
            <p className="text-xs tabular-nums text-text-secondary">$45.000 · Tarjeta · 16 dic</p>
          </div>
        )}
      </div>
    </div>
  );
}

export const barberlyticsLogoVisual: DocVisual = {
  variants: {
    lead: "Dos formas y tres colores. La forma la dice el espacio; el color, la superficie.",
    items: [
      { id: "barberlytics-logo-wordmark", label: "Logotipo", note: "El nombre completo: entrada, landing, correos.", code: "<BarberlyticsLogo />", render: () => <LogoSurface><BarberlyticsLogo height={28} /></LogoSurface> },
      { id: "barberlytics-logo-mark", label: "Isotipo", note: "La flecha sola: rail, favicon, avatar de la app.", code: '<BarberlyticsLogo variant="mark" />', render: () => <LogoSurface><BarberlyticsLogo variant="mark" height={32} /></LogoSurface> },
      { id: "barberlytics-logo-ai", label: "IA", note: "Solo en superficies de IA, como la entrada de Clipper.", code: '<BarberlyticsLogo gradient="ai" />', render: () => <LogoSurface><BarberlyticsLogo gradient="ai" height={28} /></LogoSurface> },
      { id: "barberlytics-logo-mono", label: "Una tinta", note: "Recibos, impresos y cromo oscuro: sin gradiente.", code: '<BarberlyticsLogo gradient="mono" />', render: () => <NavChrome><BarberlyticsLogo gradient="mono" height={28} /></NavChrome> },
    ],
  },
  sizes: {
    lead: "Cambia solo el alto; el ancho sale de la proporción. Por debajo de 20 px, el isotipo.",
    items: [
      { id: "barberlytics-logo-mark-16", label: "Isotipo 16", code: '<BarberlyticsLogo variant="mark" height={16} />', render: () => <BarberlyticsLogo variant="mark" height={16} className="text-text-primary" /> },
      { id: "barberlytics-logo-word-20", label: "Logotipo 20", code: "<BarberlyticsLogo height={20} />", render: () => <BarberlyticsLogo height={20} className="text-text-primary" /> },
      { id: "barberlytics-logo-word-32", label: "Logotipo 32", code: "<BarberlyticsLogo height={32} />", render: () => <BarberlyticsLogo height={32} className="text-text-primary" /> },
    ],
  },
  inAction: {
    lead: "El mismo logo en tres sitios del producto: completo en la entrada, flecha en el rail, una tinta en el recibo.",
    hint: "Cambia de sitio",
    render: () => <LogoInPlace />,
  },
  rules: [
    {
      title: "No se estira ni se recolorea",
      bad: {
        note: "Con width y un color a mano se deforma y deja de seguir al tema.",
        render: () => <LogoSurface><BarberlyticsLogo height={28} gradient="mono" className="text-info-text" style={{ width: 200, height: 20 }} preserveAspectRatio="none" /></LogoSurface>,
      },
      good: {
        note: "Solo height; el color lo pone el tema activo.",
        render: () => <LogoSurface><BarberlyticsLogo height={28} /></LogoSurface>,
      },
    },
    {
      title: "En la app manda la barbería",
      bad: {
        note: "El logo de Barberlytics en la cabecera compite con el de la barbería del cliente.",
        render: () => (
          <div className="flex w-[260px] items-center gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3 text-text-primary">
            <BarberlyticsLogo height={18} />
            <span className="text-sm font-semibold">El Corte Fino</span>
          </div>
        ),
      },
      good: {
        note: "Arriba el isologo y el nombre de la barbería; Barberlytics, discreto en el pie.",
        render: () => (
          <div className="flex w-[260px] flex-col gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3 text-text-primary">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-muted"><ThemaIcon name="barbershop" className="size-4" /></span>
              <span className="flex flex-col leading-tight"><span className="text-sm font-semibold">El Corte Fino</span><span className="text-xs text-text-muted">Barbería</span></span>
            </div>
            <BarberlyticsLogo gradient="mono" height={12} className="self-end text-text-muted" />
          </div>
        ),
      },
    },
  ],
};

/* ── ThemaLogo ──────────────────────────────────────────────────────────────────────────── */

function DarkSurface({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-center gap-6 rounded-xl bg-surface-nav px-5 py-4", className)}>{children}</div>;
}

function ShellFooter() {
  const [isDark, setIsDark] = React.useState(false);
  return (
    <div className={cn(ACTION_CARD, "flex flex-col gap-3")}>
      <Button size="xs" variant="ghost" className="self-start" onClick={() => setIsDark((value) => !value)}>
        <ThemaIcon name={isDark ? "sun" : "moon"} /> {isDark ? "Ver en claro" : "Ver en oscuro"}
      </Button>
      <div className={cn("overflow-hidden rounded-2xl border border-border/60 bg-surface", isDark && "dark")}>
        <div className="h-24 bg-muted/40" />
        <footer className="flex items-center justify-center gap-2 border-t border-border/60 bg-surface px-4 py-2.5 text-xs text-text-muted">
          <ThemaLogo size={16} color="var(--color-text-muted)" className="hover:scale-100" />
          <span className="font-bold tracking-tight">Thema</span>
          <span className="opacity-50">|</span>
          <span>Términos</span>
          <span>Privacidad</span>
        </footer>
      </div>
    </div>
  );
}

export const themaLogoVisual: DocVisual = {
  variants: {
    lead: "Un isotipo, tres tintas. Blanco sobre oscuro; sobre claro, el color del texto.",
    items: [
      { id: "thema-logo-white", label: "Blanco", note: "El valor por defecto: rail, cabecera y pantallas oscuras.", code: "<ThemaLogo />", render: () => <DarkSurface><ThemaLogo size={32} /></DarkSurface> },
      { id: "thema-logo-current", label: "Del texto", note: 'color="currentColor": hereda el color de quien lo contiene.', code: '<ThemaLogo color="currentColor" />', render: () => <LogoSurface className="text-primary"><ThemaLogo size={32} color="currentColor" /></LogoSurface> },
      { id: "thema-logo-muted", label: "Apagado", note: "En el pie del marco, donde firma sin pedir atención.", code: '<ThemaLogo size={16} color="var(--color-text-muted)" />', render: () => <LogoSurface><ThemaLogo size={32} color="var(--color-text-muted)" /></LogoSurface> },
    ],
  },
  sizes: {
    lead: "size fija el ancho; el alto sale de la proporción 24:25.",
    items: [16, 24, 32, 48].map((size) => ({
      id: `thema-logo-s-${size}`,
      label: `${size} px`,
      code: `<ThemaLogo size={${size}} />`,
      render: () => <DarkSurface className="px-3 py-3"><ThemaLogo size={size} /></DarkSurface>,
    })),
  },
  inAction: {
    lead: "La firma del pie de cada pantalla: pequeño, apagado y sin escalar al pasar. Pruébalo en claro y oscuro.",
    hint: "Cambia el modo",
    render: () => <ShellFooter />,
  },
  rules: [
    {
      title: "Contraste con el fondo",
      bad: {
        note: "Blanco por defecto sobre una superficie clara: desaparece.",
        render: () => <LogoSurface className="w-[200px]"><ThemaLogo size={32} /></LogoSurface>,
      },
      good: {
        note: "Sobre claro, currentColor o un color con contraste.",
        render: () => <LogoSurface className="w-[200px] text-text-primary"><ThemaLogo size={32} color="currentColor" /></LogoSurface>,
      },
    },
    {
      title: "Con aire alrededor",
      bad: {
        note: "Pegado al texto y al borde, no se lee como marca.",
        render: () => (
          <DarkSurface className="w-[200px] gap-0 p-1">
            <ThemaLogo size={24} />
            <span className="text-sm font-semibold text-nav-foreground">Thema</span>
          </DarkSurface>
        ),
      },
      good: {
        note: "Al menos la mitad de su tamaño libre alrededor.",
        render: () => (
          <DarkSurface className="w-[200px] gap-3 p-5">
            <ThemaLogo size={24} />
            <span className="text-sm font-semibold tracking-tight text-nav-foreground">Thema</span>
          </DarkSurface>
        ),
      },
    },
  ],
};
