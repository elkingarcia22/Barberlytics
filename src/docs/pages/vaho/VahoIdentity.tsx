import * as React from "react";
import { ThemaIcon } from "@/icons";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Heading, Text } from "@/components/typography";
import { useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { VahoLogo } from "../../components/VahoLogo";
import { GlowCard } from "../dos/DosBits";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { useThemePalette } from "../dos/useThemePalette";

/**
 * La identidad de Vaho: concepto, logo, tipografía y color. Cada sección es un componente que
 * la página monta en su grupo; todo sale de los tokens del tema, así que se repinta con él.
 */

const LABEL = "text-xs font-semibold uppercase tracking-wide text-text-muted";

/* ── Concepto ───────────────────────────────────────────────────────────────────────── */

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
        <p>Un sistema de diseño hace lo mismo: no se nota, pero está en cada pantalla. Son cuatro letras, es una palabra nuestra y se dice de un golpe.</p>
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
