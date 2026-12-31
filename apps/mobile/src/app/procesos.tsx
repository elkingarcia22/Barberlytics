
import { ProcessCenter } from "~/vaho/app-shell";
import { ScreenScroll } from "~/vaho/overlays";
import { useVahoTheme } from "~/vaho/theme";
import { goBack } from "~/vaho/navigation/goBack";

/** La hoja de «Procesos», desde la cabecera. */
export default function ProcessesRoute() {
  const { theme } = useVahoTheme();
  return (
    <ScreenScroll style={{ backgroundColor: theme.colors.background }}>
      <ProcessCenter onBeforeAction={goBack} />
    </ScreenScroll>
  );
}
