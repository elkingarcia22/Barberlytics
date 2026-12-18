import * as React from "react";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Input } from "@/components/ui/input";
import { GlowCard } from "../DosBits";

const NUNITO_STYLESHEET = "https://fonts.googleapis.com/css2?family=Nunito:wght@1000&display=swap";
const NUNITO_LINK_ID = "brand-font-nunito-extrablack";
const LOGO_FONT: React.CSSProperties = { fontFamily: "'Nunito', system-ui, sans-serif", fontWeight: 1000 };

const FACTS = ["Nunito ExtraBlack", "Peso 1000", "Licencia libre (SIL OFL)", "Google Fonts"];

/** Carga Nunito 1000 solo cuando se abre esta sección. */
function useNunito() {
  React.useEffect(() => {
    if (document.getElementById(NUNITO_LINK_ID)) return;
    const link = document.createElement("link");
    link.id = NUNITO_LINK_ID;
    link.rel = "stylesheet";
    link.href = NUNITO_STYLESHEET;
    document.head.appendChild(link);
  }, []);
}

/** El espécimen de la fuente del logo: se escribe encima para probarla. */
export function BrandTypeface() {
  useNunito();
  const [sample, setSample] = React.useState("Corte clásico $30.000");
  return (
    <GlowCard className="min-w-0 space-y-6 p-6 text-text-primary sm:p-8">
      <p className="truncate text-[clamp(2.25rem,1.25rem+3vw,4.25rem)] leading-none tracking-tight" style={LOGO_FONT}>
        {sample || "Barberlytics"}
      </p>
      <p className="truncate text-xl leading-snug text-text-secondary" style={LOGO_FONT}>
        Aa Bb Cc Dd Ee Ff Gg 0123456789 ¿? ¡! &amp; %
      </p>
      <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-5">
        <Input value={sample} onChange={(event) => setSample(event.target.value)} aria-label="Escribe para probar la fuente" placeholder="Escribe algo…" className="max-w-xs" />
        {FACTS.map((fact) => (
          <span key={fact} className="rounded-full border border-border/60 px-3 py-1.5 text-xs font-medium text-text-secondary">
            {fact}
          </span>
        ))}
      </div>
    </GlowCard>
  );
}

/** El logo es un dibujo; el nombre en una frase va en la letra del tema. */
export function BrandLogoVsText() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <GlowCard className="flex min-h-[190px] flex-col justify-between gap-4 p-6 text-text-primary">
        <BarberlyticsLogo height={40} gradient="mono" className="max-w-full" />
        <div>
          <p className="text-sm font-semibold text-text-primary">El logo es un dibujo</p>
          <p className="text-sm text-text-secondary">No cambia con la letra del tema. Va solo, nunca dentro de una frase.</p>
        </div>
      </GlowCard>
      <GlowCard className="flex min-h-[190px] flex-col justify-between gap-4 p-6">
        <p className="font-heading text-4xl font-bold tracking-tight text-text-primary">Barberlytics</p>
        <div>
          <p className="text-sm font-semibold text-text-primary">El nombre es texto</p>
          <p className="text-sm text-text-secondary">En un título, un correo o una miga se escribe con la letra del tema, como cualquier palabra.</p>
        </div>
      </GlowCard>
    </div>
  );
}
