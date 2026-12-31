import * as React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";

import type { IconName } from "@/icons/iconTypes";
import { scheduleColorHex } from "@/components/scheduling/scheduleColors";
import type { ScheduleEvent, ScheduleMarkerIcon, ScheduleTone } from "@/components/scheduling/scheduleTypes";
import { formatClock, formatClockRange } from "@/components/scheduling/scheduleUtils";
import { mix } from "@/themes/color";
import { APP_LOCALE } from "~/l10n/locale";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { svgA11y } from "~/vaho/icons/svgA11y";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useVahoTheme, type ColorName, type NativeTheme } from "~/vaho/theme";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** El dibujo de una cita, un bloqueo o una propuesta. Quien la coloca y la hace tocable es `ResourceDayGrid`. */
const TONE_COLOR: Record<ScheduleTone, ColorName> = { primary: "primary", positive: "success", warning: "warning", negative: "destructive", info: "info", neutral: "mutedForeground", accent: "indigo" };

const MARKER_ICON: Record<ScheduleMarkerIcon, IconName> = {
  online: "globe",
  walkIn: "users",
  new: "userAdd",
  note: "file",
  paid: "success",
  repeat: "refresh",
  requested: "star",
  confirmed: "check",
  risk: "warning",
  reschedule: "calendar",
  declined: "error",
  anyBarber: "users",
  conduct: "flag",
  blocked: "lock",
};

/** Desde qué alto caben la segunda línea, la tercera y la fila del estado. */
const FITS = { time: 42, subtitle: 62, status: 84, detail: 104 } as const;

/** Lo que dice el lector: todo lo que la tarjeta enseña y lo que no le cupo. */
const [TO, AND] = APP_LOCALE === "en" ? [" to ", " and "] : [" a ", " y "];

export function spokenEvent(event: ScheduleEvent): string {
  const { group } = event;
  return [
    event.ghost ? "Propuesta" : event.kind === "block" ? "Bloqueo" : null,
    event.title,
    formatClockRange(event.start, event.end, DATE_LOCALE).replace(" – ", TO),
    event.badge?.label,
    event.subtitle ?? event.segments?.map((segment) => segment.label).join(AND),
    event.detail,
    event.status?.label,
    event.urgent,
    event.warning,
    event.note,
    event.meta,
    group ? `cita ${group.index} de ${group.size} enlazadas` : null,
    ...(event.markers ?? []).map((marker) => marker.label),
  ]
    .filter(Boolean)
    .join(", ");
}

function eventColor(event: ScheduleEvent, theme: NativeTheme): string {
  if (event.color !== undefined) return scheduleColorHex(event.color, theme.schedule.chroma);
  return theme.colors[TONE_COLOR[event.tone ?? "primary"]];
}

function fillColor(event: ScheduleEvent, theme: NativeTheme): string {
  const { card } = theme.colors;
  if (event.fill === "category") return mix(card, eventColor(event, theme), theme.schedule.pastel);
  if (event.fill === "tone") return mix(card, theme.colors[TONE_COLOR[event.tone ?? "primary"]], theme.schedule.pastel);
  return theme.mode === "dark" ? mix(card, theme.colors.foreground, 0.11) : card;
}

export interface ScheduleEventCardProps {
  event: ScheduleEvent;
  height: number;
  /** Mientras se arrastra: levantada, con la hora a la que caería y, si no cabe, por qué. */
  dragging?: { invalid: string | null };
  /** Columna angosta: el nombre entero y la hora de inicio; los iconos y el tipo de cliente se ven al abrirla. */
  narrow?: boolean;
}

