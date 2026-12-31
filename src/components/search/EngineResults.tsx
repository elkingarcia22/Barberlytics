import * as React from "react";
import { useT } from "@/i18n";
import { CommandGroup, CommandItem } from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { Check } from "@/icons/glyphs/Check";
import { Copy } from "@/icons/glyphs/Copy";
import { FileText } from "@/icons/glyphs/FileText";
import { MessageSquare } from "@/icons/glyphs/MessageSquare";
import { Search } from "@/icons/glyphs/Search";
import type { SearchAnswer, SearchHit, SearchHitGroup, SearchOutcome } from "./searchEngine";
import { SearchRow, Tile } from "./SearchRows";

/** En «Todo», lo mejor de cada grupo; el resto está en su pestaña. */
const MAX_IN_ALL = 5;

interface EngineResultsProps {
  outcome: SearchOutcome;
  isReady: boolean;
  query: string;
  scope: string;
  onOpen: (hit: SearchHit) => void;
  /** Se hizo la otra acción de un resultado: la búsqueda se cierra igual que al abrirlo. */
  onDone?: () => void;
  onMore: (scope: string) => void;
  /** Quien busca dice que no le sirvió. Sin él, no se ofrece. */
  onUnhelpful?: () => void;
}

/** Lo que encontró un motor propio: la respuesta, los grupos y, si hubo que corregir, qué se buscó. */
export function EngineResults({ outcome, isReady, query, scope, onOpen, onDone, onMore, onUnhelpful }: EngineResultsProps) {
  const t = useT();
  if (!isReady) return <EngineLoading />;
  const { answer, corrected, groups, isPending, notice } = outcome;
  const isAll = scope === "all";
  const shown = groups.filter((group) => isAll || group.id === scope);
  if (groups.length === 0 && !answer) {
    if (isPending) return <EngineLoading />;
    return (
      <div role="status" className="px-4 py-10 text-center">
        <p className="text-sm font-medium text-text-primary">{t("globalSearch.nothing", { query })}</p>
        <p className="mt-1 text-ui text-text-muted">{notice ?? t("globalSearch.nothingHint")}</p>
      </div>
    );
  }
  const maxOf = (group: SearchHitGroup) => (isAll ? (group.maxInAll ?? MAX_IN_ALL) : group.hits.length);
  return (
    <>
      {corrected && (
        <p role="status" className="px-4 pt-3 text-ui text-text-muted">
          {t("globalSearch.resultsFor")} <span className="font-medium text-text-primary">«{corrected}»</span>
        </p>
      )}
      {answer && isAll && (
        <AnswerCard key={answer.title} answer={answer} onOpen={onOpen} onUnhelpful={onUnhelpful} />
      )}
      {shown.map((group) => (
        <CommandGroup key={group.id} heading={group.label}>
          {group.hits.slice(0, maxOf(group)).map((hit) => (
            <SearchRow
              key={hit.id}
              value={`${group.id}-${hit.id}`}
              icon={hit.media ?? <Tile>{hit.icon ?? <FileText />}</Tile>}
              title={hit.title}
              secondary={hit.path?.join(" › ")}
              detail={hit.snippet}
              ariaLabel={[...(hit.path ?? []), hit.title, hit.snippet].filter(Boolean).join(", ")}
              action={hit.actionLabel ?? t("globalSearch.open")}
              secondaryAction={
                hit.secondaryAction && {
                  ...hit.secondaryAction,
                  onSelect: () => {
                    onDone?.();
                    hit.secondaryAction?.onSelect();
                  },
                }
              }
              onSelect={() => onOpen(hit)}
            />
          ))}
          {group.hits.length > maxOf(group) && (
            <CommandItem value={`more-${group.id}`} onSelect={() => onMore(group.id)} className="mx-1 px-3 py-2 text-ui font-medium text-primary">
              {t("globalSearch.moreIn", { n: String(group.hits.length - maxOf(group)), group: group.label })}
            </CommandItem>
          )}
        </CommandGroup>
      ))}
      {isPending && isAll && <EngineLoading />}
      {notice && <p role="status" className="px-4 py-3 text-ui text-text-muted">{notice}</p>}
      {!answer && isAll && onUnhelpful && (
        <CommandGroup>
          <Unhelpful key={query} onSend={onUnhelpful} />
        </CommandGroup>
      )}
    </>
  );
}

