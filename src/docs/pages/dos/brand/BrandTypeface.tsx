import * as React from "react";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Input } from "@/components/ui/input";
import { GlowCard } from "../DosBits";

const NUNITO_STYLESHEET = "https://fonts.googleapis.com/css2?family=Nunito:wght@1000&display=swap";
const NUNITO_LINK_ID = "brand-font-nunito-extrablack";
const LOGO_FONT: React.CSSProperties = { fontFamily: "'Nunito', system-ui, sans-serif", fontWeight: 1000 };

const FACTS = [
  { label: "Familia", value: "Nunito" },
  { label: "Estilo", value: "ExtraBlack · peso 1000" },
  { label: "Diseño", value: "Vernon Adams, Cyreal y Jacques Le Bailly" },
  { label: "Licencia", value: "SIL Open Font License: libre, también para uso comercial" },
  { label: "Dónde", value: "Google Fonts (fonts.google.com/specimen/Nunito)" },
];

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
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <GlowCard className="min-w-0 space-y-5 p-6 text-text-primary">
        <p className="truncate text-[clamp(2.5rem,1.5rem+3vw,4.5rem)] leading-none tracking-tight" style={LOGO_FONT}>
          {sample || "Barberlytics"}
        </p>
        <Input value={sample} onChange={(event) => setSample(event.target.value)} aria-label="Escribe para probar la fuente" placeholder="Escribe algo…" className="max-w-sm" />
        <p className="text-xl leading-snug" style={LOGO_FONT}>
          Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Ññ Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz
        </p>
        <p className="text-xl leading-snug" style={LOGO_FONT}>
          0123456789 · ¿? ¡! &amp; %
        </p>
      </GlowCard>
      <dl className="space-y-3 self-center">
        {FACTS.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs text-text-muted">{fact.label}</dt>
            <dd className="font-medium text-text-primary">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** El logo es un dibujo; el nombre en una frase va en la letra del tema. */
export function BrandLogoVsText() {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <GlowCard className="flex min-h-[150px] flex-col justify-between gap-4 p-6 text-text-primary">
          <span className="text-xs text-text-muted">El logotipo (dibujo vectorizado)</span>
          <BarberlyticsLogo height={40} gradient="mono" />
        </GlowCard>
        <GlowCard className="flex min-h-[150px] flex-col justify-between gap-4 p-6">
          <span className="text-xs text-text-muted">El nombre en la tipografía del tema (texto)</span>
          <p className="font-heading text-4xl font-bold tracking-tight text-text-primary">Barberlytics</p>
        </GlowCard>
      </div>
      <p className="max-w-3xl text-sm leading-relaxed text-text-secondary">
        El logotipo está vectorizado: no es texto, así que se ve igual aunque la fuente no esté instalada. La interfaz cambia de fuente con el tema (--font-body,
        --font-heading); el logotipo no, y esa es la diferencia que lo hace marca. En una frase —un título, un correo, una miga— se escribe «Barberlytics» en la letra del
        tema, como cualquier palabra. Nunca en negrita para parecerse al logo, ni el logo dentro de una línea de texto. Nunito ExtraBlack es para piezas gráficas
        (carteles, redes, presentaciones), no para la interfaz.
      </p>
    </div>
  );
}
