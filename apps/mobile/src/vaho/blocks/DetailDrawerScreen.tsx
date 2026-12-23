import { router, Stack, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { BackHandler, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState, Skeleton } from "~/vaho/feedback";
import { ThemaTabs } from "~/vaho/navigation";
import { Menu } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { useDetailEntry, type DetailDestination, type DetailHero, type DetailTab } from "./detailStore";

const MIN_FOOTER_PADDING = 16;

function Hero({ eyebrow, value, lead, trend, stats = [] }: DetailHero) {
  return (
    <View className="gap-4">
      <View className="gap-1">
        <Text variant="eyebrow">{eyebrow}</Text>
        <View className="flex-row flex-wrap items-center gap-3">
          <Text weight="bold" tabular maxScale={MAX_SCALE.h2} className="text-[40px] leading-[46px]">
            {value}
          </Text>
          {trend}
        </View>
        {lead ? <Text tone="secondary">{lead}</Text> : null}
      </View>
      {stats.length > 0 ? (
        <View className="flex-row flex-wrap justify-between gap-y-3 border-t border-border/60 pt-3">
          {stats.map((stat) => (
            <View key={stat.label} accessible accessibilityLabel={[stat.label, stat.value, stat.hint].filter(Boolean).join(", ")} className="w-[48%]">
              <Text variant="caption">{stat.label}</Text>
              <Text size="lg" weight="semibold" tabular className={cn(stat.tone === "negative" && "text-destructive-text")}>
                {stat.value}
              </Text>
              {stat.hint ? <Text variant="caption">{stat.hint}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Tabs({ tabs, empty, picked, onPick }: { tabs: readonly DetailTab[]; empty: string; picked: string | null; onPick: (id: string) => void }) {
  const filled = tabs.filter((tab) => tab.count > 0);
  // Si la pestaña elegida se vacía mientras se mira, se pasa a la primera que tenga algo.
  const current = filled.find((tab) => tab.id === picked) ?? filled[0];
  if (!current) return <Text tone="muted">{empty}</Text>;
  return (
    <View className="gap-3">
      <ThemaTabs tabs={filled.map(({ id, label, count }) => ({ id, label, count }))} activeTabId={current.id} onTabChange={onPick} />
      {current.body}
    </View>
  );
}

function LoadingDetail() {
  return (
    <View accessible accessibilityLabel="Cargando el detalle" accessibilityState={{ busy: true }} className="gap-4">
      <Skeleton width="40%" />
      <Skeleton width="55%" height={44} />
      <Skeleton height={120} />
      <Skeleton height={120} />
    </View>
  );
}

/** La pantalla del detalle: la cifra arriba y sus listas debajo, con el «Atrás» del sistema. */
export function DetailDrawerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bottom } = useSafeAreaInsets();
  const entry = useDetailEntry(id);
  // Aquí y no en las pestañas: al volver de una persona siguen donde estaban.
  const [tab, setTab] = React.useState<string | null>(null);
  const onBack = entry?.subpage?.onBack;
  // El atrás de Android sale primero de la subpágina y después de la pantalla.
  React.useEffect(() => {
    if (!onBack) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => listener.remove();
  }, [onBack]);
  if (!entry) return <EmptyState icon="info" title="Este detalle ya no está abierto" action={<Button onPress={() => router.back()}>Cerrar</Button>} />;

  const { title, description, hero, chart, tabs, empty = "No hay nada que mostrar aquí", destination, moreDestinations = [], actions, subpage, loading, children } = entry;
  // Primero se cierra el detalle: «Atrás» desde el destino vuelve a la pantalla de la cifra.
  const go = (target: DetailDestination) => {
    router.back();
    target.onSelect();
  };
  const footer = actions ?? (destination && !subpage ? (
    <Button fullWidth onPress={() => go(destination)}>
      {destination.label}
    </Button>
  ) : null);
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: subpage?.title ?? title,
          headerLeft: subpage
            ? () => (
                <Button variant="ghost" size="sm" onPress={subpage.onBack}>
                  Volver
                </Button>
              )
            : undefined,
          headerRight:
            moreDestinations.length > 0 && !subpage
              ? () => (
                  <Menu
                    accessibilityLabel="Más sitios donde verlo"
                    items={moreDestinations.map((item) => ({ id: item.id, label: item.label }))}
                    onSelect={(picked) => {
                      const target = moreDestinations.find((item) => item.id === picked);
                      if (target) go(target);
                    }}
                  />
                )
              : undefined,
        }}
      />
      <ScrollView key={subpage ? "subpage" : "detail"} contentContainerStyle={{ padding: 16, gap: 24 }}>
        {subpage ? (
          subpage.content
        ) : loading ? (
          <LoadingDetail />
        ) : (
          <>
            {description ? <Text variant="muted">{description}</Text> : null}
            {hero ? <Hero {...hero} /> : null}
            {chart}
            {children}
            {tabs ? <Tabs tabs={tabs} empty={empty} picked={tab} onPick={setTab} /> : null}
          </>
        )}
      </ScrollView>
      {footer ? (
        <View className="border-t border-border/60 px-4 pt-3" style={{ paddingBottom: Math.max(bottom, MIN_FOOTER_PADDING) }}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}