export function ScheduleEventCard({ event, height, dragging, narrow = false }: ScheduleEventCardProps) {
  const { theme } = useVahoTheme();
  const { colors } = theme;
  const tint = eventColor(event, theme);
  const time = narrow ? formatClock(event.start, DATE_LOCALE) : formatClockRange(event.start, event.end, DATE_LOCALE);
  const subtitle = event.subtitle ?? event.segments?.map((segment) => segment.label).join(" + ");

  if (event.kind === "block" && !event.ghost) {
    return (
      <View style={dragging ? LIFTED : null} className={cn("flex-1 overflow-hidden rounded-lg border bg-muted px-2.5 py-1.5", dragging?.invalid ? "border-destructive" : dragging ? "border-primary" : "border-border/60")}>
        <Hatch />
        <Text size="xs" weight="medium" tone="secondary" maxScale={MAX_SCALE.chrome} numberOfLines={1}>
          {event.title}
        </Text>
        {height >= FITS.time ? (
          <Text key={dragging?.invalid ? "no-cabe" : "hora"} size="xs" tabular maxScale={MAX_SCALE.chrome} numberOfLines={1} className={dragging?.invalid ? "text-destructive-text" : "text-text-muted"}>
            {dragging?.invalid ?? time}
          </Text>
        ) : null}
      </View>
    );
  }

  const outline = dragging?.invalid ? colors.destructive : event.ghost ? tint : event.group?.highlight ? scheduleColorHex(event.group.color ?? 1, theme.schedule.chroma) : event.urgent ? colors.destructive : colors.border;
  const dashed = Boolean(event.ghost || event.group?.highlight || event.flexible);
  const second = dragging?.invalid ?? (event.hideTime && !dragging ? null : time);
  return (
    <View
      style={[
        { flex: 1, backgroundColor: event.ghost && !event.active ? mix(colors.card, tint, 0.08) : fillColor(event, theme), borderColor: outline, borderWidth: event.active || dragging ? 2 : 1, borderStyle: dashed ? "dashed" : "solid" },
        dragging ? LIFTED : null,
      ]}
      className={cn("flex-row overflow-hidden rounded-lg", event.muted && "opacity-60", event.faded && "opacity-30")}
    >
      <View style={{ width: 4, backgroundColor: tint }} />
      <View className={cn("flex-1 px-2.5", height < FITS.time ? "justify-center" : "py-1.5")}>
        <View className="flex-row items-center gap-1.5">
          <Text size="sm" weight="semibold" maxScale={MAX_SCALE.chrome} numberOfLines={1} className={cn("shrink", event.muted && "line-through")}>
            {event.title}
          </Text>
          {event.badge && !narrow ? (
            <Text size="xs" tone="secondary" maxScale={MAX_SCALE.chrome} numberOfLines={1}>
              {event.badge.label}
            </Text>
          ) : null}
          {height < FITS.time && second && (!narrow || dragging) ? (
            <Text size="xs" tone="secondary" tabular maxScale={MAX_SCALE.chrome} numberOfLines={1} className="ml-auto">
              {second}
            </Text>
          ) : narrow ? null : (
            <Corner event={event} />
          )}
        </View>
        {height >= FITS.time && second ? (
          <Text key={dragging?.invalid ? "no-cabe" : "hora"} size="xs" tabular maxScale={MAX_SCALE.chrome} numberOfLines={1} className={dragging?.invalid ? "text-destructive-text" : "text-text-secondary"}>
            {second}
          </Text>
        ) : null}
        {height >= FITS.subtitle && (subtitle || event.note) ? (
          <Text size="xs" tone="secondary" maxScale={MAX_SCALE.chrome} numberOfLines={1}>
            {event.ghost ? (event.note ?? subtitle) : subtitle}
          </Text>
        ) : null}
        {height >= FITS.status && (event.status || event.urgent || event.meta) ? (
          <View className="mt-1 flex-row items-center gap-2">
            {event.urgent ? (
              <Text size="xs" weight="semibold" maxScale={MAX_SCALE.chrome} className="text-destructive-text">
                {event.urgent}
              </Text>
            ) : null}
            {event.status ? (
              <View className="shrink flex-row items-center gap-1.5">
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors[TONE_COLOR[event.status.tone ?? "neutral"]] }} />
                <Text size="xs" weight="medium" maxScale={MAX_SCALE.chrome} numberOfLines={1}>
                  {event.status.label}
                </Text>
              </View>
            ) : null}
            {event.meta ? (
              <Text size="xs" tone="secondary" tabular maxScale={MAX_SCALE.chrome} className="ml-auto">
                {event.meta}
              </Text>
            ) : null}
          </View>
        ) : null}
        {height >= FITS.detail && event.detail ? (
          <Text size="xs" tone="muted" maxScale={MAX_SCALE.chrome} numberOfLines={1}>
            {event.detail}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const LIFTED = { shadowColor: "#000", shadowOpacity: 0.22, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 } as const;
/** Más de tres iconos en la esquina no se distinguen; los demás se leen y están en la cita. */
const MAX_MARKERS = 3;

function Corner({ event }: { event: ScheduleEvent }) {
  const { theme } = useVahoTheme();
  const { group, markers = [], warning, locked } = event;
  if (!group && !warning && !locked && markers.length === 0) return null;
  return (
    <View className="ml-auto flex-row items-center gap-1.5">
      {group ? (
        <View className="flex-row items-center gap-0.5">
          <ThemaIcon name="link" size="xs" color={scheduleColorHex(group.color ?? 1, theme.schedule.chroma)} />
          <Text size="xs" tabular tone="secondary" maxScale={MAX_SCALE.chrome}>
            {group.index}/{group.size}
          </Text>
        </View>
      ) : null}
      {warning ? <ThemaIcon name="warning" size="xs" tone="warning" /> : null}
      {markers.slice(0, MAX_MARKERS).map((marker) => (
        <ThemaIcon key={marker.id} name={MARKER_ICON[marker.icon]} size="xs" tone="muted" />
      ))}
      {locked ? <ThemaIcon name="lock" size="xs" tone="muted" /> : null}
    </View>
  );
}

/** El rayado de lo que no se puede reservar: fuera de jornada y bloqueos. */
export function Hatch() {
  const { theme } = useVahoTheme();
  const id = `raya-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" {...svgA11y()}>
        <Defs>
          <Pattern id={id} width={10} height={10} patternUnits="userSpaceOnUse">
            <Path d="M-2 12 12 -2M-2 2 2 -2M8 12l4-4" stroke={theme.colors.foreground} strokeOpacity={0.09} strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
