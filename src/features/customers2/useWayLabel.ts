import { useAppT } from "@/app/i18n";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import type { FollowUpWay } from "./followUpCaseModel";

/** El nombre de una forma de buscarlo: lo que llevaba el mensaje, o «Llamada» / «Mensaje». */
export function useWayLabel(): (way: FollowUpWay) => string {
  const t = useAppT();
  return (way) => (way === "call" ? t("book.case.way.call") : way === "message" ? t("book.case.way.message") : t(FOLLOW_UP_ACTION_KEYS[way]));
}
