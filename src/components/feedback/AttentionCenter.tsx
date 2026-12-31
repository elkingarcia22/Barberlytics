import * as React from "react";
import type { GlyphIcon } from "@/icons/glyphs";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { CheckCircle2 } from "@/icons/glyphs/CheckCircle2";
import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { TriangleAlert } from "@/icons/glyphs/TriangleAlert";
import { cn } from "@/lib/utils";
import { useCompactViewport } from "@/lib/viewport";
import { useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { DrawerShell } from "@/components/overlays/DrawerShell";
import type { AttentionTone } from "./AttentionStrip";

/**
 * Lo que una pantalla tiene por atender, en un solo elemento. Cerrado dice cuántos temas hay, cuántos casos suman y
 * cuál es lo más urgente —diecisiete casos no gritan—; abierto, como acordeón, enseña los temas del más urgente al
 * menos (los primeros cuatro y «ver más»). Cada tema abre un panel con navegación: sus casos, y si un caso tiene
 * más detalle, una página más adentro. Cada caso trae su acción principal; si no tiene, «Ver el caso».
 *
 * No es un filtro de la lista: el panel es el sitio donde se atiende. Conserva el lenguaje de `AttentionStrip`
 * (filete lateral y disco del icono en el tono), que sigue para avisos que no son una lista de temas.
 */

export interface AttentionCaseAction {
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
}

export interface AttentionCase {
  id: string;
  /** Quién o qué: el nombre del cliente, el servicio, la cuenta. */
  title: string;
  /** Una línea con lo que hace falta saber para decidir. */
  description?: string;
  /** Avatar o icono a la izquierda. */
  leading?: React.ReactNode;
  /** Un dato corto a la derecha: una fecha, un monto, «hace 9 días». */
  meta?: string;
  /** Lo que se hace con el caso; cierra el panel antes. Sin ella, el botón del caso es «Ver el caso». */
  action?: AttentionCaseAction;
  /** Abrir el caso donde vive: su ficha, su cuenta. */
  onView?: () => void;
  /** Más a fondo: una página dentro del panel con el detalle del caso. */
  detail?: React.ReactNode;
}

export interface AttentionTopic {
  id: string;
  icon: GlyphIcon;
  label: string;
  /** Qué significa el tema y por qué importa. */
  hint: string;
  /** Cuántos casos tiene. Con 0 el tema no sale. */
  count: number;
  tone?: AttentionTone;
  /** Los casos para revisar en el panel. Sin ellos, el tema lleva a `onOpen`. */
  cases?: readonly AttentionCase[];
  /** A dónde lleva un tema sin casos en el panel (otra pantalla, un tablero). */
  onOpen?: () => void;
  /** Una acción para todo el tema, en el pie del panel: «Ir a Seguimiento». */
  action?: AttentionCaseAction;
}

export interface AttentionCenterProps {
  /** Cómo se anuncia la pieza a un lector de pantalla. */
  label: string;
  /** Los temas, del más urgente al menos: el orden es la prioridad. */
  topics: readonly AttentionTopic[];
  /** Cuántos temas se ven al abrir antes de «ver más». */
  visible?: number;
  /** Cuando no hay nada: qué decir. */
  calmTitle: string;
  calmDetail: string;
  /** Cambia la frase de arriba si la pantalla quiere su propia cifra. */
  title?: string;
  icon?: GlyphIcon;
  tone?: AttentionTone;
  defaultOpen?: boolean;
  className?: string;
  "data-testid"?: string;
}

const DEFAULT_VISIBLE = 4;

const TONE_TEXT: Readonly<Record<AttentionTone, string>> = {
  brand: "text-primary",
  positive: "text-status-positive",
  warning: "text-status-warning",
  negative: "text-status-negative",
  neutral: "text-text-muted",
};
const TONE_RAIL: Readonly<Record<AttentionTone, string>> = {
  brand: "bg-primary",
  positive: "bg-status-positive",
  warning: "bg-status-warning",
  negative: "bg-status-negative",
  neutral: "bg-border",
};
const TONE_CHIP: Readonly<Record<AttentionTone, string>> = {
  brand: "bg-primary/10 text-primary",
  positive: "bg-status-positive/10 text-status-positive",
  warning: "bg-status-warning/15 text-status-warning",
  negative: "bg-status-negative/15 text-status-negative",
  neutral: "bg-muted/60 text-text-muted",
};

type DrawerView = { level: "topics" } | { level: "cases"; topicId: string } | { level: "case"; topicId: string; caseId: string };

export function AttentionCenter({ label, topics, visible = DEFAULT_VISIBLE, calmTitle, calmDetail, title, icon, tone = "warning", defaultOpen = false, className, "data-testid": testId }: AttentionCenterProps) {
  const t = useT();
  const live = topics.filter((topic) => topic.count > 0);
  const [open, setOpen] = React.useState(defaultOpen);
  const [showAll, setShowAll] = React.useState(false);
  const [view, setView] = React.useState<DrawerView | null>(null);
  const regionId = React.useId();
  const calm = live.length === 0;
  const total = live.reduce((sum, topic) => sum + topic.count, 0);
  const Icon = icon ?? (calm ? CheckCircle2 : TriangleAlert);
  const shownTone: AttentionTone = calm ? "positive" : tone;
  const shown = showAll ? live : live.slice(0, visible);

  const openTopic = (topic: AttentionTopic) => {
    if (topic.cases) setView({ level: "cases", topicId: topic.id });
    else topic.onOpen?.();
  };

  return (
    <section aria-label={label} className={cn("relative rounded-2xl border border-border/60 bg-surface shadow-card", className)} data-testid={testId}>
      <span aria-hidden className={cn("absolute bottom-3 left-2 top-3 w-[3px] rounded-full", TONE_RAIL[shownTone])} />
      <button
        type="button"
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl py-3 pl-5 pr-3.5 text-left transition-colors",
          calm ? "cursor-default" : "hover:bg-surface-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        )}
        aria-expanded={calm ? undefined : open}
        aria-controls={calm ? undefined : regionId}
        disabled={calm}
        onClick={() => setOpen((current) => !current)}
        data-testid="attention-toggle"
      >
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", TONE_CHIP[shownTone])}>
          <Icon className="size-4" strokeWidth={2} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate text-sm font-semibold text-text-primary">
            {calm ? calmTitle : (title ?? `${t("attention.title", { count: live.length })} · ${t("attention.cases", { count: total })}`)}
          </span>
          <span className="truncate text-ui text-text-muted">
            {calm ? calmDetail : t("attention.first", { topic: `${live[0].label} (${live[0].count})` })}
          </span>
        </span>
        {!calm && (
          <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-text-secondary">
            <span className="max-sm:sr-only">{open ? t("attention.collapse") : t("attention.expand")}</span>
            <ChevronDown className={cn("size-4 transition-transform duration-moderate motion-reduce:transition-none", open && "rotate-180")} />
          </span>
        )}
      </button>

      {!calm && open && (
        <div id={regionId} className="border-t border-border/60 px-3 pb-3 pt-2 sm:pl-5" data-testid="attention-topics">
          <ul className="grid gap-1 sm:grid-cols-2">
            {shown.map((topic) => (
              <li key={topic.id}>
                <TopicRow topic={topic} onOpen={() => openTopic(topic)} />
              </li>
            ))}
          </ul>
          {live.length > visible && (
            <Button variant="ghost" size="sm" className="mt-1" onClick={() => setShowAll((current) => !current)}>
              {showAll ? t("attention.less") : t("attention.more", { count: live.length - visible })}
            </Button>
          )}
        </div>
      )}

      <AttentionDrawer topics={live} view={view} onViewChange={setView} />
    </section>
  );
}

/** Un tema: su icono en el tono, su nombre, qué significa y cuántos casos tiene. */
function TopicRow({ topic, onOpen }: { topic: AttentionTopic; onOpen: () => void }) {
  const Icon = topic.icon;
  const tone = topic.tone ?? "brand";
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-surface-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      data-testid={`attention-topic-${topic.id}`}
    >
      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", TONE_CHIP[tone])}>
        <Icon className="size-3.5" strokeWidth={2} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium text-text-primary">{topic.label}</span>
        <span className="line-clamp-1 text-ui text-text-muted">{topic.hint}</span>
      </span>
      <span className={cn("shrink-0 text-sm font-semibold tabular-nums", TONE_TEXT[tone])}>{topic.count.toLocaleString("es-CO")}</span>
      <ChevronRight className="size-4 shrink-0 text-text-muted transition-transform duration-moderate group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </button>
  );
}

