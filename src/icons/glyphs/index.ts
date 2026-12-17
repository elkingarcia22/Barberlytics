/**
 * Glifos con los nombres que el código heredado pedía a lucide, dibujados con Hugeicons.
 *
 * Cada glifo vive en su archivo y se importa directo, `import { ChevronDown } from "@/icons/glyphs/ChevronDown"`,
 * como hacía lucide por dentro: así cada pantalla carga solo los suyos (un único archivo con todos los
 * metía los ~300 en el paquete principal). Aquí solo están los tipos y la fábrica.
 *
 * Para código nuevo pide el concepto: `<ThemaIcon name="…" />`. Si falta un glifo, crea su archivo
 * apuntando al icono de `@hugeicons/core-free-icons` que corresponda.
 */
export { glyph, type GlyphIcon, type GlyphProps } from "./glyph";
