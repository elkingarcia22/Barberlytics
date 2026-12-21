import { ThemaIcon } from "@/icons";
import { routeToHash } from "../../router";

/** Idioma se queda con la mecánica; cómo suena cada texto vive en Voz y tono. */
export function VoiceLink() {
  return (
    <a
      href={routeToHash({ kind: "foundation", id: "voice" })}
      className="group flex items-center gap-4 rounded-3xl border border-border/60 bg-card p-5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
        <ThemaIcon name="chat" tone="primary" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-lg font-bold text-text-primary">Voz y tono</span>
        <span className="block text-sm text-text-secondary">Personalidad, tono por momento, gramática, vocabulario y un probador de textos.</span>
      </span>
      <ThemaIcon name="chevronRight" className="shrink-0 transition-transform group-hover:translate-x-0.5" />
    </a>
  );
}
