import { View } from "react-native";

import { NPS_GROUP_KEYS, THEME_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { npsGroupOf } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import { shortDay } from "~/customers/customerText";
import { t } from "~/i18n";
import { Badge, Card, StatusBadge } from "~/vaho/data-display";
import { Button } from "~/vaho/primitives";
import { Rating } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { attendResponse } from "./loyaltyRoutes";
import { RECOVERY_VOCABULARY } from "./loyaltyText";

/** Lo que contestó de una visita y, si fue mala, en qué va. `onAttend` sale solo para quien puede atenderla. */
export function ResponseCard({ item, canAttend, onReopen }: { item: SatisfactionResponse; canAttend: boolean; onReopen: () => void }) {
  const group = npsGroupOf(item.nps);
  const { recovery } = item;
  return (
    <Card className="gap-3 p-card" testID={`respuesta-${item.id}`}>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Rating value={item.rating} aria-label={t("book.sat.detail.rating")} />
        <Text size="sm" tone="secondary">
          {shortDay(item.answeredAt)}
        </Text>
      </View>
      {item.comment ? <Text>{`«${item.comment}»`}</Text> : <Text variant="muted">{t("book.sat.detail.noComment")}</Text>}
      {item.themes.length > 0 ? (
        <View className="flex-row flex-wrap gap-2">
          {item.themes.map((theme) => (
            <Badge key={`${theme.id}-${theme.tone}`} variant={theme.tone === "good" ? "positive" : "negative"}>
              {t(THEME_KEYS[theme.id])}
            </Badge>
          ))}
        </View>
      ) : null}
      <View className="gap-1">
        <Text variant="muted">{t("book.sat.detail.visitValue", { service: item.service, barber: item.barberName })}</Text>
        <Text variant="muted">{group === null ? t("book.sat.detail.noNps") : `${t(NPS_GROUP_KEYS[group])}: ${t("book.sat.detail.nps", { nps: item.nps ?? 0 })}`}</Text>
        {item.publicReview ? <Text variant="muted">{t("book.sat.detail.publicYes")}</Text> : null}
      </View>
      {recovery ? (
        <View className="gap-3 border-t border-border/60 pt-3">
          <StatusBadge status={recovery.status} vocabulary={RECOVERY_VOCABULARY} />
          {recovery.status === "open" ? (
            <Text variant="muted">{t("book.sat.recovery.openHint")}</Text>
          ) : recovery.by && recovery.at ? (
            <Text variant="muted">{t(recovery.status === "resolved" ? "book.sat.recovery.resolvedBy" : "book.sat.recovery.contactedBy", { by: recovery.by, date: shortDay(recovery.at) })}</Text>
          ) : null}
          {recovery.note ? <Text>{recovery.note}</Text> : null}
          {canAttend ? (
            recovery.status === "resolved" ? (
              <Button variant="ghost" size="sm" className="self-start" onPress={onReopen}>
                {t("book.sat.recovery.reopen")}
              </Button>
            ) : (
              <Button variant="outline" onPress={() => attendResponse(item.id)}>
                {recovery.status === "open" ? "Atender" : t("book.sat.recovery.markResolved")}
              </Button>
            )
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}
