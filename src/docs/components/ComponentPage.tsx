import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLocalizer } from "@/i18n";
import { CodeBlock } from "./CodeBlock";
import { Knobs } from "./Knobs";
import { defaultValues } from "./knobValues";
import { PropsTable } from "./PropsTable";
import { EntryContrast } from "./EntryContrast";
import { InActionStage, RulesCompare, SizesRuler, StatesCycler, VariantsGallery } from "./EntryVisuals";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../pages/dos/DosDocLayout";
import { GlowCard } from "../pages/dos/DosBits";
import { A11yChecklist, type A11yCheck } from "../pages/dos/contrastKit";
import { DOC_GROUPS, type ControlValue, type DocEntry, type DocExample, type DocPlayground } from "../registry/types";
import { findEntry } from "../registry";
import { routeToHash } from "../router";
import { SHOWCASE_COMPONENT_IDS, SHOWCASE_GROUP_LABEL, useShowcaseMode } from "../showcase";

/**
 * La ficha de cualquier componente del registro, con el molde del diseño nuevo (el de Botón y
 * Color): cabecera con chips y acciones, y la página partida en grupos —Uso, Qué hacer y qué no,
 * Código, Accesibilidad y Relacionados— que salen solos de lo que trae la entrada.
 */

type Values = Record<string, ControlValue>;

/** Cuántos ejemplos se pintan para medir el contraste: suficientes para ver las variantes, no toda la ficha. */
const SAMPLE_EXAMPLES = 2;

const STATUS: Record<NonNullable<DocEntry["status"]>, { label: string; dot: string }> = {
  stable: { label: "Estable", dot: "bg-success" },
  beta: { label: "Beta", dot: "bg-warning" },
  legacy: { label: "Legacy", dot: "bg-text-muted" },
};

const LAYOUT_CLASSES: Record<NonNullable<DocExample["layout"]>, string> = {
  center: "items-center justify-center",
  start: "items-start justify-start",
  stretch: "items-stretch justify-stretch [&>*]:w-full",
};

/** El escenario de una demo: fondo de la app con la retícula tenue, para que una tarjeta se vea como en el producto. */
function Stage({ layout = "center", className, children }: { layout?: DocExample["layout"]; className?: string; children: React.ReactNode }) {
  return <div className={cn("docs-preview relative flex min-h-[240px] w-full min-w-0 overflow-x-auto bg-background p-card", LAYOUT_CLASSES[layout], className)}>{children}</div>;
}

function LivePlayground({ playground, values, onChange }: { playground: DocPlayground; values: Values; onChange: (key: string, value: ControlValue) => void }) {
  return (
    <GlowCard className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_260px]">
      <Stage layout={playground.layout} className="min-h-[320px]">
        {playground.render(values as Parameters<typeof playground.render>[0])}
      </Stage>
      <aside className="flex flex-col gap-4 border-t border-border/50 bg-card/60 p-5 md:border-l md:border-t-0">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-text-muted">
          <ThemaIcon name="settings" className="size-3.5" />
          Controles
        </p>
        <Knobs controls={playground.controls} values={values} onChange={onChange} />
      </aside>
    </GlowCard>
  );
}

function ExampleCard({ example }: { example: DocExample }) {
  const [showCode, setShowCode] = React.useState(false);
  return (
    <GlowCard>
      <Stage layout={example.layout} className={example.frameClassName}>
        {example.render()}
      </Stage>
      <div className="flex items-center justify-end border-t border-border/50 px-4 py-2">
        <Button type="button" variant="ghost" size="sm" aria-expanded={showCode} onClick={() => setShowCode((value) => !value)}>
          <ThemaIcon name="code" />
          {showCode ? "Ocultar código" : "Ver código"}
        </Button>
      </div>
      {showCode && <CodeBlock code={example.code} className="rounded-none border-0 border-t border-border/50" />}
    </GlowCard>
  );
}

