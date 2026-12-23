import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { FORMAT_LOCALE } from "~/l10n/locale";
import { IconTile } from "~/vaho/data-display/IconTile";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { useAttentionScreens, type AttentionTopic } from "./attentionStore";
import { ATTENTION_TONE, type AttentionTone } from "./attentionTone";

/**
 * AttentionCenter: lo que un módulo tiene por atender (ola G). Una tarjeta arriba; tocarla abre los
 * temas en su pantalla, cada tema sus casos y cada caso su detalle. Con un solo tema, va directo a él.
 */
export interface AttentionCenterProps {
  /** El título de la pantalla de temas: «Por atender». */
  label: string;
  /** Del más urgente al menos: el orden es la prioridad. */
  topics: readonly AttentionTopic[];
  calmTitle: string;
  calmDetail: string;
  title?: string;
  icon?: IconName;
  tone?: AttentionTone;
  testID?: string;
}

const plural = (count: number, one: string, many: string) => `${count.toLocaleString(FORMAT_LOCALE)} ${count === 1 ? one : many}`;

export function AttentionCenter({ label, topics, calmTitle, calmDetail, title, icon, tone = "warning", testID }: AttentionCenterProps) {
  const live = topics.filter((topic) => topic.count > 0);
  const open = useAttentionScreens({ label, topics: live });
  const [first] = live;
  const calm = !first;
  const total = live.reduce((sum, topic) => sum + topic.count, 0);
  const shownTone = ATTENTION_TONE[calm ? "positive" : tone];
  const heading = calm ? calmTitle : (title ?? `${plural(live.length, "tema", "temas")} · ${plural(total, "caso", "casos")}`);
  const detail = calm ? calmDetail : `Lo más urgente: ${first.label} (${first.count.toLocaleString(FORMAT_LOCALE)})`;
  const box = "min-h-16 flex-row items-center gap-3 overflow-hidden rounded-2xl border border-border/60 bg-card py-3 pl-5 pr-4";
  const spoken = [label, shownTone.word, heading, detail].filter(Boolean).join(". ");
  const body = (
    <>
      <View className={cn("absolute bottom-3 left-2 top-3 w-[3px] rounded-full", shownTone.rail)} />
      <IconTile icon={icon ?? (calm ? "check" : "warning")} tone={shownTone.tile} shape="circle" />
      <View className="flex-1 gap-0.5">
        <Text weight="semibold">{heading}</Text>
        <Text size="sm" tone="muted">
          {detail}
        </Text>
      </View>
    </>
  );
  if (calm) {
    return (
      <View testID={testID} accessible accessibilityLabel={spoken} className={box}>
        {body}
      </View>
    );
  }
  const press = () => {
    if (live.length > 1) return open({});
    if (first.cases) return open({ topic: first.id });
    first.onOpen?.();
  };
  return (
    <VahoPressable testID={testID} onPress={press} accessibilityRole="button" accessibilityLabel={spoken} className={box} pressedClassName="active:bg-muted">
      {body}
      <ThemaIcon name="chevronRight" size="sm" tone="muted" />
    </VahoPressable>
  );
}
