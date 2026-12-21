import type { DosGroup } from "../pages/dos/DosDocLayout";
import { AppSection, DepsSection, Panel, WebCompactSection } from "./MobileSections";
import { researchPath, type MobileInfo } from "./mobilePlatform";

/** El grupo «Móvil» de la ficha, o nada si la pieza no está en la matriz. */
export function mobileGroup(info: MobileInfo | undefined): DosGroup | undefined {
  if (!info) return undefined;
  const research = researchPath(info.ola);
  return {
    id: "movil",
    label: "Móvil",
    sections: [
      { id: "en-la-app", title: "En la app", lead: "iOS y Android: una sola app para todos los roles, como la web.", content: <AppSection info={info} /> },
      { id: "web-compacta", title: "En web, pantalla chica", lead: "Lo que hace la misma pieza en una tableta o un teléfono.", content: <WebCompactSection info={info} /> },
      ...(info.deps.length ? [{ id: "depende", title: "Depende de", lead: "Lo que tiene que existir antes en móvil.", content: <DepsSection info={info} /> }] : []),
      ...(research
        ? [{ id: "investigacion", title: "Investigación", lead: "Por qué es así: guías de Apple y Google, referentes y decisiones.", content: <Panel><code className="text-xs text-text-primary">{research}</code></Panel> }]
        : []),
    ],
  };
}
