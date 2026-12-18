import { useTheme } from "@/themes";
import { useCssVars } from "../../hooks/useCssVar";
import { ALIASES, STEPS, WIDTHS, densityValues } from "./spaceData";

const WIDTH_TOKENS = WIDTHS.map((item) => item.token).filter(Boolean);

/** Los tokens con su valor de ahora: la escala y los alias de tu densidad, y los anchos. */
export function SpaceTokens() {
  const { density } = useTheme();
  const values = densityValues(density);
  const widths = useCssVars(WIDTH_TOKENS);
  const rows = [
    { token: "--space-unit", cls: "unidad", value: values["--space-unit"] },
    ...STEPS.map((step) => ({ token: `--space-${step}`, cls: `p-${step} · gap-${step}`, value: values[`--space-${step}`] })),
    ...ALIASES.map((item) => ({ token: item.token, cls: item.cls, value: values[item.token] })),
    ...WIDTHS.filter((item) => item.token).map((item) => ({ token: item.token, cls: item.cls, value: widths[item.token] || `${item.px}px` })),
  ];
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface">
      <ul className="divide-y divide-border/50">
        {rows.map((row) => (
          <li key={row.token} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[14rem_minmax(0,1fr)_6rem]">
            <code className="font-mono text-xs font-semibold text-text-primary">{row.token}</code>
            <code className="col-start-1 row-start-2 font-mono text-xs text-primary sm:col-start-auto sm:row-start-auto">{row.cls}</code>
            <code className="row-span-2 text-right font-mono text-xs tabular-nums text-text-muted sm:row-span-1">{row.value}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
