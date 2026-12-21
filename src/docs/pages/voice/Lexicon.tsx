import * as React from "react";
import { SearchField } from "@/components/search";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { useVoice } from "./useVoice";
import type { VoiceAvoidedVerb, VoiceGlossaryTerm, VoiceVerb } from "./voiceData";
import "../dos/dos.css";

const ALL = "todo";

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Todo lo que se puede buscar de un término: la palabra, sus variantes y las que evita. */
const haystack = (term: VoiceGlossaryTerm) => normalize([term.term, term.means, term.use, term.notThis ?? "", ...(term.also ?? []), ...(term.avoid ?? [])].join(" "));

interface ChipOption {
  id: string;
  label: string;
}

/** Una fila de chips que elige uno: grupos del glosario o momentos. */
function ChipChoice({ options, value, onChange, label }: { options: readonly ChipOption[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={option.id === value}
          onClick={() => onChange(option.id)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            option.id === value ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface text-text-secondary hover:text-text-primary"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function GlossaryCard({ term, groupName, index }: { term: VoiceGlossaryTerm; groupName: string; index: number }) {
  return (
    <li style={{ "--i": index } as React.CSSProperties} className="dos-rise flex flex-col gap-2 rounded-2xl border border-border/60 bg-card px-4 py-3.5 transition-colors hover:border-primary/40">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="font-heading text-base font-bold text-text-primary">{term.term}</h3>
        <span className="text-xs text-text-muted">{groupName}</span>
      </div>
      <p className="text-sm leading-relaxed text-text-primary">{term.means}</p>
      <p className="text-sm leading-relaxed text-text-secondary">{term.use}</p>
      {term.notThis && (
        <p className="flex gap-1.5 text-xs leading-relaxed text-text-secondary">
          <ThemaIcon name="info" size="xs" className="mt-0.5 shrink-0 text-primary" />
          <span>{term.notThis}</span>
        </p>
      )}
      {(term.also?.length || term.avoid?.length) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {term.also?.map((word) => (
            <span key={word} className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
              {word}
            </span>
          ))}
          {term.avoid?.map((word) => (
            <s key={word} className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive decoration-2">
              {word}
            </s>
          ))}
        </div>
      )}
    </li>
  );
}

/**
 * El glosario del oficio: qué significa cada palabra, cuándo va y con cuál se confunde. Se busca también
 * por la palabra que no va («slot» lleva a «Hueco»).
 */
export function GlossaryBrowser() {
  const { voice } = useVoice();
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState(ALL);
  const groupName = (id: string) => voice.glossaryGroups.find((item) => item.id === id)?.name ?? id;
  const options = [{ id: ALL, label: `Todo · ${voice.glossary.length}` }, ...voice.glossaryGroups.map((item) => ({ id: item.id, label: `${item.name} · ${voice.glossary.filter((term) => term.group === item.id).length}` }))];
  const needle = normalize(query.trim());
  const terms = voice.glossary.filter((term) => (group === ALL || term.group === group) && (!needle || haystack(term).includes(needle)));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <SearchField value={query} onChange={setQuery} placeholder="Busca una palabra: cita, propina, slot…" aria-label="Buscar en el glosario" clearLabel="Borrar búsqueda" className="max-w-sm" />
        <ChipChoice options={options} value={group} onChange={setGroup} label="Grupo del glosario" />
      </div>
      {terms.length > 0 ? (
        <ul key={`${group}-${needle}`} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {terms.map((term, index) => (
            <GlossaryCard key={term.id} term={term} groupName={groupName(term.group)} index={Math.min(index, 8)} />
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl bg-surface-subtle px-4 py-6 text-center text-sm text-text-secondary">
          Ninguna palabra con «{query}». Si hace falta, súmala en <code className="text-xs">scripts/lib/voice.lexicon.mjs</code> y en su gemelo en inglés.
        </p>
      )}
    </div>
  );
}

const avoidedWord = (item: VoiceAvoidedVerb) => (typeof item === "string" ? item : item.word);

/** Los tachados de un verbo, sin los que también valen en otro caso («Pagar» en la reserva): esos ya los explica su `also`. */
const shownAvoid = (verb: VoiceVerb) => verb.avoid.filter((item) => !verb.also.some((other) => other.verb === avoidedWord(item)));

/** Qué verbo va en un botón según lo que se quiere hacer: el de siempre, los que valen en otro caso y los que no. */
export function VerbBank() {
  const { voice } = useVoice();
  return (
    <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
      {voice.verbs.map((verb, index) => (
        <li key={verb.id} style={{ "--i": index } as React.CSSProperties} className="dos-rise flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-text-muted">{verb.action}</span>
            <span aria-hidden="true" className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground shadow-sm">
              {verb.use}
            </span>
          </div>
          <p className="text-sm text-text-secondary">
            <span className="font-semibold text-text-primary">{verb.use}</span>: {verb.when}
          </p>
          {verb.also.length > 0 && (
            <ul className="flex flex-col gap-1.5 border-t border-border/60 pt-3">
              {verb.also.map((other) => (
                <li key={other.verb} className="flex gap-2 text-sm">
                  <span className="shrink-0 self-start rounded-md border border-border px-1.5 py-0.5 text-xs font-semibold text-text-primary">{other.verb}</span>
                  <span className="text-text-secondary">{other.when}</span>
                </li>
              ))}
            </ul>
          )}
          {shownAvoid(verb).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {shownAvoid(verb).map((item) => (
                <span key={avoidedWord(item)} className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                  <s className="decoration-2">{avoidedWord(item)}</s>
                  {typeof item !== "string" && <span className="text-text-secondary"> → {item.use}</span>}
                </span>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Textos reales del catálogo por momento: para imitar en vez de partir de cero. */
export function ReferenceShelf() {
  const { voice } = useVoice();
  const moments = voice.moments.filter((moment) => voice.references.some((ref) => ref.moment === moment.id));
  const [moment, setMoment] = React.useState(moments[0]?.id ?? "");
  const refs = voice.references.filter((ref) => ref.moment === moment);

  return (
    <div className="flex flex-col gap-4">
      <ChipChoice options={moments.map((item) => ({ id: item.id, label: item.name }))} value={moment} onChange={setMoment} label="Momento de la referencia" />
      <ul key={moment} className="grid grid-cols-1 gap-2 md:grid-cols-3">
        {refs.map((ref, index) => (
          <li key={ref.key} style={{ "--i": index } as React.CSSProperties} className="dos-rise flex flex-col gap-3 rounded-2xl bg-surface-subtle p-4">
            <p className="font-heading text-base font-semibold leading-snug text-text-primary">«{ref.text}»</p>
            <p className="text-sm text-text-secondary">{ref.why}</p>
            <code className="mt-auto truncate font-mono text-xs text-text-muted" title={ref.key}>
              {ref.key}
            </code>
          </li>
        ))}
      </ul>
    </div>
  );
}
