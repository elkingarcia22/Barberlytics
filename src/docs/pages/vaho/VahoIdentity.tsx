import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Vapor } from "@/components/atmosphere";
import { Heading, Text } from "@/components/typography";
import { useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { VahoLogo } from "../../components/VahoLogo";
import { VAHO_PATH, VAHO_STROKE } from "../../components/vahoLogoSvg";
import { GlowCard } from "../dos/DosBits";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { useThemePalette } from "../dos/useThemePalette";

/**
 * La identidad de Vaho: concepto, logo, tipografía y color. Cada sección es un componente que
 * la página monta en su grupo; todo sale de los tokens del tema, así que se repinta con él.
 */

const LABEL = "text-xs font-semibold uppercase tracking-wide text-text-muted";

/* ── Concepto ───────────────────────────────────────────────────────────────────────── */

export function VahoHero() {
  const [take, setTake] = React.useState(0);
  return (
    <div className="relative isolate flex min-h-[360px] flex-col items-center justify-center gap-6 overflow-hidden rounded-3xl border border-border/60 p-10 text-center">
      <Vapor shape="full" veil="soft" className="absolute inset-0 -z-10" />
      <VahoLogo key={take} variant="wordmark" height={88} animated title="Vaho" />
      <p className="max-w-xl text-lg text-text-secondary">
        El sistema de diseño de Barberlytics: los tokens, los componentes, los patrones y esta doc. Lo que se construye con él sube a la pantalla como el vaho al espejo.
      </p>
      <Button variant="outline" size="sm" onClick={() => setTake((value) => value + 1)}>
        <ThemaIcon name="refresh" size="sm" />
        Ver la entrada otra vez
      </Button>
    </div>
  );
}

export function VahoName() {
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center">
      <GlowCard className="p-8">
        <p className="font-heading text-5xl font-semibold lowercase tracking-tight text-text-primary">vaho</p>
        <p className="mt-2 font-mono text-sm text-text-muted">/ˈba.o/ · sustantivo</p>
        <p className="mt-4 text-text-secondary">Vapor tenue que despide un cuerpo tibio y empaña el vidrio.</p>
      </GlowCard>
      <div className="space-y-4 text-text-secondary">
        <p>En la barbería aparece con la toalla caliente: el espejo se empaña justo cuando te están cuidando. Es el momento de la casa, el que no se ve en otro sitio.</p>
        <p>Un sistema de diseño hace lo mismo: no se nota, pero está en cada pantalla. Cuatro letras, se dice igual en español y en inglés y no lo usa nadie más.</p>
      </div>
    </div>
  );
}

const PERSONALITY = {
  es: [
    { title: "Cálido", body: "Como la toalla caliente: cuida, no impresiona." },
    { title: "Preciso", body: "Un trazo, un grosor, una regla. Nada a mano." },
    { title: "Ligero", body: "Se nota poco: deja que la pantalla hable." },
    { title: "De la casa", body: "Sale de la barbería, no de una plantilla." },
  ],
  no: [
    { title: "Frío", body: "No es una herramienta técnica sin gente detrás." },
    { title: "Recargado", body: "Nada de humo por todas partes ni brillos de adorno." },
    { title: "Genérico", body: "No es «otro shadcn»: tiene su vaho." },
    { title: "Ruidoso", body: "No se anima en bucle ni pide atención." },
  ],
} as const;

export function VahoPersonality() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(["es", "no"] as const).map((side) => (
        <GlowCard key={side} className="p-6">
          <p className={cn("mb-4 flex items-center gap-2 font-semibold", side === "es" ? "text-success" : "text-destructive")}>
            <ThemaIcon name={side === "es" ? "check" : "close"} size="sm" />
            {side === "es" ? "Vaho es" : "Vaho no es"}
          </p>
          <ul className="space-y-3">
            {PERSONALITY[side].map((item) => (
              <li key={item.title}>
                <p className="font-semibold text-text-primary">{item.title}</p>
                <p className="text-sm text-text-secondary">{item.body}</p>
              </li>
            ))}
          </ul>
        </GlowCard>
      ))}
    </div>
  );
}

