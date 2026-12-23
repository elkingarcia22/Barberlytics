import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Un teléfono: en la agenda cabe una sola persona. La tableta (768–1023 px) usa la misma cabecera, pero enseña varias columnas. */
export const usePhone = (): boolean => useMediaQuery("(max-width: 767px)");
