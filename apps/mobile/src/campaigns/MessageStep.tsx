import { View } from "react-native";

import { useCouponCodes } from "~/data/campaigns";
import { t } from "~/i18n";
import { Field, Input, Textarea } from "~/vaho/forms";
import { Button } from "~/vaho/primitives";
import { Select } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

const MAX_NAME = 60;
const MAX_BODY = 600;
export const MIN_NAME = 2;
export const MIN_BODY = 5;
const NO_COUPON = "none";
/** Las marcas del mensaje van tal cual: `t()` reemplazaría `{nombre}` si no se le pasan. */
export const TOKENS = { nombre: "{nombre}", cupon: "{cupon}" } as const;

export interface CampaignMessage {
  name: string;
  body: string;
  couponCode: string | null;
}

/** Qué se les dice: el nombre es para la barbería; el texto y el cupón, para el cliente. */
export function MessageStep({ value, onChange, errors, isReady }: { value: CampaignMessage; onChange: (next: CampaignMessage) => void; errors: Readonly<Record<string, string>>; isReady: boolean }) {
  const coupons = useCouponCodes().data ?? [];
  const insert = (token: string) => onChange({ ...value, body: `${value.body}${value.body === "" || value.body.endsWith(" ") ? "" : " "}${token}`.slice(0, MAX_BODY) });
  return (
    <>
      <Field label={t("campaigns.name")} required error={errors.name}>
        <Input value={value.name} onChangeText={(name) => onChange({ ...value, name })} maxLength={MAX_NAME} testID="campana-nombre" />
      </Field>
      <Field label={t("campaigns.body")} required error={errors.body} description={t("campaigns.bodyHint", { ...TOKENS, max: MAX_BODY })}>
        <Textarea value={value.body} onChangeText={(body) => onChange({ ...value, body })} maxLength={MAX_BODY} minRows={4} testID="campana-mensaje" />
      </Field>
      <View className="flex-row flex-wrap gap-2">
        <Button size="sm" variant="outline" onPress={() => insert(TOKENS.nombre)}>
          Poner su nombre
        </Button>
        {value.couponCode ? (
          <Button size="sm" variant="outline" onPress={() => insert(TOKENS.cupon)}>
            Poner el cupón
          </Button>
        ) : null}
      </View>
      <Field label={t("campaigns.coupon")} error={errors.couponCode}>
        <Select inSheet value={value.couponCode ?? NO_COUPON} onValueChange={(code) => onChange({ ...value, couponCode: code === NO_COUPON ? null : code })} options={[{ value: NO_COUPON, label: t("campaigns.noCoupon") }, ...coupons.map((code) => ({ value: code, label: code }))]} />
      </Field>
      {isReady ? null : <Text variant="muted">{t("campaigns.step.messageMissing")}</Text>}
    </>
  );
}
