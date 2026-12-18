import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buildBarberlyticsAppIcon, buildBarberlyticsLogoSvg, rasterizeSvg, svgDataUrl, type LogoSvg } from "@/components/ui/barberlyticsLogoSvg";
import type { BarberlyticsLogoGradient, BarberlyticsLogoVariant } from "@/components/ui/BarberlyticsLogo";
import { SegmentedControl } from "@/components/selection";
import { Text } from "@/components/typography";
import { ThemaIcon } from "@/icons/ThemaIcon";
import { createZip, type ZipEntry } from "@/lib/zip";
import { cn } from "@/lib/utils";
import { buildThemeTokens, findPreset, THEME_PRESETS, ThemeSwatch, type ResolvedMode, type ThemePreset, type ThemeTokens } from "@/themes";
import { saveBlob } from "./saveBlob";

type Backdrop = "solid" | "transparent";
type Piece = BarberlyticsLogoVariant | "appIcon";

interface Variation {
  piece: Piece;
  tint: BarberlyticsLogoGradient;
  mode: ResolvedMode;
  backdrop: Backdrop;
}

interface Palette {
  ink: string;
  background: string;
  brand: string[];
  ai: string[];
  tokens: ThemeTokens;
}

const OFFICIAL_PRESET = "premium";
const SIZES = [1024, 2048, 4096];
const DEFAULT_SIZE = 2048;
const PREVIEW_WIDTH = 640;

const PIECES: { id: Piece; label: string; slug: string; text: string }[] = [
  { id: "wordmark", label: "Logotipo", slug: "logotipo", text: "El logo completo, con el espacio de respeto (1 x) alrededor. Para cabeceras, documentos, presentaciones y firmas." },
  { id: "mark", label: "Isotipo", slug: "isotipo", text: "La flecha sola en un lienzo cuadrado, sobre el fondo que le pongas. Para piezas impresas, redes y firmas." },
  {
    id: "appIcon",
    label: "Icono de app",
    slug: "icono-app",
    text: "La flecha sobre su propio cuadro redondeado, con las esquinas transparentes. Para pantalla de inicio, tiendas de apps, avatar y favicon.",
  },
];

const TINTS: { id: BarberlyticsLogoGradient; label: string; slug: string }[] = [
  { id: "brand", label: "Marca", slug: "marca" },
  { id: "ai", label: "IA", slug: "ia" },
  { id: "mono", label: "Una tinta", slug: "una-tinta" },
];

const MODES: { id: ResolvedMode; label: string; slug: string }[] = [
  { id: "light", label: "Claro", slug: "claro" },
  { id: "dark", label: "Oscuro", slug: "oscuro" },
];

const BACKDROPS: { id: Backdrop; label: string; slug: string }[] = [
  { id: "solid", label: "Con fondo", slug: "fondo" },
  { id: "transparent", label: "Transparente", slug: "transparente" },
];

/** El icono de app lleva su propio fondo: no tiene versión «con fondo». */
const backdropsFor = (piece: Piece) => (piece === "appIcon" ? BACKDROPS.filter((item) => item.id === "transparent") : BACKDROPS);

const VARIATIONS: readonly Variation[] = PIECES.flatMap(({ id: piece }) =>
  TINTS.flatMap(({ id: tint }) => MODES.flatMap(({ id: mode }) => backdropsFor(piece).map(({ id: backdrop }) => ({ piece, tint, mode, backdrop }))))
);

const slugOf = <T extends { id: string; slug: string }>(list: readonly T[], id: string) => list.find((item) => item.id === id)?.slug ?? id;
const labelOf = <T extends { id: string; label: string }>(list: readonly T[], id: string) => list.find((item) => item.id === id)?.label ?? id;

function paletteFor(preset: ThemePreset, mode: ResolvedMode): Palette {
  const tokens = buildThemeTokens(preset, mode);
  return {
    tokens,
    ink: tokens["--color-text-primary"],
    background: tokens["--color-bg-app"],
    brand: ["--color-brand-gradient-from", "--color-brand-gradient-via", "--color-brand-gradient-to"].map((name) => tokens[name]),
    ai: [1, 2, 3, 4, 5].map((n) => tokens[`--color-ai-stop-${n}`]),
  };
}

