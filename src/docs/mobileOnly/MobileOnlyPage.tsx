import { useLocalizer } from "@/i18n";
import { ThemaIcon } from "@/icons";

import { ChooseGuide } from "../components/ChooseGuide";
import { CodeBlock } from "../components/CodeBlock";
import { Guidelines, ImportCard } from "../components/EntryVisuals";
import { PropsTable } from "../components/PropsTable";
import { RuleText } from "../components/RuleText";
import { mobileMarkdown } from "../mobile/mobileMarkdown";
import { nativeAiBrief } from "../mobile/nativeImplementations";
import { NativePlayground } from "../mobile/NativePlayground";
import { PlatformDiff } from "../mobile/PlatformView";
import { PlatformViewContext } from "../mobile/platformViewState";
import { A11yChecklist, type A11yCheck } from "../pages/dos/contrastKit";
import { GlowCard } from "../pages/dos/DosBits";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../pages/dos/DosDocLayout";
import { findEntry, findGroup } from "../registry";
import { routeToHash } from "../router";
import { APP_ONLY_LABEL, asEntry, findMobileOnly, type MobileOnlyPiece } from "./index";

/**
 * La ficha de una pieza que solo existe en la app. Es el mismo molde de las demás sin el selector Web · Móvil: aquí todo
 * es la app, y la pieza viva es la suya (`public/vaho-app`).
 */

/** La ficha entera se lee como la vista «Móvil»: en las diferencias, la app va primero. */
const APP_VIEW = { view: "movil" as const, setView: () => undefined };

const NO_WEB_IMPORT = "No se importa en la web";

const CHECKS: readonly A11yCheck[] = [
  { id: "reader", title: "Lector de pantalla", detail: "Cada cosa que se toca dice qué es y qué hace, con VoiceOver y con TalkBack.", code: "accessibilityLabel" },
  { id: "touch", title: "Zona de toque", detail: "Al menos 44 puntos en iOS y 48 en Android.", code: "hitSlop" },
  { id: "gesture", title: "Otra vía", detail: "Lo que hace un gesto también se hace con un botón.", code: "accessibilityActions" },
  { id: "text", title: "Letra grande", detail: "Con la letra del sistema al máximo no se corta nada.", code: "useFontScale" },
  { id: "motion", title: "Menos movimiento", detail: "Con «reducir movimiento» no hay animaciones de adorno.", code: "useReducedMotion" },
];

function aiBrief(piece: MobileOnlyPiece): string {
  return [
    nativeAiBrief(piece.id, piece.name),
    `Cuándo: ${piece.choose.when.join(" · ")}`,
    `Haz: ${piece.guidelines.do.join(" · ")}`,
    `Evita: ${piece.guidelines.dont.join(" · ")}`,
    piece.example,
  ].join("\n");
}

function RelatedList({ ids }: { ids: readonly string[] }) {
  const tr = useLocalizer();
  const items = ids.flatMap((id) => {
    const piece = findMobileOnly(id) ?? findEntry(id);
    return piece ? [{ id, name: piece.name, description: tr(piece.description), isAppOnly: Boolean(findMobileOnly(id)) }] : [];
  });
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map(({ id, name, description, isAppOnly }) => (
        <li key={id}>
          <a href={routeToHash({ kind: "component", id })} className="group/rel block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <GlowCard className="flex h-full items-start justify-between gap-4 p-5">
              <span className="min-w-0">
                <span className="block font-heading text-lg font-bold text-text-primary">{name}</span>
                <span className="mt-1 line-clamp-2 block text-sm text-text-secondary"><RuleText text={description} /></span>
                <span className="mt-2 block text-xs text-text-muted">{isAppOnly ? tr(APP_ONLY_LABEL) : "En la web y en la app"}</span>
              </span>
              <ThemaIcon name="arrowRight" className="mt-1 size-4 shrink-0 text-text-muted transition-transform duration-200 group-hover/rel:translate-x-0.5 group-hover/rel:text-primary motion-reduce:transition-none" />
            </GlowCard>
          </a>
        </li>
      ))}
    </ul>
  );
}

function groupsOf(piece: MobileOnlyPiece): DosGroup[] {
  const entry = asEntry(piece);
  return [
    {
      id: "uso",
      label: "Uso",
      sections: [
        { id: "pruebalo", title: "Pruébalo", lead: "Es la pieza de la app, funcionando. Lo que pone el sistema (la hoja de iOS, la cámara) se ve en el teléfono.", content: <NativePlayground id={piece.id} name={piece.name} /> },
        { id: "cuando", title: "Cuándo usarlo", lead: "Comprueba que es esta pieza; si tu caso es otro, toca la que lo resuelve.", content: <ChooseGuide choose={piece.choose} /> },
        { id: "diferencias", title: "Frente a la web", lead: "Qué hace la web en su lugar y cómo es aquí.", content: <PlatformDiff id={piece.id} webImport={NO_WEB_IMPORT} /> },
      ],
    },
    { id: "reglas", label: "Qué hacer y qué no", sections: [{ id: "mas-reglas", title: "Haz y evita", lead: "Lo que conviene y lo que no, en una línea cada una.", content: <Guidelines does={piece.guidelines.do} donts={piece.guidelines.dont} /> }] },
    {
      id: "codigo",
      label: "Código",
      sections: [
        { id: "importar", title: "Importar", lead: "Dentro del proyecto de la app.", content: <ImportCard entry={entry} /> },
        { id: "ejemplos", title: "Ejemplo", lead: "Completo, para copiar y partir de ahí.", content: <CodeBlock code={piece.example} /> },
        { id: "props", title: "Props", content: <PropsTable props={piece.props} /> },
      ],
    },
    { id: "accesibilidad", label: "Accesibilidad", sections: [{ id: "lista", title: "Antes de entregar", lead: "Repásalo en un iPhone y en un Android, y márcalo.", content: <A11yChecklist checks={CHECKS} readyNote={`${piece.name} está listo para entregar.`} /> }] },
    { id: "relacionados", label: "Relacionados", sections: [{ id: "relacionados-lista", title: "Va bien con", lead: "Piezas que suelen ir cerca de esta.", content: <RelatedList ids={piece.related} /> }] },
  ];
}

export function MobileOnlyPage({ piece }: { piece: MobileOnlyPiece }) {
  const tr = useLocalizer();
  const entry = asEntry(piece);
  return (
    <PlatformViewContext.Provider value={APP_VIEW}>
      <DosDocLayout
        key={piece.id}
        title={piece.name}
        lead={<RuleText text={tr(piece.description)} />}
        chips={
          <>
            <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>{tr(findGroup(piece.group)?.label ?? piece.group)}</DosChip>
            <DosChip icon={<ThemaIcon name="phone" className="size-3.5" />}>{tr(APP_ONLY_LABEL)}</DosChip>
            <DosChip icon={<span className={`size-1.5 rounded-full ${entry.status === "stable" ? "bg-success" : "bg-warning"}`} />}>{entry.status === "stable" ? "Estable" : "Beta"}</DosChip>
            {piece.tags.slice(0, 2).map((tag) => <DosChip key={tag}>{tag}</DosChip>)}
          </>
        }
        actions={
          <>
            <CopyAction text={entry.importPath} label="Copiar import" />
            <CopyAction text={aiBrief(piece)} label="Copiar para IA" variant="ghost" />
            <CopyAction text={mobileMarkdown(piece.id, piece.name, NO_WEB_IMPORT) ?? ""} label="Markdown" variant="ghost" />
          </>
        }
        groups={groupsOf(piece)}
      />
    </PlatformViewContext.Provider>
  );
}
