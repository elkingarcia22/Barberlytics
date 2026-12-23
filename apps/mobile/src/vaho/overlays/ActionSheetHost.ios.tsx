import * as React from "react";
import { ActionSheetIOS } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { useVahoTheme } from "~/vaho/theme";
import { DEFAULT_CANCEL_LABEL, plainLabel, type ActionSheetRequest } from "./actionSheetTypes";

/** iOS: la hoja de acciones del sistema (UIAlertController), con el color del tema. */
export function useNativeActionSheet(): (request: ActionSheetRequest) => void {
  const { theme } = useVahoTheme();
  return React.useCallback(
    (request: ActionSheetRequest) => {
      const { options } = request;
      const labels = [...options.map(plainLabel), request.cancelLabel ?? DEFAULT_CANCEL_LABEL];
      const destructive = options.map((option, index) => (option.destructive ? index : -1)).filter((index) => index >= 0);
      const disabled = options.map((option, index) => (option.disabled ? index : -1)).filter((index) => index >= 0);
      if (destructive.length) haptic("warning");
      ActionSheetIOS.showActionSheetWithOptions(
        { title: request.title, message: request.message, options: labels, cancelButtonIndex: labels.length - 1, destructiveButtonIndex: destructive, disabledButtonIndices: disabled, tintColor: theme.colors.primary },
        (index) => options[index]?.onPress(),
      );
    },
    [theme.colors.primary],
  );
}

/** En iOS no hace falta pintar nada: el sistema la presenta. */
export function ActionSheetHost(_: { request: ActionSheetRequest | null; onClose: () => void }) {
  return null;
}

export const NATIVE_PRESENTS = true;
