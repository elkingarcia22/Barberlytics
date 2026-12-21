import type ts from "typescript";

export interface UiLiteral {
  line: number;
  text: string;
  /** La prop donde está, si no es texto del marcado. */
  prop?: string;
}

export function isProse(text: string): boolean;
export function uiLiterals(compiler: typeof ts, file: string, text: string): UiLiteral[];