function logoFor(variation: Variation, palette: Palette, width: number): LogoSvg {
  const stops = variation.tint === "brand" ? palette.brand : variation.tint === "ai" ? palette.ai : [];
  if (variation.piece === "appIcon") {
    // En una tinta el cuadro es la tinta del texto. La flecha contrasta con el
    // cuadro: blanca (la superficie clara) sobre las paradas oscuras del modo
    // claro, y del color del fondo oscuro sobre las paradas claras del oscuro.
    const fill = stops.length > 1 ? stops : [palette.ink];
    const arrow = variation.mode === "light" && stops.length > 1 ? palette.tokens["--color-surface"] : palette.background;
    return buildBarberlyticsAppIcon({ fill, arrow, size: width });
  }
  return buildBarberlyticsLogoSvg({
    variant: variation.piece,
    ink: palette.ink,
    stops,
    background: variation.backdrop === "solid" ? palette.background : null,
    width,
  });
}

function fileName(variation: Variation, presetId: string, width: number, extension: "png" | "svg") {
  const parts = [
    "barberlytics",
    presetId,
    slugOf(PIECES, variation.piece),
    slugOf(TINTS, variation.tint),
    slugOf(MODES, variation.mode),
    slugOf(BACKDROPS, variation.backdrop),
  ];
  return `${parts.join("-")}${extension === "png" ? `-${width}px` : ""}.${extension}`;
}

/** El navegador codifica cada PNG fuera del hilo principal: varios a la vez tardan casi lo mismo que uno. */
const PARALLEL_RENDERS = 4;

