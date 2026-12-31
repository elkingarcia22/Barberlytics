import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "@/icons/glyphs/AlertCircle";
import { Loader2 } from "@/icons/glyphs/Loader2";
import { Mail } from "@/icons/glyphs/Mail";
import { useAppT } from "@/app/i18n";
import { Field, InputOtp, PhoneInput } from "@/components/forms";
import { Heading, Text } from "@/components/typography";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ThemaIcon } from "@/icons";
import { describeError } from "@/lib/api";
import { useAuth } from "./useAuth";
import { describePhone } from "./phoneLabel";
import { attemptsLeftFrom, isLockedError, retryAfterFrom } from "./authErrors";
import { readLoginMethod, rememberLoginMethod, type LoginMethod } from "./loginMethod";
import { PasswordStep } from "./PasswordStep";
import { useCountdown } from "./useCountdown";
import { OTP_LENGTH, otpRequestSchema, recoveryRequestSchema, type AuthProvider, type OtpChannel, type OtpRequest, type RecoveryRequest } from "./types";

type Step = "phone" | "code" | "password";

interface ServerError {
  title: string;
  description: string;
}

const PROVIDERS: readonly { id: AuthProvider; label: "auth.google" | "auth.microsoft"; icon: "google" | "microsoft" }[] = [
  { id: "google", label: "auth.google", icon: "google" },
  { id: "microsoft", label: "auth.microsoft", icon: "microsoft" },
];

export interface LoginFormProps {
  /** Un celular al que ya se le envió el código (viene de cambiar de número): empieza pidiéndolo. */
  codeSentTo?: string;
  onForgotNumber: () => void;
  onCreateAccount: () => void;
  /** El backend bloqueó el celular tras varios intentos fallidos seguidos. */
  /** El número quedó bloqueado; `retryAfterSeconds` es lo que falta según el servidor. */
  onLocked: (phone: string, retryAfterSeconds: number | null) => void;
  /** Ni el SMS ni el correo de respaldo: abrir un ticket con soporte. */
  onContactSupport: (phone: string) => void;
}

/**
 * Entrar en dos pasos: el celular pide el código por SMS y el código abre
 * la sesión. También se puede empezar con el correo (el navegador recuerda cuál se usó) y recepción, si se la
 * activaron, entra con contraseña. Google y Outlook entran directo.
 *
 * Si el SMS no llega, el mismo código se puede pedir al correo de respaldo
 * que la persona verificó en Configuración › Inicio de sesión. El backend no
 * dice si la cuenta lo tiene, así que el texto lo plantea en condicional y
 * ofrece soporte a quien no lo configuró.
 */
/** Segundos antes de poder pedir otro código. */
const RESEND_AFTER_SECONDS = 30;

