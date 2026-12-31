import { router } from "expo-router";
import { View } from "react-native";

import type { AppMessageKey } from "@/app/i18n/types";
import { t } from "~/i18n";
import { Field, SettingsBlock, SettingsSwitch } from "~/vaho/forms";
import { ModuleScreen } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";
import { RadioGroup, SegmentedControl } from "~/vaho/selection";

import { cardOf, DEFAULT_PREFS, setAgendaPrefs, useAgendaPrefs, type AgendaCardPref, type AgendaPrefs, type AgendaView } from "./agendaPrefs";

const VIEWS: readonly { value: AgendaView; label: AppMessageKey }[] = [
  { value: "day", label: "calendar.view.day" },
  { value: "list", label: "calendar.view.agenda" },
  { value: "week", label: "calendar.view.week" },
  { value: "month", label: "calendar.view.month" },
];
const COLORS: readonly { value: AgendaPrefs["colorBy"]; label: AppMessageKey }[] = [
  { value: "neutral", label: "calendar.view.colorBy.neutral" },
  { value: "service", label: "calendar.view.colorBy.service" },
  { value: "status", label: "calendar.view.colorBy.status" },
  { value: "client", label: "calendar.view.colorBy.client" },
];
const CARD: readonly { id: AgendaCardPref; label: AppMessageKey }[] = [
  { id: "clientType", label: "calendar.view.card.clientType" },
  { id: "service", label: "calendar.view.card.service" },
  { id: "price", label: "calendar.view.card.price" },
  { id: "time", label: "calendar.view.card.time" },
  { id: "status", label: "calendar.view.card.status" },
];
const SIGNALS: readonly { id: AgendaCardPref; label: AppMessageKey }[] = [
  { id: "notes", label: "calendar.view.signal.notes" },
  { id: "requested", label: "calendar.view.signal.requested" },
  { id: "firstVisit", label: "calendar.view.signal.firstVisit" },
  { id: "origin", label: "calendar.view.signal.origin" },
  { id: "repeat", label: "calendar.view.signal.repeat" },
];

/** Elegir la vista vuelve a la agenda: es lo que se quiere ver. Si se abrió por un enlace, no hay a dónde volver. */
function pickView(view: string): void {
  setAgendaPrefs({ view: view as AgendaView });
  // `dismiss` y no `back`: abierta por un enlace, `back` sale a «Inicio», la pestaña anterior.
  if (router.canDismiss()) router.dismiss();
  else router.replace("/agenda");
}

/** Primero la vista; debajo, en todas las vistas, qué cuenta la tarjeta de una cita y con qué color. Se guarda en este teléfono al tocarlo. */
export function AgendaSettingsScreen() {
  const prefs = useAgendaPrefs();
  const card = cardOf(prefs);
  const switches = (rows: typeof CARD) => rows.map(({ id, label }) => <SettingsSwitch key={id} label={t(label)} checked={card[id]} onCheckedChange={(checked) => setAgendaPrefs({ card: { ...prefs.card, [id]: checked } })} testID={`agenda-ajuste-${id}`} />);
  return (
    <ModuleScreen title={t("calendar.view.title")} description={prefs.view === "week" || prefs.view === "month" ? t("calendar.view.cardsHint") : "Se guarda en este teléfono."}>
      <View className="gap-6">
        <Field label={t("calendar.view.group.view")}>
          <SegmentedControl aria-label={t("calendar.view.group.view")} options={VIEWS.map(({ value, label }) => ({ value, label: t(label) }))} value={prefs.view} onValueChange={pickView} />
        </Field>
        <Field label={t("calendar.view.colorBy.label")}>
          <RadioGroup
            aria-label={t("calendar.view.colorBy.label")}
            options={COLORS.map(({ value, label }) => ({ value, label: t(label) }))}
            value={prefs.colorBy}
            onValueChange={(value) => setAgendaPrefs({ colorBy: value as AgendaPrefs["colorBy"] })}
          />
        </Field>
        <SettingsBlock title={t("calendar.view.group.card")}>{switches(CARD)}</SettingsBlock>
        <SettingsBlock title={t("calendar.view.group.signals")} footer={t("calendar.view.group.signalsHint")}>
          {switches(SIGNALS)}
        </SettingsBlock>
        <Button variant="outline" onPress={() => setAgendaPrefs({ card: DEFAULT_PREFS.card, colorBy: DEFAULT_PREFS.colorBy })}>
          {t("calendar.view.reset")}
        </Button>
      </View>
    </ModuleScreen>
  );
}
