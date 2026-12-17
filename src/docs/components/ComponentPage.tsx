import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { useLocalizer } from "@/i18n";
import { CodeBlock } from "./CodeBlock";
import { defaultValues } from "./knobValues";
import { PropsTable } from "./PropsTable";
import { EntryContrast } from "./EntryContrast";
import { AnatomyStage, CasesGrid, HistoryList, InActionStage, KeyboardCard, PlaygroundCard, RulesCompare, SizesRuler, StatesCycler, VariantsGallery } from "./EntryVisuals";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../pages/dos/DosDocLayout";
import { GlowCard } from "../pages/dos/DosBits";
import { A11yChecklist, type A11yCheck } from "../pages/dos/contrastKit";
import { DOC_GROUPS, type DocEntry, type DocExample, type DocVisualItem } from "../registry/types";
import { findEntry } from "../registry";
import { routeToHash } from "../router";
import { SHOWCASE_COMPONENT_IDS, SHOWCASE_GROUP_LABEL, useShowcaseMode } from "../showcase";

/**
 * La ficha de cualquier componente del registro, con el molde del diseño nuevo (el de Botón y
 * Color): cabecera con chips y acciones, y la página partida en grupos —Uso, Qué hacer y qué no,
 * Código, Accesibilidad y Relacionados— que salen solos de lo que trae la entrada.
 */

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

/** Pinta como código lo que va entre comillas invertidas: `outline` → <code>outline</code>. */
function RuleText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, index) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code key={index} className="rounded-md bg-surface-subtle px-1.5 py-0.5 font-mono text-[0.85em] text-text-primary">
            {part.slice(1, -1)}
          </code>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

const RULE_TONES = {
  do: { label: "Haz", icon: "check", text: "text-success-text", chip: "bg-success text-success-foreground", wash: "from-success/10", bar: "bg-success" },
  dont: { label: "Evita", icon: "close", text: "text-destructive-text", chip: "bg-destructive text-destructive-foreground", wash: "from-destructive/10", bar: "bg-destructive" },
} as const;

