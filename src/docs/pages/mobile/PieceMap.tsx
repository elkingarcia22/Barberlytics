import * as React from "react";
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/search";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { RuleText } from "../../components/RuleText";
import { allMobileInfo, CLASE_LABEL, notInAppText, OLA_LABEL, type MobileInfo } from "../../mobile/mobilePlatform";
import { pieceName } from "../../mobileOnly";
import { routeToHash } from "../../router";
import { GlowCard } from "../dos/DosBits";
import { CLASSES } from "./mobileData";

/** Todas las piezas en un tablero: un punto por pieza, del color de cómo llega; al tocarlo, qué cambia. */
const FILTERS = [{ value: "todas", label: "Todas" }, ...CLASSES.map((item) => ({ value: item.clase, label: CLASE_LABEL[item.clase] }))];
const TONE = new Map(CLASSES.map((item) => [item.clase, item.tone]));
const ALL = allMobileInfo();
const nameOf = (info: MobileInfo) => pieceName(info.id) ?? info.id;
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function PieceMap() {
  const [filter, setFilter] = React.useState("todas");
  const [query, setQuery] = React.useState("");
  const [openId, setOpenId] = React.useState("select");
  const needle = plain(query.trim());
  const matches = (info: MobileInfo) => (filter === "todas" || info.clase === filter) && (!needle || plain(`${nameOf(info)} ${info.id} ${info.enLaApp}`).includes(needle));
  const shown = ALL.filter(matches);
  const olas = Object.keys(OLA_LABEL).filter((ola) => ALL.some((info) => info.ola === ola));
  const open = ALL.find((info) => info.id === openId);
  return (
    <GlowCard>
      <div className="flex flex-col gap-3 p-5">
        <SearchField value={query} onChange={setQuery} placeholder="Buscar una pieza" aria-label="Buscar una pieza" />
        <div className="overflow-x-auto pb-1">
          <SegmentedControl ariaLabel="Cómo llega" size="sm" options={FILTERS} value={filter} onChange={setFilter} className="w-max" />
        </div>
        <p aria-live="polite" className="text-sm text-text-muted">
          {shown.length === 0 ? "Ninguna pieza coincide." : `${shown.length} de ${ALL.length} piezas`}
        </p>
      </div>
      <div className="grid gap-x-8 gap-y-6 border-t border-border/50 p-5 sm:grid-cols-2 xl:grid-cols-3">
        {olas.map((ola) => {
          const pieces = ALL.filter((info) => info.ola === ola);
          return (
            <div key={ola}>
              <h3 className="mb-2 flex items-baseline justify-between text-sm font-semibold text-text-primary">
                {OLA_LABEL[ola]}
                <span className="font-mono text-xs font-normal tabular-nums text-text-muted">{pieces.filter(matches).length}</span>
              </h3>
              <ul className="flex flex-wrap gap-1">
                {pieces.map((info) => {
                  const isShown = matches(info);
                  return (
                    <li key={info.id}>
                      <button
                        type="button"
                        aria-label={`${nameOf(info)}: ${CLASE_LABEL[info.clase]}`}
                        aria-pressed={info.id === openId}
                        title={nameOf(info)}
                        disabled={!isShown}
                        onClick={() => setOpenId(info.id)}
                        className={cn(
                          "size-5 rounded-md transition-all duration-fast hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                          TONE.get(info.clase),
                          !isShown && "opacity-10",
                          info.id === openId && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                        )}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
      {open && <PieceDetail key={open.id} info={open} />}
    </GlowCard>
  );
}

function PieceDetail({ info }: { info: MobileInfo }) {
  const hasSheet = Boolean(pieceName(info.id));
  return (
    <div aria-live="polite" className="dos-rise flex flex-wrap items-start justify-between gap-4 border-t border-border/50 bg-surface-subtle p-5">
      <div className="min-w-0 flex-1 basis-72">
        <p className="flex items-center gap-2">
          <span aria-hidden className={cn("size-3 rounded-sm", TONE.get(info.clase))} />
          <span className="font-heading text-lg font-bold text-text-primary">{nameOf(info)}</span>
        </p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">
          <span className="font-semibold text-text-primary">En la app. </span>
          <RuleText text={info.native?.notes ?? notInAppText(info) ?? info.enLaApp} />
        </p>
        <p className="mt-1 text-[15px] leading-relaxed text-text-secondary">
          <span className="font-semibold text-text-primary">En la web chica. </span>
          <RuleText text={/^igual\.?$/i.test(info.webCompacta) ? "La misma pieza, a lo ancho." : info.webCompacta} />
        </p>
      </div>
      {hasSheet && (
        <Button asChild size="sm" variant="outline">
          <a href={routeToHash({ kind: "component", id: info.id })}>
            Ver ficha
            <ThemaIcon name="arrowRight" size="sm" />
          </a>
        </Button>
      )}
    </div>
  );
}
