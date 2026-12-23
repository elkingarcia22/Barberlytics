import type { Localized } from "@/i18n";
import type { DocChoose, DocProp } from "../registry/types";

/**
 * Una pieza que solo existe en la app. No es una entrada del registro: el catálogo (`ai-tools/`) y las reglas de la web
 * no la cuentan, porque desde la web no se puede importar. Su import, su archivo y sus diferencias salen de `src/docs/mobile`.
 */
export interface MobileOnlyPiece {
  id: string;
  name: string;
  description: Localized;
  /** Con lo que alguien la buscaría. */
  tags: readonly string[];
  choose: DocChoose;
  guidelines: { do: string[]; dont: string[] };
  /** Completo, para copiar y partir de ahí. */
  example: string;
  props: readonly DocProp[];
  /** Otras de la app o del registro. */
  related: readonly string[];
}
