import { findFont, FONT_OPTIONS, FONT_PAIRINGS, resolveHeadingFont, type FontOption, type FontPairingId } from "./fonts";
import { useTheme } from "./themeContext";

const THEME_OPTION = "theme";

export interface TypographyOption {
  id: string;
  name: string;
  description: string;
  heading: FontOption;
  body: FontOption;
}

const PAIRING_OPTIONS: readonly TypographyOption[] = FONT_PAIRINGS.map(({ id, name, description, heading, body }) => ({
  id,
  name,
  description,
  heading: findFont(heading),
  body: findFont(body),
}));

/** Una familia suelta hace los dos papeles: títulos y textos. */
const FAMILY_OPTIONS: readonly TypographyOption[] = FONT_OPTIONS.map((font) => ({
  id: `family-${font.id}`,
  name: font.name,
  description: font.description,
  heading: font,
  body: font,
}));

/** «Títulos · Textos», o un solo nombre si la familia hace los dos papeles. */
export function fontFamiliesLabel(heading: FontOption, body: FontOption): string {
  return heading.id === body.id ? heading.name : `${heading.name} · ${body.name}`;
}

/**
 * Todo lo que se puede elegir de tipografía. Personalización y la página Tipografía leen esta misma
 * lista, así que ofrecen y marcan siempre lo mismo. `activeId` es `null` si es una mezcla propia.
 */
export function useTypographyOptions() {
  const { preset, font, headingFont, fontPairing, setFont, setHeadingFont, setFontPairing } = useTheme();
  const themeBody = findFont(preset.fonts?.body);

  const recommended: readonly TypographyOption[] = [
    {
      id: THEME_OPTION,
      name: "La del tema",
      description: "Cambia con el color que elijas.",
      heading: resolveHeadingFont(preset.fonts?.heading ?? "same", themeBody.id),
      body: themeBody,
    },
    ...PAIRING_OPTIONS,
  ];

  const heading = resolveHeadingFont(headingFont, font);
  const activeId = fontPairing ?? (heading.id === font ? `family-${font}` : null);

  const select = (id: string) => {
    const family = FAMILY_OPTIONS.find((option) => option.id === id);
    if (!family) return setFontPairing(id as FontPairingId | typeof THEME_OPTION);
    setFont(family.body.id);
    setHeadingFont("same");
  };

  return { recommended, families: FAMILY_OPTIONS, activeId, heading, body: findFont(font), select };
}
