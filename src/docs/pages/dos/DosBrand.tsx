import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { BarberlyticsLogo, type BarberlyticsLogoGradient } from "@/components/ui/BarberlyticsLogo";
import { BarberGlyph, BarberPole, CutLine, HairBurst, RotatingSeal } from "@/components/atmosphere";
import { cn } from "@/lib/utils";
import { DosCompare, type DosCase } from "./DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./DosDocLayout";
import { GlowCard } from "./DosBits";
import { ClipperMachine } from "./ClipperMachine";
import { BrandCode, BrandRules } from "./brand/BrandCode";
import { BrandDownloads } from "./brand/BrandDownloads";
import { BrandFavicon } from "./brand/BrandFavicon";
import { BrandAnatomy, BrandMeaning } from "./brand/BrandMeaning";
import { BrandThemes } from "./brand/BrandThemes";
import { BrandLogoVsText, BrandTypeface } from "./brand/BrandTypeface";
import { TenantBrand } from "./brand/TenantBrand";

/* ── La portada de la marca: el logo se dibuja y luego cae el corte ─────────────────────── */

/* ── Logo · Construcción ───────────────────────────────────────────────────────────────── */

function Construction() {
  const [grid, setGrid] = React.useState(true);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
      <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-surface p-10">
        {/* La retícula: se traza sola cuando se enciende. */}
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--primary)/0.25)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.25)_1px,transparent_1px)] bg-[size:32px_32px] transition-opacity duration-700",
            grid ? "opacity-100" : "opacity-0"
          )}
        />
        <div className={cn("relative transition-all duration-700 ease-out-expo", grid && "outline-dashed outline-1 outline-offset-[14px] outline-primary/70")}>
          <BarberlyticsLogo variant="mark" height={150} />
          {grid && (
            <>
              <span className="dos-rise absolute -left-12 top-1/2 -translate-y-1/2 font-mono text-[11px] text-primary">1×</span>
              <span className="dos-rise absolute -bottom-9 left-1/2 -translate-x-1/2 font-mono text-[11px] text-primary">aire = ½ alto</span>
            </>
          )}
        </div>
      </div>
      <div className="space-y-4">
        {[
          { n: "01", title: "La flecha", body: "Sube: el negocio que crece. Lleva el gradiente del tema." },
          { n: "02", title: "«Barber»", body: "En la tinta del texto. Sobre el cromo oscuro, en la del cromo." },
          { n: "03", title: "«lytics»", body: "Con la flecha, en el gradiente: lo que mide." },
          { n: "04", title: "El aire", body: "Media altura del logo libre por cada lado. Nada lo toca." },
        ].map((item) => (
          <div key={item.n} className="flex gap-4">
            <span className="font-mono text-xs text-primary">{item.n}</span>
            <div>
              <p className="font-semibold text-text-primary">{item.title}</p>
              <p className="text-sm text-text-secondary">{item.body}</p>
            </div>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => setGrid((value) => !value)}>
          <ThemaIcon name={grid ? "eyeOff" : "eyeOn"} />
          {grid ? "Quitar retícula" : "Ver retícula"}
        </Button>
      </div>
    </div>
  );
}

/* ── Logo · Versiones ──────────────────────────────────────────────────────────────────── */

const VERSIONS: readonly { gradient: BarberlyticsLogoGradient; label: string }[] = [
  { gradient: "brand", label: "Marca" },
  { gradient: "ai", label: "IA" },
  { gradient: "mono", label: "Una tinta" },
];

function Versions() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {VERSIONS.flatMap((version) =>
        (["light", "dark"] as const).map((ground, i) => (
          <GlowCard
            key={`${version.gradient}-${ground}`}
            className={cn("dos-rise flex min-h-[170px] flex-col justify-between p-5", ground === "dark" ? "bg-nav text-nav-foreground" : "bg-surface text-text-primary")}
            style={{ "--i": i } as React.CSSProperties}
          >
            <div className="flex flex-1 items-center justify-center">
              <BarberlyticsLogo gradient={version.gradient} height={30} />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">{version.label}</span>
              <span className="opacity-60">{ground === "dark" ? "Sobre cromo" : "Sobre superficie"}</span>
            </div>
          </GlowCard>
        ))
      )}
    </div>
  );
}

/* ── Logo · Tamaños mínimos ────────────────────────────────────────────────────────────── */

