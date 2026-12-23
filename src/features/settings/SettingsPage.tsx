import * as React from "react";
import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { useAccess } from "@/features/access";
import { buildSettingsGroups } from "./settingsCatalog";
import { SETTINGS_GROUP_TONES, SETTINGS_ICONS } from "./settingsIcons";
import { ModuleShell, SettingsIndex } from "@/components/blocks";

/**
 * Todo lo que se ajusta, en una sola pantalla.
 *
 * El menú de la cabecera sirve para ir directo a un ajuste que ya se conoce;
 * esta pantalla es para lo otro: buscar algo que se ajusta cada seis meses y
 * que nadie recuerda en qué grupo estaba. Por eso aquí cada ajuste sí trae su
 * línea de qué hace. Solo enseña lo que el rol de quien mira puede abrir: a un
 * barbero, sus preferencias y su usuario; nunca una pantalla vacía.
 */
export function SettingsPage() {
  const t = useAppT();
  const navigate = useNavigate();
  const access = useAccess();
  const groups = React.useMemo(() => buildSettingsGroups(t, access), [t, access]);

  return (
    <ModuleShell breadcrumbs={[t("settings.title")]} title={t("settings.title")} description={t("settings.description")} phoneDescription={false}>
      {/* Dos columnas en pantalla ancha, alineadas arriba: los grupos no miden
          lo mismo y estirarlos a la misma altura dejaría huecos muertos. */}
      <div className="grid items-start gap-8 lg:grid-cols-2">
        {groups.map((group) => (
          <SettingsIndex
            key={group.id}
            title={group.label}
            items={group.items.map((item) => {
              const Icon = SETTINGS_ICONS[item.id];
              return {
                id: item.id,
                icon: Icon ? <Icon /> : undefined,
                tone: item.tone === "danger" ? "negative" : SETTINGS_GROUP_TONES[group.id] ?? "primary",
                title: item.label,
                // En el teléfono la línea se lee entera: es lo que dice qué hay detrás de cada ajuste.
                summary: <span className="max-lg:whitespace-normal">{item.description}</span>,
              };
            })}
            onOpen={(id) => {
              const path = group.items.find((item) => item.id === id)?.path;
              if (path) navigate(path);
            }}
          />
        ))}
      </div>
    </ModuleShell>
  );
}
