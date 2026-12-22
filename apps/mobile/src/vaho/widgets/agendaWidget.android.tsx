import { Column, Spacer, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, height, paddingAll } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

import type { AgendaWidgetProps } from "./agendaModel";

/**
 * home-widget en Android. No cambia solo a cada hora como el de iOS: dice de cuándo es lo que muestra. Los
 * colores neutros van escritos porque el widget no puede leer el tema.
 */
function AgendaWidget({ title, next, summary, accent, updatedAt }: AgendaWidgetProps, environment: WidgetEnvironment) {
  "widget";
  const dark = environment.colorScheme === "dark";
  const surface = dark ? "#1C1C1E" : "#FFFFFF";
  const ink = dark ? "#F5F5F7" : "#111114";
  const muted = dark ? "#A1A1AA" : "#5B5B66";
  return (
    <Column modifiers={[fillMaxSize(), cornerRadius(20), background(surface), paddingAll(16)]}>
      <Text color={muted} maxLines={1} style={{ fontSize: 12, fontWeight: "600" }}>
        {title}
      </Text>
      <Spacer modifiers={[height(6)]} />
      {next ? (
        <Column>
          <Text color={accent} style={{ fontSize: 26, fontWeight: "700" }}>
            {next.time}
          </Text>
          <Text color={ink} maxLines={1} style={{ fontSize: 15, fontWeight: "600" }}>
            {next.client}
          </Text>
          <Text color={muted} maxLines={1} style={{ fontSize: 13 }}>
            {next.service}
          </Text>
        </Column>
      ) : null}
      <Spacer modifiers={[height(6)]} />
      <Text color={next ? muted : ink} maxLines={2} style={{ fontSize: 12 }}>
        {updatedAt ? `${summary} · ${updatedAt}` : summary}
      </Text>
    </Column>
  );
}

export default createWidget<AgendaWidgetProps>("AgendaWidget", AgendaWidget, { title: "Barberlytics", updatedAt: "", accent: "#0C5BEF", summary: "Entra a la app para ver tu agenda", href: "vaho:///" });
