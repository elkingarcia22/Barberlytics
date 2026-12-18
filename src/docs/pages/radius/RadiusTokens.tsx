import { useTheme } from "@/themes";
import { useCssVars } from "../../hooks/useCssVar";
import { RADII, SHADOWS, radiusValues } from "./radiusData";

const SHADOW_TOKENS = SHADOWS.map((item) => item.token);

/** Los tokens con su valor de ahora: los radios del tema elegido y las sombras del modo. */
export function RadiusTokens() {
  const { radius } = useTheme();
  const radii = radiusValues(radius);
  const shadows = useCssVars(SHADOW_TOKENS);
  const rows = [
    ...RADII.map((item) => ({ token: item.token, cls: item.cls, value: radii[item.token], swatch: <span className="size-6 border-2 border-primary bg-primary/10" style={{ borderRadius: `var(${item.token})` }} /> })),
    ...SHADOWS.map((item) => ({ token: item.token, cls: item.cls, value: shadows[item.token] || "—", swatch: <span className={`size-6 rounded-md bg-surface ${item.cls}`} /> })),
  ];
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface">
      <ul className="divide-y divide-border/50">
        {rows.map((row) => (
          <li key={row.token} className="grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-5 py-3 sm:grid-cols-[2rem_12rem_10rem_minmax(0,1fr)]">
            {row.swatch}
            <code className="font-mono text-xs font-semibold text-text-primary">{row.token}</code>
            <code className="col-start-2 font-mono text-xs text-primary sm:col-start-auto">{row.cls}</code>
            <code className="col-start-2 truncate font-mono text-[11px] text-text-muted sm:col-start-auto" title={row.value}>
              {row.value}
            </code>
          </li>
        ))}
      </ul>
    </div>
  );
}
