import { BANNED, GRAMMAR, VOCABULARY, splitCode } from "./voiceData";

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

/** Las reglas de gramática, numeradas, en dos columnas. */
export function GrammarList() {
  return (
    <ol className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
      {GRAMMAR.map((rule, index) => (
        <li key={rule.id} className="flex gap-4">
          <span className="w-8 shrink-0 font-heading text-2xl font-bold tabular-nums text-primary">{index + 1}</span>
          <div className="min-w-0 space-y-1">
            <h3 className="text-sm font-semibold text-text-primary">{rule.title}</h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              <RichText text={rule.body} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Una palabra para cada cosa: la que va y las que se reemplazan. */
export function VocabularyList() {
  return (
    <ul className="divide-y divide-border/60 overflow-hidden rounded-3xl border border-border/60 bg-card">
      {VOCABULARY.map((term) => (
        <li key={term.use} className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
          <span className="font-semibold text-text-primary">{term.use}</span>
          <span className="min-w-0 text-sm text-text-secondary">
            <span className="text-text-muted">en vez de </span>
            {term.instead.map((word, index) => (
              <span key={word}>
                {index > 0 && ", "}
                <s className="decoration-destructive/60">{word}</s>
              </span>
            ))}
            {term.note && <span className="mt-0.5 block text-xs text-text-muted">{term.note}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Lo que no se escribe nunca, agrupado por motivo. */
export function BannedWords() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {BANNED.map((group) => (
        <section key={group.group} className="flex flex-col gap-3 rounded-3xl border border-border/60 bg-card p-5">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-text-primary">{group.group}</h3>
            <p className="text-xs leading-relaxed text-text-muted">{group.reason}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {group.words.map((word) => (
              <span key={word} className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
                {word}
              </span>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
