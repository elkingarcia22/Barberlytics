import type * as ts from "typescript";

export function classLiterals(typescript: typeof ts, file: string, text: string): { text: string; line: number }[];
export function createDeadClassTest(root?: string): Promise<(name: string) => boolean>;
