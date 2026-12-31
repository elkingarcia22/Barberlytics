import * as React from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { attemptsLeftFrom, isLockedError, retryAfterFrom } from "@/features/auth/authFailure";
import { describePhone } from "@/features/auth/phoneLabel";
import { OTP_LENGTH, otpRequestSchema, type OtpChannel } from "@/features/auth/types";
import { describeError } from "@/lib/api/errors";
import { authApi } from "~/session/authApi";
import { useSession } from "~/session/SessionProvider";
import { useCountdown } from "~/session/useCountdown";
import { Enter, Grain, LogoMotion, Vapor, Vignette } from "~/vaho/atmosphere";
import { Alert } from "~/vaho/feedback";
import { Field, InputOtp, PhoneInput } from "~/vaho/forms";
import { KeyboardFooter } from "~/vaho/overlays/KeyboardFooter";
import { BarberlyticsLogo, Button } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";

/** Cada código es un mensaje pagado y suele llegar en segundos. */
const RESEND_AFTER_SECONDS = 30;
const LOCK_FALLBACK_SECONDS = 15 * 60;

interface Problem {
  title: string;
  description: string;
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * Entrar: el celular pide un código y el código abre la sesión, igual que en la web. Aquí el teléfono lo ofrece
 * sobre el teclado y se envía solo al completarse.
 */
export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, expired, phoneHint } = useSession();
  const [step, setStep] = React.useState<"phone" | "code">("phone");
  const [phone, setPhone] = React.useState(phoneHint);
  const [phoneError, setPhoneError] = React.useState<string>();
  const [channel, setChannel] = React.useState<OtpChannel>("sms");
  const [code, setCode] = React.useState("");
  const [codeErrors, setCodeErrors] = React.useState(0);
  const [busy, setBusy] = React.useState(false);
  const [problem, setProblem] = React.useState<Problem | null>(null);
  const resend = useCountdown();
  const lock = useCountdown();
  // El teclado puede completar el código y la persona tocar «Entrar» a la vez: cada intento de más cuenta.
  const sending = React.useRef(false);

  const fail = (error: unknown, title: string) => {
    if (isLockedError(error)) {
      lock.start(retryAfterFrom(error) ?? LOCK_FALLBACK_SECONDS);
      setStep("phone");
      setProblem({ title: "Acceso bloqueado por un rato", description: "Hubo varios códigos equivocados con este número. Espera e inténtalo de nuevo." });
      return;
    }
    const left = attemptsLeftFrom(error);
    const warning = left === null ? "" : left === 1 ? "Te queda 1 intento." : `Te quedan ${left} intentos.`;
    setProblem({ title, description: [describeError(error).description, warning].filter(Boolean).join(" ") });
  };

  const run = async (task: () => Promise<void>) => {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setProblem(null);
    try {
      await task();
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  const requestCode = (next: OtpChannel = "sms") => {
    const parsed = otpRequestSchema.safeParse({ phone, channel: next });
    if (!parsed.success) return setPhoneError(parsed.error.issues[0]?.message);
    void run(async () => {
      try {
        await authApi.requestCode(parsed.data);
        setChannel(next);
        setCode("");
        setStep("code");
        resend.start(RESEND_AFTER_SECONDS);
      } catch (error) {
        fail(error, "No pudimos enviarte el código");
      }
    });
  };

  const submitCode = (value: string) => {
    if (value.length !== OTP_LENGTH) return;
    void run(async () => {
      try {
        await signIn({ phone, code: value });
      } catch (error) {
        fail(error, "No pudimos entrar");
        setCode("");
        setCodeErrors((count) => count + 1);
      }
    });
  };

  const byEmail = channel === "email";
  const isCode = step === "code";

  return (
    <View className="flex-1 bg-background">
      <Vapor veil="strong" />
      <Vignette />
      <Grain />
      <ScrollView contentContainerClassName="grow justify-center gap-section p-page" contentContainerStyle={{ paddingTop: insets.top + 24 }} keyboardShouldPersistTaps="handled">
        <Enter style={{ alignItems: "center" }}>{busy && isCode ? <LogoMotion label="Entrando" /> : <BarberlyticsLogo variant="mark" height={56} title="Barberlytics" />}</Enter>
        <Enter delay={40}>
          <Heading level={1} className="text-center">
            {isCode ? (byEmail ? "Revisa tu correo" : "Escribe el código") : "Hola de nuevo"}
          </Heading>
          <Text tone="secondary" className="mt-2 text-center">
            {isCode ? (byEmail ? "Si tienes un correo de respaldo, el código está ahí. Vence en 10 minutos." : `Te lo enviamos por mensaje al ${describePhone(phone)}. Vence en 10 minutos.`) : "Entra con tu celular y mira cómo va tu día."}
          </Text>
        </Enter>

        {problem ? (
          <Alert tone="negative" title={problem.title}>
            {problem.description}
          </Alert>
        ) : expired && !isCode ? (
          <Alert title="Tu sesión se cerró">Vuelve a entrar para seguir donde ibas.</Alert>
        ) : null}

        {isCode ? (
          <View className="items-center gap-4">
            <InputOtp value={code} onValueChange={setCode} onComplete={submitCode} disabled={busy} errorKey={codeErrors} />
            <View className="items-center">
              <Button variant="link" disabled={busy || resend.left > 0} onPress={() => requestCode(channel)}>
                {resend.left > 0 ? `Pedir otro código en ${resend.left} s` : "Pedir otro código"}
              </Button>
              <Button variant="link" disabled={busy} onPress={() => requestCode(byEmail ? "sms" : "email")}>
                {byEmail ? "Recibirlo por mensaje" : "Recibirlo por correo"}
              </Button>
              <Button variant="link" disabled={busy} onPress={() => { setProblem(null); setStep("phone"); }}>
                Cambiar el número
              </Button>
            </View>
          </View>
        ) : (
          <View className="gap-stack">
            <Field label="Celular" error={phoneError}>
              <PhoneInput value={phone} onValueChange={(next) => { setPhone(next); setPhoneError(undefined); }} autoComplete="tel" disabled={busy} />
            </Field>
            <Text variant="caption">¿Cambiaste de número o aún no tienes cuenta? Entra a Barberlytics desde un computador.</Text>
          </View>
        )}
      </ScrollView>
      <KeyboardFooter>
        {isCode ? (
          <Button fullWidth size="lg" loading={busy} disabled={code.length !== OTP_LENGTH} onPress={() => submitCode(code)}>
            Entrar
          </Button>
        ) : (
          <Button fullWidth size="lg" loading={busy} disabled={lock.left > 0} onPress={() => requestCode()}>
            {lock.left > 0 ? `Espera ${clock(lock.left)}` : "Enviarme el código"}
          </Button>
        )}
      </KeyboardFooter>
    </View>
  );
}