export function LoginForm({ codeSentTo = "", onForgotNumber, onCreateAccount, onLocked, onContactSupport }: LoginFormProps) {
  const t = useAppT();
  // Con la sesión abierta, `LoginPage` lleva a donde se iba (o a elegir la barbería).
  const { requestCode, verifyCode, loginWithPassword, loginWithProvider } = useAuth();

  const [step, setStep] = React.useState<Step>(codeSentTo ? "code" : "phone");
  const [method, setMethod] = React.useState<LoginMethod>(() => (codeSentTo ? "phone" : readLoginMethod()));
  const [phone, setPhone] = React.useState(codeSentTo);
  const [email, setEmail] = React.useState("");
  const [channel, setChannel] = React.useState<OtpChannel>("sms");
  const [code, setCode] = React.useState("");
  const [isVerifying, setIsVerifying] = React.useState(false);
  const [wasResent, setWasResent] = React.useState(false);
  // Reenviar espera un poco: cada toque es un SMS pagado y el código suele llegar en segundos.
  const resendWait = useCountdown();
  const [serverError, setServerError] = React.useState<ServerError | null>(null);
  const [pendingProvider, setPendingProvider] = React.useState<AuthProvider | null>(null);

  const form = useForm<OtpRequest>({ resolver: zodResolver(otpRequestSchema), defaultValues: { phone: "" } });
  const { errors, isSubmitting: isSendingSms } = form.formState;
  const emailForm = useForm<RecoveryRequest>({ resolver: zodResolver(recoveryRequestSchema), defaultValues: { email: "" } });
  const isSubmitting = isSendingSms || emailForm.formState.isSubmitting;
  const isBusy = isSubmitting || isVerifying || pendingProvider !== null;

  const sendCode = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await requestCode(values);
      setPhone(values.phone);
      setChannel("sms");
      setCode("");
      setWasResent(false);
      resendWait.start(RESEND_AFTER_SECONDS);
      setStep("code");
    } catch (error) {
      if (isLockedError(error)) return onLocked(values.phone, retryAfterFrom(error));
      setServerError({ title: t("auth.errorTitle"), description: describeError(error).description });
    }
  });

  const sendEmailCode = emailForm.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await requestCode(values);
      setEmail(values.email);
      setCode("");
      setWasResent(false);
      resendWait.start(RESEND_AFTER_SECONDS);
      setStep("code");
    } catch (error) {
      setServerError({ title: t("auth.errorTitle"), description: describeError(error).description });
    }
  });

  const pickMethod = (next: LoginMethod) => {
    rememberLoginMethod(next);
    setServerError(null);
    setMethod(next);
  };

  /** Pide otro código; con `next` cambia además por dónde llega (SMS ↔ correo). */
  const resendCode = async (next: OtpChannel = channel) => {
    setServerError(null);
    setIsVerifying(true);
    try {
      await requestCode(method === "email" ? { email } : { phone, channel: next });
      setCode("");
      setWasResent(next === channel);
      setChannel(next);
      resendWait.start(RESEND_AFTER_SECONDS);
    } catch (error) {
      if (method === "phone" && isLockedError(error)) return onLocked(phone, retryAfterFrom(error));
      setServerError({ title: t("auth.errorTitle"), description: describeError(error).description });
    } finally {
      setIsVerifying(false);
    }
  };

  const submitPassword = (password: string) => open(() => loginWithPassword({ phone, password }));
  const submitCode = async (value: string) => {
    if (value.length !== OTP_LENGTH) return;
    await open(() => verifyCode(method === "email" ? { email, code: value } : { phone, code: value }));
  };

  /** Abre la sesión; si falla, dice cuántos intentos quedan (o que se bloqueó). */
  const open = async (signIn: () => Promise<unknown>) => {
    setServerError(null);
    setIsVerifying(true);
    try {
      await signIn();
    } catch (error) {
      if (method === "phone" && isLockedError(error)) return onLocked(phone, retryAfterFrom(error));
      const attemptsLeft = attemptsLeftFrom(error);
      const warning =
        attemptsLeft === null ? "" : attemptsLeft === 1 ? t("auth.code.lastAttempt") : t("auth.code.attemptsLeft", { count: attemptsLeft });
      setServerError({ title: t(step === "password" ? "auth.errorTitle" : "auth.code.errorTitle"), description: [describeError(error).description, warning].filter(Boolean).join(" ") });
      setCode("");
      setIsVerifying(false);
    }
  };

  const handleProvider = async (provider: AuthProvider) => {
    setServerError(null);
    setPendingProvider(provider);
    try {
      await loginWithProvider(provider);
    } catch (error) {
      const providerName = t(provider === "google" ? "auth.google" : "auth.microsoft");
      setServerError({ title: t("auth.providerErrorTitle", { provider: providerName }), description: describeError(error).description });
      setPendingProvider(null);
    }
  };

  const changePhone = () => {
    setServerError(null);
    setStep("phone");
  };

  const errorAlert = serverError && (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>{serverError.title}</AlertTitle>
      <AlertDescription>{serverError.description}</AlertDescription>
    </Alert>
  );

  if (step === "password") {
    return (
      <PasswordStep
        phone={phone}
        isBusy={isBusy}
        error={errorAlert}
        onSubmit={(password) => void submitPassword(password)}
        onUseCode={() => {
          setServerError(null);
          setStep("code");
        }}
      />
    );
  }

  if (step === "code") {
    const startedByEmail = method === "email";
    const byEmail = startedByEmail || channel === "email";
    return (
      <>
        <Button type="button" variant="ghost" size="sm" className="-ml-2 mb-4" disabled={isBusy} onClick={changePhone}>
          <ThemaIcon name="arrowLeft" size="sm" />
          {t(startedByEmail ? "auth.code.changeEmail" : "auth.code.changePhone")}
        </Button>
        <Heading level={3} id="login-heading">
          {byEmail ? t("auth.code.titleEmail") : t("auth.code.title")}
        </Heading>
        <Text tone="secondary" className="mt-1.5" data-testid="login-code-description">
          {startedByEmail ? t("auth.code.sentToEmail", { email }) : byEmail ? t("auth.code.descriptionEmail") : t("auth.code.description", { phone: describePhone(phone) })}
        </Text>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitCode(code);
          }}
          noValidate
          className="mt-7 space-y-5"
        >
          {errorAlert}
          <div className="space-y-2">
            <Label htmlFor="login-code">{t("auth.code.label")}</Label>
            <InputOtp
              id="login-code"
              length={OTP_LENGTH}
              groups={[3, 3]}
              value={code}
              onChange={setCode}
              onComplete={(value) => void submitCode(value)}
              disabled={isBusy}
              autoFocus
              aria-label={t("auth.code.label")}
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={isBusy || code.length !== OTP_LENGTH} data-testid="login-verify">
            {isVerifying ? <Loader2 className="animate-spin" /> : <ThemaIcon name="arrowRight" size="sm" tone="inverse" />}
            {t("auth.code.submit")}
          </Button>
          <div className="flex items-center justify-between gap-4">
            <Button type="button" variant="link" size="sm" className="h-auto px-0" disabled={isBusy || resendWait.left > 0} onClick={() => void resendCode()} data-testid="login-resend">
              <ThemaIcon name="refresh" size="xs" />
              {resendWait.left > 0 ? t("auth.code.resendIn", { seconds: resendWait.left }) : t("auth.code.resend")}
            </Button>
            {wasResent && (
              <Text variant="caption" role="status">
                {byEmail ? t("auth.code.resentEmail") : t("auth.code.resent", { phone: describePhone(phone) })}
              </Text>
            )}
          </div>
        </form>

        <div className="mt-6 space-y-1 border-t border-border/60 pt-4">
          {byEmail ? (
            <>
              <Text size="sm" tone="secondary">
                {t("auth.code.emailHelp")}{" "}
                <Button type="button" variant="link" size="sm" className="h-auto px-0" disabled={isBusy} onClick={() => onContactSupport(phone)} data-testid="login-support">
                  {t("auth.code.contactSupport")}
                </Button>
              </Text>
              {!startedByEmail && <Button type="button" variant="link" size="sm" className="h-auto px-0" disabled={isBusy} onClick={() => void resendCode("sms")} data-testid="login-use-sms">
                <ThemaIcon name="smsCode" size="xs" />
                {t("auth.code.useSms")}
              </Button>}
            </>
          ) : (
            <>
            <Text size="sm" tone="secondary">
              {t("auth.code.noSms")}{" "}
              <Button type="button" variant="link" size="sm" className="h-auto px-0" disabled={isBusy} onClick={() => void resendCode("email")} data-testid="login-use-email">
                <Mail className="size-3.5" aria-hidden />
                {t("auth.code.useEmail")}
              </Button>
            </Text>
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto px-0"
              disabled={isBusy}
              onClick={() => {
                setServerError(null);
                setStep("password");
              }}
              data-testid="login-use-password"
            >
              <ThemaIcon name="lock" size="xs" />
              {t("auth.password.use")}
            </Button>
            </>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <Heading level={3} id="login-heading">
        {t("auth.title")}
      </Heading>
      <Text tone="secondary" className="mt-1.5">
        {t(method === "email" ? "auth.descriptionEmail" : "auth.description")}
      </Text>

      {method === "email" ? (
        <form onSubmit={sendEmailCode} noValidate className="mt-7 space-y-5">
          {errorAlert}
          <Field label={t("auth.email")} error={emailForm.formState.errors.email?.message}>
            <Input type="email" autoComplete="email" autoFocus disabled={isBusy} data-testid="login-email" {...emailForm.register("email")} />
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={isBusy} data-testid="login-email-submit">
            {isSubmitting ? <Loader2 className="animate-spin" /> : <Mail />}
            {t("auth.emailSubmit")}
          </Button>
        </form>
      ) : (
      <form onSubmit={sendCode} noValidate className="mt-7 space-y-5">
        {errorAlert}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="login-phone">{t("auth.phone")}</Label>
            <Button type="button" variant="link" size="sm" className="h-auto px-0" onClick={onForgotNumber}>
              {t("auth.forgotNumber")}
            </Button>
          </div>
          <Controller
            control={form.control}
            name="phone"
            render={({ field }) => (
              <PhoneInput
                id="login-phone"
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
                onBlur={field.onBlur}
                disabled={isBusy}
                autoFocus
                data-testid="login-phone"
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "login-phone-error" : undefined}
              />
            )}
          />
          {errors.phone && (
            <Text size="xs" tone="negative" id="login-phone-error">
              {errors.phone.message}
            </Text>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isBusy} data-testid="login-submit">
          {isSubmitting ? <Loader2 className="animate-spin" /> : <ThemaIcon name="smsCode" size="sm" tone="inverse" />}
          {t("auth.submit")}
        </Button>
      </form>
      )}
      <Button type="button" variant="link" size="sm" className="mt-3 h-auto px-0" disabled={isBusy} onClick={() => pickMethod(method === "email" ? "phone" : "email")} data-testid="login-method">
        {method === "email" ? <ThemaIcon name="smsCode" size="xs" /> : <Mail className="size-3.5" aria-hidden />}
        {t(method === "email" ? "auth.byPhone" : "auth.byEmail")}
      </Button>

      <div className="mt-6 flex items-center gap-3">
        <Separator className="flex-1" />
        <Text variant="caption">{t("auth.or")}</Text>
        <Separator className="flex-1" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {PROVIDERS.map((provider) => (
          <Button
            key={provider.id}
            type="button"
            variant="outline"
            size="lg"
            disabled={isBusy}
            onClick={() => void handleProvider(provider.id)}
            data-testid={`login-${provider.id}`}
          >
            {pendingProvider === provider.id ? <Loader2 className="animate-spin" /> : <ThemaIcon name={provider.icon} size="sm" />}
            {t(provider.label)}
          </Button>
        ))}
      </div>

      <Text size="sm" tone="secondary" className="mt-6 text-center">
        {t("auth.noAccount")}{" "}
        <Button type="button" variant="link" size="sm" className="h-auto px-0" disabled={isBusy} onClick={onCreateAccount} data-testid="login-signup">
          {t("auth.createAccount")}
        </Button>
      </Text>
    </>
  );
}
