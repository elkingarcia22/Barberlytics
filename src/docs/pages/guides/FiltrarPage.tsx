import * as React from "react";
import { EmptyState } from "@/components/feedback";
import type { ConditionGroup } from "@/lib/conditions";
import { AppliedFilter, ConditionBuilder, FilterBar, FilterPanel, FilterPanelSelect, FilterPanelSwitch, type ConditionField } from "@/components/filters";
import { FilterSortHeader } from "@/components/data-display";
import { MetricCard } from "@/components/charts";
import { SearchField } from "@/components/search";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "../../components/CodeBlock";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import type { DosGroup } from "../dos/DosDocLayout";
import { DecisionPicker, type DecisionItem } from "./DecisionPicker";
import { BARBER_OPTIONS, CLIENTS, RHYTHM_LABEL, money } from "./patrones/data";
import { DemoScreen, PatternPage, PeopleList, RuleRows, Sketch, SketchRows } from "./patrones/kit";

const RHYTHM_OPTIONS = Object.values(RHYTHM_LABEL);
const PERIODS = [
  { value: "30", label: "Últimos 30 días" },
  { value: "90", label: "Últimos 90 días" },
];
const CONDITION_FIELDS: readonly ConditionField[] = [
  { id: "visits", label: "Visitas", type: "number", operators: ["gte", "lte"] },
  { id: "rhythm", label: "Ritmo", type: "select", operators: ["is", "isNot"], options: Object.entries(RHYTHM_LABEL).map(([value, label]) => ({ value, label })) },
];
const ALL_BARBERS = [{ value: "todos", label: "Todos los barberos" }, ...BARBER_OPTIONS];

function ColumnFilter() {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set(["Van tarde"]));
  const toggle = (option: string) => setSelected((current) => (current.has(option) ? new Set() : new Set([option])));
  return (
    <div className="w-full max-w-sm rounded-2xl border border-border/60 bg-surface p-4">
      <FilterSortHeader label="Ritmo" single options={RHYTHM_OPTIONS} selected={selected} onToggleFilter={toggle} onClearFilter={() => setSelected(new Set())} sortActive={false} />
      <div className="mt-3">
        <SketchRows />
      </div>
    </div>
  );
}

function PanelFilter() {
  const [barber, setBarber] = React.useState<string | null>("Mateo Ruiz");
  const [late, setLate] = React.useState(true);
  const clear = () => {
    setBarber(null);
    setLate(false);
  };
  return (
    <FilterPanel count={Number(barber !== null) + Number(late)} onClear={clear} align="center">
      <FilterPanelSelect id="dec-barber" label="Barbero" value={barber} anyLabel="Cualquiera" options={BARBER_OPTIONS} onChange={setBarber} />
      <FilterPanelSwitch label="Solo los que van tarde" hint="Pasaron su ritmo de siempre" checked={late} onCheckedChange={setLate} />
    </FilterPanel>
  );
}

const DECISIONS: readonly DecisionItem[] = [
  { id: "column", when: "Filtrar por un dato que ya es columna", use: "El filtro en el título de la columna.", href: "#/components/data-list-block", preview: <ColumnFilter /> },
  { id: "panel", when: "Combinar tres criterios o más", use: "El botón «Filtros» con su panel.", href: "#/components/filter-panel", preview: <PanelFilter /> },
  { id: "conditions", when: "Armar un segmento que se guarda: «al menos 5 visitas y sin cita»", use: "Las condiciones, en un cajón.", href: "#/components/condition-builder", preview: <ConditionsPreview /> },
  {
    id: "scope",
    when: "Decidir de qué salen las cifras de un tablero",
    use: "La barra de alcance, arriba y siempre a la vista.",
    href: "#/components/filter-bar",
    preview: <FilterBar className="w-full max-w-xl" title="Alcance" filters={<><SingleSelect options={PERIODS} className="w-full sm:w-52" value="90" aria-label="Periodo" /><SingleSelect options={ALL_BARBERS} className="w-full sm:w-52" value="todos" aria-label="Barbero" /></>} />,
  },
  { id: "search", when: "Encontrar a alguien por su nombre", use: "El buscador de la lista.", href: "#/components/search-field", preview: <SearchPreview /> },
];

function ConditionsPreview() {
  const [value, setValue] = React.useState<ConditionGroup>({ match: "all", items: [{ field: "visits", operator: "gte", value: 5 }, { field: "rhythm", operator: "is", value: ["late"] }] });
  return <ConditionBuilder className="w-full max-w-lg text-left" fields={CONDITION_FIELDS} value={value} onChange={setValue} />;
}

