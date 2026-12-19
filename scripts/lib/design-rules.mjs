/**
 * Los patrones que el sistema no admite, en un solo sitio: los usan `npm run check` sobre el repositorio
 * y `revisar_codigo` del servidor MCP sobre código que aún no está en un archivo.
 */
export const FOREIGN_UI = [
  /from\s+["'](@mui\/|@chakra-ui\/|antd|@ant-design\/|@mantine\/|@headlessui\/|react-bootstrap|@nextui|@heroui|primereact|@fluentui|semantic-ui-react|@radix-ui\/react-)/,
  /from\s+["'](react-icons|@heroicons\/|@tabler\/icons|@fortawesome\/|phosphor-react|@phosphor-icons\/|iconoir-react|@iconify\/|lucide-react)/,
];

// `hsl(var(--x))`, `rgb(var(--x-rgb))` y `hsl(${token} / …)` (en un lienzo) son referencias a tokens, no colores a mano.
export const RAW_COLOR = /(#[0-9a-fA-F]{3,8}\b|\brgba?\((?!\s*var\()|\bhsla?\((?!\s*(?:var\(|\$\{[^}]*\}\s*[/)])))/;
export const RAW_PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|to|via|divide|outline|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|100|200|300|400|500|600|700|800|900|950)\b/;
export const RAW_FONT_SIZE = /\btext-\[\d+(?:\.\d+)?px\]/;
export const RAW_Z = /\bz-\[\d+\]/;
export const RAW_SVG = /<svg[\s>]/;

export const RULE_MESSAGES = {
  "libreria-ajena": "Otra librería de interfaz o iconos. Todo sale de @/components y ThemaIcon.",
  "color-a-mano": "Color escrito a mano. Usa una clase del tema (bg-primary, text-text-secondary…).",
  "paleta-cruda": "Paleta cruda de Tailwind. Usa el token semántico.",
  "letra-a-mano": "Tamaño de letra fijado. Usa <Heading level> o <Text size>.",
  "z-a-mano": "z-index a mano. Usa una capa del tema (z-popover, z-dialog…).",
  "svg-pegado": "SVG pegado. Pide el icono al registro (<ThemaIcon name=…/>).",
};