/** El panel de los temas, con navegación: todos los temas → los casos de uno → el detalle de un caso. */
function AttentionDrawer({ topics, view, onViewChange }: { topics: readonly AttentionTopic[]; view: DrawerView | null; onViewChange: (view: DrawerView | null) => void }) {
  const t = useT();
  const compact = useCompactViewport();
  // Mientras se cierra, el panel sigue pintando lo último que enseñaba.
  const [last, setLast] = React.useState<DrawerView>({ level: "topics" });
  // Por dónde entró: si fue por la lista de temas, «Volver» regresa a ella; si no, cierra.
  const [entry, setEntry] = React.useState<DrawerView["level"] | null>(null);
  if (view !== null && view !== last) setLast(view);
  if (view === null && entry !== null) setEntry(null);
  if (view !== null && entry === null) setEntry(view.level);
  const current = view ?? last;
  const topic = current.level === "topics" ? undefined : topics.find((item) => item.id === current.topicId);
  const item = current.level === "case" ? topic?.cases?.find((entry) => entry.id === current.caseId) : undefined;

  const back = (to: DrawerView, text: string) => (
    <Button variant="ghost" size="icon-sm" onClick={() => onViewChange(to)} aria-label={text} data-testid="attention-back">
      <ArrowLeft />
    </Button>
  );

  let title = t("attention.allTopics");
  let description = t("attention.allTopicsHint");
  let leading: React.ReactNode = null;
  let body: React.ReactNode;
  let actions: React.ReactNode = null;

  // «Ver el caso» lleva a otro sitio (su ficha, su cuenta): el panel se cierra antes para no quedar debajo.
  const close = () => onViewChange(null);

  if (current.level === "case" && topic && item) {
    title = item.title;
    description = item.description ?? topic.label;
    leading = back({ level: "cases", topicId: topic.id }, t("attention.backToCases", { topic: topic.label }));
    body = item.detail;
    actions = <CaseButtons item={item} onLeave={close} />;
  } else if (current.level !== "topics" && topic) {
    title = topic.label;
    description = topic.hint;
    leading = topics.length > 1 ? back({ level: "topics" }, t("attention.backToTopics")) : null;
    body = <CaseList topic={topic} onLeave={close} onOpenCase={(caseId) => onViewChange({ level: "case", topicId: topic.id, caseId })} />;
    actions = topic.action ? (
      <Button onClick={topic.action.onSelect}>
        {topic.action.icon} {topic.action.label}
      </Button>
    ) : null;
  } else {
    body = (
      <ul className="flex flex-col gap-1">
        {topics.map((entry) => (
          <li key={entry.id}>
            <TopicRow topic={entry} onOpen={() => (entry.cases ? onViewChange({ level: "cases", topicId: entry.id }) : (onViewChange(null), entry.onOpen?.()))} />
          </li>
        ))}
      </ul>
    );
  }

  const upFrom = (): (() => void) | undefined => {
    if (!compact || !topic) return undefined;
    if (current.level === "case") return () => onViewChange({ level: "cases", topicId: topic.id });
    return entry === "topics" ? () => onViewChange({ level: "topics" }) : undefined;
  };

  return (
    <DrawerShell open={view !== null} onOpenChange={(next) => !next && onViewChange(null)} title={title} description={description} leading={compact ? undefined : leading} size="lg" actions={actions} compactAs="page" compactBack={upFrom()}>
      <div data-testid="attention-drawer" data-level={current.level}>
        {body}
      </div>
    </DrawerShell>
  );
}

