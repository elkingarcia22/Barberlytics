import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { baseSenderOf, MAX_MESSAGE_LENGTH } from "@/features/customers/engine/index";
import { followMessage, messageTemplateOf } from "@/features/customers2/followUpModel";
import { LOYALTY_MOMENT_IDS, momentEnterText, momentIncluded, type LoyaltyMomentId } from "@/features/customers2/followUpMoments";
import { MOMENT_INCLUDE, nextStepOf, withOwnSenders } from "@/features/customers2/followUpRulesText";
import { followUpRulesSchema, type FollowUpPlayInput, type FollowUpRulesInput, type OfferStepInput } from "@/features/customers2/followUpTypes";
import { useMomentRules, useSaveMomentRules } from "~/data/loyalty";
import { t } from "~/i18n";
import { Field, FormSection, SettingsBlock, SettingsSwitch, Textarea } from "~/vaho/forms";
import { Button } from "~/vaho/primitives";
import { SegmentedControl } from "~/vaho/selection";

import { MOMENT_NAME } from "../loyaltyText";
import { MomentEnter } from "./MomentEnter";
import { OfferFields } from "./OfferFields";
import { isChanged, SettingsGate, SettingsSheet } from "./SettingsSheet";
import { SENDER_KEY, unknownFieldIn } from "./settingsText";

const HINT = { expiring: "book.fu.rulesModal.moment.expiring.hint", firstThanks: "book.fu.rulesModal.moment.firstThanks.hint", birthday: "book.fu.rulesModal.moment.birthday.hint", anniversary: "book.fu.rulesModal.moment.anniversary.hint", visitMilestone: "book.fu.rulesModal.moment.visitMilestone.hint" } as const;
/** Lo que puede llevar un mensaje siguiente; el mismo orden que en la web. */
const STEP_ACTIONS = ["reminder", "discount", "gift", "product", "credit"] as const;

/** Un momento con toda su regla: si está activo, cuándo entra, qué se le manda, quién firma y qué pasa si no responde. */
export function MomentSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const moment = LOYALTY_MOMENT_IDS.find((item) => item === id);
  const query = useMomentRules();
  return (
    <SettingsGate query={query} missing={!moment}>
      {(rules) => (moment ? <MomentForm moment={moment} rules={rules} /> : null)}
    </SettingsGate>
  );
}

type PlayPatch = (patch: Partial<FollowUpPlayInput>) => void;

function MomentForm({ moment, rules: saved }: { moment: LoyaltyMomentId; rules: FollowUpRulesInput }) {
  const save = useSaveMomentRules();
  const [initial] = React.useState(() => withOwnSenders(saved));
  const [rules, setRules] = React.useState(initial);
  const { play } = rules[moment];
  const isOn = momentIncluded(rules, moment);
  const sender = baseSenderOf(rules, moment);
  const setPlay: PlayPatch = (change) => {
    // Con texto propio, el mensaje sigue a la regla: {oferta} entra o sale con lo que lleva.
    const patch = followMessage(t, sender, play, change) as Partial<FollowUpPlayInput>;
    setRules((current) => ({ ...current, [moment]: { ...current[moment], play: { ...current[moment].play, ...patch } } }));
  };
  const isValid = followUpRulesSchema.safeParse(rules).success && unknownFieldIn(play.message ?? "") === null;
  const plain = moment === "expiring" ? "notice" : "greeting";
  return (
    <SettingsSheet title={t(MOMENT_NAME[moment])} description={t(HINT[moment])} dirty={isChanged(rules, initial)} invalid={!isValid} pending={save.isPending} onSave={() => save.mutateAsync(rules)}>
      <SettingsBlock title="Estado">
        <SettingsSwitch label={t("book.fu.rulesModal.moment.active")} hint={isOn ? undefined : "Apagado, este momento no entra en Por hacer."} checked={isOn} onCheckedChange={(next) => setRules((current) => ({ ...current, [MOMENT_INCLUDE[moment]]: next }))} testID="momento-activo" />
      </SettingsBlock>
      {isOn ? (
        <>
          <FormSection title={t("book.fu.rulesModal.section.enter")} description={momentEnterText(t, moment, rules)}>
            <MomentEnter moment={moment} rules={rules} onRules={setRules} />
          </FormSection>
          <FormSection title={t("book.fu.plays.action")}>
            <OfferFields label={t("book.fu.rulesModal.carries")} offer={play} onOffer={setPlay} plain={plain} />
          </FormSection>
          <FormSection title={t("book.fu.rulesModal.section.message")}>
            <MessageField moment={moment} sender={sender} play={play} onPlay={setPlay} />
            <Field label={t("book.fu.rulesModal.tab.sender")}>
              <SegmentedControl aria-label={t("book.fu.rulesModal.tab.sender")} value={sender} onValueChange={(next) => setPlay({ sender: next === "shop" ? "shop" : "barber" })} options={(["barber", "shop"] as const).map((value) => ({ value, label: t(SENDER_KEY[value]) }))} />
            </Field>
          </FormSection>
          <SettingsBlock title="Cómo sale">
            <SettingsSwitch label={t("book.fu.plays.auto")} hint={t("book.fu.plays.autoHint")} checked={play.auto} onCheckedChange={(auto) => setPlay({ auto })} testID="momento-automatico" />
          </SettingsBlock>
          <Escalation play={play} attempts={rules.attemptsBeforeCall} onPlay={setPlay} plain={plain} />
        </>
      ) : null}
    </SettingsSheet>
  );
}

