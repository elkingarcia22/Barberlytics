import type { Plugin } from "vite";

export function publicFile(url: string): string | null;
export function publicUrls(dir: string): string[];
export function vahoPublic(root: string): Plugin;
