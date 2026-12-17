import * as React from "react";
import { Camera } from "@/icons/glyphs/Camera";
import { ImagePlus } from "@/icons/glyphs/ImagePlus";
import { ListChecks } from "@/icons/glyphs/ListChecks";
import { NotebookPen } from "@/icons/glyphs/NotebookPen";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { X } from "@/icons/glyphs/X";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { prepareReferencePhoto } from "@/features/booking/flow/referencePhoto";
import { FormulaFieldInput } from "./FormulaFieldInput";
import { FORMULA_FIELDS, FORMULA_SERVICES, SERVICE_KEYS, type FormulaField, type FormulaService } from "./formulaFields";
import { EMPTY_FORMULA, formulaLine, useCutActions, type CutFormula, type CutRecord } from "./loyalty";

const MAX_PHOTOS = 4;
const MAX_FIELD = 200;
/** Segmentos y varias opciones van a lo ancho; un desplegable o texto que quedaría solo en su fila, también. */
const isWide = (field: FormulaField) => field.kind === "segmented" || field.kind === "multi";
function spansRow(fields: readonly FormulaField[], index: number): boolean {
  if (isWide(fields[index])) return true;
  // Cuántos campos angostos seguidos hay antes de este: si es impar de la pareja y no tiene compañero, se estira.
  let run = 0;
  for (let at = index - 1; at >= 0 && !isWide(fields[at]); at -= 1) run += 1;
  const next = fields[index + 1];
  return run % 2 === 0 && (!next || isWide(next));
}

/**
 * Anotar una fórmula: primero el servicio (corte, barba, color, cejas, tratamiento u otro) en tarjetas, luego sus campos
 * —cada uno con la pieza que le va (segmentos, desplegable, selección múltiple o texto) y «Otra…» para lo que no esté—, una nota y hasta 4 fotos del resultado. Con «Duplicar»
 * llega llena con la anterior; con `editing` corrige una ya anotada (con sus fotos) en vez de anotar otra.
 */
