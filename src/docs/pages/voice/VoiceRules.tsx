import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useVoice } from "./useVoice";
import { splitCode, type VoiceFinding, type VoiceLocale } from "./voiceData";
import "./voice.css";
import "../dos/dos.css";

function RichText({ text }: { text: string }) {
  return (
    <>
      {splitCode(text).map((part, index) =>
        part.code ? (
          <code key={index} className="rounded bg-surface-subtle px-1 py-0.5 font-mono text-xs text-text-primary">
            {part.text}
          </code>
        ) : (
          <span key={index}>{part.text}</span>
        )
      )}
    </>
  );
}

/**
 * Las diez reglas como fichas. Al abrir una se lee la regla y se ve en un texto: el «no» se tacha
 * y el «sí» entra enseguida.
 */
export function GrammarList() {
  const GRAMMAR = useVoice().voice.grammar;
  const [id, setId] = React.useState(GRAMMAR[0].id);
  const index = GRAMMAR.findIndex((rule) => rule.id === id);
  const rule = GRAMMAR[index] ?? GRAMMAR[0];

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Reglas de gramática" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {GRAMMAR.map((item, position) => {
          const active = item.id === id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setId(item.id)}
              className={cn(
                "group flex flex-col items-start gap-1 rounded-2xl border px-3.5 py-3 text-left transition-[background-color,border-color,transform] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                active ? "border-primary/40 bg-card shadow-card" : "border-border/50 hover:-translate-y-0.5 hover:bg-muted"
              )}
            >
              <span className={cn("font-heading text-2xl font-bold tabular-nums transition-colors", active ? "text-primary" : "text-text-muted group-hover:text-text-secondary")}>{position + 1}</span>
              <span className={cn("text-xs font-semibold leading-snug", active ? "text-text-primary" : "text-text-secondary")}>{item.title}</span>
            </button>
          );
        })}
      </div>

      <div key={rule.id} role="tabpanel" className="grid grid-cols-1 gap-5 rounded-[28px] border border-border/60 bg-card p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
        <div className="dos-rise min-w-0 space-y-2">
          <p className="font-mono text-xs text-text-muted">Regla {index + 1} de {GRAMMAR.length}</p>
          <h3 className="font-heading text-2xl font-bold text-text-primary">{rule.title}</h3>
          <p className="text-sm leading-relaxed text-text-secondary">
            <RichText text={rule.body} />
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <p className="dos-rise flex items-start gap-2.5 rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-text-secondary" style={{ "--i": 1 } as React.CSSProperties}>
            <ThemaIcon name="close" size="sm" tone="negative" className="mt-0.5 shrink-0" />
            <span className="voice-fade" style={{ "--fade-delay": "900ms" } as React.CSSProperties}>
              <span className="voice-strike" style={{ "--strike-delay": "550ms" } as React.CSSProperties}>
                {rule.bad}
              </span>
            </span>
          </p>
          <p className="dos-rise flex items-start gap-2.5 rounded-2xl bg-success/10 px-4 py-3 font-heading text-lg font-semibold text-text-primary" style={{ "--i": 6 } as React.CSSProperties}>
            <ThemaIcon name="check" size="sm" tone="positive" className="mt-1 shrink-0" />
            {rule.good}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Una frase con palabras que no van: cada una dice cuál la reemplaza. */
type Piece = string | { bad: string; good: string };

const SENTENCES: Record<VoiceLocale, Piece[][]> = {
  es: [
    [{ bad: "Elimina", good: "Borra" }, " el ", { bad: "link", good: "enlace" }, " de la ", { bad: "sede", good: "sucursal" }, " y deja tu ", { bad: "feedback", good: "comentario" }, "."],
    ["El ", { bad: "usuario", good: "cliente" }, " ", { bad: "no asistió", good: "no vino" }, ". Escríbele al ", { bad: "email", good: "correo" }, " que dejó."],
    ["Tu ", { bad: "ticket promedio", good: "promedio por visita" }, " subió: el ", { bad: "staff", good: "equipo" }, " puede ", { bad: "bookear", good: "agendar" }, " más citas."],
  ],
  en: [
    [{ bad: "Erase", good: "Delete" }, " the note from that ", { bad: "location", good: "branch" }, " and ", { bad: "retry", good: "try again" }, "."],
    ["The ", { bad: "user", good: "client" }, " didn't show. Send the ", { bad: "e-mail", good: "email" }, " to the ", { bad: "employee", good: "barber" }, "."],
    ["Your ", { bad: "average ticket", good: "average per visit" }, " went up: ", { bad: "customers", good: "clients" }, " are booking more cuts."],
  ],
};

/** La nota del vocabulario para una palabra que no va: la dice el mismo revisor. */
const noteFor = (word: string, review: (text: string) => VoiceFinding[]) => review(word).find((finding) => finding.rule === "vocabulario")?.message.split("».").slice(1).join("».").trim();