/** Los casos de un tema: quién, qué le pasa y su acción; tocar la fila abre su detalle o lo lleva a donde vive. */
function CaseList({ topic, onOpenCase, onLeave }: { topic: AttentionTopic; onOpenCase: (caseId: string) => void; onLeave: () => void }) {
  const t = useT();
  const cases = topic.cases ?? [];
  if (cases.length === 0) return <p className="text-sm text-text-muted">{t("attention.empty")}</p>;
  return (
    <ul className="flex flex-col divide-y divide-border/60" data-testid="attention-cases">
      {cases.map((item) => {
        const onView = item.onView;
        const opens = item.detail ? () => onOpenCase(item.id) : onView ? () => (onLeave(), onView()) : undefined;
        return (
          // En el celular la acción baja a su línea: el nombre no se corta para hacerle sitio.
          <li key={item.id} className="flex flex-col gap-2 py-3 first:pt-0 sm:flex-row sm:items-center sm:gap-3" data-testid="attention-case">
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-default"
              onClick={opens}
              disabled={!opens}
            >
              {item.leading}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-text-primary">{item.title}</span>
                {item.description && <span className="line-clamp-2 text-ui text-text-muted lg:line-clamp-1">{item.description}</span>}
              </span>
              {item.meta && <span className="shrink-0 text-ui tabular-nums text-text-secondary">{item.meta}</span>}
            </button>
            <CaseButtons item={item} onLeave={onLeave} compact indent={Boolean(item.leading)} />
          </li>
        );
      })}
    </ul>
  );
}

/** La acción del caso; si no tiene, «Ver el caso». En la página del caso van las dos. */
function CaseButtons({ item, onLeave, compact = false, indent = false }: { item: AttentionCase; onLeave: () => void; compact?: boolean; /** Alinea el botón con el texto, no con el avatar, cuando baja de línea. */ indent?: boolean }) {
  const t = useT();
  const view = item.onView ? () => (onLeave(), item.onView?.()) : undefined;
  // La acción lleva a hacer algo en otro sitio (otra pantalla, un diálogo): el panel se cierra antes.
  const act = item.action ? () => (onLeave(), item.action?.onSelect()) : undefined;
  if (compact) {
    if (item.action) {
      return (
        <Button size="sm" variant="outline" onClick={act} className={cn("shrink-0 self-start sm:self-auto", indent && "max-sm:ml-11")}>
          {item.action.icon} {item.action.label}
        </Button>
      );
    }
    return view ? (
      <Button size="sm" variant="ghost" onClick={view} className={cn("shrink-0 self-start sm:self-auto", indent && "max-sm:ml-11")}>
        {t("attention.viewCase")}
      </Button>
    ) : null;
  }
  return (
    <>
      {view && (
        <Button variant="outline" onClick={view}>
          {t("attention.viewCase")}
        </Button>
      )}
      {item.action && (
        <Button onClick={act}>
          {item.action.icon} {item.action.label}
        </Button>
      )}
    </>
  );
}
