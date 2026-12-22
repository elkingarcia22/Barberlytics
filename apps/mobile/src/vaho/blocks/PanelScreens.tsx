import { router, Stack, useLocalSearchParams, useNavigation } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { useKeyboardState } from "react-native-keyboard-controller";

import { EmptyState, Skeleton } from "~/vaho/feedback";
import { screenHeaderOptions, ThemaTabs } from "~/vaho/navigation";
import { KeyboardFooter } from "~/vaho/overlays";
import { PanelCard, PanelCardHead, useLeaveGuard } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";

import { usePanelEntry, type PanelEntry, type PanelPage, type SettingsDrawerProps, type TaskPanelProps } from "./panelStore";

/** El modal: su propia pila y la pregunta al salir con algo a medias. */
export function PanelLayout() {
  const { theme } = useVahoTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = usePanelEntry(id);
  const busy = entry?.kind === "task" ? Boolean(entry.action?.pending) : Boolean(entry?.pending);
  useLeaveGuard({ dirty: Boolean(entry?.dirty), busy, onDiscard: entry?.onDiscard });
  return (
    <Stack screenOptions={screenHeaderOptions(theme, { large: false })}>
      <Stack.Screen name="index" options={{ title: entry?.title ?? "Panel" }} />
      <Stack.Screen name="pagina" options={{ title: entry?.page?.title ?? "" }} />
    </Stack>
  );
}

function Gone() {
  return <EmptyState icon="info" title="Este panel ya no está abierto" action={<Button onPress={() => router.back()}>Cerrar</Button>} />;
}

function LoadingPanel() {
  return (
    <View accessible accessibilityLabel="Cargando" accessibilityState={{ busy: true }} className="gap-4">
      <Skeleton width="60%" height={28} />
      <Skeleton height={64} />
      <Skeleton height={64} />
      <Skeleton height={64} />
    </View>
  );
}

const SAVE_LABELS = { dirty: "Tienes cambios sin guardar", clean: "Todo guardado", save: "Guardar" };

function SaveFooter({ dirty, valid = true, pending = false, onSave, labels }: SettingsDrawerProps) {
  const text = { ...SAVE_LABELS, ...labels };
  return (
    <KeyboardFooter>
      <Text size="sm" tone="muted" accessibilityLiveRegion="polite" className="text-center">
        {dirty ? text.dirty : text.clean}
      </Text>
      <Button fullWidth disabled={!dirty || !valid} loading={pending} loadingLabel="Guardando…" onPress={onSave}>
        {text.save}
      </Button>
    </KeyboardFooter>
  );
}

function SettingsBody({ description, tabs = [], tab, onTabChange, loading, error, onRetry, children }: SettingsDrawerProps) {
  if (error) return <EmptyState icon="error" title="No se pudieron traer los ajustes" description={error} action={onRetry ? <Button onPress={onRetry}>Intentar de nuevo</Button> : undefined} />;
  if (loading) return <LoadingPanel />;
  return (
    <>
      {description ? <Text variant="muted">{description}</Text> : null}
      {tabs.length > 1 ? <ThemaTabs tabs={tabs} activeTabId={tab ?? tabs[0].id} onTabChange={(next) => onTabChange?.(next)} /> : null}
      {children}
    </>
  );
}

function TaskBody({ head, tone, loading, children }: TaskPanelProps) {
  const typing = useKeyboardState((state) => state.isVisible);
  if (loading) return <LoadingPanel />;
  return (
    <>
      {/* Con el teclado abierto queda media pantalla: el resumen se pliega a una línea. */}
      {typing ? (
        <Text size="sm" weight="medium" numberOfLines={1}>
          {[head.title, head.lead].filter(Boolean).join(" · ")}
        </Text>
      ) : (
        <PanelCard tone={tone}>
          <PanelCardHead {...head} />
        </PanelCard>
      )}
      {children}
    </>
  );
}

function TaskFooter({ summary, action }: TaskPanelProps) {
  if (!summary && !action) return null;
  return (
    <KeyboardFooter>
      {summary ? (
        <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${summary.label}: ${summary.value}`} className="flex-row items-baseline justify-between gap-3">
          <Text size="sm" tone="muted">
            {summary.label}
          </Text>
          <Text size="lg" weight="semibold" tabular>
            {summary.value}
          </Text>
        </View>
      ) : null}
      {action ? (
        <Button size="lg" fullWidth disabled={action.disabled} loading={action.pending} loadingLabel={action.pendingLabel} onPress={action.onPress}>
          {action.label}
        </Button>
      ) : null}
    </KeyboardFooter>
  );
}

function Footer({ entry }: { entry: PanelEntry }) {
  if (entry.kind === "task") return entry.loading ? null : <TaskFooter {...entry} />;
  return entry.loading || entry.error ? null : <SaveFooter {...entry} />;
}

const CONTENT = "gap-6 p-page pb-8";

/** La portada del modal. Cuando la pantalla pone una página, entra en la pila. */
export function PanelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = usePanelEntry(id);
  const hasPage = Boolean(entry?.page);
  React.useEffect(() => {
    if (hasPage && id) router.push({ pathname: "/panel/[id]/pagina", params: { id } });
  }, [hasPage, id]);
  if (!entry) return <Gone />;
  const closeLabel = entry.dirty || entry.kind === "task" ? "Cancelar" : "Cerrar";
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          title: entry.title,
          headerLeft: () => (
            <Button variant="ghost" size="sm" onPress={() => router.back()}>
              {closeLabel}
            </Button>
          ),
        }}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName={CONTENT}>
        {entry.kind === "task" ? <TaskBody {...entry} /> : <SettingsBody {...entry} />}
      </ScrollView>
      <Footer entry={entry} />
    </View>
  );
}

/** Una página del modal: el gesto de volver avisa a la pantalla, y si la pantalla la quita, vuelve sola. */
export function PanelPageScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const entry = usePanelEntry(id);
  const page = entry?.page ?? null;
  // Mientras sale, la pantalla ya la quitó: se sigue pintando la última para que no parpadee en blanco.
  const [last, setLast] = React.useState<PanelPage | null>(page);
  if (page && page !== last) setLast(page);
  const latest = React.useRef(page);
  React.useEffect(() => {
    latest.current = page;
  });
  const leaving = React.useRef(false);
  React.useEffect(
    () =>
      navigation.addListener("beforeRemove" as never, () => {
        if (leaving.current) return;
        leaving.current = true;
        latest.current?.onBack();
      }),
    [navigation],
  );
  React.useEffect(() => {
    if (page || leaving.current) return;
    leaving.current = true;
    router.back();
  }, [page]);
  const shown = page ?? last;
  if (!shown) return null;
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: shown.title }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName={CONTENT}>
        {shown.content}
      </ScrollView>
      {shown.footer ? <KeyboardFooter>{shown.footer}</KeyboardFooter> : entry?.kind === "settings" ? <Footer entry={entry} /> : null}
    </View>
  );
}
