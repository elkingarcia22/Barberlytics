import * as React from "react"

import { toRichHtml } from "@/lib/richText"
import { sanitizeHtml } from "@/lib/sanitizeHtml"
import { cn } from "@/lib/utils"

/** Cómo se ve el texto con formato, igual al escribirlo (`RichTextEditor`) que al leerlo (`RichText`). */
export const richTextClass = cn(
  "break-words leading-relaxed [&>*+*]:mt-2 [&>*:first-child]:mt-0",
  "[&_h1]:text-lg [&_h1]:font-semibold [&_h1]:text-text-primary [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-text-primary",
  "[&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-text-primary [&_h4]:text-sm [&_h4]:font-semibold",
  "[&>*+h1]:mt-5 [&>*+h2]:mt-4 [&>*+h3]:mt-3",
  "[&_strong]:font-semibold [&_b]:font-semibold",
  "[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5 [&_li+li]:mt-1 [&_li>ul]:mt-1 [&_li>ol]:mt-1",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-text-secondary",
  "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2",
  "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_hr]:my-4 [&_hr]:border-border"
)

export interface RichTextProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "dangerouslySetInnerHTML"> {
  /** Lo que guardó `RichTextEditor`. También acepta texto plano: respeta sus saltos de línea. */
  html: string
}

/** Lee lo que se escribió en `RichTextEditor`. Quita scripts, estilos y enlaces peligrosos antes de pintar. */
export function RichText({ html, className, ...props }: RichTextProps) {
  const safe = React.useMemo(() => sanitizeHtml(toRichHtml(html)), [html])
  return <div data-slot="rich-text" className={cn("text-sm text-text-secondary", richTextClass, className)} {...props} dangerouslySetInnerHTML={{ __html: safe }} />
}
