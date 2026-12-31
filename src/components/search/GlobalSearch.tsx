import * as React from "react";
import { InlineSearch } from "./InlineSearch";
import { isGlobalSearchClaimed, onOpenGlobalSearch } from "./searchOpener";
import { ClipperIcon } from "@/components/ai-interaction";
import { Clock } from "@/icons/glyphs/Clock";
import { FileText } from "@/icons/glyphs/FileText";
import { ListTree } from "@/icons/glyphs/ListTree";
import { Search } from "@/icons/glyphs/Search";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandList } from "@/components/ui/command";
import { EngineExamples, EngineResults } from "./EngineResults";
import type { SearchEngine } from "./searchEngine";
import { ActionRow, AskTile, SearchRow, Tile } from "./SearchRows";
import { useSearchEngine } from "./useSearchEngine";
import { useUnanswered } from "./useUnanswered";
import { readSearchActions, type SearchActionItem } from "./searchActions";
import { pushRecent, readRecents, type SearchRecent } from "./searchRecents";

/** Un registro del producto: una cita, un cliente, un servicio, un componente. */
export interface SearchObjectItem {
  id: string;
  title: string;
  /** Contexto que se lee tras el título, separado por puntos medios. */
  meta?: readonly string[];
  /** Términos por los que se encuentra pero que no se muestran: etiquetas, alias, un correo. */
  keywords?: readonly string[];
  icon?: React.ReactNode;
  /** Etiqueta de la acción a la derecha; "Abrir" si no se dice otra cosa. */
  actionLabel?: string;
  onSelect: () => void;
}

/** Un destino de la navegación, con su ruta completa para saber dónde cae. */
export interface SearchNavigateItem {
  id: string;
  /** `["Clientes", "Seguimiento"]` se lee «Clientes › Seguimiento». */
  path: readonly string[];
  icon?: React.ReactNode;
  actionLabel?: string;
  onSelect: () => void;
}

export type SearchScope = "all" | "actions" | "navigate" | "objects" | "ask";

interface ScopeOption {
  id: string;
  label: string;
}

export interface GlobalSearchProps {
  objects?: readonly SearchObjectItem[];
  navigate?: readonly SearchNavigateItem[];
  /**
   * Un buscador propio en vez de filtrar `objects` y `navigate` por palabras: entiende preguntas,
   * trae la frase que responde y corrige lo mal escrito. Lo usa la documentación.
   */
  engine?: SearchEngine;
  /** Habilita preguntar al agente con lo escrito; sin esto, no hay grupo de preguntas. */
  onAsk?: (question: string) => void;
  /** Una línea que explica qué hará la pregunta y dónde responde. */
  askHint?: string;
  /**
   * Preguntas que se ofrecen antes de escribir nada. Las de la pantalla en la
   * que se está: en el calendario, sobre la agenda; en clientes, sobre ellos.
   */
  askSuggestions?: readonly string[];
  /**
   * Acciones que se ofrecen siempre, además de las de la pantalla abierta, que
   * llegan solas (ver `usePublishSearchActions`).
   */
  actions?: readonly SearchActionItem[];
  /** La pantalla en la que se está («Calendario»); rotula sus acciones rápidas. */
  contextLabel?: string;
  /** Dónde se recuerdan las últimas búsquedas en el navegador; `null` para no recordarlas. */
  recentsKey?: string | null;
  /** Sobre qué se está buscando: la empresa activa, el espacio, el proyecto. */
  scope?: string;
  placeholder?: string;
  /** Texto del disparador en la cabecera. */
  triggerLabel?: string;
  /** Sin su botón, cuando la pantalla ya trae uno propio: se abre con `openGlobalSearch()` o con ⌘K. */
  hideTrigger?: boolean;
  /**
   * `dialog` abre una ventana desde el botón o con ⌘K. `inline` es un campo grande en la página: se escribe en él y
   * los resultados salen debajo, en la misma superficie. Para una portada o una pantalla que gira en torno a buscar.
   */
  variant?: "dialog" | "inline";
  /** En `inline`, lo que se lee en el campo mientras nadie lo usa: un ejemplo que se escribe solo. */
  idleHint?: React.ReactNode;
  /** En `inline`, ⌘K y «/» llevan a este campo en vez de abrir la ventana de la cabecera. Uno por página. */
  hasShortcut?: boolean;
  /** Glifo del campo; la chispa de IA si no se pasa otro. */
  mark?: React.ReactNode;
  className?: string;
}

