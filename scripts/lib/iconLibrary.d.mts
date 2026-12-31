import type { Plugin } from "vite";

export const ICON_LIBRARY_PATH: string;
export function uniqueIcons(module: Record<string, unknown>): [name: string, data: unknown][];
export function iconLibrary(): Plugin;
