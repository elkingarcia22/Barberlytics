import { CalendarX } from "@/icons/glyphs/CalendarX";
import { Cake } from "@/icons/glyphs/Cake";
import { HeartHandshake } from "@/icons/glyphs/HeartHandshake";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { PartyPopper } from "@/icons/glyphs/PartyPopper";
import { Trophy } from "@/icons/glyphs/Trophy";

/**
 * Lo que comparten las reglas del seguimiento (Clientes) y los momentos de Fidelización: el color y el icono de cada
 * motivo. Lo que dice su regla, en `followUpRulesText.ts`.
 */
/** El color de cada motivo, de lo más leve a lo más grave, y el de cada momento. */
export const REASON_TONE = { late: "warning", noSecond: "info", slipping: "warning", lost: "negative", expiring: "warning", firstThanks: "positive", birthday: "primary", anniversary: "primary", visitMilestone: "primary", unreliable: "negative" } as const;
export const MOMENT_ICON = { expiring: <Hourglass />, firstThanks: <HeartHandshake />, birthday: <Cake />, anniversary: <PartyPopper />, visitMilestone: <Trophy />, unreliable: <CalendarX /> } as const;
