import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "@/icons/glyphs/Loader2";
import { useAppT } from "@/app/i18n";
import { PhoneInput } from "@/components/forms";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ThemaIcon } from "@/icons";
import { describeError, isApiError } from "@/lib/api";
import { authApi } from "./api";
import { otpRequestSchema, type OtpRequest } from "./types";

export interface ChangeNumberPanelProps {
  /** El del enlace que llegó al correo. */
  token: string;
  /** El código ya salió al número nuevo: falta escribirlo. */
  onSent: (phone: string) => void;
  onBack: () => void;
}

/** Cambiar el celular con el que se entra, desde el enlace del correo. */
export function ChangeNumberPanel({ token, onSent, onBack }: ChangeNumberPanelProps) {
  const t = useAppT();
  const [problem, setProblem] = React.useState<string | null>(null);
  const form = useForm<OtpRequest>({ resolver: zodResolver(otpRequestSchema), defaultValues: { phone: "" } });
  const { errors, isSubmitting } = form.formState;

  const send = form.handleSubmit(async ({ phone }) => {
    setProblem(null);
    try {
      await authApi.changeNumber(token, phone);
      onSent(phone);
    } catch (error) {
      setProblem((isApiError(error) ? error.fieldErrors?.phone?.[0] : undefined) ?? describeError(error).description);
    }
  });
  const message = errors.phone?.message ?? problem;

  return (
    <>
      <Button type="button" variant="ghost" size="sm" className="-ml-2 mb-4" onClick={onBack} disabled={isSubmitting}>
        <ThemaIcon name="arrowLeft" size="sm" />
        {t("auth.recovery.back")}
      </Button>
      <Heading level={3} id="login-heading">
        {t("auth.changeNumber.title")}
      </Heading>
      <Text tone="secondary" className="mt-1.5">
        {t("auth.changeNumber.hint")}
      </Text>
      <form onSubmit={send} noValidate className="mt-7 space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="new-phone">{t("auth.changeNumber.label")}</Label>
          <Controller
            control={form.control}
            name="phone"
            render={({ field }) => (
              <PhoneInput id="new-phone" name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} disabled={isSubmitting} autoFocus data-testid="change-number-phone" aria-invalid={Boolean(message)} aria-describedby={message ? "new-phone-error" : undefined} />
            )}
          />
          {message && (
            <Text size="xs" tone="negative" id="new-phone-error" role="alert">
              {message}
            </Text>
          )}
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting} data-testid="change-number-send">
          {isSubmitting ? <Loader2 className="animate-spin" /> : <ThemaIcon name="smsCode" size="sm" tone="inverse" />}
          {t("auth.changeNumber.submit")}
        </Button>
      </form>
    </>
  );
}