function SearchPreview() {
  const [value, setValue] = React.useState("Andr");
  return <SearchField className="w-full max-w-xs" value={value} onChange={setValue} placeholder="Buscar cliente" aria-label="Buscar cliente" />;
}

/** Una lista que se busca y se filtra de verdad: los chips, el conteo y la salida cuando no queda nadie. */
function FilteredListDemo() {
  const [search, setSearch] = React.useState("");
  const [barber, setBarber] = React.useState<string | null>("Mateo Ruiz");
  const [late, setLate] = React.useState(false);
  const count = Number(barber !== null) + Number(late);
  const clear = () => {
    setSearch("");
    setBarber(null);
    setLate(false);
  };
  const people = CLIENTS.filter((client) => (!barber || client.barber === barber) && (!late || client.rhythm === "late") && client.name.toLowerCase().includes(search.trim().toLowerCase()));
  const lateCount = CLIENTS.filter((client) => client.rhythm === "late" && (!barber || client.barber === barber)).length;
  return (
    <DemoScreen>
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <p className="text-base font-semibold text-text-primary">Clientes</p>
          <p className="text-sm tabular-nums text-text-muted" aria-live="polite">
            {people.length} de {CLIENTS.length}
          </p>
        </div>
        <SearchField size="sm" className="w-full sm:w-56" value={search} onChange={setSearch} placeholder="Buscar cliente" aria-label="Buscar cliente en la lista" />
        <FilterPanel count={count} onClear={clear}>
          <FilterPanelSelect id="list-barber" label="Barbero" value={barber} anyLabel="Cualquiera" options={BARBER_OPTIONS} onChange={setBarber} />
          <FilterPanelSwitch label="Solo los que van tarde" hint="Pasaron su ritmo de siempre" count={String(lateCount)} checked={late} onCheckedChange={setLate} />
        </FilterPanel>
      </div>
      {count > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {barber && <AppliedFilter label="Barbero" value={barber} onRemove={() => setBarber(null)} />}
          {late && <AppliedFilter label="Ritmo" value="Van tarde" onRemove={() => setLate(false)} />}
          <Button size="sm" variant="ghost" onClick={clear}>
            Limpiar
          </Button>
        </div>
      )}
      {people.length > 0 ? (
        <PeopleList people={people.slice(0, 5)} />
      ) : (
        <EmptyState
          variant="filtered"
          title="Ningún cliente coincide"
          action={
            <Button size="sm" variant="outline" onClick={clear}>
              Limpiar filtros
            </Button>
          }
        />
      )}
    </DemoScreen>
  );
}

function ScopeDemo() {
  const [period, setPeriod] = React.useState("90");
  const [barber, setBarber] = React.useState("todos");
  const people = CLIENTS.filter((client) => barber === "todos" || client.barber === barber);
  const seen = people.filter((client) => client.days <= Number(period));
  const touched = period !== "90" || barber !== "todos";
  const reset = () => {
    setPeriod("90");
    setBarber("todos");
  };
  return (
    <DemoScreen>
      <FilterBar
        title="Alcance"
        filters={
          <>
            <SingleSelect options={PERIODS} className="w-full sm:w-52" value={period} onValueChange={(value) => setPeriod(value ?? "90")} aria-label="Periodo de las cifras" />
            <SingleSelect options={ALL_BARBERS} className="w-full sm:w-52" value={barber} onValueChange={(value) => setBarber(value ?? "todos")} aria-label="Barbero de las cifras" />
          </>
        }
        summary={`Las cifras salen de ${people.length} clientes`}
        onClearFilters={touched ? reset : undefined}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <MetricCard label="Vinieron en el periodo" value={seen.length} caption={`de ${people.length} clientes`} />
        <MetricCard label="Lo que dejan al año" value={money(seen.reduce((sum, client) => sum + client.perYear, 0))} caption="si siguen viniendo" />
      </div>
    </DemoScreen>
  );
}

const SEARCHES = [
  { name: "Toda la plataforma", text: "⌘K. Lleva a un cliente, una cita o una pantalla desde cualquier sitio." },
  { name: "Una tabla", text: "El buscador de DataListBlock: se enciende con searchBy y va en la cabecera." },
  { name: "Un cajón o un panel", text: "SearchField pequeño, encima de la lista. Solo si hay más de ocho filas." },
  { name: "Una persona", text: "Por nombre, celular o correo en el mismo campo. No se pide elegir por cuál." },
];