function RuleColumn({ items, tone }: { items: string[]; tone: keyof typeof RULE_TONES }) {
  const look = RULE_TONES[tone];
  return (
    <div className="flex min-w-0 flex-col">
      <p className={cn("flex items-center gap-2.5 bg-gradient-to-b to-transparent px-5 pb-3 pt-4 text-sm font-bold", look.wash, look.text)}>
        <span className={cn("flex size-6 items-center justify-center rounded-full", look.chip)}>
          <ThemaIcon name={look.icon} className="size-3.5" />
        </span>
        {look.label}
        <span className="ml-auto font-mono text-xs font-medium text-text-muted">{items.length}</span>
      </p>
      <ol className="flex flex-col">
        {items.map((item, index) => (
          <li
            key={item}
            className="dos-rise group/rule relative flex gap-4 border-t border-border/50 px-5 py-4 transition-colors duration-200 hover:bg-muted/40"
            style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
          >
            {/* La marca de color entra al pasar por encima: señala la regla que se está leyendo. */}
            <span aria-hidden className={cn("absolute inset-y-3 left-0 w-0.5 origin-center scale-y-0 rounded-full transition-transform duration-300 ease-out-expo group-hover/rule:scale-y-100 motion-reduce:transition-none", look.bar)} />
            <span className="pt-0.5 font-mono text-xs text-text-muted">{String(index + 1).padStart(2, "0")}</span>
            <p className="text-[15px] leading-relaxed text-text-primary">
              <RuleText text={item} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Haz y evita en un solo panel partido en dos: filas numeradas, sin cajas dentro de la caja. */
function Guidelines({ does, donts }: { does: string[]; donts: string[] }) {
  return (
    <GlowCard className={cn("grid overflow-hidden", does.length && donts.length && "md:grid-cols-2 md:divide-x md:divide-border/50")}>
      {does.length > 0 && <RuleColumn items={does} tone="do" />}
      {donts.length > 0 && <RuleColumn items={donts} tone="dont" />}
    </GlowCard>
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

/** Un ejemplo del registro pintado como caso: mismo lienzo y misma tarjeta que los bloques visuales. */
function exampleAsCase(example: DocExample): DocVisualItem {
  return { id: example.id, label: example.title, note: example.description, code: example.code, render: example.render };
}

const COVERED_IDS = {
  variants: ["variants", "variantes", "types", "tipos"],
  sizes: ["sizes", "tamanos", "size"],
  states: ["states", "estados"],
} as const;

function useEntryGroups(entry: DocEntry): DosGroup[] {
  const tr = useLocalizer();
  const showcase = useShowcaseMode();
  const { playground, examples, guidelines, props, visual } = entry;
  const related = (entry.related ?? [])
    .map(findEntry)
    .filter((item): item is DocEntry => Boolean(item))
    .filter((item) => !showcase || SHOWCASE_COMPONENT_IDS.includes(item.id));

  const groups: DosGroup[] = [];

  // Casos: los que trae la entrada; si no, los ejemplos que ningún bloque visual ya cuenta.
  const covered = new Set<string>([
    ...(visual?.variants ? COVERED_IDS.variants : []),
    ...(visual?.sizes ? COVERED_IDS.sizes : []),
    ...(visual?.states ? COVERED_IDS.states : []),
  ]);
  const cases = visual?.cases?.items ?? examples.filter((example) => !covered.has(example.id)).map(exampleAsCase);
  const casesFromExamples = !visual?.cases;

  const uso = [
    ...(visual?.variants
      ? [{ id: "tipos", title: visual.variants.title ?? "Tipos", lead: visual.variants.lead ?? "Cada uno dice algo distinto. Toca uno.", content: <VariantsGallery items={visual.variants.items} label={`Tipos de ${entry.name}`} wide={visual.variants.layout === "wide"} /> }]
      : []),
    ...(visual?.anatomy ? [{ id: "anatomia", title: visual.anatomy.title ?? "Anatomía", lead: visual.anatomy.lead, content: <AnatomyStage render={visual.anatomy.render} marks={visual.anatomy.marks} /> }] : []),
    ...(visual?.sizes ? [{ id: "tamanos", title: "Tamaños", lead: visual.sizes.lead ?? "Pasa por encima para medirlos.", content: <SizesRuler items={visual.sizes.items} /> }] : []),
    ...(cases.length
      ? [{ id: "casos", title: visual?.cases?.title ?? (visual ? "Casos" : "Ejemplos"), lead: visual?.cases?.lead ?? "Cada uno resuelve algo concreto. Toca el icono de código para copiarlo.", content: <CasesGrid items={cases} wide={casesFromExamples} /> }]
      : []),
    ...(visual?.states ? [{ id: "estados", title: "Estados", lead: visual.states.lead ?? "Se recorren solos; elige uno para fijarlo.", content: <StatesCycler items={visual.states.items} /> }] : []),
    ...(visual?.inAction ? [{ id: "en-accion", title: "En acción", lead: visual.inAction.lead, content: <InActionStage render={visual.inAction.render} hint={visual.inAction.hint} /> }] : []),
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
          lead: "Lo que conviene y lo que no, en una línea cada una.",
          content: <Guidelines does={does} donts={donts} />,
        }] : []),
      ],
    });
  }

  groups.push({
    id: "codigo",
    label: "Código",
    sections: [
      ...(playground ? [{ id: "pruebalo", title: "Pruébalo", lead: "Mueve los controles: el código se escribe solo.", content: <PlaygroundCard playground={playground} /> }] : []),
      { id: "importar", title: "Importar", content: <ImportCard entry={entry} /> },
      ...(props?.length ? [{ id: "props", title: "Props", content: <PropsTable props={props} /> }] : []),
    ],
  });

  // Se miden los tipos; sin tipos, los primeros ejemplos; sin nada, la demo de los controles.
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
  ) : playground ? (
    playground.render(defaultValues(playground.controls) as Parameters<typeof playground.render>[0])
  ) : null;
  // Para el teclado: la pieza viva que mejor se recorre con Tab.
  const keyboardTarget = visual?.variants?.items[0]?.render ?? (playground ? () => playground.render(defaultValues(playground.controls) as Parameters<typeof playground.render>[0]) : examples[0]?.render);
  groups.push({
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      ...(sample || keyboardTarget
        ? [{
            id: "contraste-y-teclado",
            title: "Contraste y teclado",
            lead: "Cada texto medido en vivo con tu tema, y cómo se usa sin ratón.",
            content: (
              <div className="flex flex-col gap-4">
                {sample && <EntryContrast key={entry.id}>{sample}</EntryContrast>}
                {keyboardTarget && <KeyboardCard keys={visual?.keyboard} render={keyboardTarget} />}
              </div>
            ),
          }]
        : []),
      { id: "lista", title: "Antes de entregar", lead: "Repásalo en la pantalla que vas a entregar y márcalo.", content: <A11yChecklist checks={CHECKS} readyNote={`${entry.name} está listo para entregar.`} /> },
    ],
  });

  if (related.length) groups.push({ id: "relacionados", label: "Relacionados", sections: [{ id: "relacionados-lista", title: "Va bien con", lead: tr({ es: "Piezas que suelen ir cerca de esta.", en: "Pieces that usually sit near this one." }), content: <RelatedGrid items={related} /> }] });
  if (visual?.history?.length) groups.push({ id: "historial", label: "Historial", sections: [{ id: "cambios", title: "Cambios", lead: "Lo que ha cambiado y por qué.", content: <HistoryList items={visual.history} /> }] });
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
  const groups = useEntryGroups(entry);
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
