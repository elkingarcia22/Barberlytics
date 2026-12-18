import { useTokens } from "../dos/colorTokens";
import { DURATIONS, EASES, LAYERS } from "./motionData";

const ROWS = [...DURATIONS.map((item) => ({ token: item.token, cls: item.cls })), ...EASES.map((item) => ({ token: item.token, cls: item.cls })), ...LAYERS.map((item) => ({ token: item.token, cls: item.cls }))];

/** Los tokens de tiempo y de capa con su valor de ahora. */
export function MotionTokens() {
  const values = useTokens(ROWS.map((row) => row.token));
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface">
      <ul className="divide-y divide-border/50">
        {ROWS.map((row) => (
          <li key={row.token} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 px-5 py-2.5 sm:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1fr)]">
            <code className="font-mono text-xs font-semibold text-text-primary">{row.token}</code>
            <code className="col-start-1 row-start-2 font-mono text-xs text-primary sm:col-start-auto sm:row-start-auto">{row.cls}</code>
            <code className="row-span-2 truncate text-right font-mono text-[11px] tabular-nums text-text-muted sm:row-span-1">{values[row.token] || "—"}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
