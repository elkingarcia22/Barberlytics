import * as React from "react";

import { Text } from "@/components/typography";

import { CasesGrid } from "../components/EntryVisuals";
import type { DocEntry } from "../registry/types";
import { standInsFor, type AppStandIn } from "./appStandIns";
import { mobileInfo } from "./mobilePlatform";
import { NativeScene } from "./NativeScene";

/** Cada lado pinta su propia copia: un `render` con estado no se comparte entre los dos. */
export function LivePiece({ render }: { render: () => React.ReactNode }) {
  return <>{render()}</>;
}

/** Por qué no está, en una frase. */
export function AppReason({ children }: { children: string }) {
  return <Text tone="muted" className="max-w-xs text-pretty text-center">{children}</Text>;
}

const standInScene = (item: AppStandIn, name: string): React.ReactNode =>
  item.piece && item.scene ? <NativeScene piece={item.piece} scene={item.scene} title={`${name} en la app: ${item.label}`} /> : null;

/** «En la app»: la pieza no está, y esto es lo que se usa allí. */
export function StandInCases({ entry }: { entry: DocEntry }) {
  const items = standInsFor(mobileInfo(entry.id)) ?? [];
  return <CasesGrid wide={items.length > 1} items={items.map((item) => ({ id: item.label, label: item.label, note: item.text, render: () => standInScene(item, entry.name) ?? <AppReason>{item.text}</AppReason> }))} />;
}
