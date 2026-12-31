import * as React from "react";
import { Camera } from "@/icons/glyphs/Camera";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { Copy } from "@/icons/glyphs/Copy";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { EmptyState } from "@/components/feedback";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { ConfirmDialog, DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { IconTile } from "@/components/utility/IconTile";
import { FormulaDrawer } from "./FormulaDrawer";
import { FORMULA_FIELDS, SERVICE_KEYS, fieldLabelKey } from "./formulaFields";
import { SERVICE_ICONS } from "./formulaIcons";
import { formulaLine, useCustomerCuts, useCutActions, type CutFormula, type CutRecord } from "./loyalty";
import { InfoCard } from "@/components/layout";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "long", year: "numeric" };
/** En la fila, el mes corto: entera no cabe en un teléfono angosto. */
const ROW_DATE: Intl.DateTimeFormatOptions = { ...DATE, month: "short" };

/**
 * Las fórmulas del cliente: cómo se le hizo cada servicio —corte, barba, color, cejas, tratamiento— y las fotos del
 * resultado, de la más reciente a la más vieja. Sirven para repetirlo igual aunque lo atienda otro barbero.
 */
/** `startAdding`: abre ya con el panel de una fórmula nueva («Anotar fórmula» desde otra pestaña de la ficha). */
export function CustomerFormulasTab({ customerId, startAdding = false }: { customerId: string; startAdding?: boolean }) {
  const t = useAppT();
  const cuts = useCustomerCuts(customerId);
  const [adding, setAdding] = React.useState(startAdding);
  const [repeat, setRepeat] = React.useState<CutFormula | null>(null);
  const [editing, setEditing] = React.useState<CutRecord | null>(null);
  const [viewingId, setViewingId] = React.useState<string | null>(null);
  const open = (next: { repeat?: CutFormula; editing?: CutRecord }) => {
    setRepeat(next.repeat ?? null);
    setEditing(next.editing ?? null);
    setAdding(true);
  };

  return (
    <div className="space-y-stack" data-testid="customer-cuts">
      {/* Sin fórmulas, el botón va en el vacío: no dos «Anotar» en la misma pantalla. */}
      {(cuts.data?.items.length ?? 0) > 0 && (
        <div className="flex justify-end">
          <Button onClick={() => open({})} data-testid="customer-cut-add">
            <Plus /> {t("customers.cuts.add")}
          </Button>
        </div>
      )}
      <QueryBoundary query={cuts} loading={
          <InfoCard title={t("customers.formula.listTitle")}>
            <LoadingRegion>
              <SkeletonList rows={3} avatar={false} />
            </LoadingRegion>
          </InfoCard>
        }>
        {(data) =>
          data.items.length === 0 ? (
            <EmptyState
              icon="scissors"
              title={t("customers.cuts.emptyTitle")}
              description={t("customers.cuts.emptyHint")}
              action={
                <Button onClick={() => open({})} data-testid="customer-cut-add-empty">
                  <Plus /> {t("customers.cuts.addFirst")}
                </Button>
              }
            />
          ) : (
            <InfoCard title={t("customers.formula.listTitle")} description={t("customers.formula.listHint", { count: data.items.length })}>
              {/* Una fila por fórmula; al tocarla se abre su detalle (fotos, campos, nota y acciones) en un cajón. */}
              <ListItemGroup data-testid="customer-formula-list">
                {data.items.map((cut) => (
                  <FormulaRow key={cut.id} cut={cut} selected={viewingId === cut.id} onOpen={() => setViewingId(cut.id)} />
                ))}
              </ListItemGroup>
            </InfoCard>
          )
        }
      </QueryBoundary>
      <FormulaDetailDrawer
        customerId={customerId}
        cut={cuts.data?.items.find((cut) => cut.id === viewingId) ?? null}
        onClose={() => setViewingId(null)}
        onRepeat={(cut) => {
          setViewingId(null);
          open({ repeat: cut.formula });
        }}
        onEdit={(cut) => {
          setViewingId(null);
          open({ editing: cut });
        }}
      />
      {adding && <FormulaDrawer key={editing?.id ?? "new"} customerId={customerId} initial={repeat} editing={editing} onClose={() => setAdding(false)} />}
    </div>
  );
}

/**
 * Una fórmula como fila de lista: el icono del servicio (o la primera foto), el servicio y la fecha, un resumen de la
 * fórmula, con quién y cuántas fotos tiene. Al tocarla se abre su detalle en un cajón.
 */
