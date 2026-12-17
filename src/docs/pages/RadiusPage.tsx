import type * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/themes";
import { CodeBlock } from "../components/CodeBlock";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { NestedRadii, RadiusScale } from "./radius/RadiusScale";
import { BorderTrio, ElevationStage } from "./radius/Elevation";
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
];

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "radios",
    label: "Radios",
    sections: [
      { id: "escala", title: "Escala de radios", lead: "Siete pasos anclados en el marco: 16 px para un panel, 10 px para lo que se pulsa. Prueba la escala del tema y mide cada paso.", content: <RadiusScale /> },
      { id: "anidado", title: "De fuera hacia dentro", lead: "Un panel de cobro con su tarjeta y su botón. Invierte los radios para ver el error.", content: <NestedRadii /> },
    ],
  },
  {
    id: "sombras",
    label: "Sombras",
    sections: [
      { id: "elevaciones", title: "Elevaciones", lead: "Cinco sombras con nombre, translúcidas y suaves; el tema las ajusta a cada modo. Elige una y la cita se levanta a su altura.", content: <ElevationStage /> },
      { id: "bordes", title: "Bordes y separación", lead: "La regla del sistema: delimitar con bordes sutiles antes que con sombras. Estas tres tarjetas no llevan ninguna.", content: <BorderTrio /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", content: <DosCompare cases={RULES} /> }],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "tokens-radio", title: "Los radios", lead: "La base de tokens.css y el factor del selector de tema.", content: <CodeBlock code={SCALE_CODE} language="css" /> },
      { id: "tokens-sombra", title: "Las sombras", lead: "Cómo se usan y qué sabe tailwind-merge de ellas.", content: <CodeBlock code={SHADOW_CODE} language="tsx" /> },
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
