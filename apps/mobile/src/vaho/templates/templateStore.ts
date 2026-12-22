import { featuredTemplate, findTemplate, matchesTemplateQuery, type TemplateLike, type TemplateShelf } from "@/components/templates/templateCatalog";
import type { IconName } from "@/icons/iconTypes";
import type { IconTileTone } from "~/vaho/data-display";
import { createLiveSheet } from "~/vaho/overlays/liveSheet";

export { featuredTemplate, findTemplate, matchesTemplateQuery };

export interface TemplateItem {
  label: string;
  weight: number;
  hint?: string;
}

/** Una plantilla, con los mismos campos que en la web; el icono es su nombre en el registro. */
export interface TemplateDefinition extends TemplateLike {
  /** La medida ya escrita: «3 servicios · 1 mes». */
  meta: string;
  icon: IconName;
  tone: IconTileTone;
  items: readonly TemplateItem[];
  /** Por qué se recomienda. Solo la destacada. */
  pitch?: string;
}

export interface TemplateGroup extends TemplateShelf<TemplateDefinition> {
  id: string;
  label: string;
  description?: string;
}

export interface TemplateCatalogProps {
  groups: readonly TemplateGroup[];
  onUseTemplate: (template: TemplateDefinition) => void;
  title?: string;
  description?: string;
  loading?: boolean;
}

const { useSheetAt, useEntry } = createLiveSheet<TemplateCatalogProps>("templates", "/plantillas/[id]");
export const useTemplateEntry = useEntry;

/**
 * useTemplateCatalog: el catálogo de plantillas en un modal con su pila (ola G). `open` enseña la
 * galería; `openTemplate` cae en la ficha de una, y «Atrás» lleva a la galería.
 */
export function useTemplateCatalog(props: TemplateCatalogProps): { open: () => void; openTemplate: (templateId: string) => void } {
  const openAt = useSheetAt(props);
  return { open: () => openAt({}), openTemplate: (template) => openAt({ template }) };
}
