import * as React from "react";
import { ClipperOrb } from "@/components/ai-interaction";
import { Spinner } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { useVoice } from "./useVoice";

/**
 * Un momento se enseña donde vive: el éxito en un aviso, el borrar en su diálogo, el botón como
 * botón. `render` recibe cada trozo del texto ya pintado (con o sin subrayados), así la misma
 * pieza sirve para el «antes» y el «después».
 */

type Render = (text: string) => React.ReactNode;

interface SurfaceProps {
  moment: string;
  text: string;
  render: Render;
}

/** «Título · descripción» en dos. */
const split = (text: string, separator = " · ") => {
  const at = text.indexOf(separator);
  return at < 0 ? [text, ""] : [text.slice(0, at), text.slice(at + separator.length)];
};

const TOAST: Record<string, { icon: IconName; tone: string; iconTone: "positive" | "negative" | "warning" | "primary" }> = {
  exito: { icon: "check", tone: "border-success/30", iconTone: "positive" },
  error: { icon: "error", tone: "border-destructive/30", iconTone: "negative" },
  dinero: { icon: "cashRegister", tone: "border-border/70", iconTone: "primary" },
  "no-vino": { icon: "appointment", tone: "border-warning/40", iconTone: "warning" },
};

function Toast({ moment, text, render }: SurfaceProps) {
  const look = TOAST[moment];
  const [title, description] = split(text);
  return (
    <div className={cn("flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-card p-4 shadow-drawer", look.tone)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle">
        <ThemaIcon name={look.icon} size="sm" tone={look.iconTone} />
      </span>
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-semibold leading-snug text-text-primary">{render(title)}</p>
        {description && <p className="text-sm leading-snug text-text-secondary">{render(description)}</p>}
      </div>
    </div>
  );
}

function Confirm({ text, render }: SurfaceProps) {
  const { words } = useVoice();
  const [body, action] = split(text);
  const question = body.indexOf("? ");
  const title = question < 0 ? body : body.slice(0, question + 1);
  const description = question < 0 ? "" : body.slice(question + 2);
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-card p-5 shadow-drawer">
      <p className="font-heading text-lg font-bold text-text-primary">{render(title)}</p>
      {description && <p className="mt-1 text-sm text-text-secondary">{render(description)}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" size="sm" tabIndex={-1}>
          {words.cancel}
        </Button>
        <Button variant="destructive" size="sm" tabIndex={-1}>
          {render(action || words.delete)}
        </Button>
      </div>
    </div>
  );
}

function Clipper({ text, render }: SurfaceProps) {
  return (
    <div className="flex w-full max-w-md items-end gap-3">
      <ClipperOrb size={36} state="idle" />
      <p className="rounded-2xl rounded-bl-md border border-border/60 bg-card px-4 py-3 text-sm leading-relaxed text-text-primary shadow-card">{render(text)}</p>
    </div>
  );
}

function Empty({ text, render }: SurfaceProps) {
  const [title, description] = split(text);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10">
        <ThemaIcon name="calendar" tone="primary" />
      </span>
      <p className="font-heading text-base font-bold text-text-primary">{render(title)}</p>
      {description && <p className="text-sm text-text-secondary">{render(description)}</p>}
    </div>
  );
}

function Waiting({ text, render }: SurfaceProps) {
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3.5 shadow-card">
      <Spinner size="sm" />
      <p className="text-sm font-medium text-text-primary">{render(text)}</p>
    </div>
  );
}

function Achievement({ text, render }: SurfaceProps) {
  return (
    <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/20 via-card to-card p-5 shadow-drawer">
      <ThemaIcon name="award" tone="primary" className="mb-3 size-8" />
      <p className="font-heading text-lg font-bold leading-snug text-text-primary">{render(text)}</p>
    </div>
  );
}

function Booking({ text, render }: SurfaceProps) {
  return (
    <div className="w-full max-w-[300px] rounded-[28px] border border-border/60 bg-card p-5 text-center shadow-drawer">
      <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-success/15">
        <ThemaIcon name="check" tone="positive" />
      </span>
      <p className="text-sm leading-relaxed text-text-primary">{render(text)}</p>
    </div>
  );
}

function ButtonSurface({ text, render }: SurfaceProps) {
  return (
    <div className="w-full max-w-[300px] rounded-[28px] border border-border/60 bg-card p-4 shadow-card">
      <p className="mb-3 text-xs text-text-muted">Hoy · 10:30 · Andrés Gómez</p>
      <Button className="w-full" tabIndex={-1}>
        <span className="truncate">{render(text)}</span>
      </Button>
    </div>
  );
}

const SURFACES: Record<string, (props: SurfaceProps) => React.ReactNode> = {
  exito: Toast,
  error: Toast,
  dinero: Toast,
  "no-vino": Toast,
  borrar: Confirm,
  ia: Clipper,
  vacio: Empty,
  espera: Waiting,
  logro: Achievement,
  reserva: Booking,
  boton: ButtonSurface,
};

export function MomentSurface(props: SurfaceProps) {
  const Surface = SURFACES[props.moment] ?? Toast;
  return <Surface {...props} />;
}
