import type { IconName } from "@/icons/iconTypes";
import { IconTile, type IconTileTone } from "~/vaho/data-display";
import { ListSection, NavRow } from "~/vaho/lists";

/** SettingsIndex: las reglas de un módulo, cada una con lo que tiene puesto. Tocar una abre su página. */
export interface SettingsIndexItem {
  id: string;
  icon: IconName;
  tone?: IconTileTone;
  title: string;
  /** Lo que está puesto, en una línea: «A los 45 días sin venir». */
  summary: string;
  /** Apagada: se ve atenuada y se dice. */
  off?: boolean;
}

export interface SettingsIndexProps {
  title?: string;
  hint?: string;
  items: readonly SettingsIndexItem[];
  onOpen: (id: string) => void;
}

export function SettingsIndex({ title, hint, items, onOpen }: SettingsIndexProps) {
  return (
    <ListSection title={title} footer={hint}>
      {items.map((item) => (
        <NavRow
          key={item.id}
          leading={<IconTile icon={item.icon} tone={item.off ? "neutral" : (item.tone ?? "primary")} />}
          title={item.title}
          description={item.summary}
          accessibilityLabel={`${item.title}, ${item.off ? "apagada" : "activa"}, ${item.summary}`}
          onPress={() => onOpen(item.id)}
        />
      ))}
    </ListSection>
  );
}
