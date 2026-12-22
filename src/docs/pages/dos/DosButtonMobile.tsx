import * as React from "react";

import { Button } from "@/components/ui/button";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";

import { PhoneDemo } from "../../mobile/PlatformView";
import { usePhoneChannel } from "../../mobile/platformViewState";

/**
 * Las secciones de Botón con la vista «Móvil». Cada una es el teléfono y, al lado, la misma clase de
 * control que tiene la sección de la web (tarjetas para tocar, la regla, los estados que se recorren,
 * los pasos): mover uno mueve el otro, en los dos sentidos. Lo que pasa en el teléfono se cuenta aquí.
 */

const PHONE_HEIGHT = 600;

function Stage({ phone, children }: { phone: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid items-start gap-8 md:grid-cols-[320px_minmax(0,1fr)]">
      {phone}
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-xs text-text-muted">
      <ThemaIcon name="pointer" className="size-3.5" />
      {children}
    </p>
  );
}

function NativeCode({ code }: { code: string }) {
  return <code className="block rounded-xl bg-surface-subtle px-3 py-2 font-mono text-xs text-text-primary">{code}</code>;
}

/* ── Tipos ──────────────────────────────────────────────────────────────────────────────── */

type Variant = "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";

const TYPES: readonly { variant: Variant; name: string; label: string; where: string }[] = [
  { variant: "default", name: "Principal", label: "Cobrar", where: "Abajo y a lo ancho, al alcance del pulgar. Uno por pantalla." },
  { variant: "outline", name: "Contorno", label: "Reagendar", where: "Debajo del principal, nunca a la par: en el teléfono no caben dos de igual peso." },
  { variant: "secondary", name: "Secundario", label: "Agregar nota", where: "Dentro de la tarjeta, como apoyo de lo que se está viendo." },
  { variant: "ghost", name: "Fantasma", label: "Omitir", where: "Arriba, en la barra: salir sin hacer nada." },
  { variant: "destructive", name: "Destructivo", label: "Cancelar la cita", where: "Lejos del principal, para no tocarlo por error. Pide confirmar." },
  { variant: "link", name: "Enlace", label: "Ver historial", where: "Dentro del texto, para ir a otra pantalla." },
];

export function MobileTypes() {
  const [variant, setVariant] = React.useState<Variant>("default");
  const channel = usePhoneChannel((name, value) => {
    if (name === "variant" && TYPES.some((type) => type.variant === value)) setVariant(value as Variant);
  });
  const choose = (next: Variant) => {
    setVariant(next);
    channel.send("variant", next);
  };
  const current = TYPES.find((type) => type.variant === variant) ?? TYPES[0];
  const code = variant === "default" ? `<Button>${current.label}</Button>` : `<Button variant="${variant}">${current.label}</Button>`;
  return (
    <Stage phone={<PhoneDemo id="button" section="tipos" title="Tipos de botón en la app" height={PHONE_HEIGHT} channel={channel} />}>
      <div role="radiogroup" aria-label="Tipos de botón" className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
        {TYPES.map((type, i) => {
          const selected = type.variant === variant;
          return (
            <button
              key={type.variant}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => choose(type.variant)}
              className={cn(
                "dos-rise group/type flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/60 hover:-translate-y-0.5 hover:border-border-strong",
              )}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="flex h-20 items-center justify-center bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:12px_12px]">
                <span inert className="transition-transform duration-300 group-hover/type:scale-105">
                  <Button asChild size="sm" variant={type.variant}>
                    <span>{type.label}</span>
                  </Button>
                </span>
              </span>
              <span className="flex items-center justify-between gap-2 border-t border-border/60 px-3 py-2">
                <span className="text-xs font-semibold text-text-primary">{type.name}</span>
                <span className={cn("size-1.5 rounded-full transition-colors", selected ? "bg-primary" : "bg-border")} />
              </span>
            </button>
          );
        })}
      </div>
      <div key={variant} className="dos-rise space-y-3 rounded-2xl border border-border/60 bg-card/70 p-4">
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">{current.name}.</span> {current.where}
        </p>
        <NativeCode code={code} />
      </div>
      <Hint>Toca una tarjeta o un botón del teléfono: los dos se mueven juntos.</Hint>
    </Stage>
  );
}

/* ── Tamaños ────────────────────────────────────────────────────────────────────────────── */

type Size = "xs" | "sm" | "default" | "lg";
const TOUCH = 44;
const SIZES: readonly { size: Size; name: string; height: number; use: string }[] = [
  { size: "xs", name: "Mini", height: 28, use: "Dentro de chips y filas densas." },
  { size: "sm", name: "Pequeño", height: 36, use: "Acciones dentro de una tarjeta." },
  { size: "default", name: "Normal", height: 44, use: "Lo normal: el mínimo que pide Apple para el dedo." },
  { size: "lg", name: "Grande", height: 52, use: "La acción de toda la pantalla: cobrar, confirmar." },
];
/** Escala de la regla: px de pantalla por punto. */
const RULER_SCALE = 1.4;