/** El texto entero, con sus campos entre llaves. Si vuelve a ser el de siempre (o queda vacío), no se guarda como propio. */
function MessageField({ moment, sender, play, onPlay }: { moment: LoyaltyMomentId; sender: "barber" | "shop"; play: FollowUpPlayInput; onPlay: PlayPatch }) {
  const usual = messageTemplateOf(t, sender, moment, { ...play, message: null });
  const unknown = unknownFieldIn(play.message ?? "");
  return (
    <>
      <Field label={t("book.fu.rulesModal.message.label")} description="Lo que va entre llaves se llena solo con los datos de cada cliente." error={unknown ? `${unknown} no es un campo: le llegaría escrito así.` : undefined}>
        <Textarea value={play.message ?? usual} onChangeText={(next) => onPlay({ message: next.trim() === "" || next === usual ? null : next })} maxLength={MAX_MESSAGE_LENGTH} minRows={4} testID="momento-mensaje" />
      </Field>
      {play.message === null ? null : (
        <Button variant="outline" size="sm" className="self-start" onPress={() => onPlay({ message: null })}>
          {t("book.fu.rulesModal.message.reset")}
        </Button>
      )}
    </>
  );
}

/** «Subir la oferta si no responde»: lo que llevan el 2.º y el 3.º mensaje. Cuántos caben lo dicen las reglas del seguimiento. */
function Escalation({ play, attempts, onPlay, plain }: { play: FollowUpPlayInput; attempts: number; onPlay: PlayPatch; plain: "greeting" | "notice" }) {
  const room = Math.max(0, attempts - 1);
  const steps = play.nextOffers.slice(0, room);
  const last: OfferStepInput = steps[steps.length - 1] ?? play;
  const isOn = steps.length > 0;
  const hint = room === 0 ? t("book.fu.rulesModal.escalate.noRoom") : isOn ? t("book.fu.rulesModal.escalate.hint", { count: attempts }) : t("book.fu.rulesModal.escalate.off");
  const setSteps = (nextOffers: OfferStepInput[]) => onPlay({ nextOffers });
  const addStep = () => setSteps([...steps, nextStepOf(last, STEP_ACTIONS)]);
  return (
    <>
      <SettingsBlock title="Si no responde">
        <SettingsSwitch label={t("book.fu.rulesModal.escalate.title")} hint={hint} disabled={room === 0} checked={isOn} onCheckedChange={(next) => (next ? addStep() : setSteps([]))} testID="momento-subir-oferta" />
      </SettingsBlock>
      {steps.map((step, index) => (
        <FormSection
          key={index}
          title={`${index + 2}.º mensaje`}
          actions={
            <Button variant="ghost" size="sm" onPress={() => setSteps(steps.filter((_, at) => at !== index))} accessibilityLabel={`Quitar lo del ${index + 2}.º mensaje`}>
              {t("book.fu.rulesModal.escalate.remove")}
            </Button>
          }
        >
          <OfferFields label={t("book.fu.rulesModal.carries")} offer={step} onOffer={(patch) => setSteps(steps.map((item, at) => (at === index ? { ...item, ...patch } : item)))} plain={plain} />
        </FormSection>
      ))}
      {isOn && steps.length < room ? (
        <Button variant="outline" onPress={addStep}>
          {t("book.fu.rulesModal.escalate.add", { count: steps.length + 2 })}
        </Button>
      ) : null}
    </>
  );
}
