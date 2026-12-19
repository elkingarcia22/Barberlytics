import * as React from "react";

/** Pinta como código lo que va entre comillas invertidas: `outline` → <code>outline</code>. */
export function RuleText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, index) =>
        part.startsWith("`") && part.endsWith("`") ? (
          <code key={index} className="rounded-md bg-surface-subtle px-1.5 py-0.5 font-mono text-[0.85em] text-text-primary">
            {part.slice(1, -1)}
          </code>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        )
      )}
    </>
  );
}
