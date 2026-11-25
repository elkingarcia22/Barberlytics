import * as React from "react";
import { Camera, ImagePlus, ListChecks, NotebookPen, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { Chip } from "@/components/ai-interaction";
import { Field } from "@/components/forms";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { prepareReferencePhoto } from "@/features/booking/flow/referencePhoto";
import { FORMULA_FIELDS, FORMULA_SERVICES, MULTI_SEPARATOR, SERVICE_KEYS, fieldLabelKey, isLiteralOption, optionLabelKey, splitMulti, type FormulaField, type FormulaService } from "./formulaFields";
import { EMPTY_FORMULA, formulaLine, useCutActions, type CutFormula } from "./loyalty";

const MAX_PHOTOS = 4;
const MAX_FIELD = 200;

/**
 * Anotar una fórmula: primero el servicio (corte, barba, color, cejas, tratamiento u otro), luego sus campos para elegir
 * con un toque —o escribir otra cosa si ninguna opción sirve—, una nota y hasta 4 fotos del resultado. Con «Repetir»
 * llega llena con la anterior.
 */
export function FormulaDrawer({ customerId, initial, onClose }: { customerId: string; initial: CutFormula | null; onClose: () => void }) {
  const t = useAppT();
  const { add } = useCutActions(customerId);
  const [formula, setFormula] = React.useState<CutFormula>(initial ?? EMPTY_FORMULA);
  const [photos, setPhotos] = React.useState<string[]>([]);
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
    add.mutate(
      { formula: clean, photos },
      {
        onSuccess: () => {
          toast.success(t("customers.cuts.saved"), { description: formulaLine(clean) || undefined });
          onClose();
        },
        onError: (reason) => setError(describeError(reason).description),
      }
    );
  };

  return (
    <DrawerShell
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("customers.cuts.add")}
      description={t("customers.cuts.formHint")}
      actions={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="button" onClick={submit} disabled={empty || add.isPending} data-testid="customer-cut-save">
            {t("customers.cuts.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4" data-testid="customer-cut-form">
        <DrawerSection icon={Sparkles} tone="brand" title={t("customers.formula.serviceTitle")} hint={t("customers.formula.serviceHint")}>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("customers.formula.serviceTitle")}>
            {FORMULA_SERVICES.map((service) => (
              <Chip key={service} tone="primary" label={t(SERVICE_KEYS[service])} selected={formula.service === service} onClick={() => setService(service)} />
            ))}
          </div>
        </DrawerSection>

        {fields.length > 0 && (
          <DrawerSection icon={ListChecks} tone="brand" title={t("customers.formula.fieldsTitle")} hint={t("customers.formula.fieldsHint")}>
            <div className="flex flex-col gap-5">
              {fields.map((field) => (
                <FormulaFieldInput key={field.key} field={field} value={formula.fields[field.key] ?? ""} onChange={(next) => setField(field.key, next)} />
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

/**
 * Un campo de la fórmula: sus opciones como chips (una o varias) y, si ninguna sirve, «Otra» para escribirla. Los
 * campos de solo texto (el tono de un color, la marca) son un input.
 */
function FormulaFieldInput({ field, value, onChange }: { field: FormulaField; value: string; onChange: (next: (current: string) => string) => void }) {
  const t = useAppT();
  const [writing, setWriting] = React.useState(false);
  const label = t(fieldLabelKey(field.key));
  const optionLabel = (option: string) => (isLiteralOption(option) ? option : t(optionLabelKey(option)));
  const labels = (field.options ?? []).map(optionLabel);

  if (field.kind === "text") {
    return (
      <Field label={label}>
        <Input value={value} onChange={(event) => { const text = event.target.value; onChange(() => text); }} placeholder={t(`customers.formula.placeholder.${field.key}` as never)} autoComplete="off" data-testid={`formula-field-${field.key}`} />
      </Field>
    );
  }

  const selected = field.kind === "multi" ? splitMulti(value) : value ? [value] : [];
  const custom = selected.filter((item) => !labels.includes(item));
  // «Otra» abre el campo para escribir; con algo escrito queda abierto.
  const isCustom = (item: string) => !labels.includes(item);
  const toggle = (option: string) =>
    onChange((current) => {
      if (field.kind === "single") return current === option ? "" : option;
      const items = splitMulti(current);
      return (items.includes(option) ? items.filter((item) => item !== option) : [...items, option]).join(MULTI_SEPARATOR);
    });
  const setCustom = (text: string) =>
    onChange((current) => (field.kind === "single" ? text : [...splitMulti(current).filter((item) => !isCustom(item)), ...(text.trim() ? [text] : [])].join(MULTI_SEPARATOR)));

  return (
    <fieldset className="flex flex-col gap-2" data-testid={`formula-field-${field.key}`}>
      <legend className="mb-2 text-sm font-medium text-text-primary">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {labels.map((option) => (
          <Chip key={option} size="sm" tone="primary" label={option} selected={selected.includes(option)} onClick={() => toggle(option)} />
        ))}
        {!writing && custom.length === 0 && <Chip size="sm" icon="plus" tone="muted" label={t("customers.formula.otherChip")} onClick={() => setWriting(true)} />}
      </div>
      {(writing || custom.length > 0) && <Input autoFocus={writing && custom.length === 0} value={custom.join(MULTI_SEPARATOR)} onChange={(event) => setCustom(event.target.value)} placeholder={t("customers.formula.other")} aria-label={t("customers.formula.otherFor", { field: label })} autoComplete="off" className="h-8 max-w-xs text-sm" />}
    </fieldset>
  );
}
