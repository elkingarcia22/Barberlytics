import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { WEB_URL } from "~/data/webUrl";
import { ROLE_LABEL, useSession } from "~/session/SessionProvider";
import { useSavedFeedback } from "~/system/feedbackOutbox";
import { processState, useShellProcesses } from "~/vaho/app-shell";
import { Avatar } from "~/vaho/data-display";
import { useFeedbackEntry } from "~/vaho/feedback-loop";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";

import { openWeb } from "./openWeb";
import { useMoreModules } from "./useMoreModules";

const icon = (name: IconName) => <ThemaIcon name={name} size="md" tone="muted" />;

/**
 * «Más»: tu cuenta y lo que tu rol puede abrir sin tener pestaña, en una lista propia (no la «More» del sistema). La
 * Caja, el seguimiento y las campañas se abren aquí mismo; los demás módulos viven en la web y la fila los abre en el navegador.
 */
export function MoreScreen({ webUrl = WEB_URL }: { webUrl?: string | null }) {
  const { access, user, branch } = useSession();
  const { business, clients, web } = useMoreModules(webUrl);
  const openFeedback = useFeedbackEntry();
  const saved = useSavedFeedback(user.id);
  const running = useShellProcesses().filter((process) => processState(process) === "running").length;
  const place = [ROLE_LABEL[access.role], branch?.name].filter(Boolean).join(" · ");

  return (
    <ModuleScreen title="Más">
      <View className="gap-section">
        <ListSection>
          <NavRow leading={<Avatar name={user.name} src={user.avatarUrl} />} title={user.name} description={place} aria-label={`Tu cuenta: ${user.name}, ${place}`} onPress={() => router.push("/cuenta")} />
        </ListSection>
        {[business, clients].map((modules) =>
          modules.length > 0 ? (
            <ListSection key={modules[0]!.id}>
              {modules.map(({ id, title, icon: name, description, open }) => (
                <NavRow key={id} leading={icon(name)} title={title} description={description} onPress={open} />
              ))}
            </ListSection>
          ) : null,
        )}
        {web.length > 0 ? (
          <ListSection title="En la web" footer="Se abren en el navegador, con tu misma cuenta.">
            {web.map(({ id, title, icon: name, open }) => (
              <NavRow key={id} leading={icon(name)} title={title} accessibilityHint="Se abre en el navegador" onPress={open} />
            ))}
          </ListSection>
        ) : null}
        <ListSection title="Comentarios y ayuda">
          <NavRow leading={icon("help")} title="Ayuda" accessibilityHint="Se abre en el navegador" onPress={() => void openWeb(webUrl, "/ayuda", "Ayuda")} />
          <NavRow leading={icon("queue")} title="Centro de procesos" description={running === 0 ? undefined : `${running} en curso`} onPress={() => router.push("/procesos")} />
          <NavRow leading={icon("feedback")} title="Enviar comentarios" description={saved === 0 ? undefined : saved === 1 ? "1 comentario guardado, sin enviar" : `${saved} comentarios guardados, sin enviar`} onPress={() => void openFeedback({ context: "Más", capture: false })} />
          {/* Las tiendas piden que la política se abra desde la app. */}
          <NavRow leading={icon("lock")} title="Política de privacidad" accessibilityHint="Se abre en el navegador" onPress={() => void openWeb(webUrl, "/legal/privacidad", "Política de privacidad")} />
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
