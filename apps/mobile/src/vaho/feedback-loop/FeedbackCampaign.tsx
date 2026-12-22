import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import type { FeedbackSectionOption } from "@/components/feedback-loop/feedbackText";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { closeCampaign, visitCampaign } from "./campaignMemory";
import { useFeedbackEntry } from "./FeedbackProvider";

/**
 * FeedbackCampaign (ola I): pide opinión sobre algo recién lanzado, arriba de su pantalla y una sola vez.
 * Sale tras unas visitas o al terminar una tarea (`done`), nunca a la primera. Sin recorrido ni botón
 * flotante: el pie de la pantalla es de las pestañas.
 */
export interface FeedbackCampaignConfig {
  /** Estable y único: con otro `id`, empieza de cero. */
  id: string;
  /** Lo que se lanzó, como se dice: «la nueva agenda». */
  name: string;
  sections?: readonly FeedbackSectionOption[];
}

export interface FeedbackCampaignProps {
  campaign: FeedbackCampaignConfig;
  /** La pantalla: «Agenda». */
  context: string;
  /** Cuántas visitas antes de ofrecerla. */
  offerAfter?: { visits: number };
  /** La persona acaba de terminar la tarea que interesa: se ofrece ya, sin contar visitas. */
  done?: boolean;
}

const DEFAULT_OFFER = { visits: 3 };

export function FeedbackCampaign({ campaign, context, offerAfter = DEFAULT_OFFER, done = false }: FeedbackCampaignProps) {
  const open = useFeedbackEntry();
  const [memory, setMemory] = React.useState<{ id: string; visits: number; closed: boolean } | null>(null);
  const { id, name } = campaign;
  React.useEffect(() => {
    let alive = true;
    void visitCampaign(id).then((next) => {
      if (alive) setMemory({ id, ...next });
    });
    return () => {
      alive = false;
    };
  }, [id]);

  const offered = memory?.id === id && !memory.closed && (done || memory.visits >= offerAfter.visits);
  const title = `¿Cómo te va con ${name}?`;
  React.useEffect(() => {
    if (offered) AccessibilityInfo.announceForAccessibility(title);
  }, [offered, title]);
  if (!offered) return null;

  const close = () => {
    setMemory((current) => current && { ...current, closed: true });
    void closeCampaign(id);
  };
  return (
    <View role="group" accessibilityLabel={title} className="flex-row items-center gap-3 rounded-2xl border border-border/60 bg-card py-2.5 pl-4 pr-2">
      <ThemaIcon name="feedback" tone="primary" />
      <Text weight="medium" className="flex-1">
        {title}
      </Text>
      <Button size="sm" onPress={() => void open({ context, sections: campaign.sections, onSent: close })}>
        Contar
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="No por ahora" onPress={close}>
        <ThemaIcon name="close" size="sm" tone="muted" />
      </Button>
    </View>
  );
}
