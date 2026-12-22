import { Host, ListItem, ModalBottomSheet, Text } from "@expo/ui/jetpack-compose";
import { clickable, fillMaxWidth } from "@expo/ui/jetpack-compose/modifiers";

import { useVahoTheme } from "~/vaho/theme";
import { DEFAULT_CANCEL_LABEL, type ActionSheetRequest } from "./actionSheetTypes";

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
        {request.options
          .filter((option) => !option.disabled)
          .map((option) => (
            <ListItem key={option.label} colors={{ containerColor: theme.colors.surface }} modifiers={[fillMaxWidth(), clickable(choose(option.onPress))]}>
              <ListItem.HeadlineContent>
                <Text color={option.destructive ? theme.colors.destructive : theme.colors.textPrimary} style={{ typography: "bodyLarge" }}>
                  {option.label}
                </Text>
              </ListItem.HeadlineContent>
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
export const useNativeActionSheet = undefined;
