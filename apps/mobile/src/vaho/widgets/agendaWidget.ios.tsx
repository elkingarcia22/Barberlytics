import { Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { containerBackground, font, foregroundStyle, frame, lineLimit, monospacedDigit, widgetURL } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import { PlatformColor } from "react-native";

import type { AgendaWidgetProps } from "./agendaModel";

/**
 * home-widget en iOS. Lo de dentro corre fuera de la app: no puede usar nada de este archivo salvo sus
 * argumentos, y por eso los textos y el color llegan ya hechos (`agendaModel.ts`). En la pantalla bloqueada
 * sale la hora y el servicio, sin el nombre del cliente. `maxWidth: 1000` es «todo el ancho»: `Infinity` se
 * pierde al viajar como JSON.
 */
function AgendaWidget({ title, next, summary, accent, href }: AgendaWidgetProps, environment: WidgetEnvironment) {
  "widget";
  const isLockScreen = environment.widgetFamily === "accessoryRectangular";
  const tinted = environment.widgetRenderingMode !== "fullColor";
  const secondary = foregroundStyle({ type: "hierarchical", style: "secondary" });
  if (isLockScreen) {
    return (
      <VStack alignment="leading" modifiers={[containerBackground("clear", "widget"), widgetURL(href), frame({ maxWidth: 1000, alignment: "leading" })]}>
        <Text modifiers={[font({ size: 17, weight: "semibold" }), monospacedDigit(), lineLimit(1)]}>{next ? next.time : title}</Text>
        <Text modifiers={[font({ size: 13 }), lineLimit(1)]}>{next ? next.service : summary}</Text>
        {next ? <Text modifiers={[font({ size: 13 }), secondary, lineLimit(1)]}>{summary}</Text> : null}
      </VStack>
    );
  }
  return (
    <VStack alignment="leading" spacing={2} modifiers={[containerBackground(PlatformColor("systemBackground"), "widget"), widgetURL(href), frame({ maxWidth: 1000, maxHeight: 1000, alignment: "topLeading" })]}>
      <Text modifiers={[font({ size: 12, weight: "semibold" }), secondary, lineLimit(1)]}>{title}</Text>
      <Spacer />
      {next ? (
        <VStack alignment="leading" spacing={2}>
          <Text modifiers={[font({ size: 28, weight: "bold" }), monospacedDigit(), ...(tinted ? [] : [foregroundStyle(accent)])]}>{next.time}</Text>
          <Text modifiers={[font({ size: 15, weight: "semibold" }), lineLimit(1)]}>{next.client}</Text>
          <Text modifiers={[font({ size: 13 }), secondary, lineLimit(1)]}>{next.service}</Text>
        </VStack>
      ) : null}
      <Spacer />
      <Text modifiers={[font({ size: 12 }), secondary, lineLimit(2)]}>{summary}</Text>
    </VStack>
  );
}

export default createWidget<AgendaWidgetProps>("AgendaWidget", AgendaWidget, { title: "Barberlytics", updatedAt: "", accent: "#0C5BEF", summary: "Entra a la app para ver tu agenda", href: "vaho:///" });
