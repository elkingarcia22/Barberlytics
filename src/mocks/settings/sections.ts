import { db } from "../db";
import type { MockSettingsSection } from "./seed";

type Section = Record<string, unknown>;

/**
 * Los ajustes que una sede puede tener distintos a los del negocio, y qué se queda siempre en lo general: la zona, el
 * horario y la moneda ya son de cada sucursal en su ficha; los enlaces, la apariencia y la fidelidad son del negocio.
 */
const SHARED_KEYS: Partial<Record<MockSettingsSection, readonly string[]>> = {
  business: ["timezone", "openTime", "closeTime", "holidays"],
  booking: ["links", "deposit", "loyalty", "packages", "appearance"],
  pricing: ["currency"],
  tips: [],
  cardFee: [],
  commissions: [],
  payrollCycle: [],
};

export const canDifferByBranch = (section: MockSettingsSection): boolean => section in SHARED_KEYS;

const ownSectionOf = (section: MockSettingsSection, branchId: string | null | undefined): Section | undefined => (branchId ? db.settings.branchSections?.[branchId]?.[section] : undefined);

/** El ajuste que manda en esa sede: lo suyo sobre lo del negocio. Sin sede (o sin nada propio), el del negocio. */
export function sectionOf(section: MockSettingsSection, branchId?: string | null): Section {
  const own = ownSectionOf(section, branchId);
  return own ? { ...db.settings.sections[section], ...own } : db.settings.sections[section];
}

/** Las sedes que tienen ese ajuste distinto. */
export const branchesWithOwn = (section: MockSettingsSection): string[] => Object.entries(db.settings.branchSections ?? {}).flatMap(([id, sections]) => (sections[section] ? [id] : []));

/** Guarda el ajuste propio de una sede sin lo que es del negocio; con `null` lo quita y vuelve a lo general. */
export function setOwnSection(section: MockSettingsSection, branchId: string, value: Section | null): void {
  const all = db.settings.branchSections ?? {};
  const rest = Object.fromEntries(Object.entries(all[branchId] ?? {}).filter(([key]) => key !== section));
  const shared = SHARED_KEYS[section] ?? [];
  const own = value && Object.fromEntries(Object.entries(value).filter(([key]) => !shared.includes(key)));
  db.settings = { ...db.settings, branchSections: { ...all, [branchId]: own ? { ...rest, [section]: own } : rest } };
}
