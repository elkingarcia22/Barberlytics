import * as React from "react";

import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";

import { CasesGrid } from "../components/EntryVisuals";
import { findEntry } from "../registry";
import type { DocEntry } from "../registry/types";
import { routeToHash } from "../router";
import { standInsFor, type AppStandIn } from "./appStandIns";
import { mobileInfo } from "./mobilePlatform";
import { NativePiece } from "./NativePiece";
import { NativeScene } from "./NativeScene";

/** Cada lado pinta su propia copia: un `render` con estado no se comparte entre los dos. */
export function LivePiece({ render }: { render: () => React.ReactNode }) {
  return <>{render()}</>;
}

/** Por qué no está, en una frase. */
export function AppReason({ children }: { children: string }) {
  return <Text tone="muted" className="max-w-xs text-pretty text-center">{children}</Text>;
}

function standInScene(item: AppStandIn, name: string): React.ReactNode {
  if (!item.piece) return null;
  return item.scene ? <NativeScene piece={item.piece} scene={item.scene} title={`${name} en la app: ${item.label}`} /> : <NativePiece id={item.piece} name={`${name}: ${item.label}`} />;
}

/** El enlace a la ficha de la pieza que la reemplaza, si tiene. */
export function ReplacementLink({ id }: { id: string }) {
  const entry = findEntry(id);
  if (!entry) return null;
  return (
    <Button asChild variant="outline" size="sm">
      <a href={routeToHash({ kind: "component", id: entry.id })}>
        Ver {entry.name}
        <ThemaIcon name="arrowRight" />
      </a>
    </Button>
  );
}

/** La muestra que hace su papel en la app y, debajo, qué pasa allí. */
export function StandIn({ item, name }: { item: AppStandIn; name: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      {standInScene(item, name)}
      <AppReason>{item.text}</AppReason>
    </div>
  );
}

/** Con la vista «Móvil», una pieza que la app no tiene se cuenta por la que va en su lugar, viva. */
export function StandInCases({ entry }: { entry: DocEntry }) {
  const items = standInsFor(mobileInfo(entry.id)) ?? [];
  const pieces = [...new Set(items.flatMap(({ piece }) => piece ?? []))];
  return (
    <div className="space-y-4">
      <CasesGrid
        wide
        items={items.map((item) => {
          const scene = standInScene(item, entry.name);
          // Sin pieza, la frase es lo que se enseña: debajo se repetiría.
          return { id: item.label, label: item.label, note: scene ? item.text : undefined, span: items.length === 1 ? "full" : undefined, render: () => scene ?? <AppReason>{item.text}</AppReason> };
        })}
      />
      <div className="flex flex-wrap gap-2">{pieces.map((id) => <ReplacementLink key={id} id={id} />)}</div>
    </div>
  );
}
