import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";

import { usePalette } from "@/theme/usePalette";

interface PhaseScreenProps {
  title: string;
  body: string;
}

/** Pantalla de relleno de la fase 0: dice qué es y en qué sistema corre. */
export function PhaseScreen({ title, body }: PhaseScreenProps) {
  const palette = usePalette();
  const platform = Platform.OS === "ios" ? "iOS" : Platform.OS === "android" ? "Android" : "web";

  return (
    <ScrollView
      style={{ backgroundColor: palette.background }}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.eyebrow, { color: palette.brand }]}>Vaho móvil · fase 0</Text>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
          {title}
        </Text>
        <Text style={[styles.body, { color: palette.textSecondary }]}>{body}</Text>
        <Text style={[styles.meta, { color: palette.textSecondary }]}>Corriendo en {platform}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, paddingTop: 64 },
  card: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 24, gap: 12 },
  eyebrow: { fontSize: 13, fontWeight: "600" },
  title: { fontSize: 28, fontWeight: "700" },
  body: { fontSize: 17, lineHeight: 24 },
  meta: { fontSize: 13 },
});
