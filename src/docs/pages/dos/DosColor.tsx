import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { DosCompare } from "./DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./DosDocLayout";
import { BrandLab } from "./DosColorBrand";
import { StatusLab, TextLab } from "./DosColorInk";
import { AiLab } from "./DosColorAi";
import { ColorChecklist, ColorVision, ContrastMatrix } from "./DosColorA11y";
import { SURFACES, toHex, useTokens } from "./colorTokens";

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

/* ── En acción · inspector ─────────────────────────────────────────────────────────────── */

const INSPECT = [
  { id: "primary", label: "bg-primary", note: "La acción principal" },
  { id: "surface", label: "bg-surface", note: "La tarjeta" },
  { id: "subtle", label: "bg-surface-subtle", note: "La zona hundida" },
  { id: "muted", label: "text-text-muted", note: "Lo secundario" },
  { id: "success", label: "text-success", note: "El estado" },
  { id: "border", label: "border-border", note: "Los bordes" },
] as const;

type InspectId = (typeof INSPECT)[number]["id"];

function Inspector() {
  const [focus, setFocus] = React.useState<InspectId | null>(null);
  const mark = (id: InspectId) => cn("transition-all duration-300", focus && (focus === id ? "relative z-[1] outline outline-2 outline-offset-4 outline-primary" : "opacity-40"));
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex items-center justify-center rounded-3xl border border-border/60 bg-background p-8">
        <div className={cn("w-full max-w-md rounded-3xl border border-border bg-surface shadow-premium", mark("surface"), focus === "border" && "outline outline-2 outline-offset-4 outline-primary")}>
          <div className="flex items-center gap-3 p-5">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <ThemaIcon name="barberChair" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-text-primary">Corte + barba</p>
              <p className={cn("text-sm text-text-muted", mark("muted"))}>Hoy · 10:30 · Silla 2</p>
            </div>
            <span className={cn("rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success", mark("success"))}>Confirmada</span>
          </div>
          <div className={cn("mx-5 rounded-2xl bg-surface-subtle p-4", mark("subtle"))}>
            <p className="text-xs text-text-muted">Nota del barbero</p>
            <p className="mt-1 text-sm text-text-secondary">Degradado bajo, dejar volumen arriba.</p>
          </div>
          <div className="flex justify-end gap-2 p-5">
            <Button variant="outline" tabIndex={-1}>Reagendar</Button>
            <Button tabIndex={-1} className={mark("primary")}>Cobrar</Button>
          </div>
        </div>
      </div>
      <ul className="grid content-center gap-1.5">
        {INSPECT.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onPointerEnter={() => setFocus(item.id)}
              onPointerLeave={() => setFocus(null)}
              onFocus={() => setFocus(item.id)}
              onBlur={() => setFocus(null)}
              className={cn("flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all", focus === item.id ? "border-primary/60 bg-primary/10" : "border-border/60 bg-card/60")}
            >
              <code className="font-mono text-xs text-text-primary">{item.label}</code>
              <span className="text-xs text-text-muted">{item.note}</span>
            </button>
          </li>
        ))}
        <li className="px-2 pt-2 text-xs text-text-muted">Pasa por un token y mira dónde vive.</li>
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
    sections: [{ id: "inspector", title: "Dónde vive cada token", lead: "Una tarjeta de cita real, desarmada por colores.", content: <Inspector /> }],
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
      { id: "matriz", title: "Matriz de contraste", lead: "Cada tinta sobre cada fondo, medida en vivo con el tema que tienes puesto. Toca una celda para verla en grande.", content: <ContrastMatrix /> },
      { id: "no-solo-color", title: "No solo color", lead: "La misma agenda vista con otras formas de ver el color.", content: <ColorVision /> },
      { id: "lista", title: "Antes de entregar", lead: "Repásalo en la pantalla que vas a entregar y márcalo.", content: <ColorChecklist /> },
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
