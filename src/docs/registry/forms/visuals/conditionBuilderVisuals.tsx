import * as React from "react";
import { AppliedFilter, ConditionBuilder, FilterPanel, FilterPanelSelect, describeConditions, type ConditionField } from "@/components/filters";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { useLocale } from "@/i18n";
import { EMPTY_CONDITIONS, matchesConditions, type ConditionGroup, type ConditionRule } from "@/lib/conditions";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";

/** La ficha de ConditionBuilder: segmentos de clientes de la barbería. */

export const CLIENT_FIELDS: readonly ConditionField[] = [
  { id: "visits", label: "Visitas", type: "number", operators: ["gte", "lte", "eq"] },
  { id: "days", label: "Días sin venir", type: "number", suffix: "días", operators: ["gte", "lte"] },
  { id: "stage", label: "Etapa", type: "select", operators: ["is", "isNot"], options: [{ value: "new", label: "Nuevo" }, { value: "repeat", label: "Repite" }, { value: "vip", label: "VIP" }] },
  { id: "tags", label: "Etiquetas", type: "select", options: [{ value: "cera", label: "Cera mate" }, { value: "barba", label: "Barba" }] },
  { id: "name", label: "Nombre", type: "text", operators: ["contains", "notContains"] },
];

const CLIENTS = [
  { name: "Santiago Pérez", visits: 14, days: 12, stage: "vip", tags: ["barba"] },
  { name: "Andrés Gómez", visits: 7, days: 48, stage: "repeat", tags: ["cera"] },
  { name: "Julián Torres", visits: 9, days: 61, stage: "vip", tags: [] },
  { name: "Mateo Rojas", visits: 1, days: 35, stage: "new", tags: ["barba"] },
  { name: "Felipe Moreno", visits: 4, days: 20, stage: "repeat", tags: [] },
];

const rule = (field: string, operator: ConditionRule["operator"], value: ConditionRule["value"]): ConditionRule => ({ field, operator, value });
export const ONE: ConditionGroup = { match: "all", items: [rule("visits", "gte", 5)] };
export const TWO: ConditionGroup = { match: "all", items: [rule("visits", "gte", 5), rule("days", "gte", 30)] };
export const NESTED: ConditionGroup = { match: "all", items: [rule("days", "gte", 30), { match: "any", items: [rule("stage", "is", ["vip"]), rule("tags", "is", ["cera"])] }] };

export function Builder({ initial = EMPTY_CONDITIONS, ...props }: { initial?: ConditionGroup } & Partial<Omit<React.ComponentProps<typeof ConditionBuilder>, "value" | "onChange">>) {
  const [value, setValue] = React.useState(initial);
  return <ConditionBuilder fields={CLIENT_FIELDS} {...props} value={value} onChange={setValue} className="w-full max-w-lg text-left" />;
}

/** Las condiciones y a quiénes dejan: se arma arriba y la lista responde. */
export function SegmentScene() {
  const { t } = useLocale();
  const [value, setValue] = React.useState(NESTED);
  const shown = CLIENTS.filter((client) => matchesConditions(value, (field) => client[field as keyof typeof client]));
  const sentence = describeConditions(value, CLIENT_FIELDS, t);
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 text-left">
      <ConditionBuilder fields={CLIENT_FIELDS} value={value} onChange={setValue} />
      <p className="text-sm text-text-secondary" role="status">
        <span className="font-semibold tabular-nums text-text-primary">{shown.length} de {CLIENTS.length}</span>
        {sentence && ` · ${sentence}`}
      </p>
      {shown.length > 0 ? (
        <ListItemGroup>
          {shown.map((client) => (
            <ListItem key={client.name} size="sm" title={client.name} description={`${client.visits} visitas · hace ${client.days} días`} />
          ))}
        </ListItemGroup>
      ) : (
        <EmptyState variant="filtered" title="Nadie cumple las condiciones" description="Quita una o cambia «todas» por «alguna»." />
      )}
    </div>
  );
}

const Small = ({ value, height, width = 460 }: { value: ConditionGroup; height: number; width?: number }) => (
  <Miniature width={width} height={height} scale={0.62}>
    <Builder initial={value} />
  </Miniature>
);

