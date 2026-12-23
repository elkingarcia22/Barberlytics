import { Stack } from "expo-router";
import * as React from "react";
import { SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "~/vaho/feedback";
import { Input } from "~/vaho/forms/Input";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListBlockRow } from "~/vaho/lists/ListBlockRow";
import { goBack } from "~/vaho/navigation/goBack";
import { Button } from "~/vaho/primitives";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { SelectMark } from "./SelectMark";
import type { SelectionRequest } from "./selectionStore";
import { needsSearch, type SelectOption } from "./selectTypes";

/**
 * selection-screen: elegir entre muchas —un barbero, un servicio, un país— (ola C, solo móvil). En la
 * simple, tocar elige y vuelve. En la múltiple, cada toque marca y guarda al momento; «Listo (3)»
 * solo vuelve, así el gesto de atrás también guarda (como Ajustes de iOS).
 */
export function SelectionScreen({ request }: { request: SelectionRequest }) {
  const { title, mode, options, onChange, searchPlaceholder = "Buscar", emptyMessage = "No hay coincidencias", description, footerAction, summary, next: openNext } = request;
  const [value, setValue] = React.useState<readonly string[]>(() =>
    request.value === null ? [] : typeof request.value === "string" ? [request.value] : request.value,
  );
  const [query, setQuery] = React.useState("");
  const withSearch = request.search ?? needsSearch(options.length);

  const visible = React.useMemo(() => {
    const q = normalize(query);
    return q ? options.filter((o) => normalize(`${o.label} ${o.detail ?? ""}`).includes(q)) : options;
  }, [options, query]);
  const sections = React.useMemo(() => groupBySection(visible), [visible]);

  // La lista abre en la elegida: con 48 horas, la de las 6 p. m. queda muy abajo.
  const list = React.useRef<SectionList<SelectOption>>(null);
  const placed = React.useRef(false);
  const initial = React.useMemo(() => findOption(sections, value[0]), []); // eslint-disable-line react-hooks/exhaustive-deps
  const placeAtSelected = () => {
    if (placed.current || !initial || initial.position < OFFSCREEN_FROM) return;
    placed.current = true;
    list.current?.scrollToLocation({ sectionIndex: initial.sectionIndex, itemIndex: initial.itemIndex + 1, viewPosition: 0.4, animated: false });
  };

  const pick = (option: SelectOption) => {
    haptic("selection");
    if (mode === "single") {
      onChange(option.value);
      goBack();
      openNext?.();
      return;
    }
    const next = value.includes(option.value) ? value.filter((v) => v !== option.value) : [...value, option.value];
    setValue(next);
    onChange(next);
  };

  const insets = useSafeAreaInsets();
  const total = mode === "multiple" ? summary?.(value) : null;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title,
          headerRight:
            mode === "multiple"
              ? () => (
                  <Button variant="ghost" size="sm" onPress={() => goBack()} accessibilityLabel={`Listo, ${value.length} elegidas`}>
                    {value.length ? `Listo (${value.length})` : "Listo"}
                  </Button>
                )
              : undefined,
        }}
      />
      <SectionList
        ref={list}
        initialNumToRender={(initial?.position ?? 0) + OFFSCREEN_FROM * 2}
        onContentSizeChange={placeAtSelected}
        onScrollToIndexFailed={() => undefined}
        sections={sections}
        keyExtractor={(item) => item.value}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          withSearch || description ? (
            <View>
              {description ? (
                <Text size="sm" tone="muted" className="px-page pb-1 pt-3">
                  {description}
                </Text>
              ) : null}
              {withSearch ? (
                <View className="px-page pb-3 pt-3">
                  <Input
                    inputMode="search"
                    clearable
                    value={query}
                    onChangeText={setQuery}
                    placeholder={searchPlaceholder}
                    accessibilityLabel={searchPlaceholder}
                    autoFocus={request.search}
                    leading={<ThemaIcon name="search" size="sm" tone="muted" />}
                  />
                </View>
              ) : null}
            </View>
          ) : undefined
        }
        renderSectionHeader={({ section }) =>
          section.title ? (
            <View className="px-page pb-1.5 pt-5">
              <Text variant="eyebrow" className="px-card">
                {section.title}
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item, index, section }) => (
          <ListBlockRow first={index === 0} last={index === section.data.length - 1}>
            <OptionRow option={item} mode={mode} checked={value.includes(item.value)} last={index === section.data.length - 1} onPress={() => pick(item)} />
          </ListBlockRow>
        )}
        ListFooterComponent={
          footerAction ? (
            <ListBlockRow first last className="mt-4">
              <VahoPressable
                accessibilityRole="button"
                onPress={() => {
                  // Primero se vuelve: lo que abra la acción va sobre el panel, no sobre la lista.
                  goBack();
                  footerAction.onPress();
                }}
                pressedClassName="active:bg-muted"
                className="min-h-14 flex-row items-center gap-3 px-card"
              >
                <ThemaIcon name={footerAction.icon ?? "plus"} size="sm" tone="primary" />
                <Text weight="medium" tone="primary">
                  {footerAction.label}
                </Text>
              </VahoPressable>
            </ListBlockRow>
          ) : undefined
        }
        ListEmptyComponent={<EmptyState icon="search" title={emptyMessage} description={query ? `Nada con «${query}».` : undefined} />}
        contentContainerStyle={{ paddingBottom: 32 }}
      />
      {total ? (
        <View style={{ paddingBottom: Math.max(insets.bottom, 12) }} className="flex-row items-center gap-3 border-t border-border/60 bg-surface px-page pt-3">
          <View className="flex-1" accessible accessibilityLiveRegion="polite">
            <Text size="xs" tone="muted">
              {total.label}
            </Text>
            {total.value ? (
              <Text weight="semibold" tabular>
                {total.value}
              </Text>
            ) : null}
          </View>
          <Button onPress={() => goBack()}>Listo</Button>
        </View>
      ) : null}
    </View>
  );
}

