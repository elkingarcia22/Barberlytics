import * as React from "react";
import { BarberPiece, BarberScene, LogoGrowth, LogoMotion, Reveal, Tilt, type BarberSceneKind } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { ThemaIcon } from "@/icons";
import { LandingFrame } from "./sceneFrame";
import { Replay } from "./shared";

/**
 * Anatomías y escenas de «En acción» de las piezas de marca: objetos y escenas del oficio, el logo en
 * movimiento, «Crece» y la aparición (Reveal, Tilt).
 */

/* ── Anatomías ─────────────────────────────────────────────────────────────────────────── */

/** BarberScene: el corte de tijera, con sus partes y la acción dicha en texto. */
export function BarberSceneAnatomy() {
  return (
    <div className="flex flex-col items-center gap-3">
      <BarberScene kind="scissor-cut" />
      <Text data-anatomy-part="4" variant="caption">Pasa al paso 2: elige la hora</Text>
    </div>
  );
}

/** Los selectores de las partes del corte de tijera (la escena no admite marcas propias). */
export const BARBER_SCENE_PARTS: (string | null)[] = [
  "[data-kind='scissor-cut'] .rounded-t-2xl",
  "[data-kind='scissor-cut'] .border-dashed",
  "[data-kind='scissor-cut'] > div > span",
  null,
];

/** LogoMotion: el logotipo con su brillo; las partes son las del logo. */
export function LogoMotionAnatomy() {
  return <LogoMotion kind="shine" height={72} className="py-4" />;
}

/** Las tres tintas del logotipo dentro del SVG: la flecha, «lytics» y «Barber». */
export const LOGO_MOTION_PARTS: (string | null)[] = [
  "[data-slot='logo-motion'] svg > path:nth-of-type(1)",
  "[data-slot='logo-motion'] svg > path:nth-of-type(2)",
  "[data-slot='logo-motion'] svg > path:nth-of-type(3)",
];

const GROWTH_FRAMES = [
  { part: 1, progress: 0.4 },
  { part: 2, progress: 0.62 },
  { part: 3, progress: 1 },
] as const;

/** LogoGrowth: tres momentos de la misma animación, uno junto a otro. */
export function LogoGrowthAnatomy() {
  return (
    <div className="grid w-full max-w-xl grid-cols-3 gap-3">
      {GROWTH_FRAMES.map((frame) => (
        <div key={frame.part} data-anatomy-part={frame.part} className="overflow-hidden rounded-xl bg-background">
          <LogoGrowth progress={frame.progress} className="h-28" />
        </div>
      ))}
    </div>
  );
}

const REVEAL_SERVICES = ["Fade bajo", "Corte + barba", "Barba perfilada"] as const;

/** Reveal: tres servicios de una rejilla que entran escalonados; se repite. */
export function RevealAnatomy() {
  return (
    <Replay ms={3500}>
      <ul className="grid w-full max-w-md grid-cols-3 gap-2">
        {REVEAL_SERVICES.map((service, index) => (
          <Reveal key={service} as="li" delay={index * 90} data-anatomy-part={index + 1}>
            <Card className="px-3 py-3">
              <p className="text-xs font-semibold text-text-primary">{service}</p>
              <p className="text-[11px] text-text-muted">delay {index * 90} ms</p>
            </Card>
          </Reveal>
        ))}
      </ul>
    </Replay>
  );
}

/** Tilt: una tarjeta de atajo inclinada hacia el puntero. */
export function TiltAnatomy() {
  return (
    <div className="relative px-10 py-6">
      <Tilt className="w-[200px]" style={{ transform: "perspective(1100px) rotateX(-4deg) rotateY(6deg)" }}>
        <Card className="brand-ring panel-sheen relative flex flex-col gap-2 p-4">
          <span aria-hidden data-anatomy-part="1" className="pointer-events-none absolute right-0 top-0 size-12" />
          <div data-anatomy-part="2" className="flex flex-col gap-2">
            <ThemaIcon name="appointment" tone="primary" />
            <p className="text-sm font-semibold text-text-primary">Agenda</p>
            <p className="text-xs text-text-muted">14 citas, 3 huecos</p>
          </div>
        </Card>
      </Tilt>
      <span data-anatomy-part="3" className="absolute right-2 top-1 text-text-primary">
        <ThemaIcon name="pointer" />
      </span>
    </div>
  );
}

