import type { DosSection } from "../pages/dos/DosDocLayout";
import { AppSection, DepsSection, Panel, WebCompactSection } from "./MobileSections";
import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { WithMobile } from "./PlatformView";
import { researchPath, type MobileInfo } from "./mobilePlatform";

/**
 * Móvil no es una pestaña aparte de la ficha: con la vista «Móvil», «Uso» abre con esta sección (qué
 * es la pieza en la app, qué hace en la web en pantalla chica, de qué depende y dónde está su
 * investigación) y cada sección de abajo muestra su parte en el teléfono (`PlatformView.tsx`).
 */
export function mobileSummarySection(info: MobileInfo): DosSection {
  const research = researchPath(info.ola);
  return {
    id: "en-el-telefono",
    title: "En el teléfono",
    lead: "Lo que cambia en la app y en la web en pantalla chica. Cada sección de abajo muestra su parte en el teléfono.",
    content: (
      <div className="space-y-4">
        <AppSection info={info} />
        <WebCompactSection info={info} />
        {info.deps.length > 0 && <DepsSection info={info} />}
        {research && (
          <Panel className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Investigación</p>
            <code className="text-xs text-text-primary">{research}</code>
          </Panel>
        )}
      </div>
    ),
  };
}

interface SectionLike {
  id: string;
  title: string;
  content: React.ReactNode;
}

/**
 * Las secciones de «Uso» con la vista «Móvil»: «Pruébalo» con la demo entera y las que la demo
 * declara (`sections`) con su parte. El resto se queda como en la web.
 */
export function withMobileSections<T extends SectionLike>(sections: T[], id: string, name: string): T[] {
  const native = NATIVE_IMPLEMENTATIONS[id];
  if (!native?.demo) return sections;
  const declared = new Set<string>(native.sections ?? []);
  return sections.map((section) => {
    if (section.id === "pruebalo") {
      return { ...section, content: <WithMobile id={id} title={`${name} en la app`} height={640}>{section.content}</WithMobile> };
    }
    if (!declared.has(section.id)) return section;
    return { ...section, content: <WithMobile id={id} section={section.id} title={`${name} en la app: ${section.title}`}>{section.content}</WithMobile> };
  });
}