export function VahoTwoBrands() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <GlowCard className="flex flex-col gap-5 p-6">
          <p className={LABEL}>La empresa · el producto</p>
          <span className="text-text-primary">
            <BarberlyticsLogo height={36} />
          </span>
          <p className="text-sm text-text-secondary">Lo que ven barberos y clientes. Va en la app, la reserva en línea, el kiosco, los correos y los SMS. Cada barbería puede poner su isologo encima.</p>
          <a href="#/foundations/brand" className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            Ver la marca Barberlytics <ThemaIcon name="arrowRight" size="xs" />
          </a>
        </GlowCard>
        <GlowCard className="flex flex-col gap-5 p-6">
          <p className={LABEL}>El sistema de diseño</p>
          <VahoLogo variant="wordmark" height={36} />
          <p className="text-sm text-text-secondary">Lo que ven quienes diseñan y programan. Va en esta doc, el repositorio, el catálogo para IA y las herramientas internas. Nunca en una pantalla del producto.</p>
        </GlowCard>
      </div>
      <p className="rounded-2xl bg-surface-subtle p-4 text-sm text-text-secondary">
        <span className="font-semibold text-text-primary">Nunca se juntan en una pieza.</span> Una pantalla del producto lleva Barberlytics; una página de la doc lleva Vaho. Si hace falta nombrar las dos, se dice «Vaho, el sistema de diseño de Barberlytics».
      </p>
    </div>
  );
}

/* ── Logo ───────────────────────────────────────────────────────────────────────────── */

const PARTS = [
  { n: "01", title: "El vértice", body: "Abajo, firme y en el tono más hondo: la base del sistema, los tokens." },
  { n: "02", title: "Los brazos", body: "Suben rectos: los componentes y los patrones que se construyen encima." },
  { n: "03", title: "Las volutas", body: "Se rizan y se apagan: el vaho, lo que llega a la pantalla." },
];

export function VahoMarkHero() {
  const [take, setTake] = React.useState(0);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
      <GlowCard className="flex min-h-[340px] flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.2),transparent_65%)] p-8">
        <VahoLogo key={take} height={190} animated title="Isotipo de Vaho" />
        <Button variant="ghost" size="sm" onClick={() => setTake((value) => value + 1)}>
          <ThemaIcon name="refresh" size="sm" />
          Repetir la entrada
        </Button>
      </GlowCard>
      <div className="space-y-5">
        {PARTS.map((part) => (
          <div key={part.n} className="flex gap-4">
            <span className="font-mono text-xs text-primary">{part.n}</span>
            <div>
              <p className="font-semibold text-text-primary">{part.title}</p>
              <p className="text-sm text-text-secondary">{part.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function VahoConstruction() {
  const lines = Array.from({ length: 9 }, (_, index) => index * 8);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
      <GlowCard className="flex items-center justify-center p-8">
        <svg viewBox="-6 -6 76 76" width={300} height={300} className="max-w-full overflow-visible" aria-label="Construcción del isotipo sobre una retícula de 8">
          <g stroke="hsl(var(--primary) / 0.25)" strokeWidth="0.25">
            {lines.map((value) => (
              <React.Fragment key={value}>
                <line x1={value} y1="0" x2={value} y2="64" />
                <line x1="0" y1={value} x2="64" y2={value} />
              </React.Fragment>
            ))}
          </g>
          <path d={VAHO_PATH} fill="none" stroke="hsl(var(--primary) / 0.18)" strokeWidth={VAHO_STROKE} strokeLinecap="round" strokeLinejoin="round" />
          <path d={VAHO_PATH} fill="none" stroke="hsl(var(--primary))" strokeWidth="0.5" strokeDasharray="1.4 1.2" />
          <g fill="hsl(var(--primary))">
            {[[32, 53], [15, 20], [49, 20], [15, 6], [49, 6]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" />
            ))}
          </g>
          <g fill="hsl(var(--text-muted, var(--muted-foreground)))" fontSize="3" fontFamily="ui-monospace, monospace">
            <text x="35" y="58">vértice 32 · 53</text>
            <text x="51" y="22">brazo</text>
            <text x="51" y="8">voluta</text>
          </g>
        </svg>
      </GlowCard>
      <ul className="space-y-4 text-sm text-text-secondary">
        <li><span className="font-semibold text-text-primary">Lienzo de 64 × 64</span> sobre una retícula de 8: los brazos nacen en el vértice (32, 53) y llegan a x 15 y 49.</li>
        <li><span className="font-semibold text-text-primary">Un solo trazo de 6,5</span> (una décima del lienzo), con puntas y uniones redondas.</li>
        <li><span className="font-semibold text-text-primary">Las volutas</span> son una S corta de 14 de alto que empieza en y 20: no más, o deja de leerse como V.</li>
        <li><span className="font-semibold text-text-primary">El degradado</span> va de abajo arriba: vértice en el tono hondo, volutas en el claro hasta desaparecer.</li>
      </ul>
    </div>
  );
}

const VERSIONS = [
  { title: "Isotipo", note: "Cuadros pequeños: favicon, rail plegado, avatar.", node: <VahoLogo height={64} />, stage: "bg-card" },
  { title: "Logotipo", note: "La forma completa: cabecera de la doc, portadas.", node: <VahoLogo variant="wordmark" height={44} />, stage: "bg-card" },
  { title: "Una tinta", note: "Cuando el degradado no se puede: impresión, sellos.", node: <span className="text-text-primary"><VahoLogo variant="wordmark" tone="mono" height={44} /></span>, stage: "bg-card" },
  { title: "Sobre el primario", note: "En el color de texto del botón primario.", node: <VahoLogo variant="wordmark" tone="inverse" height={44} />, stage: "bg-primary" },
];

export function VahoVersions() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {VERSIONS.map((version) => (
        <GlowCard key={version.title} className="flex flex-col">
          <div className={cn("flex h-40 items-center justify-center", version.stage)}>{version.node}</div>
          <div className="border-t border-border/60 p-4">
            <p className="font-semibold text-text-primary">{version.title}</p>
            <p className="text-sm text-text-secondary">{version.note}</p>
          </div>
        </GlowCard>
      ))}
    </div>
  );
}

export function VahoSizing() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <GlowCard className="flex flex-col gap-4 p-6">
        <p className={LABEL}>Tamaño mínimo</p>
        <div className="flex items-end gap-6">
          {[64, 32, 24, 16].map((size) => (
            <span key={size} className="flex flex-col items-center gap-2">
              <VahoLogo height={size} />
              <span className="font-mono text-xs text-text-muted">{size}</span>
            </span>
          ))}
        </div>
        <p className="text-sm text-text-secondary">El isotipo aguanta hasta 16 px. El logotipo, con la palabra, no baja de 24 px de alto.</p>
      </GlowCard>
      <GlowCard className="flex flex-col gap-4 p-6">
        <p className={LABEL}>Aire</p>
        <div className="flex flex-1 items-center justify-center py-6">
          <span className="relative outline-dashed outline-1 outline-offset-[18px] outline-primary/60">
            <VahoLogo variant="wordmark" height={40} />
          </span>
        </div>
        <p className="text-sm text-text-secondary">Alrededor, libre, media altura del isotipo por cada lado. Ni texto, ni bordes, ni otro logo dentro.</p>
      </GlowCard>
    </div>
  );
}

