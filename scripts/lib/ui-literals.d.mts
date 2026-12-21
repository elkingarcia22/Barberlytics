import type ts from "typescript";

export interface UiLiteral {
  line: number;
  text: string;
  /** La prop donde está, si no es texto del marcado. */
  prop?: string;
}

export function isProse(text: string): boolean;
export function uiLiterals(compiler: typeof ts, file: string, text: string): UiLiteral[];

export interface ProseString {
  line: number;
  text: string;
  /** La clave o prop que lo contiene, si la hay. */
  prop?: string;
  /** Va dentro de un `<…Button>`. */
  button: boolean;
}

export function proseStrings(compiler: typeof ts, file: string, text: string): ProseString[];
export function guessLocale(text: string): "es" | "en" | undefined;
