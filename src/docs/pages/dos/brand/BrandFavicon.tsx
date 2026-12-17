import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/selection";
import { buildBarberlyticsFavicon, faviconDataUrl, type FaviconStops } from "@/components/ui/barberlyticsFavicon";
import { buildBarberlyticsAppIcon, rasterizeSvg } from "@/components/ui/barberlyticsLogoSvg";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { buildThemeTokens, useTheme, type ResolvedMode, type ThemePreset, type ThemeTokens } from "@/themes";
import { CodeBlock } from "../../../components/CodeBlock";
import { useCopy } from "../../../hooks/useCopy";
import { GlowCard } from "../DosBits";
import { BrandModePanel } from "./BrandModePanel";
import { saveBlob } from "./saveBlob";

const APPLE_TOUCH_SIZE = 180;
const SIZES = [16, 32, 48, 64, 96, 180];

const FAVICON_LINK = `<!-- index.html -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`;

const FACTS = [
  {
    title: "El de la app",
    text: "public/favicon.svg y public/apple-touch-icon.png van en el champán de Premium con la flecha carbón: como el logo del menú, no cambian con el tema que elija cada persona.",
  },
  { title: "Proporción", text: "La flecha ocupa el 72 % del ancho del cuadro y las esquinas redondean al 22 % del lado, como los iconos de iOS y Android. No se recorta ni se gira." },
  { title: "Safari e iOS", text: "No usan el SVG para la pantalla de inicio: piden un PNG de 180 × 180. Es el mismo icono rasterizado." },
];

function brandStops(tokens: ThemeTokens): FaviconStops {
  return [tokens["--color-brand-gradient-from"], tokens["--color-brand-gradient-via"], tokens["--color-brand-gradient-to"]];
}

/** La versión oficial: el cuadro con las paradas del modo oscuro (las claras, champán en Premium) y la flecha en el fondo de ese modo. */
function useFavicon(preset: ThemePreset) {
  return React.useMemo(() => {
    const dark = buildThemeTokens(preset, "dark");
    const stops = brandStops(dark);
    const arrow = dark["--color-bg-app"];
    const svg = buildBarberlyticsFavicon({ stops, arrow });
    return { stops, arrow, svg, url: faviconDataUrl(svg) };
  }, [preset]);
}

/** Una barra de pestañas con el favicon real, en el claro o el oscuro del tema. */
function BrowserTab({ preset, mode, src }: { preset: ThemePreset; mode: ResolvedMode; src: string }) {
  return (
    <BrandModePanel preset={preset} mode={mode} label={false} className="min-h-0 flex-col items-stretch justify-start overflow-hidden p-0">
      <div className="flex items-end gap-1 bg-surface-muted px-3 pt-3">
        <div className="flex min-w-0 items-center gap-2 rounded-t-lg bg-surface px-3 py-2">
          <img src={src} width={16} height={16} alt="" className="shrink-0" />
          <span className="truncate text-xs">Barberlytics · Agenda</span>
          <ThemaIcon name="close" size="xs" tone="muted" />
        </div>
        <div className="flex min-w-0 items-center gap-2 px-3 py-2 opacity-60">
          <span className="size-4 shrink-0 rounded-full bg-border" />
          <span className="truncate text-xs text-text-muted">Correo</span>
        </div>
      </div>
      <div className="flex items-center bg-surface px-3 py-2">
        <div className="flex w-full items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5">
          <ThemaIcon name="search" size="xs" tone="muted" />
          <span className="truncate text-xs text-text-muted">app.barberlytics.com/agenda</span>
        </div>
      </div>
    </BrandModePanel>
  );
}

/** Favicon e icono de app: la pestaña en vivo, la escalera de tamaños y las descargas. */
export function BrandFavicon() {
  const { preset } = useTheme();
  const favicon = useFavicon(preset);
  const { copied, copy } = useCopy();
  const [mode, setMode] = React.useState<ResolvedMode>("light");
  const [size, setSize] = React.useState(32);

  const downloadPng = async () => {
    try {
      saveBlob(await rasterizeSvg(buildBarberlyticsAppIcon({ fill: favicon.stops, arrow: favicon.arrow, size: APPLE_TOUCH_SIZE })), "apple-touch-icon.png");
    } catch (error) {
      toast.error("No se pudo generar el PNG", { description: error instanceof Error ? error.message : undefined });
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <GlowCard className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-text-primary">En la pestaña del navegador</p>
            <SegmentedControl
              label="Modo de la pestaña"
              size="sm"
              options={[
                { value: "light", label: "Claro" },
                { value: "dark", label: "Oscuro" },
              ]}
              value={mode}
              onChange={(value) => setMode(value as ResolvedMode)}
            />
          </div>
          <BrowserTab preset={preset} mode={mode} src={favicon.url} />
          <p className="text-sm text-text-secondary">
            A 16 px una línea fina se pierde sobre la barra de pestañas. El cuadro trae su propio fondo: se lee igual en pestañas claras y oscuras y sirve tal cual como icono de app.
          </p>
        </GlowCard>

        <GlowCard className="flex flex-col gap-5 p-6">
          <div className="flex flex-1 items-center justify-center py-4">
            <img
              key={size}
              src={favicon.url}
              width={size}
              height={size}
              alt={`Icono a ${size} px`}
              className="dos-rise"
            />
          </div>
          <div className="flex flex-wrap items-end justify-center gap-2" role="group" aria-label="Tamaño del icono">
            {SIZES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSize(item)}
                aria-pressed={item === size}
                className={cn(
                  "rounded-full px-3 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  item === size ? "bg-primary text-primary-foreground" : "text-text-secondary hover:bg-muted"
                )}
              >
                {item}px
              </button>
            ))}
          </div>
        </GlowCard>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => saveBlob(new Blob([favicon.svg], { type: "image/svg+xml" }), "favicon.svg")}>
          <ThemaIcon name="download" />
          favicon.svg
        </Button>
        <Button variant="outline" onClick={() => void downloadPng()}>
          <ThemaIcon name="download" />
          apple-touch-icon.png
        </Button>
        <Button variant="ghost" onClick={() => copy(favicon.svg)}>
          <ThemaIcon name={copied ? "check" : "code"} />
          {copied ? "Copiado" : "Copiar SVG"}
        </Button>
        <span className="text-xs text-text-muted">Con el tema {preset.name}. Cambia el tema en la cabecera para bajar el de otro.</span>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {FACTS.map((fact, i) => (
          <div key={fact.title} className="flex gap-4">
            <span className="font-mono text-xs text-primary">0{i + 1}</span>
            <div>
              <p className="font-semibold text-text-primary">{fact.title}</p>
              <p className="text-sm text-text-secondary">{fact.text}</p>
            </div>
          </div>
        ))}
      </div>

      <CodeBlock code={FAVICON_LINK} language="html" />
    </div>
  );
}
