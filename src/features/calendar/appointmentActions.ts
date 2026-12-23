import type { GlyphIcon } from "@/icons/glyphs";
import { Armchair } from "@/icons/glyphs/Armchair";
import { Ban } from "@/icons/glyphs/Ban";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { CheckCheck } from "@/icons/glyphs/CheckCheck";
import { HandCoins } from "@/icons/glyphs/HandCoins";
import { LogIn } from "@/icons/glyphs/LogIn";
import { MessageSquareText } from "@/icons/glyphs/MessageSquareText";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Phone } from "@/icons/glyphs/Phone";
import { UserX } from "@/icons/glyphs/UserX";
import type { AppointmentActionId } from "./appointmentPlaybook";

export { ACTION_LABEL } from "./appointmentLabels";

/** El icono y el texto de cada acción de una cita, los mismos en botones y menús. */

export const ACTION_ICON: Record<AppointmentActionId, GlyphIcon> = { call: Phone, message: MessageSquareText, checkIn: LogIn, seat: Armchair, pay: HandCoins, ready: CheckCheck, rebook: CalendarPlus, edit: Pencil, noShow: UserX, cancel: Ban };

