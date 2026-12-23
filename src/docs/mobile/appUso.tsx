import * as React from "react";

import type { DosGroup } from "../pages/dos/DosDocLayout";
import type { DocEntry } from "../registry/types";
import { NOT_IN_PHONE, REPLACED_WHY } from "./appStandIns";
import { ReplacementLink, StandInCases } from "./AppStandInSamples";
import { NativePlayground } from "./NativePlayground";
import { nativeLead, nativeSampleId } from "./nativeScenes";
import { nativeInActionSection, nativeSections } from "./nativeSections";

/**
 * «Uso» con la vista «Móvil»: la pieza de la app en cada sección. La que la app no tiene no sale, y la pieza que no existe
 * allí se cuenta por la que la reemplaza (`docs/movil/REGLAS.md`, regla 1). «Cuándo usarlo» solo cuenta de una pieza que está.
 */
export function appUso(entry: DocEntry, uso: DosGroup["sections"], demo: string | undefined): DosGroup["sections"] {
  if (!demo) {
    const lead = NOT_IN_PHONE.has(entry.id) ? "Esta pieza no va en el teléfono." : "En la app esta pieza no existe: esto es lo que se ve allí.";
    return [{ id: "pruebalo", title: "En su lugar", lead, content: <StandInCases entry={entry} /> }];
  }
  const isReplaced = demo !== entry.id;
  // Una ficha que en la app es otra pieza puede traer sus propias muestras (un diálogo es una hoja, con sus casos).
  const samples = nativeSampleId(entry.id) ?? demo;
  const real: Readonly<Record<string, React.ReactNode>> = nativeSections(samples);
  const inAction = nativeInActionSection(entry, samples);
  const first = {
    id: "pruebalo",
    title: isReplaced ? "En su lugar" : "Pruébalo",
    lead: isReplaced ? REPLACED_WHY[entry.id] : nativeLead(samples, "pruebalo"),
    content: (
      <div className="space-y-4">
        <NativePlayground id={demo} name={entry.name} />
        {isReplaced && <ReplacementLink id={demo} />}
      </div>
    ),
  };
  const rest = uso.flatMap((section) => {
    if (section.id === "pruebalo") return [];
    if (section.id === "cuando") return isReplaced ? [] : [section];
    if (section.id === "en-accion") return inAction ? [{ ...section, ...inAction }] : [];
    return real[section.id] ? [{ ...section, lead: nativeLead(samples, section.id) ?? section.lead, content: real[section.id] }] : [];
  });
  return [first, ...rest];
}