function MinSizes() {
  return (
    <div className="flex flex-wrap items-end gap-8 rounded-3xl border border-border/60 bg-surface p-8 text-text-primary">
      {[48, 32, 24, 16].map((height) => (
        <div key={height} className="flex flex-col items-center gap-3">
          <BarberlyticsLogo height={height} />
          <span className="font-mono text-[11px] text-text-muted">{height}px</span>
        </div>
      ))}
      <div className="flex flex-col items-center gap-3">
        <BarberlyticsLogo variant="mark" height={20} />
        <span className="font-mono text-[11px] text-text-muted">isotipo · 20px</span>
      </div>
      <p className="ml-auto max-w-[14rem] text-xs text-text-muted">Por debajo de 16 px el logotipo no se lee: usa el isotipo.</p>
    </div>
  );
}

/* ── Atmósfera · las piezas del oficio ─────────────────────────────────────────────────── */

function AtmosphereGallery() {
  const [cut, setCut] = React.useState(0);
  return (
    <div className="grid gap-3 md:grid-cols-6">
      <GlowCard className="relative flex min-h-[240px] items-center justify-center md:col-span-2">
        <BarberPole className="h-40" />
        <Caption title="Poste" note="BarberPole" />
      </GlowCard>
      <GlowCard className="relative flex min-h-[240px] items-center justify-center md:col-span-2">
        <RotatingSeal text="BARBERLYTICS · DESDE 2026 · " size={150}>
          <ThemaIcon name="scissors" className="size-8 text-primary" />
        </RotatingSeal>
        <Caption title="Sello" note="RotatingSeal" />
      </GlowCard>
      <GlowCard className="relative flex min-h-[240px] items-center justify-center md:col-span-2">
        <ClipperMachine />
        <Caption title="Máquina" note="Zumba al pasar" />
      </GlowCard>
      <GlowCard className="relative min-h-[240px] overflow-hidden md:col-span-4">
        <HairBurst key={cut} scissors density={8} className="absolute inset-0" />
        <div className="relative flex h-full min-h-[240px] flex-col items-center justify-center gap-3">
          <p className="font-heading text-3xl font-bold tracking-tight text-text-primary">El corte</p>
          <Button type="button" onClick={() => setCut((value) => value + 1)}>
            <ThemaIcon name="scissors" />
            Cortar
          </Button>
        </div>
        <Caption title="Pelo y tijeras" note="HairBurst · scissors" />
      </GlowCard>
      <GlowCard className="relative flex min-h-[240px] flex-col items-center justify-center gap-6 p-6 md:col-span-2">
        <BarberGlyph kind="comb" className="h-14 w-auto text-text-primary" floating />
        <BarberGlyph kind="razor" className="h-14 w-auto text-text-primary" floating />
        <Caption title="Glifos" note="BarberGlyph" />
      </GlowCard>
      <GlowCard className="relative min-h-[120px] p-6 md:col-span-6">
        <p className="text-sm text-text-secondary">Una línea de corte que separa bloques:</p>
        <CutLine className="mt-4" />
        <Caption title="Línea de corte" note="CutLine" />
      </GlowCard>
    </div>
  );
}

function Caption({ title, note }: { title: string; note: string }) {
  return (
    <span className="absolute bottom-4 left-5 text-xs">
      <span className="font-semibold text-text-primary">{title}</span>
      <span className="ml-2 font-mono text-text-muted">{note}</span>
    </span>
  );
}

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

const MISUSES = [
  { title: "No se deforma", note: "Estirado deja de ser la marca.", style: { transform: "scaleX(1.5)" } },
  { title: "No se gira", note: "Inclinado parece un error de imprenta.", style: { transform: "rotate(-12deg)" } },
  { title: "No se le cambia el color", note: "Otro color no sigue al tema ni a la marca.", style: { filter: "hue-rotate(140deg) saturate(2)" } },
  { title: "Sin sombras ni efectos", note: "Los efectos lo ensucian y no se leen en oscuro.", style: { filter: "drop-shadow(4px 6px 0 hsl(var(--foreground) / 0.6))" } },
];

