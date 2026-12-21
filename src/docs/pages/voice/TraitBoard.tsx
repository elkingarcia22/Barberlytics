import { ThemaIcon } from "@/icons";
import { TRAITS, VOICE_TEST } from "./voiceData";

/**
 * Los cuatro rasgos de la voz, cada uno con lo que es y lo que no es. Debajo, la prueba rápida
 * que resuelve las dudas: si no lo diría así un buen administrador junto a la caja, no es la voz.
 */
export function TraitBoard() {
  return (
    <div className="flex flex-col gap-4">
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {TRAITS.map((trait, index) => (
          <li key={trait.id} className="flex flex-col gap-4 rounded-3xl border border-border/60 bg-card p-5 sm:p-6">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs text-text-muted">0{index + 1}</span>
              <h3 className="font-heading text-xl font-bold text-text-primary">{trait.name}</h3>
            </div>
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-text-primary">
              <ThemaIcon name="check" size="sm" tone="positive" className="mt-0.5 shrink-0" />
              <span>{trait.is}</span>
            </p>
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-text-secondary">
              <ThemaIcon name="close" size="sm" tone="negative" className="mt-0.5 shrink-0" />
              <span>
                <span className="font-semibold text-text-primary">No es: </span>
                {trait.isNot}
              </span>
            </p>
          </li>
        ))}
      </ol>
      <p className="flex items-start gap-3 rounded-3xl bg-primary/10 px-5 py-4 text-sm leading-relaxed text-text-primary">
        <ThemaIcon name="scissors" size="sm" tone="primary" className="mt-0.5 shrink-0" />
        <span>
          <span className="font-semibold">Prueba rápida. </span>
          {VOICE_TEST}
        </span>
      </p>
    </div>
  );
}
