import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/selection";
import { Grain, Tilt, Vapor, type VaporShape } from "@/components/atmosphere";
import { cn } from "@/lib/utils";
import { VahoLogo } from "../../components/VahoLogo";
import { VAHO_PATH, VAHO_STROKE, vahoSvg } from "../../components/vahoLogoSvg";
import { CodeBlock } from "../../components/CodeBlock";
import { GlowCard } from "../dos/DosBits";
import { saveBlob } from "../dos/brand/saveBlob";
import { useThemePalette } from "../dos/useThemePalette";

/**
 * Vaho en uso: movimiento, atmósfera, volumen, composiciones, aplicaciones e implementación.
 * Lo que se anima se anima una vez (o al mover el puntero) y se apaga con reducir movimiento.
 */

const LABEL = "text-xs font-semibold uppercase tracking-wide text-text-muted";

/* ── Movimiento ─────────────────────────────────────────────────────────────────────── */

const MOTION_SPECS = [
  { k: "Qué se mueve", v: "Solo el recorte (clip-path) y un desplazamiento de 3 px." },
  { k: "Dirección", v: "De abajo arriba, del vértice a las volutas: como sube el vaho." },
  { k: "Duración", v: "900 ms, curva ease-out-expo." },
  { k: "Cuándo", v: "Una vez, al aparecer la marca. Nunca en bucle." },
  { k: "Sin movimiento", v: "Con reducir movimiento aparece quieta, ya entera." },
];

