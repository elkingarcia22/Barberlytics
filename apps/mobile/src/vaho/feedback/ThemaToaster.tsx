import { Toaster } from "sonner-native";

import { FONT_FAMILY, useVahoTheme } from "~/vaho/theme";

/** Va una vez, en la raíz. Arriba en el teléfono (abajo tapa las pestañas y el pulgar). */
export function ThemaToaster() {
  const { theme } = useVahoTheme();
  return (
    <Toaster
      position="top-center"
      theme={theme.mode}
      visibleToasts={3}
      swipeToDismissDirection="up"
      maxFontSizeMultiplier={1.5}
      toastOptions={{
        style: { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1, borderRadius: theme.radius.xl },
        titleStyle: { fontFamily: FONT_FAMILY.semibold, color: theme.colors.textPrimary },
        descriptionStyle: { fontFamily: FONT_FAMILY.regular, color: theme.colors.textSecondary },
        actionButtonStyle: { backgroundColor: theme.colors.primary, borderRadius: theme.radius.lg },
        actionButtonTextStyle: { fontFamily: FONT_FAMILY.semibold, color: theme.colors.primaryForeground },
      }}
    />
  );
}
