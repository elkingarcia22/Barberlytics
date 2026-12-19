import type { GlyphIcon } from "@/icons/glyphs";
import { IconTile } from "@/components/utility/IconTile";

/** El icono de un campo sin foto: apagado mientras está vacío, de color cuando ya tiene algo. */
export function FieldIcon({ icon: Icon, filled }: { icon: GlyphIcon; filled: boolean }) {
  return <IconTile size="md" shape="rounded" tone={filled ? "primary" : "neutral"} icon={<Icon />} />;
}
