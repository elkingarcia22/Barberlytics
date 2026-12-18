import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { BarberGlyph, BarberPole, CutLine, HairBurst, RotatingSeal } from "@/components/atmosphere";
import { CodeCard } from "../../components/CodeCard";
import { Guidelines, PlaygroundCard } from "../../components/EntryVisuals";
import { PropsTable } from "../../components/PropsTable";
import { barberlyticsLogoEntry } from "../../registry/ui/barberlytics-logo";
import { DosCompare, type DosCase } from "./DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./DosDocLayout";
import { GlowCard } from "./DosBits";
import { ClipperMachine } from "./ClipperMachine";
import { BrandCode } from "./brand/BrandCode";
import { BrandLayers, BrandVersions } from "./brand/BrandLayers";
import { BRAND_RULES } from "./brand/brandRules";
import { BrandDownloads } from "./brand/BrandDownloads";
import { BrandFavicon } from "./brand/BrandFavicon";
import { BrandAnatomy } from "./brand/BrandMeaning";
import { BrandThemes } from "./brand/BrandThemes";
import { BrandLogoVsText, BrandTypeface } from "./brand/BrandTypeface";
import { TenantBrand } from "./brand/TenantBrand";

/* ── La portada de la marca: el logo se dibuja y luego cae el corte ─────────────────────── */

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
      { id: "capas", title: "Se arma por capas", lead: "El aire, el oficio, la lectura y el pulso. Pasa por una capa para levantarla.", content: <BrandLayers /> },
      { id: "versiones", title: "Versiones", lead: "Tres tintas sobre los dos suelos del producto. Toca una para abrirla.", content: <BrandVersions /> },
      { id: "medidas", title: "Medidas", lead: "Todo se mide en «x», la altura de la «B». El logo mide 8,9 x por 2 x; la flecha sola, 2,5 x por 1,7 x.", content: <BrandAnatomy /> },
      { id: "tamanos", title: "Tamaños", lead: "Hasta dónde se puede achicar.", content: <MinSizes /> },
    ],
  },
  {
    id: "color-y-letra",
    label: "Color y letra",
    sections: [
      { id: "temas", title: "En los diez temas", lead: "Toca un color: el logo se pinta con ese tema, en claro y en oscuro.", content: <BrandThemes /> },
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
      { id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={BRAND_CASES} /> },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={BRAND_RULES.do} donts={BRAND_RULES.dont} /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      ...(barberlyticsLogoEntry.playground ? [{ id: "pruebalo", title: "Pruébalo", lead: "Mueve los controles: el código se escribe solo.", content: <PlaygroundCard playground={barberlyticsLogoEntry.playground} /> }] : []),
      { id: "importar", title: "Importar", content: <CodeCard code={barberlyticsLogoEntry.importPath} file={barberlyticsLogoEntry.sourcePath} /> },
      { id: "usos", title: "Dónde va", lead: "Elige un uso: se pinta y debajo va su código.", content: <BrandCode /> },
      ...(barberlyticsLogoEntry.props?.length ? [{ id: "props", title: "Props", content: <PropsTable props={barberlyticsLogoEntry.props} /> }] : []),
    ],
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
