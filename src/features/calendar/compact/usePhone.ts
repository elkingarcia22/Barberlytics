import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Un teléfono: la agenda usa columnas más angostas. La tableta (768–1023 px) lleva la misma cabecera con las columnas de siempre. */
export const usePhone = (): boolean => useMediaQuery("(max-width: 767px)");