/** Haz y evita en dos columnas: cada regla es una tarjeta con su señal, la mala con la buena enfrente. */
function Guidelines({ items, tone }: { items: string[]; tone: "do" | "dont" }) {
  const good = tone === "do";
  return (
    <div className="flex flex-col gap-3">
      <p className={cn("flex items-center gap-2 text-sm font-bold", good ? "text-success-text" : "text-destructive-text")}>
        <span className={cn("flex size-6 items-center justify-center rounded-full", good ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground")}>
          <ThemaIcon name={good ? "check" : "close"} className="size-3.5" />
        </span>
        {good ? "Haz" : "Evita"}
      </p>
      <ul className="flex flex-col gap-3">
        {items.map((item, index) => (
          <li
            key={item}
            className={cn(
              "dos-rise relative overflow-hidden rounded-2xl border bg-card/70 p-4 pl-5 text-[15px] leading-relaxed text-text-primary transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
              good ? "border-success/30" : "border-destructive/30"
            )}
            style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
          >
            <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1", good ? "bg-success" : "bg-destructive")} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ImportCard({ entry }: { entry: DocEntry }) {
  return (
    <GlowCard className="flex flex-col gap-4 p-5">
      <CodeBlock code={entry.importPath} />
      {entry.sourcePath && (
        <p className="flex items-center gap-2 text-sm text-text-muted">
          <ThemaIcon name="file" className="size-4" />
          <code className="font-mono text-xs">{entry.sourcePath}</code>
        </p>
      )}
    </GlowCard>
  );
}

function RelatedGrid({ items }: { items: DocEntry[] }) {
  const tr = useLocalizer();
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item, index) => (
        <li key={item.id} className="dos-rise" style={{ "--i": Math.min(index, 6) } as React.CSSProperties}>
          <a
            href={routeToHash({ kind: "component", id: item.id })}
            className="group/rel flex h-full flex-col gap-2 rounded-2xl border border-border/60 bg-card/70 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <span className="flex items-center justify-between gap-3 font-heading text-lg font-bold text-text-primary">
              {item.name}
              <ThemaIcon name="arrowRight" className="size-4 text-text-muted transition-transform group-hover/rel:translate-x-1 group-hover/rel:text-primary" />
            </span>
            <span className="line-clamp-2 text-sm text-text-secondary">{tr(item.description)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Lo que se revisa de cualquier componente antes de entregar la pantalla. */
const CHECKS: readonly A11yCheck[] = [
  { id: "contrast", title: "Contraste", detail: "Cada texto con al menos 4,5 : 1 sobre su fondo; 3 : 1 si es grande.", code: "text-text-secondary" },
  { id: "keyboard", title: "Teclado", detail: "Todo lo que se toca se alcanza con Tab y se activa con Enter o espacio.", code: "<button>" },
  { id: "focus", title: "Foco visible", detail: "El anillo de foco se ve en claro y en oscuro; nunca se quita.", code: "focus-visible:ring-2" },
  { id: "name", title: "Nombre accesible", detail: "Un icono solo lleva aria-label; un campo, su etiqueta.", code: "aria-label" },
  { id: "motion", title: "Menos movimiento", detail: "Con «reducir movimiento» no hay animaciones de adorno.", code: "motion-reduce:" },
];

function aiBrief(entry: DocEntry, description: string): string {
  const lines = [`Usa ${entry.name}: ${entry.importPath}.`, description];
  if (entry.guidelines?.do?.length) lines.push(`Haz: ${entry.guidelines.do.join(" · ")}`);
  if (entry.guidelines?.dont?.length) lines.push(`Evita: ${entry.guidelines.dont.join(" · ")}`);
  if (entry.props?.length) lines.push(`Props: ${entry.props.map((prop) => `${prop.name}: ${prop.type}`).join("; ")}`);
  return lines.join("\n");
}

function useEntryGroups(entry: DocEntry, values: Values, onChange: (key: string, value: ControlValue) => void): DosGroup[] {
  const tr = useLocalizer();
  const showcase = useShowcaseMode();
  const { playground, examples, guidelines, props, visual } = entry;
  const related = (entry.related ?? [])
    .map(findEntry)
    .filter((item): item is DocEntry => Boolean(item))
    .filter((item) => !showcase || SHOWCASE_COMPONENT_IDS.includes(item.id));

  const groups: DosGroup[] = [];
  // Un ejemplo que ya cuenta un bloque visual (sus variantes, tamaños o estados) no se repite debajo.
  const covered = new Set<string>([
    ...(visual?.variants ? ["variants", "variantes", "types", "tipos"] : []),
    ...(visual?.sizes ? ["sizes", "tamanos", "size"] : []),
    ...(visual?.states ? ["states", "estados"] : []),
  ]);
  const uso = [
    ...(visual?.variants
      ? [{ id: "variantes", title: visual.variants.title ?? "Variantes", lead: visual.variants.lead ?? "Cada una dice algo distinto. Toca una.", content: <VariantsGallery items={visual.variants.items} label={`Variantes de ${entry.name}`} wide={visual.variants.layout === "wide"} /> }]
      : []),
    ...(visual?.sizes ? [{ id: "tamanos", title: "Tamaños", lead: visual.sizes.lead ?? "Pasa por encima para medirlos.", content: <SizesRuler items={visual.sizes.items} /> }] : []),
    ...(visual?.states ? [{ id: "estados", title: "Estados", lead: visual.states.lead ?? "Se recorren solos; elige uno para fijarlo.", content: <StatesCycler items={visual.states.items} /> }] : []),
    ...(visual?.inAction ? [{ id: "en-accion", title: "En acción", lead: visual.inAction.lead, content: <InActionStage render={visual.inAction.render} hint={visual.inAction.hint} /> }] : []),
    ...(playground ? [{ id: "pruebalo", title: "Pruébalo", lead: "Mueve los controles y mira cómo cambia.", content: <LivePlayground playground={playground} values={values} onChange={onChange} /> }] : []),
    ...examples.filter((example) => !covered.has(example.id)).map((example) => ({ id: `example-${example.id}`, title: example.title, lead: example.description, content: <ExampleCard example={example} /> })),
  ];
  if (uso.length) groups.push({ id: "uso", label: "Uso", sections: uso });

  const does = guidelines?.do ?? [];
  const donts = guidelines?.dont ?? [];
  const rules = visual?.rules ?? [];
  if (does.length || donts.length || rules.length) {
    groups.push({
      id: "reglas",
      label: "Qué hacer y qué no",
      sections: [
        ...(rules.length ? [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <RulesCompare rules={rules} /> }] : []),
        ...(does.length || donts.length ? [{
          id: rules.length ? "mas-reglas" : "haz-y-evita",
          title: rules.length ? "Más reglas" : "Haz y evita",
          lead: "Las reglas de uso, una por tarjeta.",
          content: (
            <div className={cn("grid gap-6", does.length && donts.length && "md:grid-cols-2")}>
              {does.length > 0 && <Guidelines items={does} tone="do" />}
              {donts.length > 0 && <Guidelines items={donts} tone="dont" />}
            </div>
          ),
        }] : []),
      ],
    });
  }

  groups.push({
    id: "codigo",
    label: "Código",
    sections: [
      { id: "importar", title: "Importar", content: <ImportCard entry={entry} /> },
      ...(playground
        ? [{ id: "codigo-vivo", title: "Lo que probaste", lead: "El código de los controles tal como los dejaste en Uso.", content: <CodeBlock code={playground.code(values as Parameters<typeof playground.code>[0])} /> }]
        : []),
      ...(props?.length ? [{ id: "props", title: "Props", content: <PropsTable props={props} /> }] : []),
    ],
  });

  // Se miden los ejemplos (traen las variantes de verdad); sin ejemplos, la demo de los controles.
  const measured = examples.slice(0, SAMPLE_EXAMPLES);
  const sample = visual?.variants ? (
    <div className="flex w-full flex-wrap items-center justify-center gap-6">
      {visual.variants.items.map((item) => (
        <div key={item.id} className="flex min-w-0 justify-center">
          {item.render()}
        </div>
      ))}
    </div>
  ) : measured.length ? (
    <div className="flex w-full flex-col items-center gap-8">
      {measured.map((example) => (
        <div key={example.id} className={cn("flex w-full min-w-0", LAYOUT_CLASSES[example.layout ?? "center"])}>
          {example.render()}
        </div>
      ))}
    </div>
  ) : (
    playground?.render(values as Parameters<typeof playground.render>[0])
  );
  groups.push({
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      ...(sample
        ? [{ id: "contraste", title: "Contraste en vivo", lead: "Cada texto del componente, medido con tu tema. Pasa por la lista para señalarlo.", content: <EntryContrast key={visual?.variants || measured.length ? entry.id : `${entry.id}-${JSON.stringify(values)}`}>{sample}</EntryContrast> }]
        : []),
      { id: "lista", title: "Antes de entregar", lead: "Repásalo en la pantalla que vas a entregar y márcalo.", content: <A11yChecklist checks={CHECKS} readyNote={`${entry.name} está listo para entregar.`} /> },
    ],
  });

  if (related.length) groups.push({ id: "relacionados", label: "Relacionados", sections: [{ id: "relacionados-lista", title: "Va bien con", lead: tr({ es: "Piezas que suelen ir cerca de esta.", en: "Pieces that usually sit near this one." }), content: <RelatedGrid items={related} /> }] });
  return groups;
}

/**
 * Las fichas que ya tienen su página hecha a mano con el diseño nuevo: se muestran tal cual en vez
 * del molde genérico. Van perezosas para no cargar su código en las demás fichas.
 */
const CUSTOM_PAGES: Readonly<Record<string, React.LazyExoticComponent<() => React.ReactElement>>> = {
  button: React.lazy(() => import("../pages/dos/DosButton").then((module) => ({ default: module.DosButton }))),
};

export function ComponentPage({ entry }: { entry: DocEntry }) {
  const Custom = CUSTOM_PAGES[entry.id];
  if (Custom) {
    return (
      <React.Suspense fallback={null}>
        <Custom key={entry.id} />
      </React.Suspense>
    );
  }
  return <EntryPage key={entry.id} entry={entry} />;
}

function EntryPage({ entry }: { entry: DocEntry }) {
  const tr = useLocalizer();
  const showcase = useShowcaseMode();
  const group = DOC_GROUPS.find((item) => item.id === entry.group);
  const [values, setValues] = React.useState<Values>(() => (entry.playground ? defaultValues(entry.playground.controls) : {}));
  const onChange = React.useCallback((key: string, value: ControlValue) => setValues((prev) => ({ ...prev, [key]: value })), []);
  const groups = useEntryGroups(entry, values, onChange);
  const description = tr(entry.description);
  const status = STATUS[entry.status ?? "stable"];

  return (
    <DosDocLayout
      title={entry.name}
      lead={description}
      chips={
        <>
          {showcase ? (
            <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>{tr(SHOWCASE_GROUP_LABEL)}</DosChip>
          ) : (
            group && (
              <a href={routeToHash({ kind: "group", id: group.id })} className="rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>{tr(group.label)}</DosChip>
              </a>
            )
          )}
          <DosChip icon={<span className={cn("size-1.5 rounded-full", status.dot)} />}>{status.label}</DosChip>
          {entry.tags?.slice(0, 3).map((tag) => <DosChip key={tag}>{tag}</DosChip>)}
        </>
      }
      actions={
        <>
          <CopyAction text={entry.importPath} label="Copiar import" />
          <CopyAction text={aiBrief(entry, description)} label="Copiar para IA" variant="ghost" />
        </>
      }
      groups={groups}
    />
  );
}
