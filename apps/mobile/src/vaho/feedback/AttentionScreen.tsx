import { router, Stack, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { FORMAT_LOCALE } from "~/l10n/locale";
import { IconTile } from "~/vaho/data-display/IconTile";
import { ListItem, ListSection, SwipeRow } from "~/vaho/lists";
import { KeyboardFooter } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { EmptyState } from "./EmptyState";
import { useAttentionEntry, type AttentionCase, type AttentionTopic } from "./attentionStore";
import { ATTENTION_TONE } from "./attentionTone";

function Page({ title, footer, children }: { title: string; footer?: React.ReactNode; children: React.ReactNode }) {
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title }} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-4 p-page">
        {children}
      </ScrollView>
      {footer ? <KeyboardFooter>{footer}</KeyboardFooter> : null}
    </View>
  );
}

function Topics({ topics, onOpen }: { topics: readonly AttentionTopic[]; onOpen: (topic: AttentionTopic) => void }) {
  if (topics.length === 0) return <EmptyState icon="check" title="Ya no queda nada por atender" />;
  return (
    <ListSection>
      {topics.map((topic) => {
        const { tile, word } = ATTENTION_TONE[topic.tone ?? "brand"];
        return (
          <ListItem
            key={topic.id}
            leading={<IconTile icon={topic.icon} tone={tile} />}
            title={topic.label}
            description={topic.hint}
            meta={topic.count.toLocaleString(FORMAT_LOCALE)}
            accessory="chevron"
            accessibilityLabel={[topic.label, `${topic.count} ${topic.count === 1 ? "caso" : "casos"}`, word, topic.hint].filter(Boolean).join(", ")}
            onPress={() => onOpen(topic)}
          />
        );
      })}
    </ListSection>
  );
}

function CaseRow({ item, separator, onOpen }: { item: AttentionCase; separator?: boolean; onOpen?: () => void }) {
  const { action } = item;
  const row = (
    <ListItem
      leading={item.leading}
      title={item.title}
      description={[item.description, item.meta].filter(Boolean).join(" · ")}
      descriptionLines={2}
      accessory={onOpen ? "chevron" : "none"}
      separator={separator}
      onPress={onOpen}
      actions={
        action ? (
          <Button size="sm" variant="outline" accessibilityLabel={`${action.label}: ${item.title}`} onPress={action.onSelect}>
            {action.label}
          </Button>
        ) : undefined
      }
    />
  );
  if (!action) return row;
  // El botón sigue a la vista: deslizar es el atajo, no la única forma.
  return (
    <SwipeRow rowLabel={item.title} onPress={onOpen} trailing={[{ id: "action", label: action.label, icon: action.icon ?? "check", tone: "positive", onPress: action.onSelect }]}>
      {row}
    </SwipeRow>
  );
}

/** Los temas, los casos de uno o el detalle de un caso, según lo que diga la URL. */
export function AttentionScreen() {
  const { id, topic: topicId, case: caseId } = useLocalSearchParams<{ id: string; topic?: string; case?: string }>();
  const entry = useAttentionEntry(id);
  if (!entry) return <EmptyState icon="info" title="Esta lista ya no está abierta" action={<Button onPress={() => router.back()}>Volver</Button>} />;
  const push = (params: { topic: string; case?: string }) => router.push({ pathname: "/atencion/[id]", params: { id, ...params } });

  if (!topicId) {
    return (
      <Page title={entry.label}>
        <Topics topics={entry.topics} onOpen={(topic) => (topic.cases ? push({ topic: topic.id }) : topic.onOpen?.())} />
      </Page>
    );
  }
  const topic = entry.topics.find((candidate) => candidate.id === topicId);
  const cases = topic?.cases ?? [];
  const current = caseId ? cases.find((candidate) => candidate.id === caseId) : undefined;
  if (current) {
    return (
      <Page
        title={current.title}
        footer={
          current.action || current.onView ? (
            <>
              {current.action ? (
                <Button fullWidth onPress={current.action.onSelect}>
                  {current.action.label}
                </Button>
              ) : null}
              {current.onView ? (
                <Button fullWidth variant={current.action ? "outline" : "default"} onPress={current.onView}>
                  Ver el caso
                </Button>
              ) : null}
            </>
          ) : undefined
        }
      >
        {current.description ? <Text tone="secondary">{[current.description, current.meta].filter(Boolean).join(" · ")}</Text> : null}
        {current.detail}
      </Page>
    );
  }
  if (!topic || caseId || cases.length === 0) {
    return (
      <Page title={topic?.label ?? entry.label}>
        <EmptyState icon="check" title="Ya no queda nada aquí" description="Lo que había ya se atendió." />
      </Page>
    );
  }
  return (
    <Page
      title={topic.label}
      footer={
        topic.action ? (
          <Button fullWidth onPress={topic.action.onSelect}>
            {topic.action.label}
          </Button>
        ) : undefined
      }
    >
      <Text variant="muted">{topic.hint}</Text>
      <ListSection>
        {cases.map((item) => (
          <CaseRow key={item.id} item={item} onOpen={item.detail ? () => push({ topic: topic.id, case: item.id }) : item.onView} />
        ))}
      </ListSection>
    </Page>
  );
}
