import * as React from "react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { SearchField } from "@/components/search";
import { Chip } from "@/components/ai-interaction";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { RuleText } from "../components/RuleText";
import { GlowCard } from "../pages/dos/DosBits";
import { CopyAction } from "../pages/dos/DosDocLayout";
import { PickList } from "../pages/guides/explorar/PickList";
import { plainText } from "../pages/guides/explorar/plainText";
import { GuideMobilePart, GuidePart, GuideTitle } from "../pages/guides/trabajo/GuidePart";
import { ALL_ENTRIES } from "../registry";
import { ChangeCalendar } from "./ChangeCalendar";
import { ChangeDetail } from "./ChangeDetail";
import { changeItems, type ChangeItem } from "./changeItems";
import { KIND_TEXT, KIND_TONE } from "./changeKinds";
import { changesByDay, type ChangeKind } from "./changes";
import { changesMarkdown } from "./changesMarkdown";

/**
 * «Cambios»: el historial de todas las fichas junto. Arriba, el calendario de lo que se movió; abajo, una línea
 * por cambio y, al lado, el elegido con su pieza viva. El calendario, el filtro y la lista van juntos.
 */

const ALL_DAYS = "todos";
const KINDS: readonly ChangeKind[] = ["breaking", "new", "change", "docs"];
const dayTitle = (iso: string) => format(parseISO(iso), "d 'de' MMMM", { locale: es });
const searchable = (item: ChangeItem) => plainText(`${item.title} ${item.body} ${item.action ?? ""} ${item.pieces.map((piece) => piece.name).join(" ")}`);

export function CambiosPage() {
  const days = React.useMemo(() => changesByDay(ALL_ENTRIES), []);
  const all = React.useMemo(() => changeItems(days), [days]);
  const [kind, setKind] = React.useState<ChangeKind | null>(null);
  const [day, setDay] = React.useState(ALL_DAYS);
  const [query, setQuery] = React.useState("");
  const [pickedId, setPickedId] = React.useState(all[0].id);

  const needle = plainText(query.trim());
  // El calendario pinta lo que pasa el tipo y la búsqueda; el día elegido solo recorta la lista.
  const inCalendar = all.filter((item) => (!kind || item.kind === kind) && (!needle || searchable(item).includes(needle)));
  const shown = day === ALL_DAYS ? inCalendar : inCalendar.filter((item) => item.iso === day);
  const picked = shown.find((item) => item.id === pickedId) ?? shown[0];
  const countOf = (value: ChangeKind) => all.filter((item) => item.kind === value).length;
  const dayOptions = [{ value: ALL_DAYS, label: "Todos los días" }, ...days.map(({ iso, changes }) => ({ value: iso, label: dayTitle(iso), meta: String(changes.length) }))];

  return (
    <article className="space-y-16 pb-16">
      <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <GuideTitle eyebrow={`Empezar · último, ${dayTitle(days[0].iso)}`} first="Qué cambió" second="y cuándo." lead="Qué piezas nacieron, cuáles mejoraron y qué obliga a tocar código. Toca un día para ver solo lo suyo." />
          <CopyAction text={changesMarkdown(days)} label="Copiar para IA" />
        </div>
        <ChangeCalendar all={all} shown={inCalendar} selectedDay={day === ALL_DAYS ? undefined : day} onDay={(iso) => setDay(iso === day ? ALL_DAYS : iso)} />
      </header>

      <GuidePart id="lista" n="01 — Uno a uno" title="El cambio y su pieza" lead="Elige uno: al lado está la pieza como quedó.">
        <GlowCard>
          <div className="flex flex-col gap-3 border-b border-border/50 p-4 lg:flex-row lg:flex-wrap lg:items-center">
            <SearchField value={query} onChange={setQuery} placeholder="Buscar un cambio o una pieza" aria-label="Buscar un cambio o una pieza" className="lg:w-72" />
            <SingleSelect aria-label="Día" options={dayOptions} value={day} onValueChange={setDay} searchPlaceholder="Buscar un día" emptyMessage="Ese día no hubo cambios." className="lg:w-48" />
            <div role="group" aria-label="Tipo de cambio" className="flex flex-wrap gap-1.5">
              {KINDS.filter((value) => countOf(value) > 0).map((value) => (
                <Chip key={value} label={KIND_TEXT[value].many} count={countOf(value)} selected={kind === value} onClick={() => setKind(kind === value ? null : value)} />
              ))}
            </div>
            <p aria-live="polite" className="text-xs text-text-muted lg:ml-auto">
              {shown.length === 1 ? "1 cambio" : `${shown.length} cambios`}
            </p>
          </div>
          <div className="grid lg:grid-cols-[21rem_minmax(0,1fr)]">
            <PickList
              label="Cambios"
              empty="Ningún cambio coincide. Prueba con otra palabra, otro día u otro tipo."
              isSearching={Boolean(needle)}
              className="h-60 border-b border-border/50 lg:h-[30rem] lg:border-b-0"
              selectedId={picked?.id}
              onSelect={setPickedId}
              items={shown.map((item) => ({
                id: item.id,
                label: <RuleText text={item.title} />,
                group: dayTitle(item.iso),
                tone: KIND_TONE[item.kind],
                toneLabel: `${KIND_TEXT[item.kind].one}: `,
                detail: item.pieces.length > 1 ? `${item.pieces[0].name} y ${item.pieces.length - 1} más` : item.pieces[0]?.name,
              }))}
            />
            {picked && <ChangeDetail key={picked.id} item={picked} />}
          </div>
        </GlowCard>
      </GuidePart>

      <GuideMobilePart n="02" />
    </article>
  );
}
