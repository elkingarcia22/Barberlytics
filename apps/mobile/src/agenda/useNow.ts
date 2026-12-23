import * as React from "react";
import { AppState } from "react-native";

const REFRESH_MS = 60_000;

/** La hora, al minuto y al volver a la app: con ella una cita pasa a «tarde» o a «por cobrar» sin tocar nada. */
export function useNow(): Date {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = setInterval(refresh, REFRESH_MS);
    const subscription = AppState.addEventListener("change", (state) => state === "active" && refresh());
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  return now;
}
