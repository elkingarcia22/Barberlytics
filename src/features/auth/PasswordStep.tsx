import * as React from "react";
import { Loader2 } from "@/icons/glyphs/Loader2";
import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemaIcon } from "@/icons";
import { describePhone } from "./phoneLabel";

export interface PasswordStepProps {
  phone: string;
  isBusy: boolean;
  error: React.ReactNode;
  onSubmit: (password: string) => void;
  onUseCode: () => void;
}

/** Recepción entra con la contraseña de su ficha. No se dice si el número la tiene: falla igual que un código malo. */
export function PasswordStep({ phone, isBusy, error, onSubmit, onUseCode }: PasswordStepProps) {
  const t = useAppT();
  const [password, setPassword] = React.useState("");
  return (
    <>
      <Heading level={3} id="login-heading">
        {t("auth.password.title")}
      </Heading>
      <Text tone="secondary" className="mt-1.5">
        {describePhone(phone)}. {t("auth.password.hint")}
      </Text>
      <form
        noValidate
        className="mt-7 space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (password) onSubmit(password);
        }}
      >
        {error}
        <Field label={t("auth.password.label")}>
          <Input type="password" autoComplete="current-password" autoFocus value={password} onChange={(event) => setPassword(event.target.value)} disabled={isBusy} data-testid="login-password" />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={isBusy || !password} data-testid="login-password-submit">
          {isBusy ? <Loader2 className="animate-spin" /> : <ThemaIcon name="arrowRight" size="sm" tone="inverse" />}
          {t("auth.password.submit")}
        </Button>
      </form>
      <Button type="button" variant="link" size="sm" className="mt-4 h-auto px-0" disabled={isBusy} onClick={onUseCode} data-testid="login-use-code">
        <ThemaIcon name="smsCode" size="xs" />
        {t("auth.password.useCode")}
      </Button>
    </>
  );
}