function FormulaRow({ cut, selected, onOpen }: { cut: CutRecord; selected: boolean; onOpen: () => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (
    <ListItem
      data-testid={`customer-formula-${cut.id}`}
      selected={selected}
      onClick={onOpen}
      leading={<IconTile size="md" icon={React.createElement(SERVICE_ICONS[cut.formula.service])} src={cut.photos[0]} />}
      title={
        // En el teléfono la fecha baja de línea: al lado, dejaba sin sitio el nombre del servicio.
        <span className="flex min-w-0 items-center gap-x-2 max-lg:flex-wrap">
          <span className="truncate">{t(SERVICE_KEYS[cut.formula.service])}</span>
          <span className="shrink-0 text-xs font-normal text-text-muted first-letter:uppercase">{formatDate(new Date(`${cut.date}T12:00:00`), ROW_DATE)}</span>
        </span>
      }
      description={formulaLine(cut.formula) || cut.formula.notes || t("customers.cuts.photosOnly")}
      meta={
        <span className="flex items-center gap-3">
          <span className="hidden flex-col items-end sm:flex">
            {cut.barber && <span className="text-text-secondary">{cut.barber}</span>}
            <span className="flex items-center gap-1">
              <Camera className="size-3.5" aria-hidden />
              {cut.photos.length === 0 ? t("customers.formula.noPhotos") : t("customers.formula.photos", { count: cut.photos.length })}
            </span>
          </span>
          <ChevronRight className="size-4" aria-hidden />
        </span>
      }
    />
  );
}

/**
 * El detalle de una fórmula en un cajón: las fotos del resultado, los campos como lista de etiqueta y valor, la nota y
 * quién la anotó. En el pie, editar (la principal), duplicar (anota una nueva igual) y borrar, en rojo.
 */
function FormulaDetailDrawer({ customerId, cut, onClose, onRepeat, onEdit }: { customerId: string; cut: CutRecord | null; onClose: () => void; onRepeat: (cut: CutRecord) => void; onEdit: (cut: CutRecord) => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { remove } = useCutActions(customerId);
  /** Borrar la fórmula se confirma antes: se pierden ella y sus fotos. */
  const [confirming, setConfirming] = React.useState(false);
  // Los campos en el orden del servicio; los de una fórmula vieja que el servicio ya no tiene, al final.
  const order = cut ? FORMULA_FIELDS[cut.formula.service].map((field) => field.key) : [];
  const rank = (key: string) => (order.indexOf(key) === -1 ? 99 : order.indexOf(key));
  const filled = cut ? Object.entries(cut.formula.fields).filter(([, value]) => value.trim()).sort(([a], [b]) => rank(a) - rank(b)) : [];
  return (
    <DrawerShell
      open={cut !== null}
      onOpenChange={(next) => !next && onClose()}
      compactAs="page"
      title={cut ? t(SERVICE_KEYS[cut.formula.service]) : ""}
      description={cut ? [formatDate(new Date(`${cut.date}T12:00:00`), DATE), cut.barber].filter(Boolean).join(" · ") : undefined}
      leading={cut ? <IconTile size="md" icon={React.createElement(SERVICE_ICONS[cut.formula.service])} /> : undefined}
      actions={
        cut && (
          // En una fila: borrar a la izquierda (en rojo, aparte), duplicar y editar (la principal) a la derecha.
          <div className="flex w-full items-center gap-2">
            <Button
              variant="destructive"
              size="icon"
              className="mr-auto"
              aria-label={t("customers.cuts.remove")}
              title={t("customers.cuts.remove")}
              disabled={remove.isPending}
              onClick={() => setConfirming(true)}
            >
              <Trash2 />
            </Button>
            <Button variant="outline" onClick={() => onRepeat(cut)} title={t("customers.cuts.repeatHint")}>
              <Copy /> {t("customers.cuts.repeat")}
            </Button>
            <Button onClick={() => onEdit(cut)} data-testid={`customer-formula-edit-${cut.id}`}>
              <Pencil /> {t("customers.cuts.editShort")}
            </Button>
          </div>
        )
      }
    >
      {cut && (
        <div className="flex flex-col gap-5" data-testid="customer-formula-detail">
          {cut.photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {cut.photos.map((photo, index) => (
                <img key={index} src={photo} alt={t("customers.cuts.photoAlt", { index: index + 1 })} className="aspect-square w-full rounded-lg object-cover" loading="lazy" />
              ))}
            </div>
          )}
          {filled.length > 0 && (
            <dl className="divide-y divide-border/60 border-y border-border/60">
              {filled.map(([key, value]) => (
                <div key={key} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-sm text-text-muted">{t(fieldLabelKey(key))}</dt>
                  <dd className="min-w-0 text-right text-sm font-medium text-text-primary">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {cut.formula.notes.trim() && <p className="text-sm text-text-secondary">{cut.formula.notes}</p>}
          <p className="text-ui text-text-muted">{t("customers.cuts.by", { name: cut.by })}</p>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        variant="destructive"
        title={t("customers.cuts.removeTitle")}
        description={t("customers.cuts.removeHint")}
        confirmLabel={t("action.delete")}
        cancelLabel={t("common.cancel")}
        loading={remove.isPending}
        onConfirm={() =>
          cut &&
          remove.mutate(cut.id, {
            onSuccess: onClose,
            onError: (error) => toast.error(describeError(error).description),
            onSettled: () => setConfirming(false),
          })
        }
      />
    </DrawerShell>
  );
}
