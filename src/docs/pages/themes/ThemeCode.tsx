import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { findPreset, themeToCss, THEME_PRESETS, ThemeSwatch, useTheme, type DensityScale, type RadiusScale, type ResolvedMode } from "@/themes";
import { CodeBlock } from "../../components/CodeBlock";
import { PlaygroundCard } from "../../components/EntryVisuals";
import { PropsTable } from "../../components/PropsTable";
import { definePlayground, type DocProp } from "../../registry/types";
import { GlowCard } from "../dos/DosBits";
import { AppointmentCard, ScopedTheme } from "./ThemeScene";
import { swatchOf } from "./themeScope";

/**
 * La pestaña «Código» de Temas con el molde de las fichas de componente: Pruébalo (controles a un
 * lado y el código que se escribe solo), Importar en su tarjeta y las props en tabla.
 */

/* ── Pruébalo ──────────────────────────────────────────────────────────────────────────── */

interface ThemedCardProps {
  preset: string;
  mode: ResolvedMode;
  radius: RadiusScale;
  density: DensityScale;
}

function ThemedCard({ preset, mode, radius, density }: ThemedCardProps) {
  const theme = useTheme();
  return (
    <ScopedTheme
      options={{ preset: findPreset(preset), mode, radius, density, font: theme.font, headingFont: theme.headingFont }}
      className="flex w-full max-w-[420px] justify-center rounded-3xl border border-border/60 p-6 [&_*]:transition-all [&_*]:duration-500 [&_*]:ease-out-expo motion-reduce:[&_*]:transition-none"
    >
      <AppointmentCard />
    </ScopedTheme>
  );
}

const THEME_PLAYGROUND = definePlayground({
  controls: {
    preset: { type: "select", label: "Tema", options: THEME_PRESETS.map((item) => item.id), default: "premium" },
    mode: { type: "select", label: "Modo", options: ["light", "dark"], default: "dark" },
    radius: { type: "select", label: "Radio", options: ["none", "sm", "md", "lg"], default: "md" },
    density: { type: "select", label: "Densidad", options: ["compact", "normal", "comfortable"], default: "normal" },
  },
  render: (values) => (
    <ThemedCard preset={values.preset} mode={values.mode as ResolvedMode} radius={values.radius as RadiusScale} density={values.density as DensityScale} />
  ),
  code: (values) => `const { setPreset, setMode, setRadius, setDensity } = useTheme();

setPreset("${values.preset}");
setMode("${values.mode}");
setRadius("${values.radius}");
setDensity("${values.density}");`,
});

/** Los cuatro ajustes de un tema sobre una cita; el código de abajo es el que los aplica en la app. */
export function ThemePlayground() {
  return <PlaygroundCard playground={THEME_PLAYGROUND} />;
}

/* ── Tarjetas de código ────────────────────────────────────────────────────────────────── */

interface CodeCardProps {
  code: string;
  /** El archivo donde vive lo que enseña el bloque. */
  file?: string;
  language?: string;
}

/** Un bloque de código en su tarjeta, con el archivo al pie: la misma que «Importar» en las fichas. */
export function CodeCard({ code, file, language }: CodeCardProps) {
  return (
    <GlowCard className="flex flex-col gap-4 p-5">
      <CodeBlock code={code} language={language} />
      {file && (
        <p className="flex items-center gap-2 text-sm text-text-muted">
          <ThemaIcon name="file" className="size-4" />
          <code className="font-mono text-xs">{file}</code>
        </p>
      )}
    </GlowCard>
  );
}

/* ── Props ─────────────────────────────────────────────────────────────────────────────── */

