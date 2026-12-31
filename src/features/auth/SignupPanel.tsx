import * as React from "react";
import { legalHref } from "@/features/legal/documents";
import { Link } from "react-router";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "@/icons/glyphs/Loader2";
import { useAppT } from "@/app/i18n";
import { NumberField, PHONE_COUNTRIES, PhoneInput } from "@/components/forms";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemaIcon } from "@/icons";
import { describeError } from "@/lib/api";
import { authApi } from "./api";
import { markEntry } from "./entry";
import { AuthField, BackButton, FormErrorAlert } from "./authFormParts";
import { applyServerFieldErrors } from "./authErrors";
import { describeTimezone, timezonesFor } from "./timezones";
import { signupRequestSchema, type SignupPlan, type SignupRequest, type SignupSetup } from "./types";
import { useAuth } from "./useAuth";
import { rememberInitialBranch } from "@/features/branches/initialBranch";
import { GATEWAY_SPECS, isGatewayProvider } from "@/features/settings/gatewayProviders";
import type { AppMessageKey } from "@/app/i18n/types";

export interface SignupPanelProps {
  onBack: () => void;
  /** Viene de «Planes» con uno elegido. */
  plan?: SignupPlan;
  /** La cuenta ya existe y la sesión está abierta. En la entrada no hace falta: ella sola lleva a la app. */
  onDone?: () => void;
}

const COUNTRIES = [...PHONE_COUNTRIES].sort((a, b) => a.name.localeCompare(b.name, "es"));

/**
 * Crear cuenta: los datos de la persona y de la barbería. La zona horaria se
 * elige entre las del país; si el país tiene una sola, queda puesta.
 */
/** «Acepto los términos, la política de privacidad y el acuerdo de encargo», cada uno con su enlace (pestaña nueva). */
function AcceptLegal() {
  const t = useAppT();
  const links: Record<string, { href: string; label: string }> = {
    "§1§": { href: legalHref("terms"), label: t("legal.signup.terms") },
    "§2§": { href: legalHref("privacy"), label: t("legal.signup.privacy") },
    "§3§": { href: legalHref("dpa"), label: t("legal.signup.dpa") },
  };
  const text = t("legal.signup.accept", { terms: "§1§", privacy: "§2§", dpa: "§3§" });
  return (
    <span>
      {text.split(/(§\d§)/).map((part, index) => {
        const link = links[part];
        return link ? (
          <a key={index} href={link.href} target="_blank" rel="noreferrer" className="font-medium text-primary underline-offset-2 hover:underline">
            {link.label}
          </a>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        );
      })}
    </span>
  );
}

