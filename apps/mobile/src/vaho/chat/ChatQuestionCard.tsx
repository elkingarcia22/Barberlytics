import * as React from "react";
import { View } from "react-native";

import { fold } from "@/lib/help/text";
import { CHAT_MULTIPLE_SEPARATOR, splitMultipleAnswer, splitQuantity, withQuantity } from "@/lib/chat/question";
import type { ChatQuestion, ChatQuestionChoice } from "@/lib/chat/types";
import { Avatar } from "~/vaho/data-display";
import { Input, NumberField } from "~/vaho/forms";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { SelectMark } from "~/vaho/selection/SelectMark";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * ChatQuestionCard: Clipper pregunta y se responde tocando (ola H). Filas de 56 que crecen con el
 * hilo, sin otro desplazamiento dentro. Al responder se pliega y deja a la vista lo elegido.
 */
export interface ChatQuestionCardProps {
  question: ChatQuestion;
  /** Es la última pregunta y se puede contestar. */
  active: boolean;
  /** Lo elegido; con varias, unido por « · ». */
  onAnswer: (answer: string) => void;
}

function OptionRow({ option, detail, chosen, multiple, disabled, onPress, children }: { option: string; detail?: ChatQuestionChoice; chosen: boolean; multiple: boolean; disabled: boolean; onPress: () => void; children?: React.ReactNode }) {
  return (
    <View className={cn("rounded-xl border", chosen ? "border-primary/40 bg-primary/5" : "border-transparent bg-surface-subtle")}>
      <VahoPressable
        role={multiple ? "checkbox" : "button"}
        aria-checked={multiple ? chosen : undefined}
        accessibilityState={multiple ? { checked: chosen, disabled } : { disabled }}
        accessibilityLabel={[option, detail?.description].filter(Boolean).join(", ")}
        disabled={disabled}
        onPress={onPress}
        style={{ opacity: 1 }}
        className="min-h-14 flex-row items-center gap-3 rounded-xl px-3.5 py-2.5"
        pressedClassName="active:bg-muted"
      >
        {detail?.emoji ? <Text>{detail.emoji}</Text> : null}
        {detail && "image" in detail ? <Avatar size="sm" name={option} src={detail.image} /> : null}
        <View className="flex-1 gap-0.5">
          <Text weight="medium">{option}</Text>
          {detail?.description ? (
            <Text size="sm" tone="secondary">
              {detail.description}
            </Text>
          ) : null}
        </View>
        {multiple ? <SelectMark kind="checkbox" checked={chosen} /> : chosen ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
      </VahoPressable>
      {children}
    </View>
  );
}

export function ChatQuestionCard({ question, active, onAnswer }: ChatQuestionCardProps) {
  const [other, setOther] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [picked, setPicked] = React.useState<Readonly<Record<string, number>>>({});
  const [open, setOpen] = React.useState(false);
  const { answer, options, details } = question;
  const answered = answer !== undefined;
  const multiple = Boolean(question.multiple);
  const maxQuantity = multiple ? (question.quantity?.max ?? 1) : 1;
  const enabled = active && !answered;

  if (answered && !open) {
    return (
      <VahoPressable
        role="button"
        accessibilityLabel={`Respondiste: ${answer}`}
        accessibilityHint="Muestra las opciones"
        aria-expanded={false}
        onPress={() => setOpen(true)}
        className="min-h-12 flex-row items-center gap-2.5 self-stretch rounded-2xl border border-border/70 bg-card px-4 py-2.5"
        pressedClassName="active:bg-muted"
      >
        <ThemaIcon name="check" size="sm" tone="primary" />
        <Text weight="medium" className="flex-1">
          {answer}
        </Text>
        <ThemaIcon name="chevronDown" size="xs" tone="muted" />
      </VahoPressable>
    );
  }

  const given = answered ? (multiple ? splitMultipleAnswer(answer).map((part) => splitQuantity(part).option) : [answer]) : [];
  const needle = fold(query.trim());
  const visible = needle ? options.filter((option) => fold(`${option} ${details?.[option]?.description ?? ""}`).includes(needle)) : options;
  const units = Object.values(picked).reduce((sum, quantity) => sum + quantity, 0);

  const choose = (option: string) => {
    haptic("selection");
    if (!multiple) return onAnswer(option);
    setPicked((current) => (option in current ? Object.fromEntries(Object.entries(current).filter(([key]) => key !== option)) : { ...current, [option]: 1 }));
  };
  const sendOther = () => {
    const text = other.trim();
    if (text) onAnswer(text);
  };

  return (
    <View role="group" accessibilityLabel={question.title ?? "Elige una respuesta"} className="gap-3 self-stretch rounded-2xl border border-border/70 bg-card p-3">
      {question.title ? (
        <View className="gap-0.5 px-1 pt-1">
          <Text role="heading" weight="semibold">
            {question.title}
          </Text>
          {question.hint ? (
            <Text size="sm" tone="secondary">
              {question.hint}
            </Text>
          ) : null}
        </View>
      ) : null}
      {question.searchPlaceholder && enabled ? (
        <Input inputMode="search" enterKeyHint="search" clearable autoCorrect={false} value={query} onChangeText={setQuery} placeholder={question.searchPlaceholder} accessibilityLabel={question.searchPlaceholder} leading={<ThemaIcon name="search" size="sm" tone="muted" />} />
      ) : null}
      <View className={cn("gap-2", !enabled && !answered && "opacity-60")}>
        {visible.map((option) => {
          const chosen = given.includes(option) || option in picked;
          return (
            <OptionRow key={option} option={option} detail={details?.[option]} chosen={chosen} multiple={multiple} disabled={!enabled} onPress={() => choose(option)}>
              {maxQuantity > 1 && enabled && option in picked ? (
                <View className="px-3.5 pb-3">
                  <NumberField min={1} max={maxQuantity} value={picked[option]} onValueChange={(value) => setPicked((current) => ({ ...current, [option]: Math.max(1, value ?? 1) }))} aria-label={`Cuántas de ${option}`} />
                </View>
              ) : null}
            </OptionRow>
          );
        })}
        {visible.length === 0 ? (
          <Text tone="muted" className="px-1 py-2">
            Nada coincide con lo que buscas.
          </Text>
        ) : null}
        {question.otherPlaceholder && enabled ? (
          <View className="gap-2 rounded-xl bg-surface-subtle p-3.5">
            <Text weight="medium">{question.otherLabel ?? "Otro"}</Text>
            <View className="flex-row items-center gap-2">
              <View className="flex-1">
                <Input value={other} onChangeText={setOther} placeholder={question.otherPlaceholder} accessibilityLabel={question.otherLabel ?? "Otro"} enterKeyHint="send" onSubmitEditing={sendOther} />
              </View>
              <Button size="icon" aria-label="Enviar" disabled={!other.trim()} onPress={sendOther}>
                <ThemaIcon name="send" size="sm" tone="inverse" />
              </Button>
            </View>
          </View>
        ) : null}
      </View>
      {question.multiple && enabled ? (
        <Button
          fullWidth
          disabled={units === 0}
          onPress={() => onAnswer(options.filter((option) => option in picked).map((option) => withQuantity(option, picked[option])).join(CHAT_MULTIPLE_SEPARATOR))}
        >
          {units > 0 ? `${question.multiple.confirmLabel} · ${units}` : question.multiple.confirmLabel}
        </Button>
      ) : null}
      {answered ? (
        <Button size="sm" variant="ghost" onPress={() => setOpen(false)}>
          Ocultar las opciones
        </Button>
      ) : null}
    </View>
  );
}
