import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { CopyAction } from "../dos/DosDocLayout";
import { ReadyChecklist } from "./como-usar/ReadyChecklist";
import { BreakLab } from "./como-usar/BreakLab";
import { RuleStrips } from "./como-usar/RuleStrips";
import { RulesHero } from "./como-usar/RulesHero";
import { RULES_TEXT } from "./como-usar/rules";
import { ZoneLanes } from "./como-usar/ZoneLanes";
import { GuideMobilePart, GuideNext, GuidePart } from "./trabajo/GuidePart";

/**
 * «Cómo usar el sistema», la primera página que abre alguien nuevo (persona o IA). No sigue el molde
 * de las fichas (pestañas e índice): es un recorrido de arriba abajo, como un manual. Una pantalla
 * con las seis reglas clavadas, un capítulo por regla, las tres zonas del repositorio y una lista
 * para revisar antes de entregar.
 */

export function ComoUsarPage() {
  return (
    <article className="space-y-24 pb-16">
      <RulesHero
        actions={
          <>
            <CopyAction text={RULES_TEXT} label="Copiar las reglas" />
            <Button asChild variant="ghost">
              <a href="#/guides/flujo-de-trabajo">
                Flujo de trabajo <ThemaIcon name="arrowRight" />
              </a>
            </Button>
          </>
        }
      />

      <GuidePart id="reglas" n="01 — Las reglas" title="Una por una" lead="Abre una franja: la regla, cumplida en vivo.">
        <RuleStrips />
      </GuidePart>

      <GuidePart id="romper" n="02 — Rómpela tú" title="¿Qué pasa si no?" lead="Rompe una regla y mira cómo se daña la pantalla y qué dice la validación.">
        <BreakLab />
      </GuidePart>

      <GuidePart id="donde" n="03 — Dónde se trabaja" title="Tres carriles" lead="De lo que se toca sin pedir permiso a lo que aprueba ingeniería.">
        <ZoneLanes />
      </GuidePart>

      <GuidePart id="antes" n="04 — Antes de entregar" title="Seis preguntas" lead="Las reglas vueltas pregunta: si las seis dicen que sí, a main.">
        <ReadyChecklist />
      </GuidePart>

      <GuideMobilePart n="05" />

      <GuideNext
        links={[
          { icon: "rocket", title: "Flujo de trabajo", text: "De la copia a main, paso a paso.", href: "#/guides/flujo-de-trabajo" },
          { icon: "sparkles", title: "Trabajar con la IA", text: "Cómo pedirle una pantalla.", href: "#/guides/trabajar-con-ia" },
          { icon: "layers", title: "Los componentes", text: "Las piezas con las que se arma todo.", href: "#/" },
        ]}
      />
    </article>
  );
}
