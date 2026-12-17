import { Clock3 } from "@/icons/glyphs/Clock3";
import { FlaskConical } from "@/icons/glyphs/FlaskConical";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";

/** Las tres partes de General: una lista y, al tocar una, su página en el cajón. */
export const GENERAL_SECTIONS = ["defaults", "quiet", "timing"] as const;
export type GeneralSectionId = (typeof GENERAL_SECTIONS)[number];
export const GENERAL_SECTION_META = {
  defaults: { label: "book.fu.rulesModal.general.menu.defaults", title: "book.fu.rulesModal.defaults.title", hint: "book.fu.rulesModal.defaults.hint", icon: <SlidersHorizontal />, tone: "primary" },
  quiet: { label: "book.fu.rulesModal.quiet.title", title: "book.fu.rulesModal.quiet.title", hint: "book.fu.rulesModal.quiet.hint", icon: <Clock3 />, tone: "info" },
  timing: { label: "book.fu.rulesModal.tab.timing", title: "book.fu.rulesModal.tab.timing", hint: "book.fu.rulesModal.general.contactHint", icon: <FlaskConical />, tone: "positive" },
} as const;