/**
 * «Arregla la frase»: cada palabra que no va está subrayada; al tocarla se voltea a la que sí va y
 * dice por qué. Se aprende el vocabulario usándolo.
 */
export function VocabularyGame() {
  const { locale, review } = useVoice();
  const [round, setRound] = React.useState(0);
  const [fixed, setFixed] = React.useState<ReadonlySet<number>>(new Set());
  const [last, setLast] = React.useState<number | null>(null);
  const sentences = SENTENCES[locale];
  const sentence = sentences[round % sentences.length];
  const total = sentence.filter((piece) => typeof piece !== "string").length;
  const done = fixed.size === total;
  const lastPiece = last === null ? null : sentence[last];
  const lastNote = lastPiece && typeof lastPiece !== "string" ? noteFor(lastPiece.bad, review) : undefined;

  const next = () => {
    setRound((current) => current + 1);
    setFixed(new Set());
    setLast(null);
  };

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-border/60 bg-gradient-to-br from-card via-card to-primary/10 p-5 sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-text-primary">Toca cada palabra que no va</p>
        <div className="flex items-center gap-1.5" aria-label={`${fixed.size} de ${total} arregladas`}>
          {Array.from({ length: total }, (_, position) => (
            <span key={position} className={cn("h-1.5 w-6 rounded-full transition-colors duration-300", position < fixed.size ? "bg-success" : "bg-border")} />
          ))}
        </div>
      </div>

      <p key={round} className="dos-rise font-heading text-2xl font-semibold leading-[1.6] text-text-primary sm:text-3xl">
        {sentence.map((piece, position) => {
          if (typeof piece === "string") return <React.Fragment key={position}>{piece}</React.Fragment>;
          const isFixed = fixed.has(position);
          return isFixed ? (
            <span key={position} className="voice-flip rounded-lg bg-success/15 px-1 text-success">
              {piece.good}
            </span>
          ) : (
            <button
              key={position}
              type="button"
              onClick={() => {
                setFixed((current) => new Set([...current, position]));
                setLast(position);
              }}
              className="rounded-lg px-1 underline decoration-warning decoration-wavy decoration-2 underline-offset-[6px] transition-colors hover:bg-warning/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {piece.bad}
            </button>
          );
        })}
      </p>

      <div className="mt-6 flex min-h-[2.75rem] flex-wrap items-center justify-between gap-3">
        {done ? (
          <p className="dos-pop flex items-center gap-2 text-sm font-semibold text-success">
            <ThemaIcon name="check" size="sm" tone="positive" /> Así suena Barberlytics
          </p>
        ) : lastPiece && typeof lastPiece !== "string" ? (
          <p key={last} className="dos-rise text-sm text-text-secondary">
            <span className="font-semibold text-text-primary">
              {lastPiece.bad} → {lastPiece.good}.
            </span>{" "}
            {lastNote}
          </p>
        ) : (
          <p className="text-sm text-text-muted">Hay {total} palabras subrayadas.</p>
        )}
        <Button variant="outline" size="sm" onClick={next}>
          <ThemaIcon name="refresh" size="xs" /> Otra frase
        </Button>
      </div>
    </div>
  );
}

/** Una palabra para cada cosa: la que va y las que se reemplazan. */
export function VocabularyList() {
  const VOCABULARY = useVoice().voice.vocabulary;
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {VOCABULARY.map((term, index) => (
        <li key={term.use} style={{ "--i": index } as React.CSSProperties} className="dos-rise group flex flex-col gap-1.5 rounded-2xl border border-border/60 bg-card px-4 py-3.5 transition-colors hover:border-primary/40">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            {term.instead.map((word) => (
              <s key={word} className="text-text-muted decoration-destructive/70 decoration-2">
                {word}
              </s>
            ))}
            <ThemaIcon name="arrowRight" size="xs" className="text-text-muted transition-transform group-hover:translate-x-0.5" />
            <span className="font-semibold text-text-primary">{term.use}</span>
          </div>
          {term.note && <p className="text-xs leading-relaxed text-text-muted">{term.note}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Lo que no se escribe nunca, agrupado por motivo: cada palabra entra tachada. */
export function BannedWords() {
  const BANNED = useVoice().voice.banned;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {BANNED.map((group, groupIndex) => (
        <section key={group.group} className="flex flex-col gap-3 rounded-3xl border border-border/60 bg-card p-5">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-text-primary">{group.group}</h3>
            <p className="text-xs leading-relaxed text-text-muted">{group.reason}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {group.words.map((word, index) => (
              <span key={word} className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
                <span className="voice-strike" style={{ "--strike-delay": `${300 + groupIndex * 120 + index * 60}ms` } as React.CSSProperties}>
                  {word}
                </span>
              </span>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
