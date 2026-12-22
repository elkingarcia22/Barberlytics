import { ThemaIcon } from "@/icons";
import { resolveLocalized, useLocale } from "@/i18n";
import { RuleText } from "../../components/RuleText";
import { FOUNDATION_PAGES } from "../../foundationPages";
import { GUIDE_PAGES, GUIDE_SECTIONS } from "../../guidePages";
import { MOBILE_SECTION_ID, mobileNotesFor } from "../../mobileNotes";
import { routeToHash, type DocsRoute } from "../../router";

type PageRoute = Extract<DocsRoute, { kind: "foundation" | "guide" }>;

/** Qué cambia en cada página del sistema; cada fila lleva a su «En móvil». */
export function PageMap() {
  const { locale } = useLocale();
  const blocks = [
    { title: resolveLocalized({ es: "Fundamentos", en: "Foundations" }, locale), pages: FOUNDATION_PAGES.map((page) => ({ page, route: { kind: "foundation", id: page.id } as PageRoute })) },
    ...GUIDE_SECTIONS.map((section) => ({
      title: resolveLocalized(section.label, locale),
      pages: GUIDE_PAGES.filter((page) => page.section === section.id).map((page) => ({ page, route: { kind: "guide", id: page.id } as PageRoute })),
    })),
  ];
  return (
    <div className="flex flex-col gap-8">
      {blocks.map((block) => (
        <div key={block.title}>
          <h3 className="mb-3 text-sm font-semibold text-text-primary">{block.title}</h3>
          <ul className="grid gap-x-6 md:grid-cols-2">
            {block.pages.map(({ page, route }) => {
              const notes = mobileNotesFor(route);
              if (!notes) return null;
              return (
                <li key={page.id}>
                  <a
                    href={routeToHash({ ...route, section: MOBILE_SECTION_ID })}
                    className="group/row -mx-3 flex h-full items-start gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <page.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-text-primary">{resolveLocalized(page.label, locale)}</span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-text-secondary">
                        <RuleText text={notes.lead} />
                      </span>
                    </span>
                    <ThemaIcon name="arrowRight" className="mt-0.5 size-4 shrink-0 text-text-muted transition-transform group-hover/row:translate-x-0.5 motion-reduce:transition-none" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
