import * as React from "react";
import { Button } from "@/components/ui/button";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { DosCompare } from "./DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./DosDocLayout";
import { BrandLab } from "./DosColorBrand";
import { StatusLab, TextLab } from "./DosColorInk";
import { AiLab } from "./DosColorAi";
import { ContrastGauge } from "./DosColorA11y";
import { FocusTour } from "./DosColorFocus";
import { VisionLens } from "./DosColorLens";
import { SURFACES, toHex, useTokens } from "./colorTokens";
import { ColorAnatomy } from "./DosColorAnatomy";

/* ── Colores · Superficies ─────────────────────────────────────────────────────────────── */

function SurfaceStack() {
  const [hover, setHover] = React.useState<number | null>(null);
  const values = useTokens(SURFACES.map((item) => item.token));
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
      {/* Las capas apiladas en perspectiva: de la más honda a la que está más cerca. */}
      <div className="relative h-[320px] [perspective:1200px]">
        {SURFACES.map((item, i) => (
          <div
            key={item.cls}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            className={cn("absolute inset-x-[6%] h-[150px] rounded-3xl border border-border/70 shadow-premium transition-all duration-500 ease-out-expo", item.cls)}
            style={{
              top: 20 + i * 44,
              transform: `rotateX(52deg) rotateZ(-8deg) translateZ(${hover === i ? 40 : 0}px)`,
              opacity: hover === null || hover === i ? 1 : 0.55,
            }}
          >
            <span className="absolute left-5 top-4 text-sm font-semibold text-text-primary">{item.name}</span>
            <span className="absolute right-5 top-4 font-mono text-xs text-text-muted">{toHex(values[item.token])}</span>
          </div>
        ))}
      </div>
      <ul className="space-y-2">
        {SURFACES.map((item, i) => (
          <li
            key={item.cls}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            className={cn("flex items-center gap-4 rounded-2xl border p-3 transition-all", hover === i ? "border-primary/60 bg-surface" : "border-transparent")}
          >
            <span className={cn("size-10 shrink-0 rounded-xl border border-border/70", item.cls)} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-text-primary">{item.name}</span>
              <span className="block text-xs text-text-muted">{item.note}</span>
            </span>
            <code className="shrink-0 font-mono text-[11px] text-text-secondary">{item.cls}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

const RULES = [
  {
    title: "El color dice algo",
    good: { node: <span className="rounded-full bg-success/15 px-3 py-1 text-sm font-semibold text-success">Pagada</span>, note: "Verde porque está bien." },
    bad: { node: <span className="rounded-full bg-success/15 px-3 py-1 text-sm font-semibold text-success">Corte clásico</span>, note: "Verde porque sí: ya no avisa." },
  },
  {
    title: "Tokens, nunca hex",
    good: { node: <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">bg-primary</code>, note: "Cambia con el tema y el modo." },
    bad: { node: <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">bg-[#0C5BEF]</code>, note: "Queda azul en el tema Oro." },
  },
  {
    title: "Una sola tinta de marca por bloque",
    good: { node: <div className="flex gap-2"><Button tabIndex={-1}>Guardar</Button><Button variant="outline" tabIndex={-1}>Cancelar</Button></div>, note: "El primario manda en un solo sitio." },
    bad: { node: <div className="flex gap-2 rounded-xl bg-primary/20 p-2"><Button tabIndex={-1}>Guardar</Button><span className="rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground">Nuevo</span></div>, note: "Todo es primario: nada destaca." },
  },
];

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "colores",
    label: "Colores",
    sections: [
      { id: "marca", title: "Marca", lead: "El primario del tema, sus estados y lo que lo acompaña. Toca un color para abrirlo y copiarlo; recorre el gradiente para leer cualquier punto.", content: <BrandLab /> },
      { id: "superficies", title: "Superficies", lead: "Cuatro capas, de la más honda a la más cercana. Pasa por encima para separarlas.", content: <SurfaceStack /> },
      { id: "texto", title: "Texto", lead: "Tres tintas, medidas en vivo sobre la superficie que elijas. Pasa por cada una para ver su contraste.", content: <TextLab /> },
      { id: "estado", title: "Estado", lead: "Cuatro colores que avisan, puestos a trabajar en la agenda. Se turnan solos; pasa por encima para pararlos.", content: <StatusLab /> },
      { id: "ia", title: "IA", lead: "Un gradiente propio para lo que hace la inteligencia artificial, apartado de la marca. Abre una parada para ver su valor y copiarlo.", content: <AiLab /> },
    ],
  },
  {
    id: "en-accion",
    label: "En acción",
    sections: [{ id: "anatomia", title: "Dónde vive cada token", lead: "Una tarjeta de cita real, desarmada en capas: una por token. Pasa por un token para levantar su capa; tócalo para copiarlo.", content: <ColorAnatomy /> }],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", content: <DosCompare cases={RULES} /> }],
  },
  {
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      { id: "contraste", title: "Contraste", lead: "La cita se separa en fondo y tinta, y cada hilo mide un texto en vivo. La tinta pierde fuerza sola: mira cuándo deja de pasar, o llévala tú.", content: <ContrastGauge /> },
      { id: "vision", title: "Visión del color", lead: "Pasa el lente por las métricas: dentro se ven como las ve una de cada doce personas.", content: <VisionLens /> },
      { id: "foco", title: "Foco", lead: "Pulsa la tecla (o Tab dentro de la barra) y sigue el anillo.", content: <FocusTour /> },
    ],
  },
];

export function DosColor() {
  const { preset } = useTheme();
  return (
    <DosDocLayout
      title="Color"
      lead="Todos los colores salen del tema: el modo oscuro y la marca funcionan solos."
      chips={
        <>
          <DosChip icon={<ThemeSwatch preset={preset} className="size-3.5" />}>Tema {preset.name}</DosChip>
          <DosChip>{THEME_PRESETS.length} presets</DosChip>
          <DosChip>Claro y oscuro</DosChip>
        </>
      }
      actions={<CopyAction text="Colores solo con clases del tema: bg-primary, bg-surface, text-text-secondary, border-border, text-success, text-destructive, text-warning. Nunca hex ni paleta cruda de Tailwind." label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
