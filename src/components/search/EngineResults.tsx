import { CommandGroup, CommandItem } from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { FileText } from "@/icons/glyphs/FileText";
import { Search } from "@/icons/glyphs/Search";
import type { SearchHit, SearchOutcome } from "./searchEngine";
import { SearchRow, Tile } from "./SearchRows";

/** En «Todo», lo mejor de cada grupo; el resto está en su pestaña. */
const MAX_IN_ALL = 5;

interface EngineResultsProps {
  outcome: SearchOutcome;
  isReady: boolean;
  query: string;
  scope: string;
  onOpen: (hit: SearchHit) => void;
  onMore: (scope: string) => void;
}

/** Lo que encontró un motor propio: la respuesta, los grupos y, si hubo que corregir, qué se buscó. */
export function EngineResults({ outcome, isReady, query, scope, onOpen, onMore }: EngineResultsProps) {
  if (!isReady) return <EngineLoading />;
  const { answer, corrected, groups } = outcome;
  const isAll = scope === "all";
  const shown = groups.filter((group) => isAll || group.id === scope);
  if (groups.length === 0 && !answer) {
    return (
      <div role="status" className="px-4 py-10 text-center">
        <p className="text-[13.5px] font-medium text-text-primary">Nada con «{query}».</p>
        <p className="mt-1 text-[12.5px] text-text-muted">Prueba con menos palabras o con otro nombre.</p>
      </div>
    );
  }
  return (
    <>
      {corrected && (
        <p role="status" className="px-4 pt-3 text-[12.5px] text-text-muted">
          Resultados de <span className="font-medium text-text-primary">«{corrected}»</span>
        </p>
      )}
      {answer && isAll && (
        <CommandGroup heading="Respuesta">
          <CommandItem value="answer" aria-label={`${answer.title}. ${answer.text}`} onSelect={() => onOpen(answer.source)} className="mx-1 flex-col items-start gap-1.5 [&>svg:last-child]:hidden rounded-xl border border-primary/30 bg-primary/5 px-4 py-3.5">
            <span className="text-[13.5px] font-semibold text-text-primary">{answer.title}</span>
            <span className="whitespace-pre-line text-[13.5px] leading-relaxed text-text-secondary">{answer.text}</span>
            <span className="mt-0.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-primary">
              {answer.source.path?.length ? answer.source.path.join(" › ") : "Ver dónde se explica"}
              <ArrowRight className="size-3.5" />
            </span>
          </CommandItem>
        </CommandGroup>
      )}
      {shown.map((group) => (
        <CommandGroup key={group.id} heading={group.label}>
          {(isAll ? group.hits.slice(0, MAX_IN_ALL) : group.hits).map((hit) => (
            <SearchRow
              key={hit.id}
              value={`${group.id}-${hit.id}`}
              icon={<Tile>{hit.icon ?? <FileText />}</Tile>}
              title={hit.title}
              secondary={hit.path?.join(" › ")}
              detail={hit.snippet}
              ariaLabel={[...(hit.path ?? []), hit.title, hit.snippet].filter(Boolean).join(", ")}
              action={hit.actionLabel ?? "Abrir"}
              onSelect={() => onOpen(hit)}
            />
          ))}
          {isAll && group.hits.length > MAX_IN_ALL && (
            <CommandItem value={`more-${group.id}`} onSelect={() => onMore(group.id)} className="mx-1 px-3 py-2 text-[12.5px] font-medium text-primary">
              Ver {group.hits.length - MAX_IN_ALL} más en {group.label}
            </CommandItem>
          )}
        </CommandGroup>
      ))}
    </>
  );
}

/** Antes de escribir: preguntas de muestra que enseñan hasta dónde llega la búsqueda. */
export function EngineExamples({ examples, onPick }: { examples: readonly string[]; onPick: (query: string) => void }) {
  return (
    <CommandGroup heading="Prueba con">
      {examples.map((example) => (
        <CommandItem key={example} value={`example-${example}`} onSelect={() => onPick(example)} className="mx-1 items-center gap-3 px-2 py-2 text-[13.5px] text-text-primary">
          <Search className="size-4 text-text-muted" />
          {example}
        </CommandItem>
      ))}
    </CommandGroup>
  );
}

function EngineLoading() {
  return (
    <div role="status" aria-label="Preparando la búsqueda" className="space-y-3 p-4">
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
