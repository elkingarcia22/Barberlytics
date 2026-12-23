import * as React from "react";
import { ThemaIcon } from "@/icons";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { FluidHighlight } from "@/components/ui/fluid-highlight";
import { MagicCard } from "@/components/ui/magic-card";
import { MovingBorderBeam } from "@/components/ui/moving-border-beam";
import type { Tone } from "@/lib/tone";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { borderBeamMolde, fluidHighlightMolde, magicCardMolde, movingBorderBeamMolde } from "./brandVisuals2";

/**
 * Los bloques visuales de los efectos (BorderBeam, MovingBorderBeam, MagicCard y FluidHighlight);
 * los logos viven en `brandVisualsLogos.tsx`. Un efecto en una pantalla de producto es fondo, no
 * protagonista: uno por pantalla y nunca sobre datos densos.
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
  { id: "pro", name: "Pro", price: "$149.000", body: "Hasta 3 sucursales · nómina y campañas" },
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
  ...borderBeamMolde,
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
            <PlanText title="Plan Barbería" body="El que más eligen las barberías de 2 sucursales." />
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
          <p className="text-xs font-medium text-text-primary">Plan Barbería</p>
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
  ...movingBorderBeamMolde,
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
  ...magicCardMolde,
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
  ...fluidHighlightMolde,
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