const RULES: readonly DosCase[] = [
  {
    title: "No se deforma",
    bad: { node: <span className="inline-block scale-x-150"><VahoLogo height={56} /></span>, note: "Estirado para llenar un hueco: la V deja de ser V." },
    good: { node: <VahoLogo height={56} />, note: "Siempre en su proporción; si sobra sitio, sobra aire." },
  },
  {
    title: "Contraste sobre color",
    bad: { node: <span className="flex size-24 items-center justify-center rounded-3xl bg-primary"><VahoLogo height={56} /></span>, note: "El degradado sobre el primario se pierde." },
    good: { node: <span className="flex size-24 items-center justify-center rounded-3xl bg-primary"><VahoLogo height={56} tone="inverse" /></span>, note: "Sobre el primario va en su color de texto." },
  },
  {
    title: "Una marca por pieza",
    bad: { node: <span className="flex items-center gap-3 text-text-primary"><BarberlyticsLogo height={24} /><span className="text-text-muted">×</span><VahoLogo variant="wordmark" height={26} /></span>, note: "Las dos juntas como si fueran un logo." },
    good: { node: <VahoLogo variant="wordmark" height={30} tagline="Sistema de diseño de Barberlytics" />, note: "Vaho solo; la relación se dice con palabras." },
  },
  {
    title: "La palabra, en minúsculas",
    bad: { node: <span className="font-heading text-4xl font-semibold uppercase tracking-widest text-text-primary">Vaho</span>, note: "En mayúsculas y espaciada grita; no es el tono." },
    good: { node: <span className="font-heading text-4xl font-semibold lowercase tracking-tight text-text-primary">vaho</span>, note: "Minúsculas, seminegrita y apretada: tranquila." },
  },
];

export function VahoMisuse() {
  return <DosCompare cases={RULES} />;
}

/* ── Tipografía ─────────────────────────────────────────────────────────────────────── */