function OptionRow({ option, mode, checked, last, onPress }: { option: SelectOption; mode: "single" | "multiple"; checked: boolean; last: boolean; onPress: () => void }) {
  return (
    <VahoPressable
      onPress={onPress}
      disabled={option.disabled}
      accessibilityRole={mode === "single" ? "radio" : "checkbox"}
      accessibilityState={{ checked, disabled: option.disabled }}
      accessibilityLabel={option.detail ? `${option.label}, ${option.detail}` : option.label}
      pressedClassName="active:bg-muted"
      className={cn("min-h-12 flex-row items-center gap-3 pl-card", option.disabled && "opacity-50")}
    >
      {option.leading}
      <View className={cn("min-h-12 flex-1 flex-row items-center gap-3 py-2.5 pr-card", !last && "border-b border-border/60")}>
        <View className="flex-1 gap-0.5">
          <Text>{option.label}</Text>
          {option.detail ? <Text size="sm" tone="muted">{option.detail}</Text> : null}
        </View>
        {mode === "multiple" ? <SelectMark kind="checkbox" checked={checked} /> : checked ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
      </View>
    </VahoPressable>
  );
}

/** Desde aquí una opción puede quedar fuera de la hoja a media altura. */
const OFFSCREEN_FROM = 8;

function findOption(sections: readonly { data: readonly SelectOption[] }[], value: string | undefined) {
  let position = 0;
  for (const [sectionIndex, { data }] of sections.entries()) {
    const itemIndex = value === undefined ? -1 : data.findIndex((option) => option.value === value);
    if (itemIndex >= 0) return { sectionIndex, itemIndex, position: position + itemIndex };
    position += data.length;
  }
  return undefined;
}

function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

function groupBySection(options: readonly SelectOption[]): { title: string | undefined; data: SelectOption[] }[] {
  const groups: { title: string | undefined; data: SelectOption[] }[] = [];
  for (const option of options) {
    const last = groups[groups.length - 1];
    if (last && last.title === option.section) last.data.push(option);
    else groups.push({ title: option.section, data: [option] });
  }
  return groups;
}
