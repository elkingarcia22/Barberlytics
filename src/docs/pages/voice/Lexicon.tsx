import { VOCABULARY_TAB_IDS, type VocabularyTabId } from "./vocabularyTabs";
import * as React from "react";
import { SearchField } from "@/components/search";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { DOC_SECTION_EVENT } from "../dos/docSection";
import { useVoice } from "./useVoice";
import { BannedWords, VocabularyGame, VocabularyList } from "./VoiceRules";
import type { VoiceAvoidedVerb, VoiceGlossaryTerm, VoiceVerb } from "./voiceData";
import "../dos/dos.css";

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Todo lo que se puede buscar de un término: la palabra, sus variantes y las que evita. */
const haystack = (term: VoiceGlossaryTerm) => normalize([term.term, term.means, term.use, term.notThis ?? "", ...(term.also ?? []), ...(term.avoid ?? [])].join(" "));

interface ChipOption {
  id: string;
  label: string;
}

/** Una fila de chips que elige uno: los momentos de las referencias. */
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

/** Una pastilla para elegir un elemento de la lista; la elegida queda marcada. */
function PickPill({ selected, onSelect, children, muted }: { selected: boolean; onSelect: () => void; children: React.ReactNode; muted?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected ? "border-primary bg-primary text-primary-foreground" : muted ? "border-transparent bg-surface-subtle text-text-muted" : "border-border bg-surface text-text-primary hover:border-primary/50"
      )}
    >
      {children}
    </button>
  );
}

/** Palabras en pastilla: las que también valen (verde) y las que no (tachadas). */
function WordChips({ also, avoid }: { also?: readonly string[]; avoid?: readonly React.ReactNode[] }) {
  if (!also?.length && !avoid?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {also?.map((word) => (
        <span key={word} className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
          {word}
        </span>
      ))}
      {avoid?.map((word, index) => (
        <span key={index} className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
          {word}
        </span>
      ))}
    </div>
  );
}

/** La ficha de un término: lo que es, cuándo va, con qué se confunde y qué variantes valen. */
function GlossaryDetail({ term, groupName }: { term: VoiceGlossaryTerm; groupName: string }) {
  return (
    <article key={term.id} aria-live="polite" className="dos-pop flex flex-col gap-3 rounded-3xl border border-border/60 bg-card p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-heading text-2xl font-bold text-text-primary">{term.term}</h3>
        <span className="text-xs text-text-muted">{groupName}</span>
      </header>
      <p className="text-base leading-relaxed text-text-primary">{term.means}</p>
      <p className="text-sm leading-relaxed text-text-secondary">{term.use}</p>
      {term.notThis && (
        <p className="flex gap-2 rounded-2xl bg-primary/5 px-3 py-2 text-sm leading-relaxed text-text-secondary">
          <ThemaIcon name="info" size="sm" className="mt-0.5 shrink-0 text-primary" />
          <span>{term.notThis}</span>
        </p>
      )}
      <WordChips also={term.also} avoid={term.avoid?.map((word) => <s className="decoration-2">{word}</s>)} />
    </article>
  );
}

/**
 * El glosario del oficio como lista y detalle: los términos en pastillas por grupo, y a un lado la ficha
 * del elegido. Se busca también por la palabra que no va («reembolso» lleva a «Devolución»).
 */