const USE_THEME_PROPS: DocProp[] = [
  { name: "preset", type: "ThemePreset", description: "El tema en uso, con su nombre y sus primarios." },
  { name: "setPreset", type: "(id: string) => void", description: "Cambia el tema de quien mira. Se guarda en su navegador." },
  { name: "mode", type: '"light" | "dark" | "system"', default: '"system"', description: "Lo que eligió la persona." },
  { name: "resolvedMode", type: '"light" | "dark"', description: "El modo que se está viendo; «system» ya resuelto." },
  { name: "setMode", type: "(mode) => void", description: "Claro, oscuro o seguir al sistema." },
  { name: "radius", type: '"none" | "sm" | "md" | "lg"', default: '"md"', description: "Recto, suave, normal o amplio: multiplica los siete radios." },
  { name: "density", type: '"compact" | "normal" | "comfortable"', default: '"normal"', description: "Escala la unidad de espacio de 4 px." },
  { name: "tokens", type: "Record<string, string>", description: "Las variables que el provider aplica ahora mismo al documento." },
];

const PRESET_PROPS: DocProp[] = [
  { name: "id", type: "string", description: "Con lo que se pide: setPreset(\"coral\")." },
  { name: "name", type: "string", description: "El nombre que se ve en el selector." },
  { name: "primary", type: "{ light: string; dark: string }", description: "Lo único obligatorio de color: un primario por modo." },
  { name: "neutral", type: '"tinted" | "gray"', description: "«tinted» tiñe fondos y superficies con el matiz del primario; «gray» los deja neutros." },
  { name: "fonts", type: "{ body; heading }", default: "—", description: "La letra que sugiere el tema. Se carga solo al elegirlo." },
  { name: "ai", type: "{ start; end }", default: "derivado", description: "El gradiente de IA, si no debe salir del primario." },
  { name: "tier", type: '"premium"', default: "—", description: "Enciende los acabados de premium.css (filo de luz, barniz)." },
  { name: "depth", type: '"deep"', default: "—", description: "Oscuro al carbón y bordes finos." },
];

export function UseThemeProps() {
  return <PropsTable props={USE_THEME_PROPS} />;
}

export function PresetProps() {
  return <PropsTable props={PRESET_PROPS} />;
}

/* ── Exportar ──────────────────────────────────────────────────────────────────────────── */

const FRAME = "overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-card";

/** El CSS del tema activo, en el mismo marco que el playground: cabecera arriba, código abajo. */
export function ExportCss() {
  const { preset, radius, density, font, headingFont } = useTheme();
  const css = React.useMemo(() => themeToCss(preset, radius, { body: font, heading: headingFont }, density), [preset, radius, density, font, headingFont]);
  return (
    <div className={FRAME}>
      <p className="flex items-center gap-2 p-5 text-sm text-text-secondary">
        <ThemeSwatch preset={preset} className="size-4" />
        <span>
          Tema activo: <strong className="text-text-primary">{preset.name}</strong> · <code className="font-mono">:root</code> claro y <code className="font-mono">.dark</code> oscuro
        </span>
      </p>
      <CodeBlock code={css} language="css" className="max-h-[380px] overflow-y-auto rounded-none border-0 border-t border-border/60" />
    </div>
  );
}

/* ── Tokens en vivo ────────────────────────────────────────────────────────────────────── */

export function LiveTokens() {
  const { tokens, resolvedMode } = useTheme();
  const [query, setQuery] = React.useState("");
  const entries = Object.entries(tokens).filter(([name]) => name.includes(query.trim().toLowerCase()));
  return (
    <div className={FRAME}>
      <div className="flex flex-wrap items-center gap-3 p-5">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filtrar: brand, surface, radius…" aria-label="Filtrar tokens" className="max-w-xs" />
        <span className="text-xs text-text-muted">
          {entries.length} tokens · modo {resolvedMode === "dark" ? "oscuro" : "claro"}
        </span>
        {query && (
          <Button size="sm" variant="ghost" onClick={() => setQuery("")}>
            Limpiar
          </Button>
        )}
      </div>
      <ul className="grid max-h-[420px] gap-x-6 overflow-y-auto border-t border-border/60 bg-surface-subtle px-5 py-3 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map(([name, value]) => {
          const swatch = swatchOf(value);
          return (
            <li key={name} className="flex items-center gap-2.5 py-1.5">
              {swatch ? (
                <span className="size-5 shrink-0 rounded-md border border-border/60" style={{ background: swatch }} />
              ) : (
                <span className="flex size-5 shrink-0 items-center justify-center rounded-md border border-border/60 text-[9px] font-semibold text-text-muted">px</span>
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
