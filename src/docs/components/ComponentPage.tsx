import * as React from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { useLocalizer } from "@/i18n";
import { defaultValues } from "./knobValues";
import { PropsByGroup } from "./PropsTable";
import { RuleText } from "./RuleText";
import { ChooseGuide } from "./ChooseGuide";
import { LayeredContrast } from "./EntryContrastLayers";
import { FocusWalk } from "./EntryA11y";
import { VisionLens } from "../pages/dos/DosColorLens";
import { AnatomyStage, CasesGrid, ExampleHero, Guidelines, HistoryList, InActionStage, PlaygroundCard, RecipeCard, RulesCompare, SizesRuler, StatesCycler, VariantsGallery } from "./EntryVisuals";
import { CopyMenu, DosChip, DosDocLayout, type CopyOption, type DosGroup } from "../pages/dos/DosDocLayout";
import { NATIVE_IMPLEMENTATIONS, nativeAiBrief } from "../mobile/nativeImplementations";
import { A11yChecklist, type A11yCheck } from "../pages/dos/contrastKit";
import { DOC_GROUPS, type DocEntry, type DocExample, type DocVisualItem } from "../registry/types";
import { findEntry, findGroup } from "../registry";
import { groupProps } from "../registry/propGroups";
import { GlowCard } from "../pages/dos/DosBits";
import { LivePreview } from "../pages/dos/LivePreview";
import { routeToHash } from "../router";
import { SHOWCASE_COMPONENT_IDS, SHOWCASE_GROUP_LABEL, useShowcaseMode } from "../showcase";
import { mobileInfo } from "../mobile/mobilePlatform";
import { appChangeText } from "../mobile/diffRows";
import { PlatformCompare, type PlatformAspect } from "../mobile/PlatformCompare";
import { PlatformDiff, PlatformImport, PlatformViewBar, PlatformViewProvider } from "../mobile/PlatformView";
import { diffSectionFor, MOBILE_LOOK_CLASS, usePlatformView } from "../mobile/platformViewState";

/**
 * La ficha de cualquier componente del registro, con el molde del diseño nuevo (el de Botón y
 * Color): cabecera con chips y acciones, la pieza viva lo primero y la página partida en grupos —Uso, Qué hacer y qué no,
 * Código, Accesibilidad y Relacionados— que salen solos de lo que trae la entrada.
 */

/** Cuántos tipos o casos se miden en el contraste: los que caben en la lista sin hacerla eterna. */
const CONTRAST_MAX = 8;

const STATUS: Record<NonNullable<DocEntry["status"]>, { label: string; dot: string }> = {
  stable: { label: "Estable", dot: "bg-success" },
  beta: { label: "Beta", dot: "bg-warning" },
  legacy: { label: "Legacy", dot: "bg-text-muted" },
};


/** Las piezas que van cerca, con la pieza de verdad en miniatura (la tarjeta de la portada). */
function RelatedGrid({ items }: { items: DocEntry[] }) {
  const tr = useLocalizer();
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item, index) => {
        const group = findGroup(item.group);
        return (
          <li key={item.id} className="dos-rise" style={{ "--i": Math.min(index, 6) } as React.CSSProperties}>
            <a
              href={routeToHash({ kind: "component", id: item.id })}
              className="group/rel block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <GlowCard className="flex h-full flex-col p-2 transition-transform duration-300 ease-out-expo group-hover/rel:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover/rel:translate-y-0">
                <div className="relative h-[160px] rounded-[20px] bg-muted/80 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]">
                  <LivePreview entry={item} maxHeight={128} className="absolute inset-0 p-4" />
                </div>
                <div className="flex flex-1 items-end justify-between gap-3 px-3 pb-2 pt-4">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-lg font-bold text-text-primary">{item.name}</p>
                    <p className="line-clamp-1 text-xs text-text-muted">{group ? `${tr(group.label)} · ` : ""}{tr(item.description)}</p>
                  </div>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border/60 text-text-secondary transition-all duration-300 group-hover/rel:rotate-[-45deg] group-hover/rel:border-primary group-hover/rel:bg-primary group-hover/rel:text-primary-foreground motion-reduce:transition-none">
                    <ThemaIcon name="arrowRight" className="size-4" />
                  </span>
                </div>
              </GlowCard>
            </a>
          </li>
        );
      })}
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

