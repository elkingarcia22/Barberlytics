import type * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/themes";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { BorderTrio } from "./radius/Elevation";
import { RadiusLayers } from "./radius/RadiusLayers";
import { RadiusScales } from "./radius/RadiusScales";
import { RadiusStrips } from "./radius/RadiusStrips";
import { RadiusTokens } from "./radius/RadiusTokens";
import { ShadowStage } from "./radius/ShadowStage";
import { AI_RULES, RADII, SCALES, SCALE_CODE, SHADOWS, SHADOW_CODE } from "./radius/radiusData";

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

function ServiceCard({ className, children }: { className: string; children?: React.ReactNode }) {
  return (
    <div className={`w-64 border bg-card p-4 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-text-primary">Corte clásico</span>
        <Badge variant="neutral">45 min</Badge>
      </div>
      <p className="mt-1 text-xs text-text-muted">$30.000 · Mateo Ruiz</p>
      {children}
    </div>
  );
}

const RULES: DosCase[] = [
  {
    title: "Solo la escala",
    good: { node: <ServiceCard className="rounded-xl border-border/60"><Button size="sm" className="mt-3" tabIndex={-1}>Agendar</Button></ServiceCard>, note: "rounded-xl y el md del botón: escalan con el tema." },
    bad: { node: <ServiceCard className="rounded-[13px] border-border/60"><Button size="sm" className="mt-3 rounded-[5px]" tabIndex={-1}>Agendar</Button></ServiceCard>, note: "13 y 5 px a mano: el tema «Recto» o «Amplio» ya no llega." },
  },
  {
    title: "El borde delimita antes que la sombra",
    good: { node: <ServiceCard className="rounded-xl border-border/60 shadow-card" />, note: "Borde al 60 % y shadow-card, casi imperceptible." },
    bad: { node: <ServiceCard className="rounded-xl border-transparent shadow-2xl" />, note: "Una sombra negra fuerte para separar una tarjeta: pesa y en oscuro desaparece." },
  },
  {
    title: "Lo de dentro, menos redondo",
    good: {
      node: (
        <div className="rounded-3xl border border-border/60 bg-surface p-3">
          <ServiceCard className="rounded-xl border-border/60" />
        </div>
      ),
      note: "Panel 3xl, tarjeta xl: las curvas se acompañan.",
    },
    bad: {
      node: (
        <div className="rounded-md border border-border/60 bg-surface p-3">
          <ServiceCard className="rounded-3xl border-border/60" />
        </div>
      ),
      note: "Tarjeta más redonda que su panel: las esquinas chocan.",
    },
  },
  {
    title: "Una sombra fuerte solo en lo que flota",
    good: {
      node: (
        <div className="space-y-3">
          <ServiceCard className="rounded-xl border-border/60 shadow-card" />
          <div className="mx-auto flex w-48 items-center justify-center gap-2 rounded-full border border-border/60 bg-surface px-4 py-2 text-xs font-semibold text-text-primary shadow-rail">2 seleccionadas · Cobrar</div>
        </div>
      ),
      note: "La tarjeta en reposo y, encima, la barra flotante con shadow-rail.",
    },
    bad: {
      node: (
        <div className="space-y-3">
          <ServiceCard className="rounded-xl border-border/60 shadow-rail" />
          <ServiceCard className="rounded-xl border-border/60 shadow-rail" />
        </div>
      ),
      note: "Cada tarjeta con la sombra de la barra: si todo flota, nada flota.",
    },
  },
];

const DOES = [
  "Usa la escala: `rounded-md` para lo que se pulsa, `rounded-xl` para la tarjeta, `rounded-2xl` o `3xl` para el panel.",
  "Baja el radio hacia dentro: cada capa un poco menos redonda que la que la contiene.",
  "Delimita con `border-border/60` antes que con sombra.",
  "Reserva `shadow-rail` para la barra flotante y `shadow-glow-brand` para lo elegido.",
];
const DONTS = [
  "No escribas `rounded-[13px]`: el tema «Recto» o «Amplio» ya no llega.",
  "No pongas una píldora (`rounded-full`) dentro de una tarjeta recta.",
  "No separes con `shadow-2xl` ni sombras negras: en oscuro desaparecen.",
  "No sumes sombra y borde fuerte a la vez en una tarjeta en reposo.",
];

const USAGE_CODE = `<section className="rounded-3xl border border-border/60 bg-surface p-card shadow-drawer">
  <article className="rounded-xl border border-border/60 bg-card p-4">
    <Button>Cobrar</Button>              {/* rounded-md de serie */}
  </article>
</section>`;

const FACTOR_CODE = `export const RADIUS_FACTORS = { none: 0, sm: 0.6, md: 1, lg: 1.45 };

// Cada paso de la base se multiplica y se redondea a px enteros.
buildRadiusTokens("lg"); // { "--radius-md": "15px", "--radius-3xl": "35px", … }

// En la app lo cambia el selector de tema:
const { radius, setRadius } = useTheme();
setRadius("sm");`;

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "radios",
    label: "Radios",
    sections: [
      { id: "escala", title: "La escala", lead: "Siete radios. Cada franja tiene el suyo; abre una y mide su esquina.", content: <RadiusStrips /> },
      { id: "capas", title: "De fuera hacia dentro", lead: "Un panel de cobro por capas, cada una con su radio. Invierte los radios para ver el error.", content: <RadiusLayers /> },
      { id: "temas", title: "Cuatro escalas", lead: "La misma cita en cada escala del tema. Toca una y la app entera cambia.", content: <RadiusScales /> },
    ],
  },
  {
    id: "sombras",
    label: "Sombras",
    sections: [
      { id: "elevaciones", title: "Elevaciones", lead: "Seis sombras con nombre. Elige una y la cita sube a su altura; mírala en oscuro y sin borde.", content: <ShadowStage /> },
      { id: "bordes", title: "Bordes", lead: "Delimitar con un borde sutil antes que con sombra. Estas tres tarjetas no llevan ninguna.", content: <BorderTrio /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={DOES} donts={DONTS} /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "uso", title: "En una pantalla", lead: "Panel, tarjeta y botón: la escala y una sombra con nombre.", content: <CodeCard code={USAGE_CODE} /> },
      { id: "tokens-radio", title: "Los radios", lead: "La base que multiplica el tema.", content: <CodeCard code={SCALE_CODE} language="css" file="src/styles/tokens.css" /> },
      { id: "factor", title: "El factor del tema", lead: "Cómo se calcula cada escala y cómo se cambia desde código.", content: <CodeCard code={FACTOR_CODE} file="src/themes/buildTokens.ts" /> },
      { id: "tokens-sombra", title: "Las sombras", lead: "Cómo se usan y qué sabe tailwind-merge de ellas.", content: <CodeCard code={SHADOW_CODE} file="src/lib/utils.ts" /> },
      { id: "tokens", title: "Tokens", lead: "Los valores de ahora: los radios de tu escala y las sombras de tu modo.", content: <RadiusTokens /> },
    ],
  },
];

export function RadiusPage() {
  const { radius } = useTheme();
  const current = SCALES.find((item) => item.value === radius);
  return (
    <DosDocLayout
      title="Radios y sombras"
      lead="Una escala de radios que siempre baja hacia dentro y sombras que casi no se ven."
      chips={
        <>
          <DosChip>Radio {current?.label.toLowerCase()}</DosChip>
          <DosChip>{RADII.length} radios</DosChip>
          <DosChip>{SHADOWS.length} sombras</DosChip>
        </>
      }
      actions={<CopyAction text={AI_RULES} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
