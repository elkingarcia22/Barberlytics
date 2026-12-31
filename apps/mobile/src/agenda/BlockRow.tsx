import { findBarber, type ModelContext } from "@/features/calendar/calendarModel";
import { atMinutes, parseClock } from "@/components/scheduling/scheduleUtils";
import { BLOCK_CATEGORY_KEYS, type TimeBlock } from "@/features/calendar/types";
import { t } from "~/i18n";
import { IconTile } from "~/vaho/data-display";
import { NavRow } from "~/vaho/lists";

import { clock } from "./agendaText";
import { useRowMenu, type RowMenu } from "./useRowMenu";

export interface BlockRowProps {
  block: TimeBlock;
  date: Date;
  ctx: ModelContext;
  onOpen: (block: TimeBlock, start: Date, end: Date) => void;
  /** Lo que sale al mantenerla pulsada. */
  menu?: RowMenu;
  /** Lo pone `ListSection`. */
  separator?: boolean;
}

/** Un bloqueo en su hora, para no leer como libre lo que está cerrado. */
export function BlockRow({ block, date, ctx, onOpen, menu, separator }: BlockRowProps) {
  const onHold = useRowMenu(menu);
  const start = atMinutes(date, parseClock(block.startTime));
  const end = atMinutes(date, parseClock(block.endTime));
  const title = t(BLOCK_CATEGORY_KEYS[block.category]);
  const barber = ctx.access?.ownBarberId ? null : findBarber(ctx.catalog, block.barberId)?.name.split(" ")[0];
  return (
    <NavRow
      leading={<IconTile icon="lock" />}
      title={title}
      description={[`${clock(start)} – ${clock(end)}`, barber, block.description].filter(Boolean).join(" · ")}
      descriptionLines={2}
      onPress={() => onOpen(block, start, end)}
      onLongPress={onHold && (() => onHold(title))}
      separator={separator}
    />
  );
}