export function VahoMotion() {
  const [take, setTake] = React.useState(0);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
      <GlowCard className="flex min-h-[300px] flex-col items-center justify-center gap-6 p-8">
        <div key={take} className="flex items-end gap-8">
          {[120, 64, 32].map((size) => (
            <VahoLogo key={size} height={size} animated />
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={() => setTake((value) => value + 1)}>
          <ThemaIcon name="refresh" size="sm" />
          Reproducir la entrada
        </Button>
      </GlowCard>
      <dl className="divide-y divide-border/60">
        {MOTION_SPECS.map((spec) => (
          <div key={spec.k} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4 py-3 text-sm">
            <dt className="font-semibold text-text-primary">{spec.k}</dt>
            <dd className="text-text-secondary">{spec.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ── Atmósfera ──────────────────────────────────────────────────────────────────────── */

const SHAPES: ReadonlyArray<{ value: VaporShape; label: string; note: string }> = [
  { value: "full", label: "Portada", note: "El vaho entero, detrás de la marca. Solo en la portada de la doc." },
  { value: "side", label: "Cabecera", note: "Se queda a un lado: deja el título limpio." },
  { value: "floor", label: "Suelo", note: "Sube desde abajo, como del lavabo." },
  { value: "corner", label: "Esquina", note: "Un rastro en una esquina: para tarjetas grandes." },
  { value: "fog", label: "Niebla", note: "Casi nada: el fondo de una página larga." },
];

export function VahoAtmosphere() {
  const [shape, setShape] = React.useState<VaporShape>("full");
  const current = SHAPES.find((item) => item.value === shape) ?? SHAPES[0];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl ariaLabel="Forma del vaho" value={shape} onChange={(value) => setShape(value as VaporShape)} options={SHAPES.map(({ value, label }) => ({ value, label }))} />
        <p className="text-sm text-text-secondary">{current.note}</p>
      </div>
      <div className="relative isolate flex h-[340px] items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-background">
        <Vapor key={shape} shape={shape} veil={shape === "full" ? "soft" : "none"} className="absolute inset-0 -z-10" />
        <VahoLogo variant="wordmark" height={64} />
      </div>
      <p className="text-sm text-text-secondary">El humo es el componente <code className="font-mono text-xs">Vapor</code>: se pinta con los colores del tema y se para fuera de pantalla. Un vaho por página, nunca dentro de una tarjeta pequeña.</p>
    </div>
  );
}

const SURFACES = [
  { title: "Vidrio", note: "Tarjeta translúcida sobre el vaho: se ve el humo detrás, desenfocado.", node: <div className="rounded-2xl border border-border/60 bg-card/60 p-5 shadow-card backdrop-blur-md"><VahoLogo variant="wordmark" height={30} /></div> },
  { title: "Grano", note: "Una textura de ruido: el fondo deja de ser plano.", node: <div className="relative isolate overflow-hidden rounded-2xl bg-card p-5"><Grain scope="container" /><VahoLogo variant="wordmark" height={30} /></div> },
  { title: "Halo", note: "Un resplandor del primario desde abajo, donde nace la V.", node: <div className="rounded-2xl bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.35),transparent_70%)] p-5"><VahoLogo variant="wordmark" height={30} /></div> },
];

export function VahoSurfaces() {
  return (
    <div className="relative isolate overflow-hidden rounded-3xl border border-border/60 p-6">
      <Vapor shape="fog" className="absolute inset-0 -z-10" />
      <div className="grid gap-4 md:grid-cols-3">
        {SURFACES.map((surface) => (
          <div key={surface.title} className="flex flex-col gap-3">
            <div className="flex h-32 items-center justify-center">{surface.node}</div>
            <p className="font-semibold text-text-primary">{surface.title}</p>
            <p className="text-sm text-text-secondary">{surface.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Volumen (3D) ───────────────────────────────────────────────────────────────────── */

const DEPTH = 9;

/** La V en volumen: la misma línea repetida hacia atrás, cada copia más tenue, como capas de vaho. */
function VolumeV({ size }: { size: number }) {
  const id = `vol${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="-4 -4 76 76" width={size} height={size} aria-label="La V de Vaho en volumen" role="img" className="overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" y1="54" x2="0" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--color-brand-gradient-to)" />
          <stop offset="0.5" stopColor="var(--color-brand-gradient-via)" />
          <stop offset="1" stopColor="var(--color-brand-gradient-from)" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {Array.from({ length: DEPTH }, (_, index) => DEPTH - index).map((layer) => (
        <path
          key={layer}
          d={VAHO_PATH}
          transform={`translate(${layer * 0.7} ${layer * 0.9})`}
          fill="none"
          stroke="var(--color-brand-gradient-to)"
          strokeOpacity={0.5 - layer * 0.05}
          strokeWidth={VAHO_STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      <path d={VAHO_PATH} fill="none" stroke={`url(#${id})`} strokeWidth={VAHO_STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <path d={VAHO_PATH} fill="none" stroke="hsl(var(--color-text-inverse-hsl) / 0.35)" strokeWidth="1" strokeLinecap="round" transform="translate(-1.2 -1)" />
    </svg>
  );
}

/** La pila del sistema: tokens, componentes y patrones, de lo firme a lo que se evapora. */
function StackV() {
  const layers = [
    { label: "Patrones", tone: "bg-primary/15 border-dashed" },
    { label: "Componentes", tone: "bg-primary/35" },
    { label: "Tokens", tone: "bg-primary/70" },
  ];
  return (
    <div className="flex flex-col items-center [perspective:900px]">
      {layers.map((layer, index) => (
        <div
          key={layer.label}
          className={cn("relative flex h-16 w-56 items-center justify-center rounded-2xl border border-primary/50 text-sm font-semibold text-text-primary [transform:rotateX(58deg)_rotateZ(-38deg)]", layer.tone)}
          style={{ marginTop: index === 0 ? 0 : -18, zIndex: index }}
        >
          {layer.label}
        </div>
      ))}
    </div>
  );
}

export function VahoVolume() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Tilt maxDegrees={8}>
        <GlowCard className="flex h-80 flex-col items-center justify-center bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.2),transparent_65%)] pb-8">
          <VolumeV size={150} />
          <p className="absolute inset-x-0 bottom-4 text-center text-sm text-text-muted">Mueve el puntero encima</p>
        </GlowCard>
      </Tilt>
      <GlowCard className="flex h-80 flex-col items-center justify-center gap-6 p-6">
        <StackV />
        <p className="max-w-xs text-center text-sm text-text-secondary">Lo que la V cuenta, en capas: abajo lo firme, arriba lo que llega a la pantalla.</p>
      </GlowCard>
      <p className="text-sm text-text-secondary md:col-span-2">El volumen es para portadas, presentaciones y piezas grandes. El logo de todos los días es plano: a 32 px el volumen se convierte en ruido.</p>
    </div>
  );
}

/* ── Composiciones ──────────────────────────────────────────────────────────────────── */

const LOCKUPS = [
  { title: "Horizontal", note: "La forma principal: cabeceras y el panel de la doc.", node: <VahoLogo variant="wordmark" height={48} /> },
  {
    title: "Vertical",
    note: "Para cuadros: portadas cuadradas, pegatinas, pantallas de carga.",
    node: (
      <span className="flex flex-col items-center gap-2">
        <VahoLogo height={64} />
        <span className="font-heading text-3xl font-semibold lowercase leading-none tracking-tight text-text-primary">vaho</span>
      </span>
    ),
  },
  { title: "Con línea", note: "La versión con lo que es: en la doc y en el repositorio.", node: <VahoLogo variant="wordmark" height={36} tagline="Sistema de diseño · v0.1" /> },
  {
    title: "Con la empresa",
    note: "Cuando hay que decir de quién es: la relación va en texto, debajo.",
    node: (
      <span className="flex flex-col items-start gap-2">
        <VahoLogo variant="wordmark" height={40} />
        <span className="text-xs text-text-muted">El sistema de diseño de Barberlytics</span>
      </span>
    ),
  },
];

export function VahoLockups() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {LOCKUPS.map((lockup) => (
        <GlowCard key={lockup.title} className="flex flex-col">
          <div className="flex h-44 items-center justify-center p-6">{lockup.node}</div>
          <div className="border-t border-border/60 p-4">
            <p className="font-semibold text-text-primary">{lockup.title}</p>
            <p className="text-sm text-text-secondary">{lockup.note}</p>
          </div>
        </GlowCard>
      ))}
    </div>
  );
}

/* ── Aplicaciones ───────────────────────────────────────────────────────────────────── */

export function VahoApplications() {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <GlowCard className="flex flex-col gap-4 p-5">
        <p className={LABEL}>Pestaña del navegador</p>
        <div className="flex items-center gap-2 rounded-t-xl border border-b-0 border-border/60 bg-surface-subtle px-3 py-2">
          <VahoLogo height={16} />
          <span className="truncate text-xs text-text-primary">Vaho — Sistema de diseño</span>
          <ThemaIcon name="close" size="xs" className="ml-auto text-text-muted" />
        </div>
        <p className={LABEL}>Panel de la doc</p>
        <div className="rounded-2xl border border-border/60 bg-background p-4">
          <VahoLogo variant="wordmark" height={34} tagline="Sistema de diseño · v0.1" />
        </div>
      </GlowCard>
      <GlowCard className="flex flex-col gap-4 p-5">
        <p className={LABEL}>Icono de app</p>
        <div className="flex flex-1 flex-wrap items-center justify-center gap-4">
          <span className="flex size-20 shrink-0 items-center justify-center rounded-[22px] bg-primary shadow-card"><VahoLogo height={50} tone="inverse" /></span>
          <span className="flex size-20 shrink-0 items-center justify-center rounded-[22px] border border-border/60 bg-background shadow-card"><VahoLogo height={50} /></span>
          <span className="flex size-20 shrink-0 items-center justify-center rounded-[22px] border border-border/60 bg-card shadow-card"><VahoLogo height={50} /></span>
        </div>
      </GlowCard>
      <GlowCard className="relative isolate flex min-h-[220px] flex-col justify-end gap-2 overflow-hidden p-8 xl:col-span-2">
        <Vapor shape="side" className="absolute inset-0 -z-10" />
        <p className={LABEL}>Portada de presentación</p>
        <VahoLogo variant="wordmark" height={56} />
        <p className="max-w-md text-text-secondary">Novedades del sistema · diciembre 2026</p>
      </GlowCard>
    </div>
  );
}

/* ── Implementación ─────────────────────────────────────────────────────────────────── */

const USAGE = `import { VahoLogo } from "@/docs/components/VahoLogo";

// Isotipo: solo la V
<VahoLogo height={32} title="Vaho" />

// Logotipo con la línea, entrando una vez
<VahoLogo variant="wordmark" height={34} animated tagline="Sistema de diseño · v0.1" />

// Sobre el primario, o en una sola tinta
<VahoLogo variant="wordmark" tone="inverse" />
<VahoLogo tone="mono" />`;

const PROPS = [
  { name: "variant", type: '"mark" | "wordmark"', note: "Solo la V o la V con «vaho»." },
  { name: "tone", type: '"brand" | "mono" | "inverse"', note: "Degradado del tema, una tinta o sobre el primario." },
  { name: "height", type: "number", note: "Alto del isotipo en px; la palabra se ajusta." },
  { name: "animated", type: "boolean", note: "La entrada de una vez." },
  { name: "tagline", type: "string", note: "La línea bajo la palabra." },
  { name: "title", type: "string", note: "Nombre accesible. Sin él, decorativo." },
];

export function VahoCode() {
  return (
    <div className="flex flex-col gap-4">
      <CodeBlock code={USAGE} />
      <div className="overflow-x-auto rounded-2xl border border-border/60">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-subtle text-text-muted">
            <tr>
              <th className="px-4 py-2 font-semibold">Prop</th>
              <th className="px-4 py-2 font-semibold">Tipo</th>
              <th className="px-4 py-2 font-semibold">Para qué</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {PROPS.map((prop) => (
              <tr key={prop.name}>
                <td className="px-4 py-2 font-mono text-xs text-text-primary">{prop.name}</td>
                <td className="px-4 py-2 font-mono text-xs text-text-muted">{prop.type}</td>
                <td className="px-4 py-2 text-text-secondary">{prop.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-text-secondary">El trazo vive en <code className="font-mono text-xs">src/docs/components/vahoLogoSvg.ts</code>: es la fuente única del componente y de las descargas. Vaho no se usa en <code className="font-mono text-xs">src/features</code> ni en <code className="font-mono text-xs">src/app</code>: ahí va Barberlytics.</p>
    </div>
  );
}

export function VahoDownloads() {
  const palette = useThemePalette();
  const files = [
    { name: "vaho-isotipo.svg", label: "Isotipo a color", note: "Con los colores del tema activo.", svg: () => vahoSvg({ from: palette.brandFrom, via: palette.brandVia, to: palette.brandTo }) },
    { name: "vaho-isotipo-negro.svg", label: "Una tinta, oscura", note: "Para fondos claros e impresión.", svg: () => vahoSvg({ mono: "black" }) },
    { name: "vaho-isotipo-blanco.svg", label: "Una tinta, clara", note: "Para fondos oscuros.", svg: () => vahoSvg({ mono: "white" }) },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {files.map((file) => (
        <GlowCard key={file.name} className="flex flex-col gap-3 p-5">
          <p className="font-semibold text-text-primary">{file.label}</p>
          <p className="text-sm text-text-secondary">{file.note}</p>
          <Button variant="outline" size="sm" className="mt-auto self-start" onClick={() => saveBlob(new Blob([file.svg()], { type: "image/svg+xml" }), file.name)}>
            <ThemaIcon name="download" size="sm" />
            {file.name}
          </Button>
        </GlowCard>
      ))}
    </div>
  );
}