/** La versión de la web y, si la pieza ya está en la app, la de móvil. */
function copyOptions(web: string, mobile: string | undefined): CopyOption[] {
  return [{ label: "Web", hint: web, text: web }, ...(mobile ? [{ label: "Móvil (app)", hint: mobile, text: mobile }] : [])];
}

function aiBrief(entry: DocEntry, description: string): string {
  const lines = [`Usa ${entry.name}: ${entry.importPath}.`, description];
  if (entry.choose) {
    lines.push(`Cuándo: ${entry.choose.when.join(" · ")}`);
    lines.push(`Si no: ${entry.choose.instead.map(({ need, use }) => `${need} → ${findEntry(use)?.name ?? use}`).join(" · ")}`);
    if (entry.choose.pitfalls?.length) lines.push(`Ojo: ${entry.choose.pitfalls.join(" · ")}`);
  }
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
  sizes: ["sizes", "tamanos", "size", "scale", "escala"],
  states: ["states", "estados"],
} as const;

/** Cada lado pinta su propia copia: un `render` con estado no se comparte entre los dos. */
function LivePiece({ render }: { render: () => React.ReactNode }) {
  return <>{render()}</>;
}

/** Cuántos ejemplos entran al comparador Web ↔ App: los primeros, que son los que más se usan. */
const COMPARE_EXAMPLES = 4;

