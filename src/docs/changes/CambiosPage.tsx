import * as React from "react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemaIcon } from "@/icons";
import { RuleText } from "../components/RuleText";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../pages/dos/DosDocLayout";
import { ALL_ENTRIES } from "../registry";
import { routeToHash } from "../router";
import { changesByDay, type ChangeDay, type ChangePiece, type SystemChange } from "./changes";
import { changesMarkdown } from "./changesMarkdown";

/** Cuántas piezas se ven antes de «Ver las demás»: el día que nació el sistema trae más de cien. */
const PIECES_SHOWN = 12;

const inSpanish = (iso: string, pattern: string) => format(parseISO(iso), pattern, { locale: es });
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function Pieces({ pieces }: { pieces: readonly ChangePiece[] }) {
  const [all, setAll] = React.useState(false);
  const shown = all ? pieces : pieces.slice(0, PIECES_SHOWN);
  const rest = pieces.length - shown.length;
  return (
    <ul className="flex flex-wrap items-center gap-1.5">
      {shown.map((piece) => (
        <li key={piece.id}>
          <Badge variant="outline" asChild>
            <a href={routeToHash({ kind: "component", id: piece.id })}>{piece.name}</a>
          </Badge>
        </li>
      ))}
      {rest > 0 && (
        <li>
          <Button type="button" variant="ghost" size="xs" onClick={() => setAll(true)}>
            Ver {rest} más
          </Button>
        </li>
      )}
    </ul>
  );
}

function ChangeRow({ change }: { change: SystemChange }) {
  return (
    <li className="space-y-2.5 py-5 first:pt-0 last:pb-0">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-text-primary">
            <RuleText text={change.title} />
          </h3>
          {change.kind === "breaking" && <Badge variant="negative">Rompe</Badge>}
          {(change.kind === "new" || change.kind === "docs") && <span className="text-sm tabular-nums text-text-muted">{change.pieces.length}</span>}
        </div>
        {change.body && (
          <p className="max-w-2xl text-sm text-text-secondary">
            <RuleText text={change.body} />
          </p>
        )}
        {change.action && (
          <p className="max-w-2xl text-sm text-text-primary">
            <span className="font-medium">Qué hacer: </span>
            <RuleText text={change.action} />
          </p>
        )}
      </div>
      {change.pieces.length > 0 && <Pieces pieces={change.pieces} />}
    </li>
  );
}

const ChangeList = ({ changes }: { changes: readonly SystemChange[] }) => (
  <ul className="divide-y divide-border/60">
    {changes.map((change) => (
      <ChangeRow key={`${change.kind}-${change.title}-${change.body}`} change={change} />
    ))}
  </ul>
);

const daySection = (day: ChangeDay, changes = day.changes) => ({
  id: `dia-${day.iso}`,
  title: inSpanish(day.iso, "d 'de' MMMM"),
  content: <ChangeList changes={changes} />,
});

/** Un grupo por mes, y al final solo lo que obliga a tocar código. */
function changeGroups(days: readonly ChangeDay[]): DosGroup[] {
  const months = [...new Set(days.map((day) => day.iso.slice(0, 7)))].map((month) => ({
    id: `mes-${month}`,
    label: capital(inSpanish(`${month}-01`, "MMMM yyyy")),
    sections: days.filter((day) => day.iso.startsWith(month)).map((day) => daySection(day)),
  }));
  const breaking = days.flatMap((day) => {
    const changes = day.changes.filter((change) => change.kind === "breaking");
    return changes.length > 0 ? [daySection(day, changes)] : [];
  });
  return breaking.length > 0 ? [...months, { id: "rompe", label: "Lo que rompe", sections: breaking }] : months;
}

/** «Cambios»: el historial de todas las fichas junto, por día. */
export function CambiosPage() {
  const days = React.useMemo(() => changesByDay(ALL_ENTRIES), []);
  const groups = React.useMemo(() => changeGroups(days), [days]);
  return (
    <DosDocLayout
      title="Cambios"
      lead="Qué piezas nacieron, cuáles cambiaron y qué obliga a tocar código."
      chips={<DosChip icon={<ThemaIcon name="calendar" className="size-3.5" />}>Último: {inSpanish(days[0].iso, "d MMM yyyy")}</DosChip>}
      actions={<CopyAction text={changesMarkdown(days)} label="Copiar para IA" variant="ghost" />}
      groups={groups}
    />
  );
}