export function FormulaDrawer({ customerId, initial, editing, onClose }: { customerId: string; initial: CutFormula | null; editing?: CutRecord | null; onClose: () => void }) {
  const t = useAppT();
  const { add, update } = useCutActions(customerId);
  const saving = editing ? update : add;
  const [formula, setFormula] = React.useState<CutFormula>(editing?.formula ?? initial ?? EMPTY_FORMULA);
  const [photos, setPhotos] = React.useState<string[]>(editing?.photos ?? []);
  const [error, setError] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const fields = FORMULA_FIELDS[formula.service];
  const empty = Object.values(formula.fields).every((value) => !value.trim()) && !formula.notes.trim() && photos.length === 0;

  // Al cambiar de servicio se conservan solo los campos que el nuevo servicio también tiene.
  const setService = (service: FormulaService) => {
    const keys = new Set(FORMULA_FIELDS[service].map((field) => field.key));
    setFormula((current) => ({ ...current, service, fields: Object.fromEntries(Object.entries(current.fields).filter(([key]) => keys.has(key))) }));
  };
  // Cada cambio parte del valor vigente: dos toques seguidos en un campo de varias opciones no se pisan.
  const setField = (key: string, next: (current: string) => string) =>
    setFormula((current) => ({ ...current, fields: { ...current.fields, [key]: next(current.fields[key] ?? "").slice(0, MAX_FIELD) } }));

  const pick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])].slice(0, MAX_PHOTOS - photos.length);
    event.target.value = "";
    try {
      const ready = await Promise.all(files.map((file) => prepareReferencePhoto(file)));
      setPhotos((current) => [...current, ...ready].slice(0, MAX_PHOTOS));
    } catch {
      toast.error(t("customers.cuts.photoError"));
    }
  };

  const submit = () => {
    setError(null);
    const clean = { ...formula, fields: Object.fromEntries(Object.entries(formula.fields).filter(([, value]) => value.trim())) };
    const handlers = {
      onSuccess: () => {
        toast.success(t(editing ? "customers.cuts.updated" : "customers.cuts.saved"), { description: formulaLine(clean) || undefined });
        onClose();
      },
      onError: (reason: unknown) => setError(describeError(reason).description),
    };
    if (editing) update.mutate({ cutId: editing.id, formula: clean, photos }, handlers);
    else add.mutate({ formula: clean, photos }, handlers);
  };

  return (
    <DrawerShell
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(editing ? "customers.cuts.edit" : "customers.cuts.add")}
      description={t("customers.cuts.formHint")}
      actions={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="button" onClick={submit} disabled={empty || saving.isPending} data-testid="customer-cut-save">
            {t(editing ? "customers.cuts.saveChanges" : "customers.cuts.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4" data-testid="customer-cut-form">
        <DrawerSection icon={Sparkles} tone="brand" title={t("customers.formula.serviceTitle")} hint={t("customers.formula.serviceHint")}>
          {/* Un desplegable: la lista se lee de un vistazo y no ocupa media pantalla con cuadros. */}
          <SingleSelect
            value={formula.service}
            onValueChange={(next) => setService(next as FormulaService)}
            options={FORMULA_SERVICES.map((service) => ({ value: service, label: t(SERVICE_KEYS[service]) }))}
            placeholder={t("customers.formula.pickOne")}
            searchPlaceholder={t("customers.formula.searchOrType")}
            aria-label={t("customers.formula.serviceTitle")}
            data-testid="formula-service"
          />
        </DrawerSection>

        {fields.length > 0 && (
          <DrawerSection icon={ListChecks} tone="brand" title={t("customers.formula.fieldsTitle")} hint={t("customers.formula.fieldsHint")}>
            {/* Desplegables y textos de a dos; segmentos y varias opciones, a lo ancho. */}
            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map((field, index) => (
                <div key={field.key} className={spansRow(fields, index) ? "min-w-0 sm:col-span-2" : "min-w-0"}>
                  <FormulaFieldInput field={field} value={formula.fields[field.key] ?? ""} onChange={(next) => setField(field.key, next)} />
                </div>
              ))}
            </div>
          </DrawerSection>
        )}

        <DrawerSection icon={NotebookPen} tone="neutral" title={t("customers.cuts.notes")} hint={t("customers.formula.notesHint")}>
          <Textarea value={formula.notes} onChange={(event) => setFormula({ ...formula, notes: event.target.value.slice(0, MAX_FIELD) })} placeholder={t("customers.cuts.notesPlaceholder")} rows={3} aria-label={t("customers.cuts.notes")} />
        </DrawerSection>

        <DrawerSection icon={Camera} tone="neutral" title={t("customers.cuts.photos")} hint={t("customers.cuts.photosHint", { max: MAX_PHOTOS })}>
          <div className="grid grid-cols-4 gap-2">
            {photos.map((photo, index) => (
              <div key={index} className="relative">
                <img src={photo} alt={t("customers.cuts.photoAlt", { index: index + 1 })} className="aspect-square w-full rounded-lg object-cover" />
                <button type="button" onClick={() => setPhotos(photos.filter((_, position) => position !== index))} aria-label={t("customers.cuts.removePhoto")} className="absolute right-1 top-1 rounded-full bg-background/80 p-1">
                  <X className="size-3" />
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button type="button" onClick={() => fileRef.current?.click()} className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-xs text-text-muted transition-colors hover:border-primary hover:text-primary">
                <ImagePlus className="size-5" aria-hidden />
                {t("customers.cuts.addPhoto")}
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" onChange={(event) => void pick(event)} aria-label={t("customers.cuts.addPhoto")} />
        </DrawerSection>

        {error && (
          <Text size="sm" tone="negative" role="alert">
            {error}
          </Text>
        )}
      </div>
    </DrawerShell>
  );
}
