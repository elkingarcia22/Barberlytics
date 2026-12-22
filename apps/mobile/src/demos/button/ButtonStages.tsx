import * as React from "react";
import { View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, TOUCH_TARGET, type ButtonSize, type ButtonVariant } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { sendToDoc, useEmbedValue } from "../embed";

/**
 * Las escenas de Botón que la ficha pone en el teléfono, sección por sección. La ficha las mueve
 * (`useEmbedValue`) y ellas le cuentan lo que pasa (`sendToDoc`): tocar aquí cambia la sección de la
 * doc y al revés. Fuera de la doc también se usan solas, con el dedo.
 */

/* ── Piezas comunes ─────────────────────────────────────────────────────────────────────── */

/*
 * En web, una vista con estilo animado pierde sus clases: lo que se ve (borde, fondo, radio) va en una
 * vista de adentro y la animada solo pone posición, tamaño y opacidad.
 */
const RING = { position: "absolute", top: -6, bottom: -6, left: -6, right: -6 } as const;
const FINGER = { position: "absolute", width: 44, height: 44, alignSelf: "center" } as const;

/** El anillo que late alrededor de lo elegido. */
function Pulse({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  const pulse = useSharedValue(0);
  React.useEffect(() => {
    if (!active || reduced) {
      cancelAnimation(pulse);
      pulse.value = 0;
      return;
    }
    pulse.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), -1, false);
  }, [active, reduced, pulse]);
  const style = useAnimatedStyle(() => ({
    opacity: active ? (reduced ? 0.9 : 0.9 - pulse.value * 0.9) : 0,
    transform: [{ scale: 1 + pulse.value * 0.08 }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[RING, style]}>
      <View className="flex-1 rounded-2xl border-2 border-primary" />
    </Animated.View>
  );
}

/** Lo elegido se ve entero y late; lo demás se apaga sin desaparecer. */
function Spot({ active, children, className }: { active: boolean; children: React.ReactNode; className?: string }) {
  const style = useAnimatedStyle(() => ({ opacity: withTiming(active ? 1 : 0.28, { duration: 260 }) }));
  return (
    <View className={className}>
      <Animated.View style={style}>
        <Pulse active={active} />
        {children}
      </Animated.View>
    </View>
  );
}

/** El dedo: un círculo que baja, toca y se va. `tap` cambia cada vez que toca. */
function Finger({ tap }: { tap: number }) {
  const reduced = useReducedMotion();
  const press = useSharedValue(0);
  React.useEffect(() => {
    if (tap === 0) return;
    press.value = 0;
    press.value = reduced
      ? withSequence(withTiming(1, { duration: 80 }), withTiming(0, { duration: 400 }))
      : withSequence(withTiming(1, { duration: 180 }), withTiming(1, { duration: 160 }), withTiming(0, { duration: 260 }));
  }, [tap, reduced, press]);
  const style = useAnimatedStyle(() => ({ opacity: press.value * 0.55, transform: [{ scale: 1.25 - press.value * 0.25 }] }));
  return (
    <Animated.View pointerEvents="none" style={[FINGER, style]}>
      <View className="flex-1 rounded-full bg-text-primary" />
    </Animated.View>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <Text size="sm" tone="muted" className="text-center">
      {children}
    </Text>
  );
}

/* ── Tipos ──────────────────────────────────────────────────────────────────────────────── */

const VARIANTS = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const satisfies readonly ButtonVariant[];
type Variant = (typeof VARIANTS)[number];

const WHERE: Readonly<Record<Variant, string>> = {
  default: "Abajo, a lo ancho, donde llega el pulgar.",
  outline: "Debajo del principal, nunca a la par.",
  secondary: "Dentro de la tarjeta, como apoyo.",
  ghost: "Arriba, para salir sin hacer nada.",
  destructive: "Lejos del principal: cancelar no se toca por error.",
  link: "Dentro del texto, para ir a otra parte.",
};

/** Una pantalla de cita: cada tipo en el sitio donde vive en la app. */
export function ButtonTypesStage() {
  const [variant, setVariant] = useEmbedValue<Variant>("variant", "default", VARIANTS);
  const choose = (next: Variant) => {
    setVariant(next);
    sendToDoc("variant", next);
  };
  const spot = (name: Variant) => variant === name;
  return (
    <View className="flex-1 gap-4">
      <View className="flex-row items-center justify-between">
        <Text size="lg" weight="bold">
          Cita de Carlos
        </Text>
        <Spot active={spot("ghost")}>
          <Button variant="ghost" size="sm" onPress={() => choose("ghost")}>
            Omitir
          </Button>
        </Spot>
      </View>
      <View className="gap-3 rounded-2xl border border-border/60 bg-surface p-4">
        <Text weight="semibold">Corte y barba</Text>
        <Text size="sm" tone="muted">
          10:30 a. m. · Con Andrés · 45 min
        </Text>
        <Spot active={spot("link")} className="self-start">
          <Button variant="link" size="sm" onPress={() => choose("link")}>
            Ver historial
          </Button>
        </Spot>
        <View className="flex-row flex-wrap gap-2">
          <Spot active={spot("secondary")}>
            <Button variant="secondary" size="sm" onPress={() => choose("secondary")}>
              Agregar nota
            </Button>
          </Spot>
          <Spot active={spot("destructive")}>
            <Button variant="destructive" size="sm" onPress={() => choose("destructive")}>
              Cancelar la cita
            </Button>
          </Spot>
        </View>
      </View>
      <View className="flex-1" />
      <Animated.View key={variant} entering={FadeIn.duration(220)}>
        <Caption>{WHERE[variant]}</Caption>
      </Animated.View>
      <View className="gap-2">
        <Spot active={spot("default")}>
          <Button size="lg" fullWidth onPress={() => choose("default")}>
            Cobrar US$ 44
          </Button>
        </Spot>
        <Spot active={spot("outline")}>
          <Button variant="outline" size="lg" fullWidth onPress={() => choose("outline")}>
            Reagendar
          </Button>
        </Spot>
      </View>
    </View>
  );
}

/* ── Tamaños ────────────────────────────────────────────────────────────────────────────── */

const SIZES = ["xs", "sm", "default", "lg"] as const satisfies readonly ButtonSize[];
type Size = (typeof SIZES)[number];
const SIZE_HEIGHT: Readonly<Record<Size, number>> = { xs: 28, sm: 36, default: TOUCH_TARGET, lg: 52 };
const SIZE_NAME: Readonly<Record<Size, string>> = { xs: "Mini", sm: "Pequeño", default: "Normal", lg: "Grande" };

/** Alto fijo de la caja del botón: la zona de toque más grande cabe sin mover nada. */
const SIZE_BOX = 80;
const ZONE_PAD = 8;

/** El botón con su medida y, punteada, la zona que de verdad recibe el dedo. */
export function ButtonSizesStage() {
  const [size, setSize] = useEmbedValue<Size>("size", "default", SIZES);
  const height = SIZE_HEIGHT[size];
  const touch = Math.max(height, TOUCH_TARGET);
  const inset = (SIZE_BOX - touch - ZONE_PAD * 2) / 2;
  const zone = useAnimatedStyle(() => ({ top: withSpring(inset, { damping: 16 }), bottom: withSpring(inset, { damping: 16 }) }));
  const bracket = useAnimatedStyle(() => ({ height: withSpring(height, { damping: 16 }) }));
  const choose = (next: Size) => {
    setSize(next);
    sendToDoc("size", next);
  };
  return (
    <View className="flex-1 gap-6">
      <View className="items-center gap-6 rounded-3xl border border-border/60 bg-surface px-4 py-10">
        <View className="flex-row items-center gap-5">
          <Animated.View style={[{ width: 10 }, bracket]}>
            <View className="flex-1 border-y-2 border-l-2 border-primary" />
          </Animated.View>
          <View className="justify-center px-5" style={{ height: SIZE_BOX }}>
            <Animated.View style={[{ position: "absolute", left: 0, right: 0 }, zone]}>
              <View className="flex-1 rounded-2xl border-2 border-dashed border-primary/60 bg-primary/10" />
            </Animated.View>
            <Button size={size} onPress={() => choose(size)}>
              Cobrar
            </Button>
          </View>
        </View>
        <Animated.View key={size} entering={FadeInDown.duration(220)} style={{ alignSelf: "stretch" }}>
          <View className="items-center gap-1">
            <Text size="xl" weight="bold" tabular>{`${height} pt`}</Text>
            <Text size="sm" tone="muted" className="text-center">
              {height < TOUCH_TARGET ? `Se toca en ${TOUCH_TARGET} pt: la zona punteada` : "Mide lo mismo que su zona de toque"}
            </Text>
          </View>
        </Animated.View>
      </View>
      <View className="flex-row flex-wrap justify-center gap-2">
        {SIZES.map((item) => (
          <Button key={item} size="sm" variant={item === size ? "secondary" : "ghost"} onPress={() => choose(item)}>
            {SIZE_NAME[item]}
          </Button>
        ))}
      </View>
    </View>
  );
}

/* ── Estados ────────────────────────────────────────────────────────────────────────────── */

const STATES = ["rest", "pressed", "loading", "disabled"] as const;
type ButtonState = (typeof STATES)[number];
const SPOKEN: Readonly<Record<ButtonState, string>> = {
  rest: "«Cobrar US$ 44, botón»",
  pressed: "«Cobrar US$ 44, botón» y vibra suave",
  loading: "«Cobrando…, ocupado»",
  disabled: "«Cobrar US$ 44, botón, atenuado»",
};

/** Un botón que pasa por sus estados como lo haría en la mano: el dedo, la espera, el apagado. */
export function ButtonStatesStage() {
  const [state, setState] = useEmbedValue<ButtonState>("state", "rest", STATES);
  const [tap, setTap] = React.useState(0);
  const scale = useSharedValue(1);
  React.useEffect(() => {
    if (state !== "pressed") {
      scale.value = withSpring(1);
      return;
    }
    setTap((n) => n + 1);
    scale.value = withSequence(withTiming(0.95, { duration: 160 }), withSpring(1, { damping: 12 }));
  }, [state, scale]);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View className="flex-1 gap-6">
      <View className="items-center justify-center rounded-3xl border border-border/60 bg-surface py-14">
        <Animated.View style={[{ alignItems: "center", justifyContent: "center" }, pressStyle]}>
          <Button
            size="lg"
            loading={state === "loading"}
            loadingLabel="Cobrando…"
            disabled={state === "disabled"}
            className={state === "pressed" ? "bg-primary/80" : undefined}
            onPress={() => {
              setState("pressed");
              sendToDoc("state", "pressed");
            }}
          >
            Cobrar US$ 44
          </Button>
          <Finger tap={tap} />
        </Animated.View>
      </View>
      <View className="flex-row items-start gap-3 rounded-2xl bg-muted p-4">
        <ThemaIcon name="volume" />
        <View className="flex-1 gap-1">
          <Text size="sm" tone="muted">
            Lo que dice el lector de pantalla
          </Text>
          <Animated.View key={state} entering={FadeIn.duration(200)}>
            <Text weight="medium">{SPOKEN[state]}</Text>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

/* ── En acción ──────────────────────────────────────────────────────────────────────────── */

type Step = "idle" | "tap" | "haptic" | "loading" | "done";
const STEP_MS = { tap: 450, haptic: 350, loading: 1500, done: 1800 } as const;

/** Cobrar de principio a fin: el dedo toca, vibra, espera al servidor y avisa. La ficha lo reproduce. */
export function ButtonInActionStage() {
  const [play] = useEmbedValue<string>("play", "0");
  const [step, setStep] = React.useState<Step>("idle");
  const [tap, setTap] = React.useState(0);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  const run = React.useCallback(() => {
    timers.current.forEach(clearTimeout);
    const go = (next: Step, at: number) =>
      timers.current.push(
        setTimeout(() => {
          setStep(next);
          sendToDoc("step", next);
          if (next === "tap") setTap((n) => n + 1);
          if (next === "haptic") haptic("success");
        }, at),
      );
    go("tap", 0);
    go("haptic", STEP_MS.tap);
    go("loading", STEP_MS.tap + STEP_MS.haptic);
    go("done", STEP_MS.tap + STEP_MS.haptic + STEP_MS.loading);
    go("idle", STEP_MS.tap + STEP_MS.haptic + STEP_MS.loading + STEP_MS.done);
  }, []);

  React.useEffect(() => {
    if (play !== "0") run();
  }, [play, run]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const busy = step === "loading";
  return (
    <View className="flex-1 gap-4">
      <View className="gap-1 rounded-2xl border border-border/60 bg-surface p-4">
        <Text variant="eyebrow">Cuenta de Carlos Pérez</Text>
        <Text size="xl" weight="bold" tabular>
          US$ 44
        </Text>
        <Text size="sm" tone="muted">
          Corte y barba · 10:30 a. m.
        </Text>
      </View>
      <View className="flex-1" />
      {step === "done" && (
        <Animated.View entering={FadeInDown.springify()} className="flex-row items-center gap-3 rounded-2xl border border-border/60 bg-surface p-4">
          <ThemaIcon name="success" tone="positive" />
          <Text weight="medium">Cobrado: US$ 44</Text>
        </Animated.View>
      )}
      <View className="items-center justify-center">
        <Button fullWidth size="lg" loading={busy} loadingLabel="Cobrando…" className={step === "tap" ? "bg-primary/80" : undefined} onPress={run}>
          Cobrar US$ 44
        </Button>
        <Finger tap={tap} />
      </View>
      <Button variant="ghost" fullWidth>
        Ahora no
      </Button>
    </View>
  );
}