export function GlossaryBrowser() {
  const { voice } = useVoice();
  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState(voice.glossary[0]?.id ?? "");
  const needle = normalize(query.trim());
  const matches = (term: VoiceGlossaryTerm) => !needle || haystack(term).includes(needle);
  const found = voice.glossary.filter(matches);
  // Al buscar, la ficha sigue al primer resultado si el elegido ya no aparece.
  const selected = found.find((term) => term.id === selectedId) ?? found[0];
  const groupName = (id: string) => voice.glossaryGroups.find((item) => item.id === id)?.name ?? id;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div className="flex min-w-0 flex-col gap-4">
        {/* voz-ignora: «reembolso» es a propósito la palabra que no va: buscarla lleva a «Devolución». */}
        <SearchField value={query} onChange={setQuery} placeholder="Busca una palabra: cita, propina, reembolso…" aria-label="Buscar en el glosario" clearLabel="Borrar búsqueda" size="sm" className="max-w-sm" />
        {/* En pantalla chica la ficha va arriba, para verla al tocar una pastilla; en grande, al lado. */}
        {selected && (
          <div className="lg:hidden">
            <GlossaryDetail term={selected} groupName={groupName(selected.group)} />
          </div>
        )}
        {found.length === 0 ? (
          <p className="rounded-2xl bg-surface-subtle px-4 py-6 text-center text-sm text-text-secondary">
            Ninguna palabra con «{query}». Si hace falta, súmala en <code className="text-xs">scripts/lib/voice.lexicon.mjs</code> y en su gemelo en inglés.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {voice.glossaryGroups.map((group) => {
              const terms = voice.glossary.filter((term) => term.group === group.id);
              if (!terms.some(matches)) return null;
              return (
                <section key={group.id} aria-label={group.name} className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-3">
                  <h3 className="w-32 shrink-0 text-xs font-semibold uppercase tracking-wide text-text-muted">{group.name}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {terms.map((term) => (
                      <PickPill key={term.id} selected={term.id === selected?.id} muted={!matches(term)} onSelect={() => setSelectedId(term.id)}>
                        {term.term}
                      </PickPill>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
      {selected && (
        <div className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <GlossaryDetail term={selected} groupName={groupName(selected.group)} />
        </div>
      )}
    </div>
  );
}

const avoidedWord = (item: VoiceAvoidedVerb) => (typeof item === "string" ? item : item.word);

/** Los tachados de un verbo, sin los que también valen en otro caso («Pagar» en la reserva): esos ya los explica su `also`. */
const shownAvoid = (verb: VoiceVerb) => verb.avoid.filter((item) => !verb.also.some((other) => other.verb === avoidedWord(item)));

/** La ficha de una acción: el verbo de siempre como botón, los de otros casos y los que no van. */
function VerbDetail({ verb }: { verb: VoiceVerb }) {
  return (
    <article key={verb.id} aria-live="polite" className="dos-pop flex flex-col gap-4 rounded-3xl border border-border/60 bg-card p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wide text-text-muted">{verb.action}</span>
        <span aria-hidden="true" className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground shadow-sm">
          {verb.use}
        </span>
      </header>
      <p className="text-sm text-text-secondary">
        <span className="font-semibold text-text-primary">{verb.use}</span>: {verb.when}
      </p>
      {verb.also.length > 0 && (
        <ul className="flex flex-col gap-2 border-t border-border/60 pt-3">
          {verb.also.map((other) => (
            <li key={other.verb} className="flex gap-2 text-sm">
              <span className="shrink-0 self-start rounded-md border border-border px-1.5 py-0.5 text-xs font-semibold text-text-primary">{other.verb}</span>
              <span className="text-text-secondary">{other.when}</span>
            </li>
          ))}
        </ul>
      )}
      <WordChips
        avoid={shownAvoid(verb).map((item) => (
          <>
            <s className="decoration-2">{avoidedWord(item)}</s>
            {typeof item !== "string" && <span className="text-text-secondary"> → {item.use}</span>}
          </>
        ))}
      />
    </article>
  );
}

/** Los verbos de botón como lista y detalle: cada acción con su verbo, y al elegirla, cuándo va cada uno. */
export function VerbBank() {
  const { voice } = useVoice();
  const [selectedId, setSelectedId] = React.useState(voice.verbs[0]?.id ?? "");
  const selected = voice.verbs.find((verb) => verb.id === selectedId) ?? voice.verbs[0];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      {selected && (
        <div className="lg:hidden">
          <VerbDetail verb={selected} />
        </div>
      )}
      <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2" aria-label="Acciones">
        {voice.verbs.map((verb) => {
          const isSelected = verb.id === selected?.id;
          return (
            <li key={verb.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(verb.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected ? "border-primary bg-primary/10" : "border-border/60 bg-card hover:border-primary/40"
                )}
              >
                <span className="min-w-0 text-sm leading-snug text-text-secondary">{verb.action}</span>
                <span className={cn("shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold", isSelected ? "bg-primary text-primary-foreground" : "bg-surface-subtle text-text-primary")}>{verb.use}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {selected && (
        <div className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <VerbDetail verb={selected} />
        </div>
      )}
    </div>
  );
}

/** Las pestañas del vocabulario, en el orden en que se aprende: qué significa, qué verbo, qué no. */
const VOCABULARY_TABS: { id: VocabularyTabId; label: string; render: () => React.ReactNode }[] = [
  { id: "glosario", label: "Glosario", render: () => <GlossaryBrowser /> },
  { id: "verbos", label: "Verbos de botón", render: () => <VerbBank /> },
  { id: "palabras", label: "Una palabra para cada cosa", render: () => <VocabularyList /> },
  { id: "prohibidas", label: "Lo que no se escribe", render: () => <BannedWords /> },
  { id: "arregla", label: "Practica", render: () => <VocabularyGame /> },
];

const TAB_IDS: readonly string[] = VOCABULARY_TAB_IDS;

/**
 * Todo el vocabulario en una sola sección: se ve una pestaña a la vez, así el glosario, los verbos y lo
 * prohibido no se apilan en un rollo. `goToDocSection("verbos")` abre la pestaña que toca.
 */
export function VocabularyExplorer() {
  const { voice } = useVoice();
  const [tab, setTab] = React.useState<string>(VOCABULARY_TABS[0].id);
  React.useEffect(() => {
    const onSection = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (TAB_IDS.includes(id)) setTab(id);
    };
    window.addEventListener(DOC_SECTION_EVENT, onSection);
    return () => window.removeEventListener(DOC_SECTION_EVENT, onSection);
  }, []);
  const counts: Record<string, number> = { glosario: voice.glossary.length, verbos: voice.verbs.length, palabras: voice.vocabulary.length, prohibidas: voice.banned.flatMap((group) => group.words).length };

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="max-w-full overflow-x-auto">
        {VOCABULARY_TABS.map((item) => (
          <TabsTrigger key={item.id} value={item.id} className="whitespace-nowrap">
            {item.label}
            {counts[item.id] !== undefined && <span className="ml-1.5 text-xs text-text-muted tabular-nums">{counts[item.id]}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
      {VOCABULARY_TABS.map((item) => (
        <TabsContent key={item.id} value={item.id} className="pt-5">
          {item.render()}
        </TabsContent>
      ))}
    </Tabs>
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
