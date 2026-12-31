import * as React from "react";
import { AccessibilityInfo, AppState, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassIcon } from "~/vaho/icons/GlassIcon";
import { Button } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";

import { authenticate, biometricName, isBiometricOn, type BiometricName } from "./biometrics";

/**
 * BiometricGate (ola I, solo móvil): tras un rato fuera, la app pide la cara o la huella. Solo si la
 * persona la activó (`offerBiometrics`). Mientras está cerrada no se pinta nada de dentro, y siempre queda
 * otra salida: el código. En el teléfono compartido de la sucursal va apagada.
 */
export interface BiometricGateProps {
  /** Minutos fuera de la app antes de volver a pedirla. */
  lockAfter?: number;
  /** El teléfono es de la sucursal y lo usan varios: no se cierra con la cara de uno. */
  sharedDevice?: boolean;
  /** La persona acaba de entrar con el código: no se le pide otra vez hasta que salga y vuelva. */
  startOpen?: boolean;
  /** Entrar con el código por SMS. Llama a `unlock` cuando el código sea bueno. */
  onUseCode: (unlock: () => void) => void;
  children: React.ReactNode;
}

const MINUTE = 60_000;

export function BiometricGate({ lockAfter = 15, sharedDevice = false, startOpen = false, onUseCode, children }: BiometricGateProps) {
  const [state, setState] = React.useState<"checking" | "open" | "locked">(sharedDevice || startOpen ? "open" : "checking");
  const [name, setName] = React.useState<BiometricName | null>(null);
  const [failed, setFailed] = React.useState(false);
  const leftAt = React.useRef<number | null>(null);
  const isOn = React.useRef(false);
  const skipFirst = React.useRef(startOpen);

  const unlock = React.useCallback(() => {
    leftAt.current = null;
    setFailed(false);
    setState("open");
  }, []);

  const tryUnlock = React.useCallback(async () => {
    setFailed(false);
    const result = await authenticate();
    if (result === "unlocked") unlock();
    else if (result === "failed") {
      setFailed(true);
      AccessibilityInfo.announceForAccessibility("No te reconocimos.");
    }
  }, [unlock]);

  React.useEffect(() => {
    if (sharedDevice) return;
    const lockIfOn = async () => {
      // Si el almacén no contesta, se cierra: queda el código para entrar.
      const on = await isBiometricOn().catch(() => true);
      if (!on) return setState("open");
      setName(await biometricName());
      setState("locked");
      await tryUnlock();
    };
    if (!skipFirst.current) void lockIfOn();
    skipFirst.current = false;
    const subscription = AppState.addEventListener("change", (next) => {
      // El propio Face ID deja la app «inactiva»: solo cuenta irse al fondo.
      if (next === "background") {
        if (leftAt.current === null) leftAt.current = Date.now();
        // Se averigua al salir: al volver hay que tapar la pantalla en el acto, sin esperar al almacén.
        isBiometricOn().then((on) => (isOn.current = on), () => (isOn.current = true));
      }
      if (next !== "active" || leftAt.current === null) return;
      const away = Date.now() - leftAt.current;
      leftAt.current = null;
      if (away < lockAfter * MINUTE) return;
      if (isOn.current) setState("checking");
      void lockIfOn();
    });
    return () => subscription.remove();
  }, [lockAfter, sharedDevice, tryUnlock]);

  if (state === "open") return children;
  if (state === "checking") return <View className="flex-1 bg-background" />;
  return <LockScreen method={name} failed={failed} onUnlock={tryUnlock} onUseCode={() => onUseCode(unlock)} />;
}

export interface LockScreenProps {
  /** `null`: el teléfono ya no tiene cara ni huella registradas; solo queda el código. */
  method: BiometricName | null;
  failed?: boolean;
  onUnlock: () => void;
  onUseCode: () => void;
}

/** La pantalla cerrada: qué pasó y las dos formas de entrar. */
export function LockScreen({ method, failed = false, onUnlock, onUseCode }: LockScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-background px-page" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
      <View className="flex-1 items-center justify-center gap-3">
        <GlassIcon name="lock" tone="brand" size={64} />
        <Heading level={2} className="text-center">
          {failed ? "No te reconocimos" : "Tu sesión está cerrada"}
        </Heading>
        <Text tone="secondary" className="text-center">
          {failed ? "Inténtalo de nuevo o entra con el código que te enviamos." : method ? `Entra con ${method} o con el código que te enviamos.` : "Entra con el código que te enviamos."}
        </Text>
      </View>
      <View className="gap-2">
        {method ? (
          <Button fullWidth size="lg" onPress={onUnlock}>
            {failed ? "Intentar de nuevo" : `Entrar con ${method}`}
          </Button>
        ) : null}
        <Button fullWidth size="lg" variant={method ? "ghost" : "default"} onPress={onUseCode}>
          Usar código
        </Button>
      </View>
    </View>
  );
}
