import * as React from "react";

import { mobileInfo } from "./mobile/mobilePlatform";
import { setDocsPlatform } from "./mobile/platformPreference";
import { MOBILE_ONLY_PIECES, findMobileOnly } from "./mobileOnly";
import { ALL_ENTRIES } from "./registry";
import type { Localized } from "@/i18n";
import type { GlyphIcon } from "@/icons/glyphs";
import { Monitor } from "@/icons/glyphs/Monitor";
import { MonitorSmartphone } from "@/icons/glyphs/MonitorSmartphone";
import { Smartphone } from "@/icons/glyphs/Smartphone";
import type { DocGroupId } from "./registry/types";

/**
 * Qué componentes enseña el menú: todos, los que hay en la web o los que hay en la app. Es una sola lista por
 * familia: lo que solo existe en la app va en la familia que le toca, no en un apartado propio.
 */
export const COMPONENT_FILTERS = ["all", "web", "movil"] as const;
export type ComponentFilter = (typeof COMPONENT_FILTERS)[number];

/** Dónde existe una pieza con ficha propia. Es lo mismo que cuenta el filtro. */
export type PiecePlatform = "both" | "web" | "app";

export const PLATFORM_LABEL: Readonly<Record<PiecePlatform, Localized>> = {
  both: { es: "App y web", en: "App and web" },
  web: { es: "Solo web", en: "Web only" },
  app: { es: "Solo app", en: "App only" },
};

/** Los del filtro del menú: se aprenden allí. */
export const PLATFORM_ICON: Readonly<Record<PiecePlatform, GlyphIcon>> = { both: MonitorSmartphone, web: Monitor, app: Smartphone };

export const platformOf = (id: string): PiecePlatform => {
  if (findMobileOnly(id)) return "app";
  return mobileInfo(id)?.native ? "both" : "web";
};

export interface MenuPiece {
  id: string;
  name: string;
  group: DocGroupId;
  description: Localized;
  platform: PiecePlatform;
}

const PIECES: readonly MenuPiece[] = [
  ...ALL_ENTRIES.map(({ id, name, group, description }) => ({ id, name, group, description, platform: platformOf(id) })),
  ...MOBILE_ONLY_PIECES.map(({ id, name, group, description }) => ({ id, name, group, description, platform: platformOf(id) })),
].sort((a, b) => a.name.localeCompare(b.name));

/** «Móvil» son las que tienen pieza propia en la app: las que allí resuelve otra no cuentan. */
function matches(piece: MenuPiece, filter: ComponentFilter): boolean {
  if (filter === "all") return true;
  return piece.platform !== (filter === "web" ? "app" : "web");
}

/** Las piezas de una familia, por nombre. */
export const piecesOfGroup = (group: DocGroupId, filter: ComponentFilter = "all"): readonly MenuPiece[] => PIECES.filter((piece) => piece.group === group && matches(piece, filter));

export const countPieces = (filter: ComponentFilter): number => PIECES.filter((piece) => matches(piece, filter)).length;

const KEY = "vaho.docs.component-filter";
const EVENT = "vaho:docs-component-filter";

function read(): ComponentFilter {
  try {
    const stored = window.localStorage.getItem(KEY);
    return COMPONENT_FILTERS.find((filter) => filter === stored) ?? "all";
  } catch {
    return "all";
  }
}

/** Elegir Web o Móvil también abre las fichas en esa vista; «Todos» deja la que hubiera. */
export function setComponentFilter(next: ComponentFilter): void {
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    /* sin almacenamiento (modo privado) el menú se queda en «Todos» */
  }
  window.dispatchEvent(new Event(EVENT));
  if (next !== "all") setDocsPlatform(next);
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export const useComponentFilter = (): ComponentFilter => React.useSyncExternalStore(subscribe, read, () => "all");
