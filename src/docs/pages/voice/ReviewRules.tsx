import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { useVoice } from "./useVoice";
import { BLOCKING_RULES, RULE_GUIDE, momentForKey, type VoiceMoment } from "./voiceData";
import "../dos/dos.css";

/** Claves de muestra: cómo el check deduce el momento de cada texto. */
const SAMPLE_KEYS = ["calendar.action.book", "calendar.notes.saveError", "customers.list.emptyHint", "calendar.notes.deleteTitle", "calendar.notes.saved", "clipper.greeting", "customers.title"];

const BLOCKING_LABEL: Record<string, string> = {
  usted: "«Usted», «ingrese», «seleccione»",
  "boton-generico": "Un botón que dice «Aceptar», «Sí» u «OK»",
  "boton-largo": "Un botón de más de 24 caracteres",
  emoji: "Un emoji en la interfaz",
};

const momentName = (moments: readonly VoiceMoment[], id: string | undefined) => moments.find((item) => item.id === id)?.name;

/**
 * Cómo se revisa la voz en el código: qué bloquea el commit, qué solo avisa, cómo sale el momento de
 * la clave y qué excepciones tienen nombre. Todo sale de `voice.mjs`, lo mismo que lee `npm run check`.
 */
export function ReviewRules() {
  const { voice } = useVoice();
  const [key, setKey] = React.useState(SAMPLE_KEYS[0]);
  const moment = momentForKey(key);
  const warnRules = Object.keys(RULE_GUIDE).filter((rule) => !BLOCKING_RULES.includes(rule));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section aria-labelledby="voz-bloquea" className="rounded-3xl border border-destructive/25 bg-destructive/5 p-5">
          <h3 id="voz-bloquea" className="flex items-center gap-2 font-heading text-lg font-bold text-text-primary">
            <ThemaIcon name="error" size="sm" tone="negative" /> Bloquea el commit
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            Lo que no tiene discusión: <code className="text-xs">npm run check</code> sale con error.
          </p>
          <ul className="mt-4 flex flex-col gap-2">
            {BLOCKING_RULES.map((rule, i) => (
              <li key={rule} style={{ "--i": i } as React.CSSProperties} className="dos-rise flex items-center gap-2 rounded-2xl bg-surface px-3 py-2 text-sm text-text-primary">
                <code className="shrink-0 rounded-md bg-destructive/10 px-1.5 py-0.5 text-xs text-destructive">{rule}</code>
                <span className="min-w-0">{BLOCKING_LABEL[rule] ?? RULE_GUIDE[rule]?.label}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="voz-avisa" className="rounded-3xl border border-warning/30 bg-warning/5 p-5">
          <h3 id="voz-avisa" className="flex items-center gap-2 font-heading text-lg font-bold text-text-primary">
            <ThemaIcon name="warning" size="sm" tone="warning" /> Solo avisa
          </h3>
          <p className="mt-1 text-sm text-text-secondary">Pide criterio: el aviso dice qué cambiar y dónde lo explica esta página.</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {warnRules.map((rule) => (
              <li key={rule}>
                <code className="rounded-md bg-surface px-1.5 py-0.5 text-xs text-text-primary" title={RULE_GUIDE[rule]?.label}>
                  {rule}
                </code>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="voz-clave" className="rounded-3xl bg-surface-subtle p-5">
        <h3 id="voz-clave" className="font-heading text-lg font-bold text-text-primary">El momento sale de la clave</h3>
        <p className="mt-1 text-sm text-text-secondary">Así cada texto del catálogo se revisa como lo que es. Toca una clave.</p>
        <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Clave de ejemplo">
          {SAMPLE_KEYS.map((sample) => (
            <button
              key={sample}
              type="button"
              role="radio"
              aria-checked={sample === key}
              onClick={() => setKey(sample)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                sample === key ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface text-text-secondary hover:text-text-primary"
              )}
            >
              {sample}
            </button>
          ))}
        </div>
        <p key={key} className="dos-pop mt-4 flex flex-wrap items-center gap-2 text-sm text-text-primary">
          <code className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-xs">{key}</code>
          <ThemaIcon name="arrowRight" size="sm" className="text-text-muted" />
          {moment ? <span className="font-semibold">{momentName(voice.moments, moment)}</span> : <span className="text-text-secondary">ningún momento: solo las reglas de siempre</span>}
        </p>
      </section>

      <section aria-labelledby="voz-excepciones">
        <h3 id="voz-excepciones" className="font-heading text-lg font-bold text-text-primary">Excepciones con nombre</h3>
        <p className="mt-1 text-sm text-text-secondary">Una palabra que la voz no usa, admitida solo en unas claves y por una razón. Nunca se apaga una regla entera.</p>
        <ul className="mt-3 flex flex-col gap-2">
          {voice.exceptions.map((exception) => (
            <li key={exception.keys} className="rounded-2xl border border-border px-4 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                {exception.allow.map((word) => (
                  <span key={word} className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
                    «{word}»
                  </span>
                ))}
                <code className="font-mono text-xs text-text-muted">{exception.keys}</code>
              </div>
              <p className="mt-1.5 leading-relaxed text-text-secondary">{exception.reason}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
