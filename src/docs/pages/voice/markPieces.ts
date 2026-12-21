import type { VoiceFinding } from "./voiceData";

interface Piece {
  text: string;
  /** Qué hallazgo subraya este trozo, si alguno. */
  finding?: number;
}

/** Parte el texto en trozos sueltos y trozos subrayados, sin que dos subrayados se pisen. */
export function splitByFindings(text: string, findings: readonly VoiceFinding[]): Piece[] {
  const pieces: Piece[] = [];
  let cursor = 0;
  findings
    .map((finding, index) => ({ finding, index }))
    .filter(({ finding }) => finding.length > 0)
    .sort((a, b) => a.finding.at - b.finding.at)
    .forEach(({ finding, index }) => {
      if (finding.at < cursor) return;
      if (finding.at > cursor) pieces.push({ text: text.slice(cursor, finding.at) });
      pieces.push({ text: text.slice(finding.at, finding.at + finding.length), finding: index });
      cursor = finding.at + finding.length;
    });
  if (cursor < text.length) pieces.push({ text: text.slice(cursor) });
  return pieces;
}
