import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { CodeCard } from "../components/CodeCard";
import { Guidelines } from "../components/EntryVisuals";
import { DosCompare, type DosCase } from "./dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { ExportCss, LiveTokens, PresetProps, ThemePlayground, UseThemeProps } from "./themes/ThemeCode";
import { CustomLab, DerivationLab, ShapeLab } from "./themes/ThemeLab";
import { ThemeStudio, ThemeWall } from "./themes/ThemeStudio";

/* ── Código ────────────────────────────────────────────────────────────────────────────── */

const IMPORT_CODE = `import { ThemeProvider, ThemeSelector, useTheme } from "@/themes";`;

const USAGE_CODE = `function App() {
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

const DOES = [
  "Pinta con tokens (`bg-primary`, `bg-surface`, `text-text-secondary`): siguen al tema y al modo.",
  "Usa `success`, `destructive`, `warning` e `info` para los estados: no cambian con el tema.",
  "Cambia el tema de quien mira con `setPreset`; para una sola pantalla, `useForcedAppearance`.",
  "Revisa cada pantalla en claro y en oscuro, y al menos en dos temas.",
];
const DONTS = [
  "No escribas un hex ni un color de la paleta de Tailwind (`bg-amber-500`).",
  "No uses el primario para decir «pagada» o «error»: en Rojo se lee al revés.",
  "No llames a `setPreset` para vestir una pantalla: cambia la preferencia de la persona.",
  "No fijes radios ni espacios a mano (`rounded-[14px]`, `p-[18px]`): dejan de seguir el radio y la densidad.",
];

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
        lead: "Se escribe un primario por modo. Lo demás sale solo: toca una franja para ver qué es.",
        content: <DerivationLab />,
      },
      {
        id: "forma",
        title: "Radio y densidad",
        lead: "La misma cita con otra esquina y otro aire. El radio redondea; la densidad abre o aprieta el espacio.",
        content: <ShapeLab />,
      },
      {
        id: "personalizado",
        title: "Personalizado",
        lead: "Empieza gris y toma los colores de cada barbería. Elige un par o cambia cada color a mano.",
        content: <CustomLab />,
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
        lead: "Primero el error; enseguida entra cómo se hace.",
        content: <DosCompare cases={RULES} />,
      },
      { id: "mas-reglas", title: "Más reglas", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={DOES} donts={DONTS} /> },
    ],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "pruebalo", title: "Pruébalo", lead: "Mueve los controles: el código se escribe solo.", content: <ThemePlayground /> },
      { id: "importar", title: "Importar", content: <CodeCard code={IMPORT_CODE} file="src/themes/index.ts" /> },
      {
        id: "uso",
        title: "Montarlo",
        lead: "Un provider arriba, el selector en la cabecera y useTheme donde haga falta.",
        content: <CodeCard code={USAGE_CODE} file="src/themes/ThemeProvider.tsx" />,
      },
      { id: "props", title: "Props", lead: "Lo que devuelve useTheme.", content: <UseThemeProps /> },
      {
        id: "tema-nuevo",
        title: "Un tema nuevo",
        lead: "Es una entrada en presets.ts. Solo el primario es obligatorio.",
        content: (
          <div className="flex flex-col gap-4">
            <CodeCard code={PRESET_CODE} file="src/themes/presets.ts" />
            <PresetProps />
          </div>
        ),
      },
      {
        id: "forzar",
        title: "Forzar una pantalla",
        lead: "Para que una pantalla se vea con un tema fijo sin tocar lo que eligió quien mira.",
        content: <CodeCard code={FORCED_CODE} file="src/themes/useForcedPreset.ts" />,
      },
      { id: "detalles", title: "Lo que conviene saber", content: <Facts /> },
      {
        id: "exportar",
        title: "Exportar el tema activo",
        lead: "Pégalo después de tokens.css en cualquier proyecto con estos componentes.",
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
