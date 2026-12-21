import * as React from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { MOMENTS, reviewText } from "./voiceData";

const ANY = "cualquiera";

/**
 * Se escribe un texto, se dice dónde va y se ve qué reglas rompe. Es la misma revisión que hace
 * `revisar_texto` en el MCP y `palabra-vetada` en `npm run check`.
 */
export function VoiceTester() {
  const [moment, setMoment] = React.useState("error");
  const info = MOMENTS.find((item) => item.id === moment);
  const [text, setText] = React.useState(info?.before ?? "");
  const findings = React.useMemo(() => reviewText(text, { moment: moment === ANY ? undefined : moment }), [text, moment]);
  const clean = text.trim() !== "" && findings.length === 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <Select value={moment} onValueChange={setMoment}>
          <SelectTrigger aria-label="Dónde va el texto" className="w-full sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Cualquier momento</SelectItem>
            {MOMENTS.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Textarea value={text} onChange={(event) => setText(event.target.value)} rows={5} aria-label="Texto para revisar" placeholder="Escribe el texto tal como lo leerá la persona" />
        {info && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setText(info.before)}>
              Ver cómo no va
            </Button>
            <Button variant="outline" size="sm" onClick={() => setText(info.after)}>
              Ver cómo sí va
            </Button>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-3" aria-live="polite">
        <p className={cn("font-heading text-2xl font-bold", clean ? "text-success" : "text-text-primary")}>
          {text.trim() === "" ? "Escribe algo para revisarlo" : clean ? "Suena a Barberlytics" : `${findings.length} ${findings.length === 1 ? "cosa por cambiar" : "cosas por cambiar"}`}
        </p>
        {findings.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {findings.map((finding, index) => (
              <li key={`${finding.rule}-${finding.at}-${index}`} className="flex items-start gap-2.5 rounded-2xl bg-surface-subtle px-4 py-3">
                <ThemaIcon name={finding.level === "error" ? "error" : "warning"} size="sm" tone={finding.level === "error" ? "negative" : "warning"} className="mt-0.5 shrink-0" />
                <span className="min-w-0 text-sm leading-relaxed text-text-primary">
                  <span className="font-mono text-xs text-text-muted">{finding.rule} · </span>
                  {finding.message}
                </span>
              </li>
            ))}
          </ul>
        )}
        {info && (
          <p className="text-sm leading-relaxed text-text-secondary">
            <span className="font-semibold text-text-primary">En «{info.name}»: </span>
            {info.formula}
          </p>
        )}
      </div>
    </div>
  );
}
