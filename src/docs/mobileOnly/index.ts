import type { Localized } from "@/i18n";
import { findEntry } from "../registry";
import type { DocEntry } from "../registry/types";
import { NATIVE_IMPLEMENTATIONS } from "../mobile/nativeImplementations";
import { DEVICE_PIECES } from "./device";
import { SCREEN_PIECES } from "./screens";
import type { MobileOnlyPiece } from "./types";

export type { MobileOnlyPiece } from "./types";

/** Cómo se dice en su ficha y en el buscador que la web no la tiene. */
export const APP_ONLY_LABEL: Localized = { es: "Solo en la app", en: "App only" };

export const MOBILE_ONLY_PIECES: readonly MobileOnlyPiece[] = [...SCREEN_PIECES, ...DEVICE_PIECES];

const BY_ID: ReadonlyMap<string, MobileOnlyPiece> = new Map(MOBILE_ONLY_PIECES.map((piece) => [piece.id, piece]));

export const findMobileOnly = (id: string): MobileOnlyPiece | undefined => BY_ID.get(id);

/** El nombre de una ficha, sea del registro o de las que solo tiene la app. */
export const pieceName = (id: string): string | undefined => findEntry(id)?.name ?? findMobileOnly(id)?.name;

/** La misma forma que una entrada del registro, para lo que solo lee sus datos (buscador, import). Sin ejemplos vivos: esos los pinta la app. */
export function asEntry(piece: MobileOnlyPiece): DocEntry {
  const native = NATIVE_IMPLEMENTATIONS[piece.id];
  return {
    id: piece.id,
    name: piece.name,
    group: piece.group,
    description: piece.description,
    importPath: native?.importPath ?? "",
    sourcePath: native?.sourcePath,
    status: native?.status,
    tags: [...piece.tags],
    choose: piece.choose,
    guidelines: piece.guidelines,
    examples: [],
    props: [...piece.props],
  };
}
