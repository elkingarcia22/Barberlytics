import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { themeToCss, THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { CodeBlock } from "../components/CodeBlock";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { CustomLab, DerivationLab, ForcedLab, ShapeLab } from "./themes/ThemeLab";
import { ThemeStudio, ThemeWall } from "./themes/ThemeStudio";
import { swatchOf } from "./themes/themeScope";

/* ── Código ────────────────────────────────────────────────────────────────────────────── */

const USAGE_CODE = `import { ThemeProvider, ThemeSelector, useTheme } from "@/themes";

function App() {
  return (
    <ThemeProvider>
      <Header>
        <ThemeSelector />   {/* color + radio + modo */}
      </Header>
      <Screen />
    </ThemeProvider>
  );
}

function Screen() {
  const { preset, setPreset, resolvedMode, radius } = useTheme();
  return <button onClick={() => setPreset("emerald")}>Tema: {preset.name}</button>;
}`;

const PRESET_CODE = `// src/themes/presets.ts
{
  id: "coral",
  name: "Coral",
  description: "Cálido, para campañas internas.",
  primary: { light: "#F43F5E", dark: "#FB7185" },
  neutral: "gray",       // "tinted" tiñe los neutros con el matiz del primario
  fonts: { body: "satoshi", heading: "fraunces" },   // opcional
  ai: { start: "#F43F5E", end: "#F59E0B" },           // opcional
  tier: "premium",       // opcional: activa los acabados de themes/premium.css
  depth: "deep",         // opcional: modo oscuro al carbón, bordes hairline
}`;

const FORCED_CODE = `import { useForcedAppearance } from "@/themes";

// La reserva se ve como la configuró la barbería; al desmontar, se suelta.
useForcedAppearance({ preset: "crimson", mode: "light" });`;

const FACTS: readonly {
  icon: IconName;
  title: string;
  body: React.ReactNode;
}[] = [
  {
    icon: "lock",
    title: "Se guarda en el navegador",
    body: (
      <>
        La preferencia vive en <code className="font-mono">localStorage["thema-theme"]</code>, no en la barbería.
      </>
    ),
  },
  {
    icon: "sun",
    title: "Modo Sistema",
    body: (
      <>
        Sigue a <code className="font-mono">prefers-color-scheme</code> y cambia solo con el sistema operativo.
      </>
    ),
  },
  {
    icon: "code",
    title: "Variables en <html>",
    body: "El provider escribe los tokens como estilos inline en <html>: ganan a tokens.css y globals.css.",
  },
  {
    icon: "book",
    title: "Letra a demanda",
    body: (
      <>
        Un preset sugiere su letra con <code className="font-mono">fonts</code>; las de Google se cargan solo al elegirlas.
      </>
    ),
  },
  {
    icon: "sparkles",
    title: "Gradiente de IA",
    body: (
      <>
        Se deriva del primario; un preset puede fijar el suyo con <code className="font-mono">ai</code>.
      </>
    ),
  },
  {
    icon: "layers",
    title: "Premium",
    body: (
      <>
        <code className="font-mono">tier: "premium"</code> enciende premium.css (filo de luz, barniz) y <code className="font-mono">depth: "deep"</code> hunde
        el oscuro al carbón.
      </>
    ),
  },
];

function Facts() {
  return (
    <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 2xl:grid-cols-3">
      {FACTS.map((fact) => (
        <li key={fact.title} className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-text-secondary">
            <ThemaIcon name={fact.icon} className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-text-primary">{fact.title}</span>
            <span className="mt-0.5 block text-[13px] leading-relaxed text-text-secondary">{fact.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function ExportCss() {
  const { preset, radius, density, font, headingFont } = useTheme();
  const css = React.useMemo(() => themeToCss(preset, radius, { body: font, heading: headingFont }, density), [preset, radius, density, font, headingFont]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm text-text-secondary">
          <ThemeSwatch preset={preset} className="size-4" />
          <span>
            Tema activo: <strong className="text-text-primary">{preset.name}</strong> · <code className="font-mono">:root</code> claro y{" "}
            <code className="font-mono">.dark</code> oscuro
          </span>
        </p>
        <CopyAction text={css} label="Copiar CSS" />
      </div>
      <CodeBlock code={css} language="css" className="max-h-[380px] overflow-y-auto" />
    </div>
  );
}

function LiveTokens() {
  const { tokens, resolvedMode } = useTheme();
  const [query, setQuery] = React.useState("");
  const entries = Object.entries(tokens).filter(([name]) => name.includes(query.trim().toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filtrar: brand, surface, radius…"
          aria-label="Filtrar tokens"
          className="max-w-xs"
        />
        <span className="text-xs text-text-muted">
          {entries.length} tokens · modo {resolvedMode === "dark" ? "oscuro" : "claro"}
        </span>
        {query && (
          <Button size="sm" variant="ghost" onClick={() => setQuery("")}>
            Limpiar
          </Button>
        )}
      </div>
      <ul className="grid max-h-[420px] gap-1.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
        {entries.map(([name, value]) => {
          const swatch = swatchOf(value);
          return (
            <li key={name} className="flex items-center gap-2.5 rounded-xl border border-border/50 bg-surface px-2.5 py-2">
              {swatch ? (
                <span className="size-6 shrink-0 rounded-md border border-border/60" style={{ background: swatch }} />
              ) : (
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-border/60 text-[9px] font-semibold text-text-muted">
                  px
                </span>
              )}
              <span className="min-w-0">
                <span className="block truncate font-mono text-[11px] font-semibold text-text-primary">{name}</span>
                <span className="block truncate font-mono text-[10.5px] text-text-muted">{value}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ── Qué hacer y qué no ────────────────────────────────────────────────────────────────── */

const RULES: DosCase[] = [
  {
    title: "Colores del tema, nunca hex",
    bad: {
      node: <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">bg-[#8A6420]</code>,
      note: "Es el oro de Premium escrito a mano: en Esmeralda o en oscuro sigue siendo oro.",
    },
    good: {
      node: <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">bg-primary</code>,
      note: "Sigue al tema y al modo sin tocar nada.",
    },
  },
  {
    title: "El estado no es el primario",
    bad: {
      node: <span className="rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-primary">Pagada</span>,
      note: "En Rojo, una cita pagada se lee como un error.",
    },
    good: {
      node: <span className="rounded-full bg-success/15 px-3 py-1 text-sm font-semibold text-success">Pagada</span>,
      note: "Positivo, negativo, aviso e info son iguales en todos los temas.",
    },
  },
  {
    title: "Forzar sin pisar la preferencia",
    bad: {
      node: <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">setPreset("crimson")</code>,
      note: "Guarda el tema de la barbería en el navegador de quien mira: al volver a la app sigue en Rojo.",
    },
    good: {
      node: (
        <code className="rounded-lg bg-surface-subtle px-3 py-2 font-mono text-sm text-text-primary">useForcedAppearance(&#123; preset: "crimson" &#125;)</code>
      ),
      note: "Se aplica mientras la pantalla está montada y se suelta al salir.",
    },
  },
];

/* ── La página ─────────────────────────────────────────────────────────────────────────── */

const GROUPS: DosGroup[] = [
  {
    id: "catalogo",
    label: "Catálogo",
    sections: [
      {
        id: "estudio",
        title: "Elige un tema",
        lead: "Toca un color y mira el tema armarse por capas sobre la tarjeta de un barbero. Solo afecta a la vista previa.",
        content: <ThemeStudio />,
      },
      {
        id: "todos",
        title: "Todos a la vez",
        lead: "La misma tarjeta en los diez temas y en «Personalizado». Pasa por una para verla en el otro modo.",
        content: <ThemeWall />,
      },
    ],
  },
  {
    id: "como-funciona",
    label: "Cómo funciona",
    sections: [
      {
        id: "derivacion",
        title: "De un color a un tema",
        lead: "Un tema es un primario por modo, una decisión sobre los neutros y una letra. Lo demás se deriva.",
        content: <DerivationLab />,
      },
      {
        id: "forma",
        title: "Radio y densidad",
        lead: "Recto ×0, suave ×0,6, normal ×1, amplio ×1,45 sobre los siete radios; la densidad escala la unidad de 4 px.",
        content: <ShapeLab />,
      },
      {
        id: "personalizado",
        title: "Personalizado",
        lead: "La barbería trae dos colores, a mano o desde su logo. El primario se ajusta en cada modo hasta contrastar 4,5:1.",
        content: <CustomLab />,
      },
      {
        id: "forzada",
        title: "Una pantalla que fuerza su apariencia",
        lead: "La reserva en línea se ve como la dejó la barbería, sin tocar lo que eligió quien mira.",
        content: <ForcedLab />,
      },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [
      {
        id: "haz-y-evita",
        title: "Haz y evita",
        content: <DosCompare cases={RULES} />,
      },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      {
        id: "uso",
        title: "Montarlo",
        lead: "Un provider arriba, el selector en la cabecera y useTheme donde haga falta. Un tema nuevo es una entrada en presets.ts.",
        content: (
          <div className="grid gap-4 lg:grid-cols-2">
            <CodeBlock code={USAGE_CODE} />
            <div className="space-y-4">
              <CodeBlock code={PRESET_CODE} />
              <CodeBlock code={FORCED_CODE} />
            </div>
          </div>
        ),
      },
      { id: "detalles", title: "Lo que conviene saber", content: <Facts /> },
      {
        id: "exportar",
        title: "Exportar el tema activo",
        lead: "El mismo bloque que copia el estudio. Pégalo después de tokens.css en cualquier proyecto con estos componentes.",
        content: <ExportCss />,
      },
      {
        id: "tokens",
        title: "Tokens en vivo",
        lead: "Lo que el provider está aplicando ahora mismo al documento.",
        content: <LiveTokens />,
      },
    ],
  },
];

export function ThemesPage() {
  const { preset, resolvedMode } = useTheme();
  return (
    <DosDocLayout
      title="Temas"
      lead="Un primario por modo y una decisión sobre los neutros: el resto del tema se deriva solo."
      chips={
        <>
          <DosChip icon={<ThemeSwatch preset={preset} className="size-3.5" />}>En uso: {preset.name}</DosChip>
          <DosChip>{THEME_PRESETS.length} temas + Personalizado</DosChip>
          <DosChip icon={<ThemaIcon name={resolvedMode === "dark" ? "moon" : "sun"} className="size-3.5" />}>Claro y oscuro</DosChip>
        </>
      }
      actions={
        <CopyAction
          text="Temas en Vaho: ThemeProvider + useTheme (preset, setPreset, mode, radius, density). Colores solo con tokens (bg-primary, bg-surface, text-text-secondary); los estados (success, destructive, warning, info) no cambian con el tema. Para forzar la apariencia de una pantalla usa useForcedAppearance, nunca setPreset."
          label="Copiar para IA"
        />
      }
      groups={GROUPS}
    />
  );
}
