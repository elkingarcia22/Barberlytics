import type { GlyphIcon } from "@/icons/glyphs";
import { Bell } from "@/icons/glyphs/Bell";
import { MessageSquareText } from "@/icons/glyphs/MessageSquareText";
import { Building2 } from "@/icons/glyphs/Building2";
import { CalendarCheck } from "@/icons/glyphs/CalendarCheck";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { CalendarOff } from "@/icons/glyphs/CalendarOff";
import { CalendarRange } from "@/icons/glyphs/CalendarRange";
import { CreditCard } from "@/icons/glyphs/CreditCard";
import { FileText } from "@/icons/glyphs/FileText";
import { HandCoins } from "@/icons/glyphs/HandCoins";
import { KeyRound } from "@/icons/glyphs/KeyRound";
import { Landmark } from "@/icons/glyphs/Landmark";
import { Percent } from "@/icons/glyphs/Percent";
import { Plug } from "@/icons/glyphs/Plug";
import { ReceiptText } from "@/icons/glyphs/ReceiptText";
import { Smartphone } from "@/icons/glyphs/Smartphone";
import { Stamp } from "@/icons/glyphs/Stamp";
import { Store } from "@/icons/glyphs/Store";
import { ShieldCheck } from "@/icons/glyphs/ShieldCheck";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";
import { Tag } from "@/icons/glyphs/Tag";
import { Send } from "@/icons/glyphs/Send";
import { Ticket } from "@/icons/glyphs/Ticket";
import { Trash2 } from "@/icons/glyphs/Trash2";
import type { IconTileProps } from "@/components/utility";

/**
 * El icono y el color de cada ajuste. El tono va por grupo, no por ítem: el
 * color dice de qué parte se está hablando (el negocio, el cobro, lo que se
 * le paga al equipo, la cuenta) y el glifo, qué se ajusta dentro de esa parte.
 * Lo irreversible es la excepción: va en rojo aunque su grupo no lo sea.
 *
 * Son glifos de `@/icons/glyphs` porque el registro de Thema todavía no tiene
 * conceptos como propina, datáfono o comisión; el registro manda en cuanto
 * los tenga.
 */
export const SETTINGS_ICONS: Record<string, GlyphIcon> = {
  negocio: Store,
  identidad: Stamp,
  facturacion: FileText,
  agendamiento: CalendarClock,
  "agendamiento-online": CalendarCheck,
  cierres: CalendarOff,
  dispositivos: Smartphone,
  sucursales: Building2,
  empresa: Landmark,
  nomina: CalendarRange,
  comisiones: Percent,
  impuestos: ReceiptText,
  "tarifa-tarjeta": CreditCard,
  propinas: HandCoins,
  precios: Tag,
  pagos: Plug,
  "centro-notificaciones": Bell,
  mensajes: MessageSquareText,
  preferencias: SlidersHorizontal,
  "inicio-sesion": KeyRound,
  permisos: ShieldCheck,
  "eliminar-cuenta": Trash2,
  cupones: Ticket,
  marketing: Send,
};

export const SETTINGS_GROUP_TONES: Record<string, IconTileProps["tone"]> = {
  negocio: "primary",
  cobros: "positive",
  "pagos-equipo": "info",
  fidelizacion: "primary",
  cuenta: "warning",
};