async function mapLimited<T, R>(items: readonly T[], limit: number, task: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await task(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : "Error desconocido.");

/** Damero con los tokens del modo: así se ve qué parte del PNG es transparente. */
const CHECKER: React.CSSProperties = {
  backgroundImage:
    "conic-gradient(var(--color-surface-muted) 25%, var(--color-surface) 0 50%, var(--color-surface-muted) 0 75%, var(--color-surface) 0)",
  backgroundSize: "16px 16px",
};

const LABEL = "text-xs font-semibold uppercase tracking-wide text-text-muted";
const options = <T extends { id: string; label: string }>(list: readonly T[]) => list.map((item) => ({ value: item.id, label: item.label }));

/**
 * El kit de marca: se arma una versión del logo (pieza, tinta, modo y fondo) sobre una sola vista
 * grande y se baja en PNG o SVG; o todas de una vez en un .zip. Los colores salen de
 * `buildThemeTokens`, así el archivo es el tema real.
 */
export function BrandDownloads() {
  const [presetId, setPresetId] = React.useState(OFFICIAL_PRESET);
  const [width, setWidth] = React.useState(DEFAULT_SIZE);
  const [pieceId, setPieceId] = React.useState<Piece>("wordmark");
  const [tint, setTint] = React.useState<BarberlyticsLogoGradient>("brand");
  const [mode, setMode] = React.useState<ResolvedMode>("dark");
  const [backdropId, setBackdropId] = React.useState<Backdrop>("solid");
  const [busy, setBusy] = React.useState(false);
  const [progress, setProgress] = React.useState<number | null>(null);

  const preset = findPreset(presetId);
  const palettes = React.useMemo(() => ({ light: paletteFor(preset, "light"), dark: paletteFor(preset, "dark") }), [preset]);
  const piece = PIECES.find((item) => item.id === pieceId) ?? PIECES[0];
  const backdrops = backdropsFor(piece.id);
  const backdrop = backdrops.some((item) => item.id === backdropId) ? backdropId : backdrops[0].id;
  const variation: Variation = { piece: piece.id, tint, mode, backdrop };
  const palette = palettes[mode];
  const preview = svgDataUrl(logoFor(variation, palette, PREVIEW_WIDTH).svg);
  const size = logoFor(variation, palette, width);
  const locked = busy || progress !== null;

  const downloadPng = async () => {
    setBusy(true);
    try {
      saveBlob(await rasterizeSvg(logoFor(variation, palette, width)), fileName(variation, preset.id, width, "png"));
    } catch (error) {
      toast.error("No se pudo generar el PNG", { description: errorMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  const downloadSvg = () => {
    saveBlob(new Blob([logoFor(variation, palette, width).svg], { type: "image/svg+xml" }), fileName(variation, preset.id, width, "svg"));
  };

  const downloadAll = async () => {
    const encoder = new TextEncoder();
    setProgress(0);
    try {
      let done = 0;
      const pngs = await mapLimited(VARIATIONS, PARALLEL_RENDERS, async (item) => {
        const png = await rasterizeSvg(logoFor(item, palettes[item.mode], width));
        done += 1;
        setProgress(done);
        return new Uint8Array(await png.arrayBuffer());
      });
      const entries: ZipEntry[] = [
        ...VARIATIONS.map((item, index) => ({ name: `png/${fileName(item, preset.id, width, "png")}`, data: pngs[index] })),
        ...VARIATIONS.map((item) => ({ name: `svg/${fileName(item, preset.id, width, "svg")}`, data: encoder.encode(logoFor(item, palettes[item.mode], width).svg) })),
      ];
      saveBlob(new Blob([createZip(entries)], { type: "application/zip" }), `barberlytics-marca-${preset.id}-${width}px.zip`);
      toast.success("Kit de marca descargado", { description: `${VARIATIONS.length} PNG a ${width} px y sus SVG, tema ${preset.name}.` });
    } catch (error) {
      toast.error("No se pudo generar el kit", { description: errorMessage(error) });
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Tema" className="flex flex-wrap gap-2">
          {THEME_PRESETS.map((item) => {
            const selected = item.id === preset.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={item.name}
                title={item.name}
                onClick={() => setPresetId(item.id)}
                className={cn(
                  "rounded-full p-1 ring-2 transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-ring motion-reduce:transition-none",
                  selected ? "scale-110 ring-primary" : "ring-transparent"
                )}
              >
                <ThemeSwatch preset={item} className="size-7" />
              </button>
            );
          })}
        </div>
        <span className="ml-2 text-sm font-semibold text-text-primary">
          {preset.name}
          {preset.id === OFFICIAL_PRESET && <span className="font-normal text-text-muted"> · marca oficial</span>}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
        <div
          className="flex h-[340px] items-center justify-center overflow-hidden rounded-3xl border border-border/60 p-8 transition-colors duration-500 motion-reduce:transition-none"
          style={{ ...(palette.tokens as unknown as React.CSSProperties), ...(backdrop === "solid" ? { background: palette.background } : CHECKER) }}
        >
          <img
            key={preview}
            src={preview}
            alt={`Barberlytics, ${piece.label} ${labelOf(TINTS, tint)}, ${labelOf(MODES, mode)} ${labelOf(BACKDROPS, backdrop)}`}
            className={cn("dos-rise max-w-full", piece.id === "wordmark" ? "max-h-full" : "max-h-40")}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className={LABEL}>Pieza</span>
            <SegmentedControl ariaLabel="Pieza" size="sm" options={options(PIECES)} value={piece.id} onChange={(value) => setPieceId(value as Piece)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className={LABEL}>Tinta</span>
            <SegmentedControl ariaLabel="Tinta" size="sm" options={options(TINTS)} value={tint} onChange={(value) => setTint(value as BarberlyticsLogoGradient)} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-4">
            <div className="flex flex-col gap-1.5">
              <span className={LABEL}>Para fondo</span>
              <SegmentedControl ariaLabel="Para fondo" size="sm" options={options(MODES)} value={mode} onChange={(value) => setMode(value as ResolvedMode)} />
            </div>
            {backdrops.length > 1 && (
              <div className="flex flex-col gap-1.5">
                <span className={LABEL}>Fondo</span>
                <SegmentedControl ariaLabel="Fondo" size="sm" options={options(backdrops)} value={backdrop} onChange={(value) => setBackdropId(value as Backdrop)} />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className={LABEL}>Ancho del PNG</span>
            <SegmentedControl
              ariaLabel="Ancho del PNG"
              size="sm"
              options={SIZES.map((item) => ({ value: String(item), label: `${item} px` }))}
              value={String(width)}
              onChange={(value) => setWidth(Number(value))}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button onClick={() => void downloadPng()} disabled={locked}>
              <ThemaIcon name="download" size="sm" />
              {busy ? "Generando…" : "PNG"}
            </Button>
            <Button variant="outline" onClick={downloadSvg}>
              <ThemaIcon name="download" size="sm" />
              SVG
            </Button>
            <Text as="span" size="xs" tone="muted" tabular>
              {size.width} × {size.height} px
            </Text>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border/60 bg-surface px-5 py-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">Todo el kit</p>
          <p className="text-sm text-text-secondary">
            {VARIATIONS.length} PNG y {VARIATIONS.length} SVG del tema {preset.name}, en un .zip.
          </p>
        </div>
        <Button variant="outline" onClick={() => void downloadAll()} disabled={locked}>
          <ThemaIcon name="download" size="sm" />
          {progress === null ? "Descargar todo" : `Generando ${progress} de ${VARIATIONS.length}…`}
        </Button>
      </div>
    </div>
  );
}
