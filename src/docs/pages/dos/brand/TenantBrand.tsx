import * as React from "react";
import { BrandSlot, type ShellBrandLogo } from "@/components/app-shell";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { buildThemeTokens, useTheme, type ResolvedMode } from "@/themes";
import { CodeBlock } from "../../../components/CodeBlock";
import { GlowCard } from "../DosBits";

const svg = (body: string, width: number, height: number) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${body}</svg>`)}`;

/** Isologos de ejemplo (imágenes que subiría una barbería): uno oscuro sin versión para fondos oscuros, uno con ella y un logotipo horizontal mal elegido. */
const SQUARE_DARK_ONLY: ShellBrandLogo = {
  src: svg('<circle cx="64" cy="64" r="60" fill="#1f2937"/><path d="M40 84 64 36l24 48" fill="none" stroke="#f9fafb" stroke-width="12" stroke-linejoin="round"/>', 128, 128),
};
const SQUARE_WITH_DARK: ShellBrandLogo = {
  src: svg('<rect x="8" y="8" width="112" height="112" rx="28" fill="#7a1f2b"/><text x="64" y="84" font-family="Georgia" font-size="56" font-weight="700" text-anchor="middle" fill="#f4e3c1">LE</text>', 128, 128),
  darkSrc: svg('<rect x="8" y="8" width="112" height="112" rx="28" fill="#f4e3c1"/><text x="64" y="84" font-family="Georgia" font-size="56" font-weight="700" text-anchor="middle" fill="#7a1f2b">LE</text>', 128, 128),
};
const WIDE: ShellBrandLogo = {
  src: svg('<text x="0" y="70" font-family="Georgia" font-size="72" font-weight="700" fill="#7a1f2b">Navaja</text>', 320, 96),
};

const CASES: { id: string; title: string; text: string; logo: ShellBrandLogo | null; name: string; bad?: boolean }[] = [
  { id: "none", title: "Sin isologo propio", text: "La flecha de Barberlytics con el mismo formato: el menú nunca queda vacío.", logo: null, name: "Barberlytics" },
  { id: "both", title: "Con versión oscura", text: "Cada modo usa la suya.", logo: SQUARE_WITH_DARK, name: "La Esquina" },
  { id: "light-only", title: "Solo para fondos claros", text: "En oscuro va sobre una placa blanca para no desaparecer.", logo: SQUARE_DARK_ONLY, name: "Barbería Norte" },
  { id: "wide", title: "Logotipo horizontal", text: "No cabe en 32 px: se muestra la inicial sobre el primario y el ajuste avisa.", logo: WIDE, name: "Navaja", bad: true },
];

const ASK = [
  "El símbolo solo, cuadrado, con fondo transparente y sin aire sobrante alrededor.",
  "Mejor en SVG; si es PNG, de al menos 64 px de alto para que se vea nítido a 32 px en pantallas retina.",
  "Opcional: una versión en blanco o en colores claros para el modo oscuro.",
  "El nombre viaja como texto: el isologo no tiene que llevarlo.",
];

const CODE = `// src/app/layouts/AppLayout.tsx
const { data: branding } = useBrandingQuery();

<AdminShell
  config={{
    brand: {
      productName: branding?.name ?? "Barberlytics",
      tagline: "Barbería",
      logo: branding?.logo ? { src: branding.logo, darkSrc: branding.logoDark } : null,
      display: "isologo",
    },
  }}
/>`;

/** El menú en miniatura con los tokens de un modo: el cuadro del rail y la cabecera del menú. */
function MenuPreview({ mode, logo, name }: { mode: ResolvedMode; logo: ShellBrandLogo | null; name: string }) {
  const { preset } = useTheme();
  const tokens = React.useMemo(() => buildThemeTokens(preset, mode), [preset, mode]);
  return (
    <div
      className="flex items-center gap-3 rounded-2xl border p-4"
      style={{ ...(tokens as unknown as React.CSSProperties), background: "var(--color-bg-app)", color: "var(--color-text-primary)", borderColor: "var(--color-border)" }}
    >
      <span className="flex rounded-md bg-surface-nav p-1.5">
        <BrandSlot variant="icon" logo={logo} name={name} mode={mode} />
      </span>
      <span className="flex min-w-0 flex-1 rounded-xl border border-border/60 bg-surface px-3 py-2">
        <BrandSlot logo={logo} name={name} tagline="Barbería" mode={mode} className="flex-1" />
      </span>
    </div>
  );
}

/** La marca de cada barbería: se elige un caso y se ve el menú en claro y en oscuro. */
export function TenantBrand() {
  const [caseId, setCaseId] = React.useState(CASES[1].id);
  const active = CASES.find((item) => item.id === caseId) ?? CASES[0];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <div className="flex flex-col gap-2" role="group" aria-label="Caso de isologo">
          {CASES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCaseId(item.id)}
              aria-pressed={item.id === active.id}
              className={cn(
                "flex items-start gap-3 rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                item.id === active.id ? "border-primary/60 bg-primary/10" : "border-border/60 hover:bg-muted"
              )}
            >
              <ThemaIcon name={item.bad ? "warning" : "check"} size="sm" tone={item.bad ? "warning" : "positive"} className="mt-0.5 shrink-0" />
              <span>
                <span className="block text-sm font-semibold text-text-primary">{item.title}</span>
                <span className="block text-xs text-text-muted">{item.name}</span>
              </span>
            </button>
          ))}
        </div>
        <GlowCard key={active.id} className="dos-rise space-y-4 p-6">
          <p className="text-sm text-text-secondary">{active.text}</p>
          <div className="grid gap-3 xl:grid-cols-2">
            <MenuPreview mode="light" logo={active.logo} name={active.name} />
            <MenuPreview mode="dark" logo={active.logo} name={active.name} />
          </div>
        </GlowCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <p className="font-semibold text-text-primary">Qué pedirle a la barbería</p>
          <ul className="space-y-2">
            {ASK.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-text-secondary">
                <ThemaIcon name="check" size="sm" tone="positive" className="mt-0.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-xs text-text-muted">Se sube en Configuración → Negocio → Identidad de marca.</p>
        </div>
        <CodeBlock code={CODE} />
      </div>
    </div>
  );
}