export function MobileSizes() {
  const [size, setSize] = React.useState<Size>("default");
  const channel = usePhoneChannel((name, value) => {
    if (name === "size" && SIZES.some((item) => item.size === value)) setSize(value as Size);
  });
  const choose = (next: Size) => {
    setSize(next);
    channel.send("size", next);
  };
  const current = SIZES.find((item) => item.size === size) ?? SIZES[2];
  const slop = Math.max(0, (TOUCH - current.height) / 2);
  return (
    <Stage phone={<PhoneDemo id="button" section="tamanos" title="Tamaños de botón en la app" height={PHONE_HEIGHT} channel={channel} />}>
      <div className="rounded-3xl border border-border/60 bg-card/60 p-5">
        <div className="relative flex h-[110px] items-end justify-around gap-4" role="radiogroup" aria-label="Tamaños">
          {/* La línea de los 44 pt: lo que esté por debajo se completa con zona de toque. */}
          <span aria-hidden className="absolute inset-x-0 border-t border-dashed border-primary/50" style={{ bottom: TOUCH * RULER_SCALE }} />
          <span aria-hidden className="absolute right-0 font-mono text-[10px] text-primary" style={{ bottom: TOUCH * RULER_SCALE + 4 }}>
            44 pt
          </span>
          {SIZES.map((item) => {
            const selected = item.size === size;
            return (
              <button
                key={item.size}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${item.name}, ${item.height} puntos`}
                onPointerEnter={() => choose(item.size)}
                onClick={() => choose(item.size)}
                className="group/size flex w-16 flex-col items-center justify-end focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "w-full rounded-lg transition-all duration-500 ease-out-expo",
                    selected ? "bg-primary shadow-glow-brand" : "bg-text-muted/25 group-hover/size:bg-text-muted/45",
                  )}
                  style={{ height: item.height * RULER_SCALE }}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex justify-around gap-4">
          {SIZES.map((item) => (
            <span key={item.size} className={cn("w-16 text-center font-mono text-[11px]", item.size === size ? "font-semibold text-text-primary" : "text-text-muted")}>
              {item.height}
            </span>
          ))}
        </div>
      </div>
      <div key={size} className="dos-rise space-y-3 rounded-2xl border border-border/60 bg-card/70 p-4">
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">
            {current.name} · {current.height} pt.
          </span>{" "}
          {current.use}
        </p>
        <p className="text-sm text-text-secondary">
          {slop > 0 ? `No crece, pero recibe el dedo ${slop} pt más arriba y abajo (hitSlop) hasta llegar a 44.` : "Ya llega a la zona de toque mínima: no necesita más."}
        </p>
        <NativeCode code={size === "default" ? "<Button>Cobrar</Button>" : `<Button size="${size}">Cobrar</Button>`} />
      </div>
      <Hint>Pasa por la regla o elige un tamaño en el teléfono.</Hint>
    </Stage>
  );
}

/* ── Estados ────────────────────────────────────────────────────────────────────────────── */

type StateId = "rest" | "pressed" | "loading" | "disabled";
const STATES: readonly { id: StateId; label: string; what: string }[] = [
  { id: "rest", label: "Reposo", what: "Sin «encima» ni foco a la vista: en el teléfono no hay puntero." },
  { id: "pressed", label: "Pulsado", what: "Se hunde un poco y vibra suave. En Android, además, la onda del sistema." },
  { id: "loading", label: "Cargando", what: "El texto dice lo que pasa («Cobrando…») y no se puede tocar dos veces." },
  { id: "disabled", label: "Desactivado", what: "Atenuado; el lector lo dice. Mejor explicar qué falta que apagarlo sin más." },
];
const STATE_STEP_MS = 1800;

export function MobileStates() {
  const [state, setState] = React.useState<StateId>("rest");
  const [auto, setAuto] = React.useState(true);
  const channel = usePhoneChannel((name, value) => {
    if (name !== "state" || !STATES.some((item) => item.id === value)) return;
    setAuto(false);
    setState(value as StateId);
  });
  const { send } = channel;
  React.useEffect(() => {
    send("state", state);
  }, [send, state]);
  React.useEffect(() => {
    if (!auto) return;
    const timer = window.setInterval(() => {
      setState((current) => STATES[(STATES.findIndex((item) => item.id === current) + 1) % STATES.length].id);
    }, STATE_STEP_MS);
    return () => window.clearInterval(timer);
  }, [auto]);
  const current = STATES.find((item) => item.id === state) ?? STATES[0];
  return (
    <Stage phone={<PhoneDemo id="button" section="estados" title="Estados del botón en la app" height={PHONE_HEIGHT} channel={channel} />}>
      <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="Estado">
        {STATES.map((item) => {
          const selected = item.id === state;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setAuto(false);
                setState(item.id);
              }}
              className={cn(
                "relative flex items-center justify-between overflow-hidden rounded-xl border px-4 py-3 text-sm transition-all",
                selected ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-transparent text-text-secondary hover:bg-muted",
              )}
            >
              {item.label}
              {selected && <ThemaIcon name="check" className="size-4 text-primary" />}
              {/* Mientras se recorren solos, una barra dice cuánto falta para el siguiente. */}
              {selected && auto && (
                <span key={state} aria-hidden className="absolute bottom-0 left-0 h-0.5 w-full origin-left animate-[dos-fill_1800ms_linear_both] bg-primary/60" />
              )}
            </button>
          );
        })}
      </div>
      <div key={state} className="dos-rise rounded-2xl border border-border/60 bg-card/70 p-4 text-sm text-text-secondary">
        <span className="font-semibold text-text-primary">{current.label}.</span> {current.what}
      </div>
      <Hint>{auto ? "Se recorren solos; elige uno para fijarlo o toca el botón del teléfono." : "Fijado. Toca el botón del teléfono para pulsarlo."}</Hint>
    </Stage>
  );
}

/* ── En acción ──────────────────────────────────────────────────────────────────────────── */

type Step = "tap" | "haptic" | "loading" | "done";
const STEPS: readonly { id: Step; icon: IconName; title: string; body: string }[] = [
  { id: "tap", icon: "pointer", title: "Toca", body: "El botón se hunde bajo el dedo." },
  { id: "haptic", icon: "bolt", title: "Vibra", body: "Un golpe suave confirma que lo tomó." },
  { id: "loading", icon: "clock", title: "Espera al servidor", body: "«Cobrando…»: no se puede tocar dos veces." },
  { id: "done", icon: "success", title: "Avisa", body: "El aviso sale abajo, donde está la mano." },
];
const LOOP_MS = 6000;

export function MobileInAction() {
  const [step, setStep] = React.useState<Step | null>(null);
  const [buzz, setBuzz] = React.useState(0);
  const [playing, setPlaying] = React.useState(true);
  const runs = React.useRef(0);
  const channel = usePhoneChannel((name, value) => {
    if (name !== "step") return;
    const next = STEPS.find((item) => item.id === value)?.id ?? null;
    setStep(next);
    if (next === "haptic") setBuzz((n) => n + 1);
  });
  const { send } = channel;
  const play = React.useCallback(() => {
    runs.current += 1;
    send("play", String(runs.current));
  }, [send]);
  React.useEffect(() => {
    if (!playing) return;
    const first = window.setTimeout(play, 1200);
    const timer = window.setInterval(play, LOOP_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [playing, play]);
  const active = step ? STEPS.findIndex((item) => item.id === step) : -1;
  return (
    <Stage phone={<PhoneDemo id="button" section="en-accion" title="El botón cobrando en la app" height={PHONE_HEIGHT} channel={channel} buzz={buzz} />}>
      <ol className="relative space-y-2 pl-0">
        {STEPS.map((item, index) => {
          const isActive = index === active;
          const isPast = active > index;
          return (
            <li
              key={item.id}
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-3.5 transition-all duration-300",
                isActive ? "border-primary/60 bg-primary/10 shadow-glow-brand" : "border-border/60 bg-card/60",
                isPast && "opacity-70",
              )}
            >
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors",
                  isActive ? "bg-primary text-primary-foreground" : isPast ? "bg-primary/20 text-primary" : "bg-surface-muted text-text-muted",
                )}
              >
                <ThemaIcon name={isPast ? "check" : item.icon} className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-text-primary">
                  {index + 1}. {item.title}
                </span>
                <span className="block text-sm text-text-secondary">{item.body}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={play}>
          <ThemaIcon name="refresh" />
          Reproducir
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setPlaying((value) => !value)}>
          <ThemaIcon name={playing ? "pause" : "rotateRight"} />
          {playing ? "Pausar la repetición" : "Repetir sola"}
        </Button>
      </div>
      <NativeCode code={'<Button size="lg" fullWidth haptic="success" loading={cobrando} loadingLabel="Cobrando…">'} />
      <Hint>En el teléfono de verdad, el paso 2 se siente en la mano; aquí tiembla el marco.</Hint>
    </Stage>
  );
}