/** Sin tildes y en minúsculas: "catalogo" encuentra "Catálogo". */
function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/**
 * Palabra a palabra, no la frase entera: «no me llega codigo» encuentra
 * «No me llega el código por SMS» aunque la frase no aparezca tal cual.
 * Cada palabra tiene que estar en algún campo; el orden no importa.
 */
function matches(haystack: readonly string[], needle: string): boolean {
  const words = fold(needle).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = fold(haystack.join(" "));
  return words.every((word) => text.includes(word));
}

function Hint({ keys, label }: { keys: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <kbd className="font-sans text-caption text-text-secondary">{keys}</kbd>
      {label}
    </span>
  );
}

/**
 * La búsqueda general del producto.
 *
 * Un solo campo para las tres cosas que alguien quiere hacer cuando no sabe
 * dónde está algo: abrir un registro, ir a una pantalla o preguntar. Los tres
 * grupos salen del mismo índice que le pasa quien la monta —la aplicación sus
 * registros y su árbol de navegación, la documentación sus componentes y sus
 * fundamentos—, así que el componente no sabe nada del dominio.
 *
 * El filtrado se hace aquí y no en cmdk (`shouldFilter={false}`) porque las
 * pestañas de alcance y el recuento necesitan saber cuántos resultados hay en
 * cada grupo antes de pintarlos.
 */
const NO_ACTIONS: readonly SearchActionItem[] = [];
const NO_SUGGESTIONS: readonly string[] = [];
const DEFAULT_RECENTS_KEY = "thema.search.recents";
/** Con el campo vacío la pregunta sugerida es una invitación, no una lista. */
const MAX_SUGGESTIONS = 2;
/** Las primeras de la pantalla —van de más a menos peso—; el resto aparece al escribir. */
const MAX_HOME_ACTIONS = 4;

