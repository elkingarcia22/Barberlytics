import { format } from "date-fns";
import { View } from "react-native";

import { Progress } from "~/vaho/feedback/Progress";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import type { AgendaWidgetProps } from "./agendaModel";
import type { VisitActivityProps } from "./visitModel";

/**
 * Cómo se ven el widget y la cita en curso, pintados con piezas de la app: para la doc y para enseñarlos
 * antes de ponerlos. Los de verdad los dibuja el sistema con los mismos datos.
 */
export function AgendaWidgetPreview({ props, size = "small" }: { props: AgendaWidgetProps; size?: "small" | "medium" }) {
  const { title, next, summary } = props;
  return (
    <View accessible accessibilityLabel={[title, next && `${next.time}, ${next.client}, ${next.service}`, summary].filter(Boolean).join(". ")} className={cn("h-40 justify-between rounded-3xl border border-border/60 bg-surface p-4", size === "small" ? "w-[152px]" : "w-80")}>
      <Text size="xs" weight="semibold" tone="muted" numberOfLines={1}>
        {title}
      </Text>
      {next ? (
        <View>
          <Text size="xl" weight="bold" tabular className="text-primary-text">
            {next.time}
          </Text>
          <Text size="sm" weight="semibold" numberOfLines={1}>
            {next.client}
          </Text>
          <Text size="xs" tone="muted" numberOfLines={1}>
            {next.service}
          </Text>
        </View>
      ) : null}
      <Text size="xs" tone="muted" numberOfLines={2}>
        {summary}
      </Text>
    </View>
  );
}

export function VisitActivityPreview({ props, now }: { props: VisitActivityProps; now: Date }) {
  const total = props.endsAt - props.startsAt;
  const left = Math.max(0, props.endsAt - now.getTime());
  const time = props.finished ? "Listo" : format(new Date(2026, 0, 1, 0, 0, Math.round(left / 1000)), left >= 3_600_000 ? "H:mm:ss" : "m:ss");
  const under = props.finished ? "Listo para cobrar" : props.service;
  return (
    <View accessible accessibilityLabel={[props.client, under, props.finished ? "" : `quedan ${time}`, props.next && `Sigue ${props.next}`].filter(Boolean).join(", ")} className="gap-2 rounded-3xl border border-border/60 bg-surface p-4">
      <View className="flex-row items-center gap-3">
        <ThemaIcon name="scissors" tone="primary" />
        <View className="flex-1">
          <Text weight="semibold" numberOfLines={1}>
            {props.client}
          </Text>
          <Text size="sm" tone="muted" numberOfLines={1}>
            {under}
          </Text>
        </View>
        <Text size="xl" weight="semibold" tabular>
          {time}
        </Text>
      </View>
      {props.finished ? null : <Progress value={((total - left) / total) * 100} label="Avance del servicio" className="h-1" />}
      {props.next ? (
        <Text size="sm" tone="muted">
          Sigue {props.next}
        </Text>
      ) : null}
    </View>
  );
}
