import * as React from "react";
import { ThemaIcon } from "@/icons";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Button } from "@/components/ui/button";
import { ThemaLogo } from "@/components/ui/ThemaLogo";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { AnatomyPin, MOLDE_HISTORY } from "./selectionVisuals2";

/**
 * Los bloques visuales de los logos (BarberlyticsLogo y ThemaLogo). Salieron de
 * `brandVisuals.tsx` cuando ese archivo pasó de 800 líneas.
 */

const ACTION_CARD = "w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";

/* ── BarberlyticsLogo ───────────────────────────────────────────────────────────────────── */

function LogoSurface({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-center rounded-xl border border-border/60 bg-surface px-5 py-4 text-text-primary", className)}>{children}</div>;
}

function NavChrome({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-center rounded-xl bg-surface-nav px-5 py-4 text-nav-foreground", className)}>{children}</div>;
}

type LogoPlace = "login" | "rail" | "receipt";

const LOGO_PLACES: { id: LogoPlace; label: string }[] = [
  { id: "login", label: "Entrada" },
  { id: "rail", label: "Rail" },
  { id: "receipt", label: "Recibo" },
];

function LogoInPlace() {
  const [place, setPlace] = React.useState<LogoPlace>("login");
  return (
    <div className={cn(ACTION_CARD, "flex flex-col gap-3")}>
      <div className="flex gap-1" role="tablist" aria-label="Dónde va el logo">
        {LOGO_PLACES.map((item) => (
          <Button key={item.id} role="tab" aria-selected={place === item.id} size="xs" variant={place === item.id ? "secondary" : "ghost"} onClick={() => setPlace(item.id)}>
            {item.label}
          </Button>
        ))}
      </div>
      <div key={place} className="dos-rise">
        {place === "login" && (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-border/60 bg-surface p-6 text-text-primary">
            <BarberlyticsLogo height={32} />
            <p className="text-sm text-text-secondary">Entra con tu celular</p>
            <div className="h-9 w-full max-w-[220px] rounded-md border border-border/60 bg-muted" />
          </div>
        )}
        {place === "rail" && (
          <div className="flex gap-3">
            <NavChrome className="flex-col gap-4 px-3 py-4">
              <BarberlyticsLogo variant="mark" height={20} />
              {(["calendar", "users", "cashRegister"] as const).map((icon) => (
                <ThemaIcon key={icon} name={icon} className="size-4 opacity-70" />
              ))}
            </NavChrome>
            <div className="flex-1 rounded-2xl border border-dashed border-border/60" />
          </div>
        )}
        {place === "receipt" && (
          <div className="flex flex-col gap-2 rounded-2xl border border-border/60 bg-surface p-6 text-text-primary">
            <BarberlyticsLogo gradient="mono" height={18} className="text-text-muted" />
            <p className="mt-2 text-sm font-semibold">Recibo · Corte y barba</p>
            <p className="text-xs tabular-nums text-text-secondary">$45.000 · Tarjeta · 16 dic</p>
          </div>
        )}
      </div>
    </div>
  );
}

const barberlyticsLogoMolde: Pick<DocVisual, "anatomy" | "checks" | "history"> = {
  anatomy: {
    lead: "Un SVG con nombre propio: la flecha y la palabra, pintadas con el gradiente del tema.",
    render: () => (
      <div className="relative px-4 pt-6 text-text-primary">
        <BarberlyticsLogo height={44} />
        <AnatomyPin n={1} className="left-2 top-0" />
        <AnatomyPin n={2} className="left-[38%] top-0" />
        <AnatomyPin n={3} className="right-6 top-0" />
      </div>
    ),
    marks: [
      "La flecha (el isotipo): sola es variant=\"mark\".",
      "«Barber»: en currentColor, sigue al color del texto que la rodea.",
      "«lytics» y la flecha: el gradiente de marca, de IA o una tinta (gradient).",
    ],
  },
  checks: [
    { id: "name", title: "Se lee «Barberlytics»", detail: "Es role=\"img\" con aria-label; cámbialo con title solo si el contexto lo pide.", code: '<BarberlyticsLogo title="Barberlytics, inicio" />' },
    { id: "height", title: "Solo height", detail: "El ancho sale de la proporción; nada de width ni preserveAspectRatio.", code: "<BarberlyticsLogo height={28} />" },
    { id: "small", title: "Por debajo de 20 px, el isotipo", detail: "El logotipo a 16 px no se lee.", code: '<BarberlyticsLogo variant="mark" height={16} />' },
    { id: "mono", title: "Una tinta donde no cabe gradiente", detail: "Recibos, impresos y cromo oscuro: gradient=\"mono\" con el color del texto.", code: '<BarberlyticsLogo gradient="mono" className="text-text-muted" />' },
    { id: "app", title: "En la app manda la barbería", detail: "Arriba el isologo de la barbería; Barberlytics, discreto en el pie.", code: '<BarberlyticsLogo gradient="mono" height={12} />' },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "23 sep 2026", title: "Nace BarberlyticsLogo", body: "Logotipo e isotipo con el gradiente del tema, de IA o en una tinta." },
  ],
};

export const barberlyticsLogoVisual: DocVisual = {
  ...barberlyticsLogoMolde,
  variants: {
    lead: "Dos formas y tres colores. La forma la dice el espacio; el color, la superficie.",
    items: [
      { id: "barberlytics-logo-wordmark", label: "Logotipo", note: "El nombre completo: entrada, landing, correos.", code: "<BarberlyticsLogo />", render: () => <LogoSurface><BarberlyticsLogo height={28} /></LogoSurface> },
      { id: "barberlytics-logo-mark", label: "Isotipo", note: "La flecha sola: rail, favicon, avatar de la app.", code: '<BarberlyticsLogo variant="mark" />', render: () => <LogoSurface><BarberlyticsLogo variant="mark" height={32} /></LogoSurface> },
      { id: "barberlytics-logo-ai", label: "IA", note: "Solo en superficies de IA, como la entrada de Clipper.", code: '<BarberlyticsLogo gradient="ai" />', render: () => <LogoSurface><BarberlyticsLogo gradient="ai" height={28} /></LogoSurface> },
      { id: "barberlytics-logo-mono", label: "Una tinta", note: "Recibos, impresos y cromo oscuro: sin gradiente.", code: '<BarberlyticsLogo gradient="mono" />', render: () => <NavChrome><BarberlyticsLogo gradient="mono" height={28} /></NavChrome> },
    ],
  },
  sizes: {
    lead: "Cambia solo el alto; el ancho sale de la proporción. Por debajo de 20 px, el isotipo.",
    items: [
      { id: "barberlytics-logo-mark-16", label: "Isotipo 16", code: '<BarberlyticsLogo variant="mark" height={16} />', render: () => <BarberlyticsLogo variant="mark" height={16} className="text-text-primary" /> },
      { id: "barberlytics-logo-word-20", label: "Logotipo 20", code: "<BarberlyticsLogo height={20} />", render: () => <BarberlyticsLogo height={20} className="text-text-primary" /> },
      { id: "barberlytics-logo-word-32", label: "Logotipo 32", code: "<BarberlyticsLogo height={32} />", render: () => <BarberlyticsLogo height={32} className="text-text-primary" /> },
    ],
  },
  inAction: {
    lead: "El mismo logo en tres sitios del producto: completo en la entrada, flecha en el rail, una tinta en el recibo.",
    hint: "Cambia de sitio",
    render: () => <LogoInPlace />,
  },
  rules: [
    {
      title: "No se estira ni se recolorea",
      bad: {
        note: "Con width y un color a mano se deforma y deja de seguir al tema.",
        render: () => <LogoSurface><BarberlyticsLogo height={28} gradient="mono" className="text-info-text" style={{ width: 200, height: 20 }} preserveAspectRatio="none" /></LogoSurface>,
      },
      good: {
        note: "Solo height; el color lo pone el tema activo.",
        render: () => <LogoSurface><BarberlyticsLogo height={28} /></LogoSurface>,
      },
    },
    {
      title: "En la app manda la barbería",
      bad: {
        note: "El logo de Barberlytics en la cabecera compite con el de la barbería del cliente.",
        render: () => (
          <div className="flex w-[260px] items-center gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3 text-text-primary">
            <BarberlyticsLogo height={18} />
            <span className="text-sm font-semibold">El Corte Fino</span>
          </div>
        ),
      },
      good: {
        note: "Arriba el isologo y el nombre de la barbería; Barberlytics, discreto en el pie.",
        render: () => (
          <div className="flex w-[260px] flex-col gap-3 rounded-xl border border-border/60 bg-surface px-4 py-3 text-text-primary">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-muted"><ThemaIcon name="barbershop" className="size-4" /></span>
              <span className="flex flex-col leading-tight"><span className="text-sm font-semibold">El Corte Fino</span><span className="text-xs text-text-muted">Barbería</span></span>
            </div>
            <BarberlyticsLogo gradient="mono" height={12} className="self-end text-text-muted" />
          </div>
        ),
      },
    },
  ],
};

/* ── ThemaLogo ──────────────────────────────────────────────────────────────────────────── */

function DarkSurface({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center justify-center gap-6 rounded-xl bg-surface-nav px-5 py-4", className)}>{children}</div>;
}

function ShellFooter() {
  const [isDark, setIsDark] = React.useState(false);
  return (
    <div className={cn(ACTION_CARD, "flex flex-col gap-3")}>
      <Button size="xs" variant="ghost" className="self-start" onClick={() => setIsDark((value) => !value)}>
        <ThemaIcon name={isDark ? "sun" : "moon"} /> {isDark ? "Ver en claro" : "Ver en oscuro"}
      </Button>
      <div className={cn("overflow-hidden rounded-2xl border border-border/60 bg-surface", isDark && "dark")}>
        <div className="h-24 bg-muted/40" />
        <footer className="flex items-center justify-center gap-2 border-t border-border/60 bg-surface px-4 py-2.5 text-xs text-text-muted">
          <ThemaLogo size={16} color="var(--color-text-muted)" className="hover:scale-100" />
          <span className="font-bold tracking-tight">Thema</span>
          <span className="opacity-50">|</span>
          <span>Términos</span>
          <span>Privacidad</span>
        </footer>
      </div>
    </div>
  );
}

const themaLogoMolde: Pick<DocVisual, "anatomy" | "checks" | "history"> = {
  anatomy: {
    lead: "Tres franjas escalonadas, una sola tinta con tres opacidades: fondo, superficie y acento.",
    render: () => (
      <DarkSurface className="relative px-10 py-6">
        <ThemaLogo size={72} className="hover:scale-100" />
        <AnatomyPin n={1} className="right-3 top-[30%]" />
        <AnatomyPin n={2} className="right-3 top-[46%]" />
        <AnatomyPin n={3} className="right-3 top-[62%]" />
      </DarkSurface>
    ),
    marks: [
      "La franja de arriba, entera: la tinta al 100 %.",
      "La del medio, más corta, al 75 %.",
      "La de abajo, la más corta, al 50 %. Todo sale de color.",
    ],
  },
  checks: [
    { id: "hidden", title: "No se anuncia solo", detail: "El SVG es aria-hidden: al lado tiene que ir el nombre «Thema» o un aria-label en quien lo contiene.", code: '<ThemaLogo /><span>Thema</span>' },
    { id: "contrast", title: "Contraste con el fondo", detail: "Blanco solo sobre oscuro; sobre claro, currentColor.", code: '<ThemaLogo color="currentColor" />' },
    { id: "tokens", title: "Color con tokens", detail: "Pasa una variable del tema, no un hex.", code: 'color="var(--color-text-muted)"' },
    { id: "hover", title: "Quieto en el pie", detail: "Escala al pasar; en firmas y pies quítalo con hover:scale-100.", code: 'className="hover:scale-100"' },
    { id: "air", title: "Aire alrededor", detail: "Al menos la mitad de su tamaño libre a cada lado.", code: 'className="gap-3 p-5"' },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace ThemaLogo", body: "Marca neutra del sistema, monocroma para heredar el color que se le pase." },
  ],
};

export const themaLogoVisual: DocVisual = {
  ...themaLogoMolde,
  variants: {
    lead: "Un isotipo, tres tintas. Blanco sobre oscuro; sobre claro, el color del texto.",
    items: [
      { id: "thema-logo-white", label: "Blanco", note: "El valor por defecto: rail, cabecera y pantallas oscuras.", code: "<ThemaLogo />", render: () => <DarkSurface><ThemaLogo size={32} /></DarkSurface> },
      { id: "thema-logo-current", label: "Del texto", note: 'color="currentColor": hereda el color de quien lo contiene.', code: '<ThemaLogo color="currentColor" />', render: () => <LogoSurface className="text-primary"><ThemaLogo size={32} color="currentColor" /></LogoSurface> },
      { id: "thema-logo-muted", label: "Apagado", note: "En el pie del marco, donde firma sin pedir atención.", code: '<ThemaLogo size={16} color="var(--color-text-muted)" />', render: () => <LogoSurface><ThemaLogo size={32} color="var(--color-text-muted)" /></LogoSurface> },
    ],
  },
  sizes: {
    lead: "size fija el ancho; el alto sale de la proporción 24:25.",
    items: [16, 24, 32, 48].map((size) => ({
      id: `thema-logo-s-${size}`,
      label: `${size} px`,
      code: `<ThemaLogo size={${size}} />`,
      render: () => <DarkSurface className="px-3 py-3"><ThemaLogo size={size} /></DarkSurface>,
    })),
  },
  inAction: {
    lead: "La firma del pie de cada pantalla: pequeño, apagado y sin escalar al pasar. Pruébalo en claro y oscuro.",
    hint: "Cambia el modo",
    render: () => <ShellFooter />,
  },
  rules: [
    {
      title: "Contraste con el fondo",
      bad: {
        note: "Blanco por defecto sobre una superficie clara: desaparece.",
        render: () => <LogoSurface className="w-[200px]"><ThemaLogo size={32} /></LogoSurface>,
      },
      good: {
        note: "Sobre claro, currentColor o un color con contraste.",
        render: () => <LogoSurface className="w-[200px] text-text-primary"><ThemaLogo size={32} color="currentColor" /></LogoSurface>,
      },
    },
    {
      title: "Con aire alrededor",
      bad: {
        note: "Pegado al texto y al borde, no se lee como marca.",
        render: () => (
          <DarkSurface className="w-[200px] gap-0 p-1">
            <ThemaLogo size={24} />
            <span className="text-sm font-semibold text-nav-foreground">Thema</span>
          </DarkSurface>
        ),
      },
      good: {
        note: "Al menos la mitad de su tamaño libre alrededor.",
        render: () => (
          <DarkSurface className="w-[200px] gap-3 p-5">
            <ThemaLogo size={24} />
            <span className="text-sm font-semibold tracking-tight text-nav-foreground">Thema</span>
          </DarkSurface>
        ),
      },
    },
  ],
};
