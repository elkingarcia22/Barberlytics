import * as React from "react";

import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";

import { DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { allMobileInfo, appState, CLASE_LABEL, OLA_LABEL, type AppState, type Clase, type MobileInfo } from "../../mobile/mobilePlatform";
import { findEntry } from "../../registry";
import { routeToHash } from "../../router";

/**
 * «Paridad»: en qué está cada pieza en la web y en la app. Sale de la matriz y de lo ya construido;
 * es la versión navegable de docs/movil/MATRIZ.md.
 */

const FILTERS = [
  { value: "todas", label: "Todas" },
  ...(Object.keys(CLASE_LABEL) as Clase[]).map((clase) => ({ value: clase, label: CLASE_LABEL[clase] })),
];

const STATE_LABEL: Readonly<Record<AppState, string>> = { stable: "Lista", beta: "Beta", pending: "Pendiente", absorbed: "La hace otra", hold: "Sin construir", web: "No va" };

function Status({ info }: { info: MobileInfo }) {
  const state = appState(info);
  if (state !== "stable" && state !== "beta") {
    return (
      <span className="text-text-muted">
        {STATE_LABEL[state]}
        {info.absorbedBy && <span className="block break-words font-mono">{info.absorbedBy}</span>}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-text-primary">
      <span className={cn("size-1.5 rounded-full", state === "stable" ? "bg-success" : "bg-warning")} />
      {STATE_LABEL[state]}
    </span>
  );
}

function ParityList() {
  const [filter, setFilter] = React.useState("todas");
  const all = allMobileInfo();
  const rows = filter === "todas" ? all : all.filter((info) => info.clase === filter);
  const built = all.filter((info) => info.native).length;
  const pending = all.filter((info) => appState(info) === "pending").length;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl ariaLabel="Clase" size="sm" variant="outline" options={FILTERS} value={filter} onChange={setFilter} />
        <DosChip>{`${built} en la app · ${pending} por hacer`}</DosChip>
      </div>
      <ul className="divide-y divide-border/60 rounded-2xl border border-border/60 bg-surface">
        {rows.map((info) => {
          const entry = findEntry(info.id);
          return (
            <li key={info.id} className="grid gap-1 px-4 py-3 2xl:grid-cols-[minmax(0,14rem)_9rem_minmax(0,1fr)_9rem] 2xl:items-center 2xl:gap-4">
              {entry ? (
                <a href={routeToHash({ kind: "component", id: info.id })} className="text-sm font-medium text-text-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {entry.name}
                </a>
              ) : (
                <span className="text-sm font-medium text-text-primary">{info.id}</span>
              )}
              <span className="text-xs text-text-secondary">{`${CLASE_LABEL[info.clase]} · ${OLA_LABEL[info.ola] ?? info.ola}`}</span>
              <span className="text-xs text-text-muted">{info.enLaApp}</span>
              <span className="text-xs">
                <Status info={info} />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ParidadPage() {
  const groups: DosGroup[] = [
    {
      id: "piezas",
      label: "Piezas",
      sections: [
        {
          id: "lista",
          title: "Cada pieza, en los dos",
          lead: "Cómo llega cada pieza al teléfono y si ya está hecha. La ficha de cada una lo enseña con la vista «Móvil».",
          content: <ParityList />,
        },
      ],
    },
  ];
  return (
    <DosDocLayout
      title="Paridad web y móvil"
      lead="En qué está cada pieza de Vaho en la web y en la app de iOS y Android. Se construye por olas: primero el esqueleto, luego los primitivos, los formularios y las listas."
      groups={groups}
    />
  );
}
