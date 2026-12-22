import { RuleText } from "../../components/RuleText";
import { FingerTrace } from "./FingerTrace";
import { GESTURES } from "./gesturesData";

/** Cada gesto con su otra forma, sin él: lo que hace que nadie se quede fuera. */
export function AlternativesTable() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {GESTURES.map((gesture) => (
        <li key={gesture.id} className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card/70 p-4">
          <FingerTrace trace={gesture.trace} active={false} className="text-text-muted" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-text-primary">{gesture.name}</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-text-secondary">
              <RuleText text={gesture.alternative} />
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
