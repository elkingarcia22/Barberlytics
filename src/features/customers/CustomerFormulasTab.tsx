import * as React from "react";
import { Camera, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { EmptyState } from "@/components/feedback";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { IconTile } from "@/components/utility/IconTile";
import { InfoCard } from "@/features/team/teamShared";
import { FormulaDrawer } from "./FormulaDrawer";
import { FORMULA_FIELDS, SERVICE_ICONS, SERVICE_KEYS, fieldLabelKey } from "./formulaFields";
import { formulaLine, useCustomerCuts, useCutActions, type CutFormula, type CutRecord } from "./loyalty";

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
  const [editing, setEditing] = React.useState<CutRecord | null>(null);
  const open = (next: { repeat?: CutFormula; editing?: CutRecord }) => {
    setRepeat(next.repeat ?? null);
    setEditing(next.editing ?? null);
    setAdding(true);
  };

  return (
    <div className="space-y-stack" data-testid="customer-cuts">
      <div className="flex justify-end">
        <Button onClick={() => open({})} data-testid="customer-cut-add">
          <Plus /> {t("customers.cuts.add")}
        </Button>
      </div>
      <QueryBoundary query={cuts} loading={<Skeleton className="h-40 w-full rounded-2xl" />}>
        {(data) =>
          data.items.length === 0 ? (
            <EmptyState icon="scissors" title={t("customers.cuts.emptyTitle")} description={t("customers.cuts.emptyHint")} />
          ) : (
            <InfoCard title={t("customers.formula.listTitle")} description={t("customers.formula.listHint", { count: data.items.length })}>
              {/* Una fila por fórmula; al tocarla se despliega con sus campos, la nota y las fotos. La más reciente, abierta. */}
              <Accordion type="single" collapsible defaultValue={data.items[0]?.id} className="gap-2" data-testid="customer-formula-list">
                {data.items.map((cut) => (
                  <FormulaRow key={cut.id} customerId={customerId} cut={cut} onRepeat={() => open({ repeat: cut.formula })} onEdit={() => open({ editing: cut })} />
                ))}
              </Accordion>
            </InfoCard>
          )
        }
      </QueryBoundary>
      {adding && <FormulaDrawer key={editing?.id ?? "new"} customerId={customerId} initial={repeat} editing={editing} onClose={() => setAdding(false)} />}
    </div>
  );
}

/**
 * Una fórmula como fila de lista: el icono del servicio, el servicio y la fecha, con quién y un resumen de la fórmula,
 * y cuántas fotos tiene. Al desplegarla: sus campos, la nota, las fotos y las acciones (repetir, editar, borrar).
 */
function FormulaRow({ customerId, cut, onRepeat, onEdit }: { customerId: string; cut: CutRecord; onRepeat: () => void; onEdit: () => void }) {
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
    <AccordionItem value={cut.id} data-testid={`customer-formula-${cut.id}`} className="rounded-xl border border-border/60 bg-surface px-4 transition-colors not-last:border-b hover:border-border data-open:border-primary/40 data-open:bg-surface-subtle/40">
      <AccordionTrigger className="items-center gap-3 py-3 font-body hover:no-underline">
        <IconTile size="md" icon={serviceIcon} src={cut.photos[0]} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-text-primary">
            <span className="truncate">{t(SERVICE_KEYS[cut.formula.service])}</span>
            <span className="shrink-0 text-xs font-normal text-text-muted first-letter:uppercase">{formatDate(new Date(`${cut.date}T12:00:00`), DATE)}</span>
          </span>
          <span className="truncate text-xs font-normal text-text-secondary">{formulaLine(cut.formula) || cut.formula.notes || t("customers.cuts.photosOnly")}</span>
        </span>
        <span className="hidden shrink-0 flex-col items-end text-xs font-normal text-text-muted sm:flex">
          {cut.barber && <span className="text-text-secondary">{cut.barber}</span>}
          <span className="flex items-center gap-1">
            <Camera className="size-3.5" aria-hidden />
            {cut.photos.length === 0 ? t("customers.formula.noPhotos") : t("customers.formula.photos", { count: cut.photos.length })}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-3">
        {/* Compacto: quién la anotó y las acciones arriba (como en la cabecera de un panel); debajo, los campos como
            lista de etiqueta y valor y, al lado, las fotos en miniatura. */}
        <div className="flex flex-col gap-3 border-t border-border/60 pt-3" data-testid="customer-formula-detail">
          <div className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-xs text-text-muted">{t("customers.cuts.by", { name: cut.by })}</span>
            {/* Repetir anota una fórmula nueva con estos datos (la de hoy); Editar corrige esta. Borrar, en rojo. */}
            <Button size="xs" variant="ghost" onClick={onRepeat} title={t("customers.cuts.repeatHint")}>
              <Repeat /> {t("customers.cuts.repeat")}
            </Button>
            <Button size="xs" variant="outline" onClick={onEdit} data-testid={`customer-formula-edit-${cut.id}`}>
              <Pencil /> {t("customers.cuts.editShort")}
            </Button>
            <Button size="icon-xs" variant="destructive" aria-label={t("customers.cuts.remove")} title={t("customers.cuts.remove")} disabled={remove.isPending} onClick={() => remove.mutate(cut.id, { onError: (error) => toast.error(describeError(error).description) })}>
              <Trash2 />
            </Button>
          </div>
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex min-w-0 flex-col gap-2">
              {filled.length > 0 && (
                <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
                  {filled.map(([key, value]) => (
                    <div key={key} className="min-w-0">
                      <dt className="truncate text-xs text-text-muted">{t(fieldLabelKey(key))}</dt>
                      <dd className="truncate text-sm font-medium text-text-primary" title={value}>
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {cut.formula.notes.trim() && <p className="text-sm text-text-secondary">{cut.formula.notes}</p>}
            </div>
            {cut.photos.length > 0 && (
              <div className="flex flex-wrap gap-1.5 md:max-w-56 md:justify-end">
                {cut.photos.map((photo, index) => (
                  <img key={index} src={photo} alt={t("customers.cuts.photoAlt", { index: index + 1 })} className="size-16 rounded-lg object-cover" loading="lazy" />
                ))}
              </div>
            )}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