/* ── En acción ─────────────────────────────────────────────────────────────────────────── */

/** Una sección de la landing: la silla sube y baja junto al titular, sola. */
export function BarberPieceInAction() {
  return (
    <LandingFrame>
      <div className="flex flex-col items-center gap-4 p-8 text-center">
        <BarberPiece kind="chair" size={150} />
        <div className="flex max-w-sm flex-col items-center gap-2">
          <Text variant="eyebrow">La agenda</Text>
          <Heading level={3}>Tu silla, siempre ocupada.</Heading>
          <Text variant="muted">Cuando alguien cancela, la IA le escribe al siguiente de la lista de espera.</Text>
        </div>
      </div>
    </LandingFrame>
  );
}

const SCENE_STEPS: readonly { kind: BarberSceneKind; tab: string; title: string; body: string }[] = [
  { kind: "seal-stamp", tab: "Guardar", title: "Guarda la cita de una vez", body: "Un toque y queda en la agenda del barbero." },
  { kind: "comb-sort", tab: "Ordenar", title: "Ordena por última visita", body: "Arriba, los clientes a los que ya les toca volver." },
  { kind: "razor-swipe", tab: "Borrar", title: "Borra lo que ya no va", body: "La fila se va y las de abajo suben." },
];

/** «Cómo funciona» en la landing: se elige una acción y solo esa escena se mueve. */
export function BarberSceneInAction() {
  const [active, setActive] = React.useState(0);
  const step = SCENE_STEPS[active];
  return (
    <LandingFrame>
      <div className="flex flex-col gap-5 p-8">
        <div className="flex justify-center gap-1" role="group" aria-label="Acciones">
          {SCENE_STEPS.map((item, index) => (
            <Button key={item.kind} size="sm" variant={index === active ? "secondary" : "ghost"} aria-pressed={index === active} onClick={() => setActive(index)}>
              {item.tab}
            </Button>
          ))}
        </div>
        <div className="flex flex-col items-center gap-4 text-center">
          <BarberScene key={step.kind} kind={step.kind} />
          <div className="flex flex-col gap-1">
            <Heading level={4}>{step.title}</Heading>
            <Text variant="muted">{step.body}</Text>
          </div>
        </div>
      </div>
    </LandingFrame>
  );
}

const BOOT_MS = 2600;

/** Una apertura de la app: carga con el logo y, al terminar, el acceso con el logo quieto. */
function BootScreen() {
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), BOOT_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="flex h-[260px] w-full flex-col items-center justify-center gap-4 rounded-3xl border border-border/60 bg-background p-6 shadow-premium">
      {loading ? (
        <>
          <LogoMotion kind="loader" label="Cargando Barberlytics" />
          <Text variant="caption">Abriendo la agenda de Sucursal Norte…</Text>
        </>
      ) : (
        <>
          <BarberlyticsLogo height={28} className="text-text-primary" />
          <Heading level={4}>Hola de nuevo, Mateo</Heading>
          <Button className="w-full">Entrar a la agenda</Button>
        </>
      )}
    </div>
  );
}

/** El arranque de la app: el logo se llena mientras carga y luego queda quieto en el acceso. */
export function LogoMotionInAction() {
  const [visit, setVisit] = React.useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <BootScreen key={visit} />
      <Button size="sm" variant="outline" onClick={() => setVisit((value) => value + 1)}>
        <ThemaIcon name="refresh" />
        Abrir otra vez
      </Button>
    </div>
  );
}
