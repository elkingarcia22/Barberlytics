import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLocalizer } from "@/i18n";
import type { PropGroup } from "../registry/propGroups";
import type { DocProp } from "../registry/types";
import { RuleText } from "./RuleText";

const HEAD = "px-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted";

/**
 * Referencia de props: la `<Table>` del sistema dentro de una `<Card>`.
 *
 * Dos columnas, no cuatro: con el tipo y el valor por defecto en las suyas, lo que explica cada prop
 * quedaba fuera de la vista en cualquier pantalla mediana. El tipo va debajo de la explicación y
 * parte en varias líneas, así que tampoco hay scroll lateral en el celular.
 */
export function PropsTable({ props }: { props: readonly DocProp[] }) {
  const tr = useLocalizer();

  return (
    <Card className="overflow-hidden">
      <Table className="table-fixed text-[13px]">
        <TableHeader className="bg-muted/40">
          <TableRow className="hover:bg-transparent">
            <TableHead className={`${HEAD} w-2/5 sm:w-56`}>Prop</TableHead>
            <TableHead className={HEAD}>Qué hace</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {props.map((prop) => (
            <TableRow key={prop.name} className="border-border/50">
              <TableCell className="whitespace-normal break-words px-4 py-3 align-top">
                <span className="font-mono text-xs font-semibold text-primary">{prop.name}</span>
                {prop.default && (
                  <span className="mt-1 block text-xs text-text-muted">
                    Por defecto <span className="font-mono">{prop.default}</span>
                  </span>
                )}
              </TableCell>
              <TableCell className="whitespace-normal break-words px-4 py-3 align-top text-text-secondary">
                <RuleText text={tr(prop.description)} />
                <span className="mt-1 block font-mono text-xs text-text-muted">{prop.type}</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

/** Las props en bloques con su nombre (`groupProps`); con uno solo, la tabla de siempre. */
export function PropsByGroup({ groups }: { groups: readonly PropGroup[] }) {
  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div key={group.title ?? "props"}>
          {group.title && (
            <h3 className="mb-3 flex items-baseline gap-2 text-base font-semibold text-text-primary">
              {group.isCode ? <code className="font-mono text-sm">{group.title}</code> : group.title}
              <span className="text-xs font-normal text-text-muted">{group.props.length}</span>
            </h3>
          )}
          <PropsTable props={group.props} />
        </div>
      ))}
    </div>
  );
}
