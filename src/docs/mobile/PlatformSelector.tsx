import { SegmentedControl } from "@/components/selection";

import { setDocsPlatform, useDocsPlatform, type DocsPlatform } from "./platformPreference";

const OPTIONS = [
  { value: "todas", label: "Todas" },
  { value: "web", label: "Web" },
  { value: "movil", label: "Móvil" },
];

/** Web · Móvil · Todas, en la cabecera de la doc: filtra el menú y ordena las fichas. */
export function PlatformSelector() {
  const platform = useDocsPlatform();
  return (
    <SegmentedControl
      ariaLabel="Plataforma"
      size="sm"
      variant="outline"
      options={OPTIONS}
      value={platform}
      onChange={(value) => setDocsPlatform(value as DocsPlatform)}
      className="hidden md:flex"
    />
  );
}
