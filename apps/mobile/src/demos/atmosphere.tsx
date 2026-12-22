import * as React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BarberGlyph, BorderBeam, Enter, Grain, HairBurst, Halo, LogoMotion, MovingBorderBeam, Vapor, Vignette } from "~/vaho/atmosphere";
import { EmptyState } from "~/vaho/feedback";
import { BarberlyticsLogo, Button } from "~/vaho/primitives";
import { SegmentedControl } from "~/vaho/selection";
import { Heading, Text } from "~/vaho/typography";

import type { DemoEntry } from "./forms";

/** Un marco del alto de media pantalla, para ver un fondo solo. */
function Stage({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <View className="h-80 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background">
      {children}
      <Text weight="semibold">{label}</Text>
    </View>
  );
}

function HaloDemo() {
  return (
    <>
      <Stage label="Arriba, en una pantalla">
        <Halo placement="header" />
      </Stage>
      <Stage label="Detrás de un titular">
        <Halo y="50%" size={{ width: "120%", height: 260 }} strength={0.3} />
      </Stage>
    </>
  );
}

/** Todo junto, donde va: la entrada a la app. */
function EntranceDemo() {
  const insets = useSafeAreaInsets();
  const [checking, setChecking] = React.useState(false);
  React.useEffect(() => {
    if (!checking) return;
    const timer = setTimeout(() => setChecking(false), 3000);
    return () => clearTimeout(timer);
  }, [checking]);
  return (
    <View className="flex-1 justify-center gap-section bg-background p-page" style={{ paddingBottom: insets.bottom + 16 }}>
      <Vapor veil="strong" />
      <Vignette />
      <Grain />
      <Enter style={{ alignItems: "center" }}>{checking ? <LogoMotion label="Entrando" /> : <BarberlyticsLogo variant="mark" height={56} title="Barberlytics" />}</Enter>
      <Enter delay={40}>
        <Heading level={1} className="text-center">
          Hola de nuevo
        </Heading>
        <Text tone="secondary" className="mt-2 text-center">
          Entra con tu celular y mira cómo va tu día.
        </Text>
      </Enter>
      <Enter delay={80}>
        <Button disabled={checking} onPress={() => setChecking(true)}>
          Entrar
        </Button>
      </Enter>
    </View>
  );
}

function VignetteDemo() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Vignette />
      <Text weight="semibold">Los bordes se hunden</Text>
    </View>
  );
}

function EnterDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <>
      <View key={run} className="gap-3">
        {["Corte y barba", "Afeitado con toalla", "Color de barba"].map((name, index) => (
          <Enter key={name} delay={index * 40}>
            <View className="rounded-2xl border border-border/60 bg-card p-card">
              <Text weight="medium">{name}</Text>
            </View>
          </Enter>
        ))}
      </View>
      <Button variant="outline" onPress={() => setRun((now) => now + 1)}>
        Repetir
      </Button>
    </>
  );
}

function GlyphDemo() {
  return (
    <>
      <View className="overflow-hidden rounded-2xl bg-card">
        <View className="absolute inset-x-0 top-8 items-center">
          <BarberGlyph kind="razor" rotate={-8} opacity={0.1} floating />
        </View>
        <View className="h-28" />
        <EmptyState title="Sin citas hoy" description="Cuando alguien reserve, aparece aquí." action={<Button variant="outline">Crear cita</Button>} />
      </View>
      <View className="items-center py-6">
        <BarberGlyph kind="comb" opacity={0.3} />
      </View>
    </>
  );
}

function LogoMotionDemo() {
  return (
    <View className="items-center gap-section py-10">
      <LogoMotion label="Entrando" />
      <Text tone="secondary">Comprobando tu código</Text>
    </View>
  );
}

function BorderBeamDemo() {
  return (
    <View className="gap-2 rounded-2xl bg-card p-card">
      <Text weight="semibold">Plan Barbería</Text>
      <Text tone="secondary">Agenda, caja y reservas en línea para tu equipo.</Text>
      <BorderBeam radius={16} />
    </View>
  );
}

function MovingBeamDemo() {
  const [state, setState] = React.useState<"still" | "thinking">("thinking");
  return (
    <>
      <SegmentedControl
        accessibilityLabel="Estado de Clipper"
        options={[
          { value: "still", label: "En reposo" },
          { value: "thinking", label: "Pensando" },
        ]}
        value={state}
        onChange={(value) => setState(value as "still" | "thinking")}
      />
      <View className="rounded-[22px] bg-surface px-4 py-3">
        <Text tone="muted">Pregunta lo que quieras</Text>
        <MovingBorderBeam radius={22} active={state === "thinking"} />
      </View>
    </>
  );
}

function HairBurstDemo() {
  const [run, setRun] = React.useState(1);
  return (
    <View className="flex-1 items-center justify-center gap-4 bg-background p-page">
      <Heading level={2}>Reserva confirmada</Heading>
      <Text tone="secondary" className="text-center">
        Te esperamos mañana a las 10:30 en Centro.
      </Text>
      <Button variant="outline" onPress={() => setRun((now) => now + 1)}>
        Repetir
      </Button>
      <HairBurst key={run} />
    </View>
  );
}

export const ATMOSPHERE_DEMOS: Readonly<Record<string, DemoEntry>> = {
  halo: { title: "Halo", Demo: HaloDemo },
  vapor: { title: "Entrada a la app", Demo: EntranceDemo, fullScreen: true },
  vignette: { title: "Viñeta", Demo: VignetteDemo, fullScreen: true },
  grain: { title: "Grano", Demo: () => <Stage label="Un fondo con material"><Grain /></Stage> },
  enter: { title: "Entrada", Demo: EnterDemo },
  "barber-glyph": { title: "Peine y navaja", Demo: GlyphDemo },
  "logo-motion": { title: "Logo en movimiento", Demo: LogoMotionDemo },
  "border-beam": { title: "Haz de borde", Demo: BorderBeamDemo },
  "moving-border-beam": { title: "Haz de IA", Demo: MovingBeamDemo },
  "hair-burst": { title: "Reserva hecha", Demo: HairBurstDemo, fullScreen: true },
};