/** La respuesta, con su código si lo tiene. Copiar es otra opción de la lista: se llega con las flechas y no cierra. */
function AnswerCard({ answer, onOpen, onUnhelpful }: { answer: SearchAnswer; onOpen: (hit: SearchHit) => void; onUnhelpful?: () => void }) {
  const t = useT();
  return (
    <CommandGroup heading={t("globalSearch.answer")}>
      <CommandItem value="answer" aria-label={`${answer.title}. ${answer.text}`} onSelect={() => onOpen(answer.source)} className="mx-1 flex-col items-start gap-1.5 [&>svg:last-child]:hidden rounded-xl border border-primary/30 bg-primary/5 px-4 py-3.5">
        <span className="text-sm font-semibold text-text-primary">{answer.title}</span>
        <span className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">{answer.text}</span>
        {answer.code && (
          <span className="mt-1 max-h-48 w-full overflow-auto whitespace-pre rounded-lg border border-border/50 bg-surface px-3 py-2.5 font-mono text-label leading-relaxed text-text-primary">{answer.code}</span>
        )}
        <span className="mt-0.5 inline-flex items-center gap-1 text-ui font-medium text-primary">
          {answer.source.path?.length ? answer.source.path.join(" › ") : t("globalSearch.seeSource")}
          <ArrowRight className="size-3.5" />
        </span>
      </CommandItem>
      {answer.code && <CopyCode code={answer.code} />}
      {onUnhelpful && <Unhelpful onSend={onUnhelpful} />}
    </CommandGroup>
  );
}

const COPY_LABEL = { idle: "globalSearch.copyCode", copied: "globalSearch.copied", failed: "globalSearch.copyFailed" } as const;

function CopyCode({ code }: { code: string }) {
  const t = useT();
  const [state, setState] = React.useState<keyof typeof COPY_LABEL>("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("failed");
    }
  };
  return (
    <CommandItem value="answer-copy" aria-label={t(COPY_LABEL[state])} onSelect={() => void copy()} className="mx-1 mt-1 gap-2 px-3 py-2 text-ui font-medium text-primary">
      {state === "copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
      <span aria-live="polite">{t(COPY_LABEL[state])}</span>
    </CommandItem>
  );
}

/** Una opción más de la lista: se llega con las flechas y no cierra la búsqueda. */
function Unhelpful({ onSend }: { onSend: () => void }) {
  const t = useT();
  const [isSent, setIsSent] = React.useState(false);
  const label = t(isSent ? "globalSearch.unhelpfulSent" : "globalSearch.unhelpful");
  const send = () => {
    if (isSent) return;
    setIsSent(true);
    onSend();
  };
  return (
    <CommandItem value="unhelpful" aria-label={label} onSelect={send} className="mx-1 mt-1 gap-2 px-3 py-2 text-ui text-text-muted">
      {isSent ? <Check className="size-4" /> : <MessageSquare className="size-4" />}
      <span aria-live="polite">{label}</span>
    </CommandItem>
  );
}

/** Antes de escribir: preguntas de muestra que enseñan hasta dónde llega la búsqueda. */
export function EngineExamples({ examples, onPick }: { examples: readonly string[]; onPick: (query: string) => void }) {
  const t = useT();
  return (
    <CommandGroup heading={t("globalSearch.tryWith")}>
      {examples.map((example) => (
        <CommandItem key={example} value={`example-${example}`} onSelect={() => onPick(example)} className="mx-1 items-center gap-3 px-2 py-2 text-sm text-text-primary">
          <Search className="size-4 text-text-muted" />
          {example}
        </CommandItem>
      ))}
    </CommandGroup>
  );
}

function EngineLoading() {
  const t = useT();
  return (
    <div role="status" aria-label={t("globalSearch.preparing")} className="space-y-3 p-4">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
