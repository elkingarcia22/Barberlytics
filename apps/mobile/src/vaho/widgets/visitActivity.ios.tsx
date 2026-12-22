import { HStack, Image, ProgressView, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { font, foregroundStyle, frame, lineLimit, monospacedDigit, multilineTextAlignment, padding, tint } from "@expo/ui/swift-ui/modifiers";
import { createLiveActivity, type LiveActivityEnvironment } from "expo-widgets";

import type { VisitActivityProps } from "./visitModel";

/**
 * live-activity en iOS: la cita en curso en la pantalla bloqueada y en la isla. El tiempo que queda lo
 * cuenta el sistema: la app no tiene que despertarse. Corre fuera de la app, como el widget.
 */
function VisitActivity({ client, service, startsAt, endsAt, next, finished, accent }: VisitActivityProps, environment: LiveActivityEnvironment) {
  "widget";
  const range = { lower: new Date(startsAt), upper: new Date(endsAt) };
  const color = environment.isLuminanceReduced ? "#FFFFFF" : accent;
  const secondary = foregroundStyle({ type: "hierarchical", style: "secondary" });
  const isOver = finished || environment.isStale === true;
  const left = (size: number) => (isOver ? <Text modifiers={[font({ size, weight: "semibold" })]}>Listo</Text> : <Text timerInterval={range} modifiers={[font({ size, weight: "semibold" }), monospacedDigit(), multilineTextAlignment("trailing")]} />);
  const icon = <Image systemName="scissors" color={color} />;
  const names = (
    <VStack alignment="leading" spacing={2}>
      <Text modifiers={[font({ size: 17, weight: "semibold" }), lineLimit(1)]}>{client}</Text>
      <Text modifiers={[font({ size: 14 }), secondary, lineLimit(1)]}>{isOver ? "Listo para cobrar" : service}</Text>
    </VStack>
  );
  const after = next ? <Text modifiers={[font({ size: 13 }), secondary, lineLimit(1)]}>{`Sigue ${next}`}</Text> : null;
  const bar = isOver ? null : <ProgressView timerInterval={range} countsDown={false} modifiers={[tint(color)]} />;
  return {
    banner: (
      <VStack alignment="leading" spacing={8} modifiers={[padding({ all: 16 })]}>
        <HStack spacing={12}>
          {names}
          <Spacer />
          {left(22)}
        </HStack>
        {bar}
        {after}
      </VStack>
    ),
    compactLeading: icon,
    compactTrailing: <HStack modifiers={[frame({ maxWidth: 52 })]}>{left(14)}</HStack>,
    minimal: icon,
    expandedLeading: names,
    expandedTrailing: left(20),
    expandedBottom: (
      <VStack alignment="leading" spacing={6}>
        {bar}
        {after}
      </VStack>
    ),
  };
}

export default createLiveActivity<VisitActivityProps>("VisitActivity", VisitActivity);
