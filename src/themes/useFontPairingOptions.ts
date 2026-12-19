import { findFont, FONT_PAIRINGS, resolveHeadingFont, type FontOption, type FontPairingId } from "./fonts";
import { useTheme } from "./themeContext";

export const THEME_FONT_OPTION = "theme";

export interface FontPairingOption {
  id: FontPairingId | typeof THEME_FONT_OPTION;
  name: string;
  description: string;
  heading: FontOption;
  body: FontOption;
}

/** «Títulos · Textos», o un solo nombre si la familia hace los dos papeles. */
export function fontFamiliesLabel(heading: FontOption, body: FontOption): string {
  return heading.id === body.id ? heading.name : `${heading.name} · ${body.name}`;
}

/**
 * Lo que se puede elegir de tipografía: la del tema y las cinco parejas. Personalización y la
 * página Tipografía leen esta misma lista, así que ofrecen y marcan siempre lo mismo.
 */
export function useFontPairingOptions(): readonly FontPairingOption[] {
  const { preset } = useTheme();
  const themeBody = findFont(preset.fonts?.body);

  return [
    {
      id: THEME_FONT_OPTION,
      name: "La del tema",
      description: "Cambia con el color que elijas.",
      heading: resolveHeadingFont(preset.fonts?.heading ?? "same", themeBody.id),
      body: themeBody,
    },
    ...FONT_PAIRINGS.map(({ id, name, description, heading, body }) => ({ id, name, description, heading: findFont(heading), body: findFont(body) })),
  ];
}
