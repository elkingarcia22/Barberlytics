/** La vista de Fidelización en la URL (`?seccion=`). */
export const SECTION_PARAM = "seccion";
export const LOYALTY_SECTIONS = ["campanas", "momentos", "todo"] as const;
export type LoyaltySection = (typeof LOYALTY_SECTIONS)[number];
export const DEFAULT_SECTION: LoyaltySection = "campanas";

export const parseLoyaltySection = (value: string | null): LoyaltySection => ((LOYALTY_SECTIONS as readonly string[]).includes(value ?? "") ? (value as LoyaltySection) : DEFAULT_SECTION);
