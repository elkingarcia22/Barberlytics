import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ensureFontLoaded, findFont, FONT_PAIRINGS, useTheme, type FontPairing } from "@/themes";
import { GlowCard } from "../dos/DosBits";

const ROWS = [
  { service: "Corte + barba", time: "10:30", price: "$45.000" },
  { service: "Afeitado clásico", time: "11:15", price: "$31.110" },
] as const;

function PairingCard({ pairing, className }: { pairing: FontPairing; className?: string }) {
  const { fontPairing, setFontPairing } = useTheme();
  const heading = findFont(pairing.heading);
  const body = findFont(pairing.body);
  const active = fontPairing === pairing.id;

  return (
    <GlowCard className={cn("flex flex-col p-6", active && "border-primary/60", className)} style={{ fontFamily: body.family }}>
      <p className="text-xs text-text-muted">{heading.id === body.id ? heading.name : `${heading.name} · ${body.name}`}</p>
      <p className="mt-2 text-4xl font-bold tracking-tight text-text-primary" style={{ fontFamily: heading.family }}>
        {pairing.name}
      </p>
      <p className="mt-1 text-sm text-text-secondary">{pairing.description}</p>

      <div className="mt-5 flex-1 border-t border-border/60 pt-4">
        <p className="text-lg font-semibold tracking-tight text-text-primary" style={{ fontFamily: heading.family }}>
          Corte clásico con Mateo Ruiz
        </p>
        <ul className="mt-2 space-y-1 text-[13px] tabular-nums text-text-secondary">
          {ROWS.map((row) => (
            <li key={row.service} className="grid grid-cols-[minmax(0,1fr)_auto_4.5rem] gap-3">
              <span className="truncate">{row.service}</span>
              <span>{row.time}</span>
              <span className="text-right text-text-primary">{row.price}</span>
            </li>
          ))}
        </ul>
      </div>

      <Button
        variant={active ? "secondary" : "outline"}
        size="sm"
        className="mt-5 self-start"
        aria-pressed={active}
        onClick={() => setFontPairing(active ? "theme" : pairing.id)}
      >
        {active ? "Volver a la del tema" : "Probar en toda la app"}
      </Button>
    </GlowCard>
  );
}

/** Las cinco parejas de «Personalización», cada una con la misma escena para compararlas. */
export function PairingGallery() {
  React.useEffect(() => {
    FONT_PAIRINGS.forEach((pairing) => {
      ensureFontLoaded(findFont(pairing.heading));
      ensureFontLoaded(findFont(pairing.body));
    });
  }, []);

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
      {FONT_PAIRINGS.map((pairing, index) => (
        // Tres arriba y dos más anchas abajo: cinco tarjetas sin dejar un hueco.
        <PairingCard key={pairing.id} pairing={pairing} className={index < 3 ? "xl:col-span-2" : "xl:col-span-3"} />
      ))}
    </div>
  );
}