export const conditionBuilderVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una fila por condición. Crece hasta donde haga falta. Toca uno.",
    items: [
      { id: "one", label: "Una condición", note: "Dato, comparación y valor.", code: "<ConditionBuilder fields={FIELDS} value={value} onChange={setValue} />", render: () => <Small value={ONE} height={150} /> },
      { id: "two", label: "Todas o alguna", note: "Con dos o más aparece cómo se combinan.", code: '{ match: "all", items: [visitas, días] }', render: () => <Small value={TWO} height={250} /> },
      { id: "group", label: "Con un grupo", note: "Para mezclar «y» con «o». La raya dice qué va junto.", code: '{ match: "all", items: [días, { match: "any", items: [etapa, etiquetas] }] }', render: () => <Small value={NESTED} height={400} /> },
    ],
  },
  anatomy: {
    lead: "Cómo se combinan, las condiciones y los botones para agregar.",
    render: () => (
      <Pinned pins={[{ left: "-5%", top: "3%" }, { left: "-5%", top: "32%" }, { left: "-5%", top: "93%" }]}>
        <Miniature width={380} height={270} scale={0.54}>
          <Builder initial={TWO} />
        </Miniature>
      </Pinned>
    ),
    marks: ["«Cumple todas» o «Cumple alguna». Solo sale con dos o más.", "La fila: el dato decide qué comparaciones hay y con qué se elige el valor.", "«Agregar condición» y «Agregar grupo». Al llegar al tope se apagan."],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", note: "Sin condiciones entran todos, y lo dice.", render: () => <Miniature width={300} height={110} scale={0.62}><Builder /></Miniature> },
      { id: "half", label: "A medio llenar", note: "Una fila sin valor no filtra: compactConditions la quita.", render: () => <Small value={{ match: "all", items: [rule("stage", "is", null)] }} height={190} width={300} /> },
      { id: "disabled", label: "Deshabilitado", note: "Se lee, no se cambia.", render: () => <Miniature width={300} height={190} scale={0.62}><Builder initial={ONE} disabled /></Miniature> },
    ],
  },
  inAction: { lead: "Los que llevan un mes sin venir y son VIP o usan cera: la lista cambia con cada condición.", hint: "Cambia «Cumple alguna» por «Cumple todas»", render: () => <SegmentScene /> },
  rules: [
    {
      title: "Solo cuando iguala no alcanza",
      bad: { note: "Tres pasos para elegir una etapa.", render: () => <Small value={{ match: "all", items: [rule("stage", "is", ["vip"])] }} height={150} /> },
      good: { note: "Un filtro que iguala va en FilterPanel, a un toque.", render: () => <FilterPanel count={1} onClear={() => undefined}><FilterPanelSelect id="rule-stage" label="Etapa" value="vip" anyLabel="Cualquiera" options={[{ value: "vip", label: "VIP" }]} onChange={() => undefined} /></FilterPanel> },
    },
    {
      title: "Lo puesto se lee en una frase",
      bad: { note: "«2 condiciones»: hay que abrirlas para saber cuáles.", render: () => <AppliedFilter label="Condiciones" value="2" onRemove={() => undefined} /> },
      good: { note: "describeConditions las cuenta enteras.", render: () => <AppliedFilter label="Condiciones" value="Visitas es al menos 5 y Días sin venir es al menos 30 días" onRemove={() => undefined} /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por el dato, la comparación, el valor y la cruz de cada fila" },
    { key: "↑ ↓ / Enter", does: "en una lista, recorren y eligen" },
    { key: "Escape", does: "cierra la lista abierta sin cambiar nada" },
  ],
  checks: [
    { id: "compact", title: "Se guarda lo completo", detail: "Antes de aplicar o guardar pasa por compactConditions.", code: "onApply(compactConditions(draft))" },
    { id: "same", title: "La misma regla en los dos lados", detail: "La lista y el servidor evalúan con matchesConditions, no con otra copia.", code: "matchesConditions(group, read)" },
    { id: "reject", title: "Lo que no se entiende se rechaza", detail: "readConditions devuelve null entero: quitar una condición en silencio deja entrar a más gente.", code: "readConditions(body.conditions, TYPES)" },
    { id: "count", title: "Cuántos cumplen, a la vista", detail: "Mientras se arma, di cuántos quedan.", code: "Cumplen 12 de 90" },
  ],
  history: [{ date: "18 dic 2026", title: "Nace ConditionBuilder", body: "En Clientes y en los destinatarios de una campaña. El filtro es JSON: se guarda en un grupo y viaja en la dirección." }],
};