const RULES: readonly DosCase[] = [
  {
    title: "Lo filtrado se ve sin abrir nada",
    bad: {
      note: "Faltan clientes y nada dice por qué.",
      node: (
        <Sketch>
          <div className="flex justify-end"><Button size="sm" variant="outline">Filtros</Button></div>
          <SketchRows />
        </Sketch>
      ),
    },
    good: {
      note: "El conteo en el botón, un chip por criterio y «Limpiar» al final.",
      node: (
        <Sketch>
          <div className="flex justify-end"><Button size="sm" variant="outline">Filtros · 2</Button></div>
          <div className="flex flex-wrap items-center gap-2">
            <AppliedFilter label="Barbero" value="Mateo" onRemove={() => undefined} />
            <AppliedFilter label="Ritmo" value="Van tarde" onRemove={() => undefined} />
            <Button size="sm" variant="ghost">Limpiar</Button>
          </div>
          <SketchRows />
        </Sketch>
      ),
    },
  },
  {
    title: "Buscar no es filtrar",
    bad: {
      note: "La búsqueda escondida en el panel: dos toques para lo más usado.",
      node: (
        <Sketch>
          <div className="ml-auto w-64 space-y-3 rounded-xl border border-border/60 bg-surface p-3 shadow-premium">
            <SearchField size="sm" value="" onChange={() => undefined} placeholder="Nombre" aria-label="Nombre" />
            <SketchRows count={2} />
          </div>
        </Sketch>
      ),
    },
    good: {
      note: "El buscador siempre a la vista, junto al botón de filtros.",
      node: (
        <Sketch>
          <div className="flex items-center gap-2">
            <SearchField size="sm" className="flex-1" value="" onChange={() => undefined} placeholder="Buscar cliente" aria-label="Buscar cliente" />
            <Button size="sm" variant="outline">Filtros</Button>
          </div>
          <SketchRows />
        </Sketch>
      ),
    },
  },
];

const CODE = `const url = useUrlState();
const barbero = url.get("barbero");
const limpiar = () => url.setMany({ barbero: null, ritmo: null });

<DataListBlock
  title="Clientes"
  searchBy={(row) => \`\${row.name} \${row.phone}\`}
  filters={
    <FilterPanel count={puestos} onClear={limpiar}>
      <FilterPanelSelect id="barbero" label="Barbero" value={barbero} anyLabel="Cualquiera"
        options={BARBEROS} onChange={(value) => url.set("barbero", value)} />
    </FilterPanel>
  }
  emptyState={<EmptyState variant="filtered" title="Ningún cliente coincide" action={…} />}
/>

// Encima de un tablero: el alcance de todas sus cifras
<FilterBar title="Alcance" filters={…} summary="28 respuestas de 140 visitas" onClearFilters={limpiar} />`;

const BRIEF =
  "Filtrar en Vaho, cuatro niveles: un dato que ya es columna → FilterSortHeader en su título; combinar tres o más criterios → FilterPanel con FilterPanelSelect y FilterPanelSwitch; comparar, excluir o mezclar «y» con «o» para un segmento → ConditionBuilder en un cajón, evaluado con matchesConditions; el alcance de un tablero (periodo, sede, barbero) → FilterBar arriba con summary. Lo aplicado siempre se ve fuera como AppliedFilter y «Limpiar» va al final. La búsqueda nunca va dentro del panel: DataListBlock searchBy en tablas, SearchField sm en cajones, ⌘K para toda la plataforma. Sin resultados: EmptyState variant=\"filtered\" con «Limpiar filtros». Todo en la URL con useUrlState.";

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "cual-usar", title: "Qué filtro usar", lead: "Son cuatro niveles, y la búsqueda aparte.", content: <DecisionPicker items={DECISIONS} label="Qué se necesita" /> },
      { id: "lista", title: "En una lista", lead: "Busca, abre «Filtros» y quita un chip. Si no queda nadie, la salida es limpiar.", content: <FilteredListDemo /> },
      { id: "tablero", title: "En un tablero", lead: "La barra decide de qué salen todas las cifras, y lo dice.", content: <ScopeDemo /> },
      { id: "buscar", title: "Qué buscador va dónde", content: <RuleRows rows={SEARCHES} /> },
    ],
  },
  { id: "reglas", label: "Qué hacer y qué no", sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }] },
  { id: "codigo", label: "Código", sections: [{ id: "codigo-filtrar", title: "Lista y tablero", content: <CodeBlock code={CODE} language="tsx" /> }] },
];

/** Los cuatro niveles de filtro, la búsqueda y cómo se ve lo que está puesto. */
export function FiltrarPage() {
  return <PatternPage title="Filtrar y buscar" lead="Qué filtro usar en cada sitio y cómo se ve lo que está puesto." pieces="FilterPanel · ConditionBuilder · FilterBar · SearchField" brief={BRIEF} groups={GROUPS} link={{ href: "#/components/filter-panel", label: "Ficha de FilterPanel" }} />;
}
