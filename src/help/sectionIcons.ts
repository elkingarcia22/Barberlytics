import type { GlyphIcon } from "@/icons/glyphs";
import { BarChart3 } from "@/icons/glyphs/BarChart3";
import { BookOpen } from "@/icons/glyphs/BookOpen";
import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { Compass } from "@/icons/glyphs/Compass";
import { ArrowLeftRight } from "@/icons/glyphs/ArrowLeftRight";
import { Gauge } from "@/icons/glyphs/Gauge";
import { Globe } from "@/icons/glyphs/Globe";
import { KeyRound } from "@/icons/glyphs/KeyRound";
import { LifeBuoy } from "@/icons/glyphs/LifeBuoy";
import { Package } from "@/icons/glyphs/Package";
import { Receipt } from "@/icons/glyphs/Receipt";
import { Rocket } from "@/icons/glyphs/Rocket";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Settings } from "@/icons/glyphs/Settings";
import { ShieldCheck } from "@/icons/glyphs/ShieldCheck";
import { Store } from "@/icons/glyphs/Store";
import { UserCog } from "@/icons/glyphs/UserCog";
import { Users } from "@/icons/glyphs/Users";
import { Wallet } from "@/icons/glyphs/Wallet";

/**
 * El icono de cada sección lo elige el contenido por nombre (`_sections.json`)
 * y aquí se traduce a un glifo. Un nombre desconocido cae en el libro.
 */
const SECTION_ICONS: Readonly<Record<string, GlyphIcon>> = {
  rocket: Rocket,
  key: KeyRound,
  compass: Compass,
  gauge: Gauge,
  calendar: CalendarDays,
  users: Users,
  team: UserCog,
  scissors: Scissors,
  wallet: Wallet,
  receipt: Receipt,
  settings: Settings,
  chart: BarChart3,
  lifebuoy: LifeBuoy,
  book: BookOpen,
  shield: ShieldCheck,
  store: Store,
  package: Package,
  swap: ArrowLeftRight,
  globe: Globe,
};

export function sectionIcon(name: string | undefined): GlyphIcon {
  return (name && SECTION_ICONS[name]) || BookOpen;
}

