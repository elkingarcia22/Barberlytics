import * as React from "react";
import { ProgressRing } from "@/components/data-display";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { goToDocSection } from "../dos/docSection";
import { Marked } from "./Marked";
import { useVoice } from "./useVoice";
import { RULE_GUIDE, type VoiceFinding } from "./voiceData";
import "../dos/dos.css";

const ANY = "cualquiera";
/** Cuánto baja la nota cada hallazgo: un error pesa el doble que un aviso. */
const PENALTY = { error: 34, aviso: 17 } as const;

/** De 0 a 100: cuánto suena a Barberlytics. */
const scoreOf = (findings: VoiceFinding[]) => Math.max(0, 100 - findings.reduce((total, finding) => total + PENALTY[finding.level], 0));

/**
 * Se escribe un texto, se dice dónde va y se ve qué reglas rompe, subrayado en el propio texto. Es
 * la misma revisión que hace `revisar_texto` en el MCP y las reglas `voz/*` de `npm run check`. Cada
 * hallazgo lleva a la sección de la página que explica su regla.
 */
export function VoiceTester() {
  const { voice, review } = useVoice();
  const MOMENTS = voice.moments;
  const [moment, setMoment] = React.useState("error");
  const info = MOMENTS.find((item) => item.id === moment);
  const [text, setText] = React.useState(info?.before ?? "");
  const [hovered, setHovered] = React.useState<number | null>(null);
  // Al cambiar de idioma, el texto de muestra vuelve al «antes» del momento en ese idioma.
  const [shownLocale, setShownLocale] = React.useState(voice.locale);
  if (shownLocale !== voice.locale) {
    setShownLocale(voice.locale);
    setText(voice.moments.find((item) => item.id === moment)?.before ?? "");
  }
  const findings = React.useMemo(() => review(text, { moment: moment === ANY ? undefined : moment }), [text, moment, review]);
  const empty = text.trim() === "";
  const score = empty ? 0 : scoreOf(findings);
  const color = score === 100 ? "success" : findings.some((finding) => finding.level === "error") ? "destructive" : "warning";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <Select
          value={moment}
          onValueChange={(value) => {
            setMoment(value);
            const next = MOMENTS.find((item) => item.id === value);
            if (next) setText(next.before);
          }}
        >
          <SelectTrigger aria-label="Dónde va el texto" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Cualquier momento</SelectItem>
            {MOMENTS.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Textarea value={text} onChange={(event) => setText(event.target.value)} rows={4} aria-label="Texto para revisar" placeholder="Escribe el texto tal como lo leerá la persona" />
        {info && (
          <div className="flex flex-wrap gap-1">
            <Button variant="ghost" size="sm" onClick={() => setText(info.before)}>
              <ThemaIcon name="close" size="xs" tone="negative" /> Cómo no va
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setText(info.after)}>
              <ThemaIcon name="check" size="xs" tone="positive" /> Cómo sí va
            </Button>
          </div>
        )}
        <div className="min-h-[5.5rem] rounded-2xl border border-border/60 bg-card px-4 py-3.5">
          <p className="mb-1.5 text-xs font-medium text-text-muted">Así lo lee el revisor</p>
          <p className="whitespace-pre-wrap text-base leading-relaxed text-text-primary">
            {empty ? <span className="text-text-muted">…</span> : <Marked text={text} findings={findings} active={hovered} onHover={setHovered} />}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4" aria-live="polite">
        <div className="flex items-center gap-4">
          <ProgressRing value={score} max={100} size="lg" color={color}>
            <span className={cn("font-heading text-base font-bold tabular-nums", score === 100 ? "text-success" : "text-text-primary")}>{empty ? "—" : score}</span>
          </ProgressRing>
          <div key={`${findings.length}-${empty}`} className="dos-rise min-w-0">
            <p className="font-heading text-2xl font-bold text-text-primary">
              {empty ? "Escribe algo" : score === 100 ? "Suena a Barberlytics" : `${findings.length} ${findings.length === 1 ? "cosa por cambiar" : "cosas por cambiar"}`}
            </p>
            <p className="text-sm text-text-secondary">{empty ? "El revisor mira mientras escribes." : score === 100 ? "Ninguna regla rota." : "Pasa sobre cada una para ver dónde está."}</p>
          </div>
        </div>
        {findings.length > 0 && (
          <ul className="flex flex-col gap-1.5" onPointerLeave={() => setHovered(null)}>
            {findings.map((finding, index) => (
              <li
                key={`${finding.rule}-${finding.at}-${index}`}
                onPointerEnter={() => setHovered(index)}
                style={{ "--i": index } as React.CSSProperties}
                className={cn("dos-rise flex items-start gap-2.5 rounded-2xl px-4 py-3 transition-colors", hovered === index ? "bg-primary/10" : "bg-surface-subtle")}
              >
                <ThemaIcon name={finding.level === "error" ? "error" : "warning"} size="sm" tone={finding.level === "error" ? "negative" : "warning"} className="mt-0.5 shrink-0" />
                <span className="min-w-0 flex-1 text-sm leading-relaxed text-text-primary">{finding.message}</span>
                <RuleLink rule={finding.rule} />
              </li>
            ))}
          </ul>
        )}
        {info && (
          <p className="rounded-2xl border border-dashed border-border px-4 py-3 text-sm leading-relaxed text-text-secondary">
            <span className="font-semibold text-text-primary">En «{info.name}»: </span>
            {info.formula}
          </p>
        )}
      </div>
    </div>
  );
}

/** Lleva a la sección de esta página que explica la regla. */
function RuleLink({ rule }: { rule: string }) {
  const guide = RULE_GUIDE[rule];
  if (!guide) return null;
  return (
    <button
      type="button"
      title={guide.label}
      onClick={() => goToDocSection(guide.section)}
      className="shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold text-primary underline-offset-2 transition-colors hover:bg-primary/10 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      Ver la regla
    </button>
  );
}