/** Cada mal uso es un caso: primero el logo maltratado y luego entra tal cual, con su aire. */
const BRAND_CASES: readonly DosCase[] = MISUSES.map((item) => ({
  title: item.title,
  bad: {
    node: (
      <span style={item.style} className="inline-block text-text-primary">
        <BarberlyticsLogo height={32} />
      </span>
    ),
    note: item.note,
  },
  good: {
    node: (
      <span className="flex items-center gap-8 text-text-primary">
        <BarberlyticsLogo height={32} />
        <span className="rounded-2xl bg-nav p-3 text-nav-foreground">
          <BarberlyticsLogo height={24} />
        </span>
      </span>
    ),
    note: "Tal cual, sobre la superficie o sobre el cromo, con su aire.",
  },
}));

const GROUPS: DosGroup[] = [
  {
    id: "logo",
    label: "Logo",
    sections: [
      { id: "significado", title: "Qué dice", lead: "Tres piezas, una historia: el oficio, la lectura de los datos y la salud del negocio. Toca una.", content: <BrandMeaning /> },
      { id: "construccion", title: "Construcción", lead: "Cuatro piezas y una regla de aire. Enciende la retícula.", content: <Construction /> },
      { id: "medidas", title: "Medidas", lead: "Todo se mide en «x», la altura de la «B». El logo mide 8,9 x por 2 x; la flecha sola, 2,5 x por 1,7 x.", content: <BrandAnatomy /> },
      { id: "versiones", title: "Versiones", lead: "Tres tintas sobre los dos suelos del producto. El logo sigue al tema.", content: <Versions /> },
      { id: "tamanos", title: "Tamaños", lead: "Hasta dónde se puede achicar.", content: <MinSizes /> },
    ],
  },
  {
    id: "color-y-letra",
    label: "Color y letra",
    sections: [
      { id: "temas", title: "En los diez temas", lead: "Elige un tema: el logo se pinta con su primario y su gradación de IA, sin cambiar el de la página.", content: <BrandThemes /> },
      { id: "tipografia", title: "Tipografía del logo", lead: "Nunito ExtraBlack, peso 1000: palo seco de terminales redondeados. Escribe encima para probarla.", content: <BrandTypeface /> },
      { id: "logo-y-texto", title: "Logo o texto", lead: "Cuándo va el dibujo y cuándo el nombre escrito.", content: <BrandLogoVsText /> },
    ],
  },
  {
    id: "en-la-app",
    label: "En la app",
    sections: [
      { id: "favicon", title: "Favicon e icono de app", lead: "La flecha en carbón sobre un cuadro redondeado con el gradiente de marca en su versión clara (champán en Premium).", content: <BrandFavicon /> },
      {
        id: "marca-de-cada-barberia",
        title: "La marca de cada barbería",
        lead: "Barberlytics es la plataforma; cada barbería trabaja con su identidad: su isologo en un cuadro de 32 px, su nombre al lado y «Barbería» debajo.",
        content: <TenantBrand />,
      },
    ],
  },
  {
    id: "atmosfera",
    label: "Atmósfera",
    sections: [{ id: "piezas", title: "Las piezas del oficio", lead: "Lo que hace que la barbería se sienta barbería. Todo vivo: tócalo.", content: <AtmosphereGallery /> }],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      { id: "haz-y-evita", title: "Haz y evita", content: <DosCompare cases={BRAND_CASES} /> },
      { id: "reglas-en-una-linea", title: "Las reglas en una línea", content: <BrandRules /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [{ id: "en-codigo", title: "En código", lead: "Elige un uso: se pinta y debajo va su código.", content: <BrandCode /> }],
  },
  {
    id: "descargas",
    label: "Descargas",
    sections: [
      {
        id: "archivos",
        title: "Archivos",
        lead: "Todas las versiones del logo en PNG, con fondo o transparentes, a la resolución que necesites, y en SVG. Los colores son los tokens reales del tema que elijas; por defecto, Premium, el de la marca oficial.",
        content: <BrandDownloads />,
      },
    ],
  },
];

export function DosBrand() {
  return (
    <DosDocLayout
      title="Barberlytics"
      lead="La marca de la empresa y del producto, la que ven barberos y clientes. La del sistema de diseño es Vaho."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="scissors" className="size-3.5" />}>Barberlytics</DosChip>
          <DosChip>Logotipo · isotipo</DosChip>
          <DosChip>Sigue al tema</DosChip>
        </>
      }
      actions={<CopyAction text='import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo"' label="Copiar import" />}
      groups={GROUPS}
    />
  );
}
