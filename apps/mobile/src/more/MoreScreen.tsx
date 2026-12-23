import { router } from "expo-router";
import * as React from "react";
import { Linking, View } from "react-native";

import { MOBILE_TABS, moreEntriesFor } from "@/features/access/mobileTabs";
import type { IconName } from "@/icons/iconTypes";
import { WEB_URL } from "~/data/webUrl";
import { tr } from "~/i18n";
import { openRegister } from "~/register/registerRoutes";
import { ROLE_LABEL, useSession } from "~/session/SessionProvider";
import { Avatar } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { useFeedbackEntry } from "~/vaho/feedback-loop";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";

const icon = (name: IconName) => <ThemaIcon name={name} size="md" tone="muted" />;

/**
 * «Más»: tu cuenta y lo que tu rol puede abrir sin tener pestaña, en una lista propia (no la «More» del sistema). La
 * Caja se abre aquí mismo; los demás módulos viven en la web y la fila los abre en el navegador.
 */
export function MoreScreen({ webUrl = WEB_URL }: { webUrl?: string | null }) {
  const { access, tabs, user, branch } = useSession();
  const entries = moreEntriesFor(access, tabs);
  // La Caja ya es una pantalla de la app: a quien no la tiene de pestaña se le abre aquí, no en el navegador.
  const cash = entries.find((entry) => entry.href === MOBILE_TABS.caja.href);
  const inWeb = entries.filter((entry) => entry !== cash);
  const openFeedback = useFeedbackEntry();
  const openWeb = async (href: string, label: string) => {
    if (!webUrl) {
      toast(`${label} se abre desde la computadora, con tu misma cuenta.`);
      return;
    }
    try {
      await Linking.openURL(`${webUrl}${href}`);
    } catch {
      toast.error(`No pudimos abrir ${label}. Ábrelo desde la computadora.`);
    }
  };
  const place = [ROLE_LABEL[access.role], branch?.name].filter(Boolean).join(" · ");

  return (
    <ModuleScreen title="Más">
      <View className="gap-section">
        <ListSection>
          <NavRow leading={<Avatar name={user.name} src={user.avatarUrl} />} title={user.name} description={place} accessibilityLabel={`Tu cuenta: ${user.name}, ${place}`} onPress={() => router.push("/cuenta")} />
        </ListSection>
        {cash ? (
          <ListSection>
            <NavRow leading={icon(MOBILE_TABS.caja.icon as IconName)} title={tr(MOBILE_TABS.caja.label)} description="Cobros y cierre del día" onPress={() => openRegister(access.role)} />
          </ListSection>
        ) : null}
        {inWeb.length > 0 ? (
          <ListSection title="En la web" footer="Se abren en el navegador, con tu misma cuenta.">
            {inWeb.map((entry) => (
              <NavRow key={entry.href} leading={icon(entry.icon as IconName)} title={tr(entry.label)} accessibilityHint="Se abre en el navegador" onPress={() => void openWeb(entry.href, tr(entry.label))} />
            ))}
          </ListSection>
        ) : null}
        <ListSection title="Ayúdanos a mejorar">
          <NavRow leading={icon("feedback")} title="Contar algo" onPress={() => void openFeedback({ context: "Más", capture: false })} />
        </ListSection>
        {/* Para quien desarrolla: la gente no lo ve. */}
        {__DEV__ ? (
          <ListSection title="Desarrollo">
            <NavRow leading={icon("layers")} title="Piezas de Vaho" onPress={() => router.push("/piezas")} />
            <NavRow leading={icon("templates")} title="Prueba de la hoja" onPress={() => router.push("/hoja-prueba")} />
          </ListSection>
        ) : null}
      </View>
    </ModuleScreen>
  );
}
