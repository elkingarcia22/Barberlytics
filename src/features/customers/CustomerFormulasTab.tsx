import * as React from "react";
import { Plus, Repeat, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { EmptyState } from "@/components/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PanelField } from "@/components/panel";
import { IconTile } from "@/components/utility/IconTile";
import { InfoCard } from "@/features/team/teamShared";
import { FormulaDrawer } from "./FormulaDrawer";
import { FORMULA_FIELDS, SERVICE_ICONS, SERVICE_KEYS, fieldLabelKey } from "./formulaFields";
import { useCustomerCuts, useCutActions, type CutFormula, type CutRecord } from "./loyalty";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "long", year: "numeric" };

/**
 * Las fórmulas del cliente: cómo se le hizo cada servicio —corte, barba, color, cejas, tratamiento— y las fotos del
 * resultado, de la más reciente a la más vieja. Sirven para repetirlo igual aunque lo atienda otro barbero.
 */
export function CustomerFormulasTab({ customerId }: { customerId: string }) {
  const t = useAppT();
  const cuts = useCustomerCuts(customerId);
  const [adding, setAdding] = React.useState(false);
  const [repeat, setRepeat] = React.useState<CutFormula | null>(null);

  return (
    <div className="space-y-stack" data-testid="customer-cuts">
      <div className="flex justify-end">
        <Button onClick={() => (setRepeat(null), setAdding(true))} data-testid="customer-cut-add">
          <Plus /> {t("customers.cuts.add")}
        </Button>
      </div>
      <QueryBoundary query={cuts} loading={<Skeleton className="h-40 w-full rounded-2xl" />}>
        {(data) =>
          data.items.length === 0 ? (
            <EmptyState icon="scissors" title={t("customers.cuts.emptyTitle")} description={t("customers.cuts.emptyHint")} />
          ) : (
            <ul className="grid gap-stack lg:grid-cols-2">
              {data.items.map((cut) => (
                <li key={cut.id}>
                  <FormulaCard customerId={customerId} cut={cut} onRepeat={() => (setRepeat(cut.formula), setAdding(true))} />
                </li>
              ))}
            </ul>
          )
        }
      </QueryBoundary>
      {adding && <FormulaDrawer customerId={customerId} initial={repeat} onClose={() => setAdding(false)} />}
    </div>
  );
}

/** Una fórmula: el servicio y la fecha arriba, sus campos en recuadros como en el resumen, la nota y las fotos. */
function FormulaCard({ customerId, cut, onRepeat }: { customerId: string; cut: CutRecord; onRepeat: () => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { remove } = useCutActions(customerId);
  // Los campos en el orden del servicio; los de una fórmula vieja que el servicio ya no tiene, al final.
  const order = FORMULA_FIELDS[cut.formula.service].map((field) => field.key);
  const filled = Object.entries(cut.formula.fields)
    .filter(([, value]) => value.trim())
    .sort(([a], [b]) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)));
  const serviceIcon = React.createElement(SERVICE_ICONS[cut.formula.service]);
  return (
    <InfoCard
      title={formatDate(new Date(`${cut.date}T12:00:00`), DATE)}
      description={[cut.barber, t("customers.cuts.by", { name: cut.by })].filter(Boolean).join(" · ")}
      actions={
        <span className="flex items-center gap-1">
          <Badge variant="secondary">{t(SERVICE_KEYS[cut.formula.service])}</Badge>
          <Button size="xs" variant="outline" onClick={onRepeat}>
            <Repeat /> {t("customers.cuts.repeat")}
          </Button>
          <Button size="icon-xs" variant="ghost" aria-label={t("customers.cuts.remove")} disabled={remove.isPending} onClick={() => remove.mutate(cut.id, { onError: (error) => toast.error(describeError(error).description) })}>
            <Trash2 />
          </Button>
        </span>
      }
    >
      {filled.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {filled.map(([key, value]) => (
            <PanelField key={key} eyebrow={t(fieldLabelKey(key))} value={value} leading={<IconTile size="md" icon={serviceIcon} />} />
          ))}
        </div>
      )}
      {cut.formula.notes.trim() && <p className="mt-3 text-sm text-text-secondary">{cut.formula.notes}</p>}
      {cut.photos.length > 0 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {cut.photos.map((photo, index) => (
            <img key={index} src={photo} alt={t("customers.cuts.photoAlt", { index: index + 1 })} className="aspect-square w-full rounded-lg object-cover" loading="lazy" />
          ))}
        </div>
      )}
    </InfoCard>
  );
}
