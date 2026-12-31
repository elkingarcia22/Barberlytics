import { Host, ListItem, ModalBottomSheet, Text } from "@expo/ui/jetpack-compose";
import { alpha, clickable, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";

import { useVahoTheme } from "~/vaho/theme";
import { DEFAULT_CANCEL_LABEL, type ActionSheetRequest } from "./actionSheetTypes";

/** Lo atenuada que se ve una opción que no aplica (Material 3). */
const DISABLED_ALPHA = 0.38;

/** Android: la hoja inferior de Material (Compose), con una fila por acción y «Cancelar» al final. También se cierra con atrás o tocando fuera. */
export function ActionSheetHost({ request, onClose }: { request: ActionSheetRequest | null; onClose: () => void }) {
  const { theme } = useVahoTheme();
  if (!request) return null;
  const choose = (onPress: () => void) => () => {
    onClose();
    onPress();
  };
  return (
    <Host matchContents style={{ position: "absolute" }}>
      <ModalBottomSheet onDismissRequest={onClose} containerColor={theme.colors.surface} contentColor={theme.colors.textPrimary} showDragHandle skipPartiallyExpanded>
        {request.title ? (
          <ListItem colors={{ containerColor: theme.colors.surface }}>
            <ListItem.HeadlineContent>
              <Text color={theme.colors.textMuted} style={{ typography: "titleSmall" }}>
                {request.title}
              </Text>
            </ListItem.HeadlineContent>
            {request.message ? (
              <ListItem.SupportingContent>
                <Text color={theme.colors.textMuted}>{request.message}</Text>
              </ListItem.SupportingContent>
            ) : null}
          </ListItem>
        ) : null}
        {request.options.map((option) => (
          <ListItem key={option.label} colors={{ containerColor: theme.colors.surface }} modifiers={option.disabled ? [fillMaxWidth(), alpha(DISABLED_ALPHA)] : [fillMaxWidth(), clickable(choose(option.onPress))]}>
            <ListItem.HeadlineContent>
              <Text color={option.destructive ? theme.colors.destructiveText : theme.colors.textPrimary} style={{ typography: "bodyLarge" }}>
                {option.label}
              </Text>
            </ListItem.HeadlineContent>
            {option.checked || option.opens ? (
              <ListItem.TrailingContent>
                <Text color={option.checked ? theme.colors.primaryText : theme.colors.textMuted} style={{ typography: "bodyLarge" }}>
                  {option.checked ? "✓" : "›"}
                </Text>
              </ListItem.TrailingContent>
            ) : null}
          </ListItem>
        ))}
        <ListItem colors={{ containerColor: theme.colors.surface }} modifiers={[fillMaxWidth(), clickable(onClose)]}>
          <ListItem.HeadlineContent>
            <Text color={theme.colors.textMuted} style={{ typography: "bodyLarge" }}>
              {request.cancelLabel ?? DEFAULT_CANCEL_LABEL}
            </Text>
          </ListItem.HeadlineContent>
        </ListItem>
      </ModalBottomSheet>
    </Host>
  );
}

export const NATIVE_PRESENTS = false;
/** Solo iOS la presenta el sistema. */
export function useNativeActionSheet(): ((request: ActionSheetRequest) => void) | null {
  return null;
}