export function GlobalSearch({
  objects = [],
  navigate = [],
  engine,
  onAsk,
  askHint,
  askSuggestions = NO_SUGGESTIONS,
  actions = NO_ACTIONS,
  contextLabel,
  recentsKey = DEFAULT_RECENTS_KEY,
  scope,
  placeholder,
  triggerLabel,
  hideTrigger = false,
  variant = "dialog",
  idleHint,
  hasShortcut = false,
  mark,
  className,
}: GlobalSearchProps) {
  const t = useT();
  const isInline = variant === "inline";
  const searchLabel = placeholder ?? t("shell.search");
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeScope, setActiveScope] = React.useState<string>("all");
  // Lo que depende del momento de abrir: qué ofrece la pantalla que hay debajo
  // y qué se buscó la última vez. Se toma entonces, no mientras está cerrada.
  const [screenActions, setScreenActions] = React.useState<readonly SearchActionItem[]>(NO_ACTIONS);
  const [recents, setRecents] = React.useState<readonly SearchRecent[]>([]);

  // Cada apertura empieza en limpio: abrir la búsqueda con los restos de la
  // anterior es desconcertante. Reiniciar también al cerrar no molesta, así
  // que no hace falta saber hacia dónde va el conmutador.
  const opener = React.useRef<Element | null>(null);
  const prepare = React.useCallback(() => {
    // Con ⌘K también se cierra: entonces el foco está dentro y no es de donde se vino.
    if (!document.activeElement?.closest("[data-global-search]")) opener.current = document.activeElement;
    setQuery("");
    setActiveScope("all");
    setScreenActions(readSearchActions());
    setRecents(recentsKey ? readRecents(recentsKey) : []);
  }, [recentsKey]);

  React.useEffect(() => {
    if (isInline) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // Con un campo en la página, ⌘K es suyo.
      if (isGlobalSearchClaimed()) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        prepare();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [prepare, isInline]);

  React.useEffect(
    () =>
      isInline
        ? undefined
        : onOpenGlobalSearch(() => {
            prepare();
            setOpen(true);
          }),
    [prepare, isInline]
  );

  const trimmed = query.trim();
  const found = useSearchEngine(engine, open, trimmed);
  const forgetUnanswered = useUnanswered(engine, open, trimmed, found.outcome, found.isReady);
  const canAsk = Boolean(onAsk) && trimmed.length > 0;

  const foundObjects = React.useMemo(
    () => objects.filter((item) => matches([item.title, ...(item.meta ?? []), ...(item.keywords ?? [])], trimmed)),
    [objects, trimmed]
  );
  const foundNavigate = React.useMemo(
    () => navigate.filter((item) => matches(item.path, trimmed)),
    [navigate, trimmed]
  );

  // Las de la pantalla primero: son la razón de abrir la búsqueda desde ahí.
  const allActions = React.useMemo(() => [...screenActions, ...actions], [screenActions, actions]);
  const foundActions = React.useMemo(() => allActions.filter((item) => matches([item.label, item.hint ?? ""], trimmed)), [allActions, trimmed]);

  // Los recientes guardan solo el id: se pintan con lo que hoy diga el índice,
  // y uno que ya no exista —un registro borrado— simplemente no aparece.
  const recentRows = React.useMemo(
    () =>
      recents.flatMap((recent) => {
        if (engine) {
          const hit = found.isReady ? engine.find(recent.id) : undefined;
          return hit ? [{ key: `hit-${hit.id}`, title: hit.title, secondary: hit.path?.join(" › "), label: [...(hit.path ?? []), hit.title].join(", "), action: hit.actionLabel ?? t("globalSearch.open"), recent, onSelect: hit.onSelect }] : [];
        }
        if (recent.kind === "object") {
          const item = objects.find((candidate) => candidate.id === recent.id);
          return item ? [{ key: `object-${item.id}`, title: item.title, secondary: item.meta?.join(" · "), label: [item.title, ...(item.meta ?? [])].join(", "), action: item.actionLabel ?? t("globalSearch.open"), recent, onSelect: item.onSelect }] : [];
        }
        const item = navigate.find((candidate) => candidate.id === recent.id);
        if (!item) return [];
        const title = item.path[item.path.length - 1] ?? "";
        return [{ key: `navigate-${item.id}`, title, secondary: item.path.slice(0, -1).join(" › "), label: item.path.join(", "), action: item.actionLabel ?? t("globalSearch.go"), recent, onSelect: item.onSelect }];
      }),
    [recents, objects, navigate, engine, found.isReady, t]
  );

  const suggestions = onAsk ? askSuggestions.slice(0, MAX_SUGGESTIONS) : NO_SUGGESTIONS;
  /*
   * Antes de escribir, la búsqueda no enseña el índice entero sino por dónde
   * empezar desde aquí: qué se puede hacer en esta pantalla, qué preguntar
   * sobre ella y lo último que se abrió. Si no hay nada de eso —la
   * documentación, una app sin acciones—, se queda el índice de siempre.
   */
  const isHome = trimmed.length === 0 && (Boolean(engine) || allActions.length > 0 || suggestions.length > 0 || recentRows.length > 0);

  const scopes = React.useMemo<readonly ScopeOption[]>(() => {
    const option = (id: SearchScope): ScopeOption => ({ id, label: t(`globalSearch.${id}`) });
    if (engine) return [option("all"), ...found.outcome.groups.map(({ id, label }) => ({ id, label })), ...(foundActions.length ? [option("actions")] : [])];
    return [option("all"), ...(allActions.length ? [option("actions")] : []), ...(navigate.length ? [option("navigate")] : []), ...(objects.length ? [option("objects")] : []), ...(onAsk ? [option("ask")] : [])];
  }, [allActions.length, foundActions.length, navigate.length, objects.length, onAsk, engine, found.outcome, t]);
  // Al seguir escribiendo, el grupo elegido puede quedarse sin resultados: se vuelve a «Todo».
  const currentScope = scopes.some((item) => item.id === activeScope) ? activeScope : "all";

  const showAsk = canAsk && (currentScope === "all" || currentScope === "ask");
  const showObjects = !engine && foundObjects.length > 0 && (currentScope === "all" || currentScope === "objects");
  const showNavigate = !engine && foundNavigate.length > 0 && (currentScope === "all" || currentScope === "navigate");
  const showActions = foundActions.length > 0 && (currentScope === "all" || currentScope === "actions");
  const engineCount = found.outcome.groups.filter((group) => currentScope === "all" || group.id === currentScope).reduce((sum, group) => sum + group.hits.length, 0);
  // La tarjeta de respuesta también es un resultado: a veces es el único.
  const answerCount = found.outcome.answer && currentScope === "all" ? 1 : 0;
  const count = engine ? engineCount + answerCount + (showActions ? foundActions.length : 0) : (showAsk ? 1 : 0) + (showActions ? foundActions.length : 0) + (showObjects ? foundObjects.length : 0) + (showNavigate ? foundNavigate.length : 0);

  const openSearch = () => {
    prepare();
    setOpen(true);
  };

  // Un campo de la página conserva lo escrito al salir de él, como cualquier otro: solo se refresca lo que ofrece.
  const openInline = () => {
    if (open) return;
    setScreenActions(readSearchActions());
    setRecents(recentsKey ? readRecents(recentsKey) : []);
    setOpen(true);
  };

  /** Abrir un resultado lo deja el primero de «Últimas búsquedas». */
  const closeAndRemember = (recent: SearchRecent, run: () => void) => {
    if (recentsKey) pushRecent(recentsKey, recent);
    forgetUnanswered();
    close(run);
  };

  const sendUnhelpful = () => {
    const { answer, groups } = found.outcome;
    engine?.report?.({ query: trimmed, reason: "unhelpful", shown: answer?.title ?? groups[0]?.hits[0]?.title });
    forgetUnanswered();
  };

  const close = (run: () => void) => {
    run();
    setOpen(false);
    if (isInline) setQuery("");
  };

  // El tabulador cambia de alcance en vez de sacar el foco del campo, que es
  // lo que anuncia la barra de atajos.
  const onCommandKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Tab" || scopes.length < 2 || isHome) return;
    event.preventDefault();
    const index = scopes.findIndex((item) => item.id === currentScope);
    const next = event.shiftKey ? index - 1 + scopes.length : index + 1;
    setActiveScope(scopes[next % scopes.length].id);
  };

  /*
   * Con lo escrito cambian las filas, y la marcada tiene que ser siempre la primera: es la que abre Enter. cmdk
   * marca la que se pinta antes, que mientras el motor busca es «Preguntar a Clipper».
   */
  const list = React.useRef<HTMLDivElement>(null);
  const [marked, setMarked] = React.useState("");
  React.useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const first = list.current?.querySelector('[cmdk-item]:not([aria-disabled="true"])');
      setMarked(first?.getAttribute("data-value") ?? "");
      list.current?.scrollTo?.({ top: 0 });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, trimmed, found.outcome, found.isReady, currentScope]);

  // Una pregunta se la lleva el agente; con cualquier otra cosa escrita manda lo que se encontró.
  const asksFirst = !engine || found.outcome.isQuestion === true;
  const askRow = showAsk && (
    <CommandGroup heading={t("globalSearch.askAgent")}>
      <SearchRow
        value={`ask-${trimmed}`}
        icon={<AskTile />}
        title={`«${trimmed}»`}
        secondary={askHint}
        ariaLabel={`${t("globalSearch.askAgent")}: ${trimmed}`}
        action={t("globalSearch.ask")}
        onSelect={() => close(() => onAsk?.(trimmed))}
      />
    </CommandGroup>
  );

  // Lo mismo en la ventana y en el sitio: las pestañas, los resultados y los atajos.
  const panel = (
    <>
      {!isHome && (
      <div className={cn("flex items-center gap-2 border-b border-border/60 px-3 py-2", isInline && "sm:px-5")}>
        <div role="tablist" aria-label={t("globalSearch.where")} className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
          {scopes.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={currentScope === item.id}
              onClick={() => setActiveScope(item.id)}
              className={cn(
                "shrink-0 rounded-md px-2.5 py-1 text-ui font-medium transition-colors",
                currentScope === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-text-secondary hover:bg-surface-muted hover:text-text-primary"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span role="status" className="ml-auto shrink-0 text-caption text-text-muted">
          {count} {count === 1 ? t("globalSearch.oneResult") : t("globalSearch.manyResults")}
        </span>
      </div>
      )}

      <CommandList ref={list} className={cn(isInline ? "max-h-[min(55dvh,26rem)]" : "max-h-[min(60vh,26rem)] max-lg:max-h-none max-lg:flex-1", "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-text-muted")}>
        {isHome ? (
          <>
            {engine?.examples && <EngineExamples examples={engine.examples} onPick={setQuery} />}
            {engine?.report && <p className="px-4 pb-3 pt-1 text-caption text-text-muted">{t("globalSearch.reportNote")}</p>}

            {allActions.length > 0 && (
              <CommandGroup heading={[t("globalSearch.quickActions"), contextLabel].filter(Boolean).join(" · ")}>
                {allActions.slice(0, MAX_HOME_ACTIONS).map((item) => (
                  <ActionRow key={item.id} item={item} onSelect={() => close(item.onSelect)} />
                ))}
              </CommandGroup>
            )}

            {suggestions.length > 0 && (
              <CommandGroup heading={t("globalSearch.askAgent")}>
                {suggestions.map((question) => (
                  <SearchRow
                    key={question}
                    value={`suggestion-${question}`}
                    icon={<AskTile />}
                    title={question}
                    secondary={askHint}
                    ariaLabel={`${t("globalSearch.askAgent")}: ${question}`}
                    action={t("globalSearch.ask")}
                    onSelect={() => close(() => onAsk?.(question))}
                  />
                ))}
              </CommandGroup>
            )}

            {recentRows.length > 0 && (
              <CommandGroup heading={t("globalSearch.recent")}>
                {recentRows.map((row) => (
                  <SearchRow
                    key={row.key}
                    value={`recent-${row.key}`}
                    icon={<Tile><Clock /></Tile>}
                    title={row.title}
                    secondary={row.secondary}
                    ariaLabel={row.label}
                    action={row.action}
                    onSelect={() => closeAndRemember(row.recent, row.onSelect)}
                  />
                ))}
              </CommandGroup>
            )}
          </>
        ) : (
          <>
            {asksFirst && askRow}

            {engine && (
              <EngineResults
                outcome={found.outcome}
                isReady={found.isReady}
                query={trimmed}
                scope={currentScope}
                onOpen={(hit) => closeAndRemember({ kind: "object", id: hit.id }, hit.onSelect)}
                onDone={() => setOpen(false)}
                onMore={setActiveScope}
                onUnhelpful={engine.report && sendUnhelpful}
              />
            )}

            {count === 0 && !engine && (
              <CommandEmpty className="px-3 py-8 text-ui text-text-muted">
                {trimmed ? t("globalSearch.noMatch", { query: trimmed }) : t("globalSearch.typeToSearch")}
              </CommandEmpty>
            )}

            {!asksFirst && askRow}

            {showActions && (
              <CommandGroup heading={[t("globalSearch.actions"), contextLabel].filter(Boolean).join(" · ")}>
                {foundActions.map((item) => (
                  <ActionRow key={item.id} item={item} onSelect={() => close(item.onSelect)} />
                ))}
              </CommandGroup>
            )}

            {showObjects && (
              <CommandGroup heading={t("globalSearch.objects")}>
                {foundObjects.map((item) => (
                  <SearchRow
                    key={item.id}
                    value={`object-${item.id}`}
                    icon={<Tile>{item.icon ?? <FileText />}</Tile>}
                    title={item.title}
                    secondary={item.meta?.join(" · ")}
                    ariaLabel={[item.title, ...(item.meta ?? [])].join(", ")}
                    action={item.actionLabel ?? t("globalSearch.open")}
                    onSelect={() => closeAndRemember({ kind: "object", id: item.id }, item.onSelect)}
                  />
                ))}
              </CommandGroup>
            )}

            {showNavigate && (
              <CommandGroup heading={t("globalSearch.navigate")}>
                {foundNavigate.map((item) => (
                  <SearchRow
                    key={item.id}
                    value={`navigate-${item.id}`}
                    icon={<Tile>{item.icon ?? <ListTree />}</Tile>}
                    title={item.path[item.path.length - 1] ?? ""}
                    secondary={item.path.slice(0, -1).join(" › ")}
                    ariaLabel={item.path.join(", ")}
                    action={item.actionLabel ?? t("globalSearch.go")}
                    onSelect={() => closeAndRemember({ kind: "navigate", id: item.id }, item.onSelect)}
                  />
                ))}
              </CommandGroup>
            )}
          </>
        )}
      </CommandList>

      <div className={cn("hidden flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/60 px-3 py-2 text-caption text-text-muted lg:flex", isInline && "px-7 pb-4 pt-3")}>
        <Hint keys="↑↓" label={t("globalSearch.move")} />
        <Hint keys="↵" label={t(onAsk ? "globalSearch.toOpenOrAsk" : "globalSearch.toOpen")} />
        {scopes.length > 1 && !isHome && <Hint keys="⇥" label={t("globalSearch.switchGroup")} />}
        {scope && (
          <span className="ml-auto">
            {t("globalSearch.scope")} <span className="font-medium text-text-secondary">{scope}</span>
          </span>
        )}
      </div>
    </>
  );

  if (isInline) {
    return (
      <InlineSearch
        open={open}
        onOpen={openInline}
        onClose={() => setOpen(false)}
        query={query}
        onQueryChange={setQuery}
        label={searchLabel}
        idleHint={idleHint}
        hasShortcut={hasShortcut}
        marked={marked}
        onMark={setMarked}
        onKeyDown={onCommandKeyDown}
        className={className}
      >
        {panel}
      </InlineSearch>
    );
  }

  return (
    <>
      {!hideTrigger && (
        <button
          type="button"
          onClick={openSearch}
          className={cn(
            "flex h-8 items-center gap-inline rounded-md border border-border/70 bg-surface px-2.5 text-ui text-text-muted transition-colors hover:bg-surface-muted hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
            className
          )}
        >
          <Search className="size-3.5" />
          <span className="hidden sm:inline">{triggerLabel ?? searchLabel}</span>
          <kbd className="ml-auto hidden rounded border border-border/70 bg-surface-muted px-1.5 font-sans text-micro font-semibold text-text-muted sm:inline">
            ⌘K
          </kbd>
        </button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          data-global-search
          showCloseButton={false}
          // Vuelve a donde se estaba: el botón que la abrió puede no ser el suyo. Sin mover la página, que quizá ya va a otra sección.
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (opener.current instanceof HTMLElement && opener.current.isConnected) opener.current.focus({ preventScroll: true });
          }}
          /* Bajo 1024 px es la pantalla entera, como en la app: con el teclado abierto, una ventana flotante no cabe. */
          className="top-[12%] w-[calc(100vw-2rem)] translate-y-0 gap-0 overflow-hidden rounded-2xl p-0 max-lg:inset-0 max-lg:flex max-lg:h-dvh max-lg:max-h-none max-lg:w-full max-lg:max-w-none max-lg:translate-x-0 max-lg:flex-col max-lg:rounded-none sm:max-w-none lg:max-w-2xl"
        >
          <DialogTitle className="sr-only">{t("globalSearch.title")}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("globalSearch.description")}
          </DialogDescription>

          <Command shouldFilter={false} loop value={marked} onValueChange={setMarked} onKeyDown={onCommandKeyDown} className="rounded-none bg-transparent p-0 max-lg:min-h-0 max-lg:flex-1">
            <div className="flex items-center gap-2.5 border-b border-border/60 px-3 py-2.5">
              {/* La marca dice de qué va esta búsqueda: con agente lleva el
                  gradiente de IA y su chispa; sin él, el de marca y la lupa. */}
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-lg text-white shadow-card",
                  onAsk ? "bg-ai-gradient" : "bg-brand-gradient"
                )}
              >
                {mark ?? (onAsk ? <ClipperIcon className="size-4" /> : <Search className="size-4" strokeWidth={2.5} />)}
              </span>
              <div className="min-w-0 flex-1">
                <CommandInput className="pl-2" value={query} onValueChange={setQuery} placeholder={searchLabel} />
              </div>
              <kbd className="hidden shrink-0 rounded border border-border/70 bg-surface-muted px-1.5 py-0.5 font-sans text-micro font-semibold text-text-muted lg:inline">
                esc
              </kbd>
              <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setOpen(false)}>
                {t("common.cancel")}
              </Button>
            </div>

            {panel}
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