function useFontFamilies(): { heading: string; body: string } {
  const { tokens } = useTheme();
  return React.useMemo(() => {
    void tokens;
    if (typeof window === "undefined") return { heading: "", body: "" };
    const css = getComputedStyle(document.documentElement);
    const first = (name: string) => css.getPropertyValue(name).split(",")[0]?.replace(/["']/g, "").trim() || "—";
    return { heading: first("--font-heading"), body: first("--font-body") };
  }, [tokens]);
}

export function VahoWordType() {
  return (
    <GlowCard className="grid gap-6 p-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center">
      <p className="font-heading text-7xl font-semibold lowercase leading-none tracking-tight text-text-primary sm:text-8xl">vaho</p>
      <ul className="space-y-2 text-sm text-text-secondary">
        <li><span className="font-semibold text-text-primary">Tipografía de títulos</span> del tema (font-heading).</li>
        <li><span className="font-semibold text-text-primary">Seminegrita</span> (600), nunca negrita.</li>
        <li><span className="font-semibold text-text-primary">Minúsculas</span> siempre, también al inicio de frase en la marca.</li>
        <li><span className="font-semibold text-text-primary">Interletra apretada</span> (tracking-tight); la palabra mide 0,78 del isotipo.</li>
      </ul>
    </GlowCard>
  );
}

export function VahoTypePair() {
  const fonts = useFontFamilies();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <GlowCard className="flex flex-col gap-3 p-6">
        <p className={LABEL}>Títulos · {fonts.heading}</p>
        <p className="font-heading text-6xl font-semibold text-text-primary">Aa</p>
        <Heading level={3}>El espejo se empaña con la toalla</Heading>
        <Text tone="muted">Para la marca, los títulos de la doc y las portadas.</Text>
      </GlowCard>
      <GlowCard className="flex flex-col gap-3 p-6">
        <p className={LABEL}>Texto · {fonts.body}</p>
        <p className="font-body text-6xl font-medium text-text-primary">Aa</p>
        <Text>Las fichas, las reglas y el código se leen en la tipografía de texto, sin adornos.</Text>
        <Text tone="muted">Las dos las pone el tema: si cambia el tema, cambian aquí.</Text>
      </GlowCard>
    </div>
  );
}

/* ── Color ──────────────────────────────────────────────────────────────────────────── */

export function VahoGradient() {
  const palette = useThemePalette();
  const stops = [
    { name: "Vértice", token: "--color-brand-gradient-to", value: palette.brandTo, note: "Lo firme: la base." },
    { name: "Brazo", token: "--color-brand-gradient-via", value: palette.brandVia, note: "Lo que se construye." },
    { name: "Voluta", token: "--color-brand-gradient-from", value: palette.brandFrom, note: "Lo que se ve, y se apaga." },
  ];
  return (
    <div className="flex flex-col gap-4">
      <div className="h-20 rounded-3xl" style={{ background: "linear-gradient(90deg, var(--color-brand-gradient-to), var(--color-brand-gradient-via) 45%, var(--color-brand-gradient-from) 80%, transparent)" }} />
      <div className="grid gap-4 sm:grid-cols-3">
        {stops.map((stop) => (
          <GlowCard key={stop.token} className="flex flex-col">
            <div className="h-24" style={{ background: `var(${stop.token})` }} />
            <div className="border-t border-border/60 p-4">
              <p className="font-semibold text-text-primary">{stop.name}</p>
              <p className="font-mono text-xs text-text-muted">{stop.token}</p>
              <p className="font-mono text-xs text-text-muted">{stop.value}</p>
              <p className="mt-2 text-sm text-text-secondary">{stop.note}</p>
            </div>
          </GlowCard>
        ))}
      </div>
    </div>
  );
}

export function VahoBackgrounds() {
  const tiles = [
    { name: "Fondo de la app", stage: "bg-background", node: <VahoLogo variant="wordmark" height={36} /> },
    { name: "Tarjeta", stage: "bg-card", node: <VahoLogo variant="wordmark" height={36} /> },
    { name: "Superficie inversa", stage: "bg-surface-inverse", node: <VahoLogo height={52} /> },
    { name: "Primario", stage: "bg-primary", node: <VahoLogo variant="wordmark" tone="inverse" height={36} /> },
  ];
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.name} className="overflow-hidden rounded-3xl border border-border/60">
            <div className={cn("flex h-32 items-center justify-center", tile.stage)}>{tile.node}</div>
            <p className="border-t border-border/60 bg-card px-4 py-3 text-sm font-semibold text-text-primary">{tile.name}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-text-secondary">El color de Vaho es el degradado de marca del tema: cambia el tema en la cabecera y la marca cambia con él. No tiene un color fijo propio, a propósito: el sistema se pinta con lo que elija cada barbería.</p>
    </div>
  );
}
