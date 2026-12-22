import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { SearchField } from "@/components/search";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { RuleText } from "../../../components/RuleText";
import { allMobileInfo, appState, CLASE_LABEL, notInAppText, OLA_LABEL, type MobileInfo } from "../../../mobile/mobilePlatform";
import { NativePiece } from "../../../mobile/NativePiece";
import { nativeDemoId } from "../../../mobile/nativePreview";
import { findEntry } from "../../../registry";
import { routeToHash } from "../../../router";
import { GlowCard } from "../../dos/DosBits";
import { CLASSES } from "../../mobile/mobileData";
import { WebPiece } from "../../mobile/WebPiece";
import { PickList } from "../explorar/PickList";
import { plainText } from "../explorar/plainText";
import type { ParityFilter } from "./ParityFigure";
import { DESTINATION_LABEL, destinationOf } from "./parityFlow";

/** Todas las piezas en una lista corta y, al lado, la elegida viva en la web y en la app. */

const OLAS = Object.keys(OLA_LABEL);
const ALL = [...allMobileInfo()].sort((a, b) => OLAS.indexOf(a.ola) - OLAS.indexOf(b.ola));
const TONE = new Map(CLASSES.map((item) => [item.clase, item.tone]));
const FIRST_PIECE = "select";

const nameOf = (info: MobileInfo): string => findEntry(info.id)?.name ?? info.id;
const passes = (info: MobileInfo, filter: ParityFilter | null): boolean => !filter || info.clase === filter || `destino-${destinationOf(info)}` === filter;

const EVERY = "todas";
const countWith = (filter: ParityFilter) => String(ALL.filter((info) => passes(info, filter)).length);
const FILTER_OPTIONS = [
  { value: EVERY, label: "Lleguen como lleguen" },
  ...CLASSES.map(({ clase }) => ({ value: clase, label: CLASE_LABEL[clase], meta: countWith(clase) })),
  // «Solo web» ya está arriba: son las mismas que terminan en la web.
  ...(["app", "other", "later"] as const).map((id) => ({ value: `destino-${id}`, label: DESTINATION_LABEL[id], meta: countWith(`destino-${id}`) })),
];
const FAMILY_OPTIONS = [{ value: EVERY, label: "Todas las familias" }, ...OLAS.filter((ola) => ALL.some((info) => info.ola === ola)).map((ola) => ({ value: ola, label: OLA_LABEL[ola], meta: String(ALL.filter((info) => info.ola === ola).length) }))];

interface ParityExplorerProps {
  filter: ParityFilter | null;
  onFilter: (filter: ParityFilter | null) => void;
}

export function ParityExplorer({ filter, onFilter }: ParityExplorerProps) {
  const [query, setQuery] = React.useState("");
  const [family, setFamily] = React.useState(EVERY);
  const [pickedId, setPickedId] = React.useState(FIRST_PIECE);
  const needle = plainText(query.trim());
  const shown = ALL.filter((info) => passes(info, filter) && (family === EVERY || info.ola === family) && (!needle || plainText(`${nameOf(info)} ${info.id} ${info.enLaApp}`).includes(needle)));
  const picked = shown.find((info) => info.id === pickedId) ?? shown[0];
  return (
    <GlowCard>
      <div className="flex flex-col gap-3 border-b border-border/50 p-4 lg:flex-row lg:items-center">
        <SearchField value={query} onChange={setQuery} placeholder="Buscar una pieza" aria-label="Buscar una pieza" className="lg:w-72" />
        <SingleSelect
          aria-label="Cómo llega"
          options={FILTER_OPTIONS}
          value={filter === "destino-web" ? "web" : (filter ?? EVERY)}
          onValueChange={(value) => onFilter(value === EVERY ? null : (value as ParityFilter))}
          className="lg:w-56"
        />
        <SingleSelect aria-label="Familia" options={FAMILY_OPTIONS} value={family} onValueChange={setFamily} className="lg:w-56" />
        <p aria-live="polite" className="text-xs text-text-muted lg:ml-auto">
          {shown.length === 1 ? "1 pieza" : `${shown.length} piezas`}
        </p>
      </div>
      <div className="grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <PickList
          label="Piezas"
          empty="Ninguna pieza coincide. Prueba con otro nombre o quita un filtro."
          startsClosed
          isSearching={Boolean(needle)}
          className="h-60 border-b border-border/50 lg:h-[36rem] lg:border-b-0"
          selectedId={picked?.id}
          onSelect={setPickedId}
          items={shown.map((info) => ({ id: info.id, label: nameOf(info), group: OLA_LABEL[info.ola] ?? info.ola, tone: TONE.get(info.clase) ?? "", toneLabel: `${CLASE_LABEL[info.clase]}: ` }))}
        />
        {picked && <PieceInBoth key={picked.id} info={picked} />}
      </div>
    </GlowCard>
  );
}

function PieceInBoth({ info }: { info: MobileInfo }) {
  const isBeta = appState(info) === "beta";
  const hasSheet = Boolean(findEntry(info.id));
  const demo = nativeDemoId(info.id);
  return (
    <div className="dos-rise flex min-w-0 flex-col lg:border-l lg:border-border/50">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5">
        <div className="min-w-0 flex-1 basis-64">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-xl font-bold text-text-primary">{nameOf(info)}</h3>
            <Badge variant="outline">
              <span aria-hidden className={cn("size-2 rounded-full", TONE.get(info.clase))} /> {CLASE_LABEL[info.clase]}
            </Badge>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-text-secondary lg:min-h-12">
            <RuleText text={info.enLaApp} />
          </p>
        </div>
        {hasSheet && (
          <Button asChild size="sm" variant="outline">
            <a href={routeToHash({ kind: "component", id: info.id })}>
              Ver ficha <ThemaIcon name="arrowRight" size="sm" />
            </a>
          </Button>
        )}
      </div>
      <div className="grid flex-1 border-t border-border/50 md:grid-cols-2 md:divide-x md:divide-border/50">
        <Side icon="globe" label="Web">
          {hasSheet && info.clase !== "movil" ? <WebPiece id={info.id} /> : <Missing text="No existe en la web: nace para el teléfono." />}
        </Side>
        <Side icon="phone" label={isBeta ? "App · beta" : "App"} className="border-t border-border/50 bg-surface-subtle md:border-t-0">
          {demo ? <NativePiece id={demo} name={nameOf(info)} /> : <Missing text={notInAppText(info) ?? "Trabaja por dentro: no tiene nada que enseñar."} />}
        </Side>
      </div>
    </div>
  );
}

function Side({ icon, label, className, children }: { icon: IconName; label: string; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className={cn("flex min-w-0 flex-col p-5", className)}>
      <p className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
        <ThemaIcon name={icon} className="size-3.5" /> {label}
      </p>
      <div className="mt-3 flex min-h-32 justify-center max-md:max-h-[27rem] md:h-[27rem] overflow-y-auto [align-items:safe_center]">{children}</div>
    </section>
  );
}

const Missing = ({ text }: { text: string }) => (
  <p className="max-w-56 text-center text-sm text-text-muted">
    <RuleText text={text} />
  </p>
);