/** La pieza misma a los dos lados: el «Pruébalo» y los primeros ejemplos, con lo que cambia en la app. */
function compareAspects(entry: DocEntry): PlatformAspect[] {
  const info = mobileInfo(entry.id);
  const appNote = (info ? appChangeText(info) : "Con las medidas de la app: 44 de alto para el dedo y letra de 17.").replace(/`/g, "");
  const webNote = (description?: string) => description ?? `${entry.name} en la web: medidas pensadas para puntero y teclado.`;
  const playgroundRender = entry.playground?.render ?? (() => null);
  const playgroundControls = entry.playground?.controls ?? {};
  const fromPlayground: PlatformAspect[] = entry.playground
    ? [{ id: "pruebalo", label: "La pieza", measure: true, web: { node: <LivePiece render={() => playgroundRender(defaultValues(playgroundControls) as never)} />, note: webNote() }, app: { node: <LivePiece render={() => playgroundRender(defaultValues(playgroundControls) as never)} />, note: appNote } }]
    : [];
  const fromExamples = entry.examples.slice(0, COMPARE_EXAMPLES - fromPlayground.length).map((example) => ({
    id: example.id,
    label: example.title,
    measure: true,
    web: { node: <LivePiece render={example.render} />, note: webNote(example.description) },
    app: { node: <LivePiece render={example.render} />, note: appNote },
  }));
  return [...fromPlayground, ...fromExamples];
}

function useEntryGroups(entry: DocEntry): DosGroup[] {
  const tr = useLocalizer();
  const showcase = useShowcaseMode();
  const { view } = usePlatformView();
  const { playground, examples, recipes = [], choose, guidelines, props, visual } = entry;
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
  // Sin controles, el primer ejemplo abre la ficha y no se repite abajo.
  const hero = playground ? undefined : examples[0];
  const pending = examples.filter((example) => example !== hero && !covered.has(example.id)).map(exampleAsCase);
  const cases = visual?.cases?.items ?? pending;
  const casesFromExamples = !visual?.cases;

  const uso = [
    ...(playground ? [{ id: "pruebalo", title: "Pruébalo", content: <PlaygroundCard playground={playground} compact /> }] : []),
    ...(hero ? [{ id: "pruebalo", title: hero.title, content: <ExampleHero example={hero} /> }] : []),
    ...(choose ? [{ id: "cuando", title: "Cuándo usarlo", lead: "Comprueba que es esta pieza; si tu caso es otro, toca la que lo resuelve.", content: <ChooseGuide choose={choose} /> }] : []),
    ...(visual?.variants
      ? [{ id: "tipos", title: visual.variants.title ?? "Tipos", lead: visual.variants.lead ?? "Cada uno dice algo distinto. Toca uno.", content: <VariantsGallery items={visual.variants.items} label={`Tipos de ${entry.name}`} layout={visual.variants.layout} /> }]
      : []),
    ...(visual?.anatomy ? [{ id: "anatomia", title: visual.anatomy.title ?? "Anatomía", lead: visual.anatomy.lead, content: <AnatomyStage render={visual.anatomy.render} marks={visual.anatomy.marks} parts={visual.anatomy.parts} /> }] : []),
    ...(visual?.sizes ? [{ id: "tamanos", title: "Tamaños", lead: visual.sizes.lead ?? "Pasa por encima para medirlos.", content: <SizesRuler items={visual.sizes.items} /> }] : []),
    ...(cases.length
      ? [{ id: "casos", title: visual?.cases?.title ?? (visual ? "Casos" : "Ejemplos"), lead: visual?.cases?.lead ?? "Cada uno resuelve algo concreto. Toca el icono de código para copiarlo.", content: <CasesGrid items={cases} wide={casesFromExamples} /> }]
      : []),
    ...(visual?.states ? [{ id: "estados", title: "Estados", lead: visual.states.lead ?? "Se recorren solos; elige uno para fijarlo.", content: <StatesCycler items={visual.states.items} /> }] : []),
    ...(visual?.inAction ? [{ id: "en-accion", title: "En acción", lead: visual.inAction.lead, content: <InActionStage render={visual.inAction.render} hint={visual.inAction.hint} /> }] : []),
  ];
  // Con la vista «Móvil», «Uso» conserva su diseño y sus piezas toman las medidas de la app; lo que
  // cambia en el teléfono lo cuenta «Código › Importar».
  const info = showcase ? undefined : mobileInfo(entry.id);
  const looked = view === "movil" && info ? uso.map((section) => ({ ...section, content: <div className={MOBILE_LOOK_CLASS}>{section.content}</div> })) : uso;
  // «Diferencias con la web / con la app», detrás de «Estados» (o al final de «Uso» si no hay).
  const diff = info
    ? [
        {
          ...diffSectionFor(view),
          content: (
            <div className="space-y-5">
              <PlatformCompare aspects={compareAspects(entry)} />
              <PlatformDiff id={entry.id} webImport={entry.importPath} />
            </div>
          ),
        },
      ]
    : [];
  const statesAt = looked.findIndex((section) => section.id === "estados");
  const usoForView = statesAt < 0 ? [...looked, ...diff] : [...looked.slice(0, statesAt + 1), ...diff, ...looked.slice(statesAt + 1)];
  if (usoForView.length) groups.push({ id: "uso", label: "Uso", sections: usoForView });

  // Las fichas de iconos llevan su librería: todo lo que se puede pedir, para elegir y copiar.
  const library = ICON_LIBRARIES[entry.id];
  if (library) groups.push({ id: "libreria", label: "Librería", sections: library });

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
      { id: "importar", title: "Importar", content: <PlatformImport entry={entry} /> },
      // Con «Casos» propios, los ejemplos del registro no salen en Uso: van aquí, enteros y con su código.
      ...(!casesFromExamples && pending.length ? [{ id: "ejemplos", title: "Ejemplos", lead: "Completos, para copiar y partir de ahí.", content: <CasesGrid items={pending} wide /> }] : []),
      ...(recipes.length ? [{ id: "datos-reales", title: "Con datos reales", lead: "Guardar, esperar y deshacer. Enciende «Que falle» para ver qué pasa cuando el servidor dice que no.", content: <div className="space-y-6">{recipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div> }] : []),
      ...(props?.length ? [{ id: "props", title: "Props", content: <PropsByGroup groups={groupProps(entry)} /> }] : []),
    ],
  });

  // Se mide cada tipo; sin tipos, cada caso; sin nada, la demo de los controles.
  const playgroundItem: DocVisualItem[] = playground ? [{ id: "pruebalo", label: entry.name, render: () => playground.render(defaultValues(playground.controls) as Parameters<typeof playground.render>[0]) }] : [];
  const contrastItems = (visual?.variants?.items ?? (cases.length ? cases : playgroundItem)).slice(0, CONTRAST_MAX);
  // Para el lente: los tipos juntos, como se ven en la pantalla.
  const visionItems = visual?.variants?.items ?? cases;
  const visionTarget = visionItems.length
    ? () => (
        <div className="flex flex-wrap items-center justify-center gap-6 px-4">
          {visionItems.slice(0, CONTRAST_MAX).map((item) => (
            <div key={item.id} className="flex min-w-0 justify-center">{item.render()}</div>
          ))}
        </div>
      )
    : playgroundItem[0]?.render;
  // Para el teclado: la pieza viva que mejor se recorre con Tab.
  const keyboardTarget = visual?.variants?.items[0]?.render ?? playgroundItem[0]?.render ?? examples[0]?.render;
  groups.push({
    id: "accesibilidad",
    label: "Accesibilidad",
    sections: [
      ...(contrastItems.length ? [{ id: "contraste", title: "Contraste", lead: "Cada tipo se separa en fondo y tinta, y cada hilo mide un texto en vivo. La tinta pierde fuerza sola: mira cuándo deja de pasar, o llévala tú.", content: <LayeredContrast key={entry.id} items={contrastItems} /> }] : []),
      ...(visionTarget ? [{ id: "vision", title: "Visión del color", lead: "Pasa el lente por la pieza: dentro se ve como la ve una de cada doce personas.", content: <VisionLens size={140} render={visionTarget} note="Lo que dice el texto o el icono se lee igual dentro y fuera del lente." /> }] : []),
      ...(keyboardTarget ? [{ id: "foco", title: "Foco", lead: "Pulsa la tecla (o Tab dentro) y sigue el anillo por cada parte.", content: <FocusWalk render={keyboardTarget} keys={visual?.keyboard} /> }] : []),
      { id: "lista", title: "Antes de entregar", lead: "Repásalo en la pantalla que vas a entregar y márcalo.", content: <A11yChecklist checks={visual?.checks ?? CHECKS} readyNote={`${entry.name} está listo para entregar.`} /> },
    ],
  });

  if (related.length) groups.push({ id: "relacionados", label: "Relacionados", sections: [{ id: "relacionados-lista", title: "Va bien con", lead: tr({ es: "Piezas que suelen ir cerca de esta.", en: "Pieces that usually sit near this one." }), content: <RelatedGrid items={related} /> }] });
  if (visual?.history?.length) groups.push({ id: "historial", label: "Historial", sections: [{ id: "cambios", title: "Cambios", lead: "Lo que ha cambiado y por qué.", content: <HistoryList items={visual.history} /> }] });
  return groups;
}

const GlassIconLibrary = React.lazy(() => import("../pages/icons/IconLibraries").then((module) => ({ default: module.GlassIconLibrary })));
const HugeiconsLibrary = React.lazy(() => import("../pages/icons/IconLibrary").then((module) => ({ default: module.IconLibrary })));

const lazySection = (node: React.ReactNode) => <React.Suspense fallback={null}>{node}</React.Suspense>;

/** La librería de cada ficha de iconos, en su propio grupo del índice. Va perezosa: pesa. */
const ICON_LIBRARIES: Readonly<Record<string, DosGroup["sections"]>> = {
  "thema-icon": [
    { id: "libreria-hugeicons", title: "Toda la librería", lead: "El set completo de Hugeicons. El punto verde marca los que ya están en el registro; los demás traen las líneas para sumarlos.", content: lazySection(<HugeiconsLibrary />) },
  ],
  "glass-icon": [
    { id: "libreria-cristal", title: "Todo en cristal", lead: "Cada nombre del registro como ilustración. Elige el tono y toca uno para copiar su uso.", content: lazySection(<GlassIconLibrary />) },
  ],
};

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
  return (
    <PlatformViewProvider key={entry.id}>
      <EntryPage entry={entry} />
    </PlatformViewProvider>
  );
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
      lead={<RuleText text={description} />}
      chips={
        <>
          {showcase ? (
            <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>{tr(SHOWCASE_GROUP_LABEL)}</DosChip>
          ) : (
            group && <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>{tr(group.label)}</DosChip>
          )}
          <DosChip icon={<span className={cn("size-1.5 rounded-full", status.dot)} />}>{status.label}</DosChip>
          {entry.tags?.slice(0, 3).map((tag) => <DosChip key={tag}>{tag}</DosChip>)}
        </>
      }
      actions={
        <>
          <CopyMenu label="Copiar import" options={copyOptions(entry.importPath, NATIVE_IMPLEMENTATIONS[entry.id]?.importPath)} />
          <CopyMenu label="Copiar para IA" variant="ghost" options={copyOptions(aiBrief(entry, description), nativeAiBrief(entry.id, entry.name))} />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" asChild>
                <a href={`/vaho/components/${entry.id}.md`} target="_blank" rel="noreferrer" aria-label="Ver en Markdown">
                  <ThemaIcon name="file" />
                </a>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Ver en Markdown</TooltipContent>
          </Tooltip>
        </>
      }
      toolbar={!showcase && mobileInfo(entry.id) ? <PlatformViewBar /> : undefined}
      groups={groups}
    />
  );
}
