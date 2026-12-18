import { ThemaIcon } from "@/icons";
import { GlowCard } from "../pages/dos/DosBits";
import { CodeBlock } from "./CodeBlock";

interface CodeCardProps {
  code: string;
  /** El archivo donde vive lo que enseña el bloque. */
  file?: string;
  language?: string;
}

/** Un bloque de código en su tarjeta, con el archivo al pie: la misma que «Importar» en las fichas. */
export function CodeCard({ code, file, language }: CodeCardProps) {
  return (
    <GlowCard className="flex flex-col gap-4 p-5">
      <CodeBlock code={code} language={language} />
      {file && (
        <p className="flex items-center gap-2 text-sm text-text-muted">
          <ThemaIcon name="file" className="size-4" />
          <code className="font-mono text-xs">{file}</code>
        </p>
      )}
    </GlowCard>
  );
}