export function SignupPanel({ onBack, plan, onDone }: SignupPanelProps) {
  const t = useAppT();
  const { startSession } = useAuth();
  const [serverError, setServerError] = React.useState<string | null>(null);
  // El celular se verifica en el mismo registro: primero se manda el código, luego se crea la cuenta con él.
  const [codeSent, setCodeSent] = React.useState(false);

  const form = useForm<SignupRequest>({
    resolver: zodResolver(signupRequestSchema),
    defaultValues: { firstName: "", lastName: "", company: "", email: "", phone: "", barbers: undefined, country: "", timezone: "", acceptTerms: false, code: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const country = useWatch({ control: form.control, name: "country" });
  const timezones = timezonesFor(country);

  const changeCountry = (value: string) => {
    const zones = timezonesFor(value);
    form.setValue("country", value, { shouldValidate: form.formState.isSubmitted });
    form.setValue("timezone", zones.length === 1 ? zones[0] : "", { shouldValidate: form.formState.isSubmitted });
  };

  /** Lo que quedó listo con el paquete del país, en una o dos frases. */
  const welcomeOf = (setup: SignupSetup): string => {
    const parts = setup.country
      ? [t("auth.signup.welcomeBody", { country: t(`cfg.country.${setup.country}` as AppMessageKey), currency: setup.currency, zone: describeTimezone(setup.timezone), holidays: setup.holidays })]
      : [];
    if (setup.taxGroup) parts.push(t("auth.signup.welcomeTax", { tax: setup.taxGroup }));
    const gateways = setup.gateways.filter(isGatewayProvider).map((provider) => GATEWAY_SPECS[provider].name);
    if (gateways.length > 0) parts.push(t("auth.signup.welcomeGateways", { gateways: gateways.join(", ") }));
    return parts.join(" ");
  };

  const submit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      if (!codeSent) {
        await authApi.signupCode(values.phone);
        setCodeSent(true);
        return;
      }
      const result = await authApi.signup(values, plan);
      rememberInitialBranch(result.setup.branchId);
      // Con la sesión abierta, la página de entrada lleva sola a la app.
      startSession(result);
      // La bienvenida sale adentro, con lo que quedó listo (`EntryFlow`).
      markEntry({ kind: "signup", company: values.company, summary: welcomeOf(result.setup) });
      onDone?.();
    } catch (error) {
      if (!applyServerFieldErrors(error, form.setError)) setServerError(describeError(error).description);
    }
  });

  return (
    <>
      <BackButton label={t("auth.recovery.back")} onClick={onBack} disabled={isSubmitting} />
      <Heading level={3} id="login-heading">
        {t("auth.signup.title")}
      </Heading>
      <Text tone="secondary" className="mt-1.5">
        {t("auth.signup.description")}
      </Text>

      <form onSubmit={submit} noValidate className="mt-7 space-y-4" data-testid="signup-form">
        {serverError && <FormErrorAlert title={t("auth.signup.errorTitle")} description={serverError} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField id="signup-first-name" label={t("auth.signup.firstName")} error={errors.firstName?.message}>
            {(control) => <Input {...control} autoComplete="given-name" autoFocus disabled={isSubmitting} {...form.register("firstName")} />}
          </AuthField>
          <AuthField id="signup-last-name" label={t("auth.signup.lastName")} error={errors.lastName?.message}>
            {(control) => <Input {...control} autoComplete="family-name" disabled={isSubmitting} {...form.register("lastName")} />}
          </AuthField>
        </div>

        <AuthField id="signup-company" label={t("auth.signup.company")} error={errors.company?.message}>
          {(control) => <Input {...control} autoComplete="organization" disabled={isSubmitting} {...form.register("company")} />}
        </AuthField>

        <AuthField id="signup-email" label={t("auth.signup.email")} error={errors.email?.message}>
          {(control) => <Input {...control} type="email" autoComplete="email" disabled={isSubmitting} {...form.register("email")} />}
        </AuthField>

        <AuthField id="signup-phone" label={t("auth.signup.phone")} error={errors.phone?.message}>
          {(control) => (
            <Controller
              control={form.control}
              name="phone"
              render={({ field }) => (
                <PhoneInput {...control} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} disabled={isSubmitting} />
              )}
            />
          )}
        </AuthField>

        <AuthField id="signup-barbers" label={t("auth.signup.barbers")} error={errors.barbers?.message}>
          {(control) => (
            <Controller
              control={form.control}
              name="barbers"
              render={({ field }) => (
                <NumberField
                  {...control}
                  name={field.name}
                  value={field.value ?? null}
                  onValueChange={(value) => field.onChange(value ?? undefined)}
                  onBlur={field.onBlur}
                  min={1}
                  max={500}
                  step={1}
                  disabled={isSubmitting}
                />
              )}
            />
          )}
        </AuthField>

        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField id="signup-country" label={t("auth.signup.country")} error={errors.country?.message}>
            {(control) => (
              <Select value={country} onValueChange={changeCountry} disabled={isSubmitting}>
                <SelectTrigger {...control} className="w-full">
                  <SelectValue placeholder={t("auth.signup.countryPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      <span aria-hidden="true" className="mr-2">
                        {item.flag}
                      </span>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </AuthField>
          <AuthField id="signup-timezone" label={t("auth.signup.timezone")} error={errors.timezone?.message}>
            {(control) => (
              <Controller
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  // Remontar por país: si el valor llega antes que sus opciones, el select nativo de Radix lo vacía.
                  <Select key={country} value={field.value} onValueChange={field.onChange} disabled={isSubmitting || timezones.length === 0}>
                    <SelectTrigger {...control} className="w-full">
                      <SelectValue placeholder={t(country ? "auth.signup.timezonePlaceholder" : "auth.signup.timezoneNeedsCountry")} />
                    </SelectTrigger>
                    <SelectContent>
                      {timezones.map((zone) => (
                        <SelectItem key={zone} value={zone}>
                          {describeTimezone(zone)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            )}
          </AuthField>
        </div>

        <Controller
          control={form.control}
          name="acceptTerms"
          render={({ field }) => (
            <div className="space-y-1">
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-text-secondary">
                <Checkbox checked={field.value} onCheckedChange={(value) => field.onChange(value === true)} disabled={isSubmitting} className="mt-0.5" aria-invalid={!!errors.acceptTerms} data-testid="signup-terms" />
                <AcceptLegal />
              </label>
              {errors.acceptTerms?.message && (
                <Text size="sm" tone="negative">
                  {errors.acceptTerms.message}
                </Text>
              )}
            </div>
          )}
        />

        {codeSent && (
          <div className="space-y-1.5">
            <AuthField id="signup-code" label={t("auth.signup.code")} error={errors.code?.message}>
              {(control) => <Input {...control} inputMode="numeric" autoComplete="one-time-code" autoFocus disabled={isSubmitting} data-testid="signup-code" {...form.register("code")} />}
            </AuthField>
            <Text size="sm" tone="secondary">
              {t("auth.signup.codeHint")}
            </Text>
          </div>
        )}

        <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting} data-testid="signup-submit">
          {isSubmitting ? <Loader2 className="animate-spin" /> : <ThemaIcon name="userAdd" size="sm" tone="inverse" />}
          {codeSent ? t("auth.signup.submit") : t("auth.signup.sendCode")}
        </Button>
      </form>

      <Text size="sm" tone="secondary" className="mt-5 text-center">
        {t("auth.signup.hasAccount")}{" "}
        <Button type="button" variant="link" size="sm" className="h-auto px-0" onClick={onBack} disabled={isSubmitting}>
          {t("auth.title")}
        </Button>
      </Text>
      {!plan && (
        <Text size="sm" className="mt-1 text-center">
          <Link to="/planes" className="font-medium text-primary underline-offset-2 hover:underline">
            {t("plan.see")}
          </Link>
        </Text>
      )}
    </>
  );
}
