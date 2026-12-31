import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { describeError, isApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { DatePicker } from "@/components/date";
import { fromIsoDate, toIsoDate } from "@/components/date/periodRange";
import { Field, PhoneInput } from "@/components/forms";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FormDrawer } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/typography";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBranchCountry } from "@/features/branches";
import { CustomerPhotoField } from "./CustomerPhotoField";
import { CustomerPlaceFields } from "./CustomerPlaceFields";
import { phoneCountryOf, prefillFromSearch } from "./newCustomerPrefill";
import { CUSTOMER_SOURCES } from "./loyalty";
import { SOURCE_KEYS } from "./customersUtils";
import { useCreateCustomer, useUpdateCustomer } from "./queries";
import { EMPTY_CUSTOMER_INPUT, customerInputSchema, duplicateFrom, inputFromDetail, type CustomerDetail, type CustomerInput } from "./types";

export interface CustomerFormDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Con cliente se edita; sin él se crea. */
  customer?: CustomerDetail | null;
  /** La sucursal en la que se da de alta. */
  branchId: string;
  onCreated?: (customer: CustomerDetail) => void;
  /** Lo que se buscó sin encontrarlo: al crear, llega puesto en el celular, el correo o el nombre. */
  search?: string;
}

export const CUSTOMER_FORM_ID = "customer-form";

/**
 * Crear o editar un cliente sin salir de donde se está. Arriba va lo que
 * hace falta para agendarle —nombre, celular y correo—; la dirección y el
 * resto, que casi nunca se piden en el mostrador, quedan plegados.
 */
export function CustomerFormDrawer({ open, onOpenChange, customer = null, branchId, onCreated, search }: CustomerFormDrawerProps) {
  const t = useAppT();
  const isEdit = customer !== null;
  const [submitting, setSubmitting] = React.useState(false);

  return (
    <FormDrawer
      open={open}
      onClose={() => onOpenChange(false)}
      title={isEdit ? t("customers.form.editTitle") : t("customers.form.createTitle")}
      description={isEdit ? t("customers.form.editHint") : t("customers.form.createHint")}
      submitLabel={isEdit ? t("customers.form.save") : t("customers.form.create")}
      pending={submitting}
      formId={CUSTOMER_FORM_ID}
      submitTestId="customer-form-submit"
    >
      {/* El cuerpo se monta al abrir: cada apertura arranca limpia. */}
      {open && <CustomerFormBody customer={customer} search={search} branchId={branchId} onSubmittingChange={setSubmitting} onDone={() => onOpenChange(false)} onCreated={onCreated} />}
    </FormDrawer>
  );
}

export interface CustomerFormBodyProps {
  customer: CustomerDetail | null;
  branchId: string;
  search?: string;
  onSubmittingChange: (submitting: boolean) => void;
  onDone?: () => void;
  /** Se espera a que termine: hasta entonces el formulario sigue guardando. */
  onCreated?: (customer: CustomerDetail) => void | Promise<void>;
  /** Con ese celular ya hay alguien: cómo elegirlo aquí mismo. Sin esto, se ofrece abrir su ficha. */
  onUseDuplicate?: (customerId: string) => (() => void) | undefined;
}

/** El valor del select que no elige nada (Radix no admite la cadena vacía). */
const NO_SOURCE = "none";

/** El formulario sin su ventana, para un panel que ya está abierto. El botón que guarda va fuera, con `form={CUSTOMER_FORM_ID}`. */
export function CustomerFormBody({ customer, branchId, search = "", onSubmittingChange, onDone, onCreated, onUseDuplicate }: CustomerFormBodyProps) {
  const t = useAppT();
  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const [formError, setFormError] = React.useState<string | null>(null);
  // El celular ya es de otro cliente: se ofrece abrir su ficha en vez de crear un duplicado.
  const [duplicateOf, setDuplicateOf] = React.useState<{ id: string; name: string } | null>(null);
  const navigate = useNavigate();
  const phoneCountry = phoneCountryOf(useBranchCountry());
  const defaults = React.useMemo(() => (customer ? inputFromDetail(customer) : { ...EMPTY_CUSTOMER_INPUT, ...prefillFromSearch(search, phoneCountry) }), [customer, search, phoneCountry]);
  /* Al editar, lo opcional se abre si ya tiene algo escrito. */
  const [showMore, setShowMore] = React.useState(() => Boolean(defaults.address || defaults.city || defaults.birthDate || defaults.onlineOnly));

  const form = useForm<CustomerInput>({ resolver: zodResolver(customerInputSchema), defaultValues: defaults });
  const { errors } = form.formState;
  const [phone, firstName, lastName, avatarUrl, country, state, city] = useWatch({ control: form.control, name: ["phone", "firstName", "lastName", "avatarUrl", "country", "state", "city"] });
  const pickDuplicate = duplicateOf ? onUseDuplicate?.(duplicateOf.id) : undefined;
  /* El esquema guarda claves; un error del servidor ya viene escrito. */
  const message = (value?: string) => (value?.startsWith("customers.") ? t(value as AppMessageKey) : value);

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    setDuplicateOf(null);
    onSubmittingChange(true);
    try {
      if (customer) {
        const updated = await update.mutateAsync({ id: customer.id, input: values });
        toast.success(t("customers.form.saved"), { description: updated.name });
      } else {
        const created = await create.mutateAsync({ input: values, branchId });
        toast.success(t("customers.form.created"), { description: created.name });
        await onCreated?.(created);
      }
      onDone?.();
    } catch (error) {
      const fields = isApiError(error) ? error.fieldErrors : undefined;
      setDuplicateOf(isApiError(error) ? duplicateFrom(error.details) : null);
      if (fields) {
        for (const [name, messages] of Object.entries(fields)) form.setError(name as keyof CustomerInput, { type: "server", message: messages[0] });
        if (fields.birthDate) setShowMore(true);
      } else {
        setFormError(describeError(error).description);
      }
    } finally {
      onSubmittingChange(false);
    }
  });

  return (
    <form id={CUSTOMER_FORM_ID} onSubmit={onSubmit} noValidate className="space-y-5" data-testid="customer-form">
      {formError && (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <CustomerPhotoField name={`${firstName} ${lastName}`.trim() || "?"} value={avatarUrl} onChange={(value) => form.setValue("avatarUrl", value, { shouldDirty: true })} error={message(errors.avatarUrl?.message)} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("customers.form.firstName")} required error={message(errors.firstName?.message)}>
          <Input autoComplete="off" aria-invalid={!!errors.firstName} data-testid="customer-form-firstName" {...form.register("firstName")} />
        </Field>
        <Field label={t("customers.form.lastName")} required error={message(errors.lastName?.message)}>
          <Input autoComplete="off" aria-invalid={!!errors.lastName} data-testid="customer-form-lastName" {...form.register("lastName")} />
        </Field>
      </div>

      <Field label={t("customers.form.phone")} required error={message(errors.phone?.message)} description={t("customers.form.smsConsent")}>
        <PhoneInput key={phoneCountry} defaultCountry={phoneCountry} autoComplete="off" value={phone} onValueChange={(value) => form.setValue("phone", value, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })} aria-invalid={!!errors.phone} data-testid="customer-form-phone" />
      </Field>

      {duplicateOf && (
        <Button type="button" size="sm" variant="outline" className="-mt-2" onClick={pickDuplicate ?? (() => (onDone?.(), navigate(`/clientes/${duplicateOf.id}`)))} data-testid="customer-form-open-duplicate">
          {t(pickDuplicate ? "customers.form.useDuplicate" : "customers.form.openDuplicate", { name: duplicateOf.name })}
        </Button>
      )}

      <Field label={t("customers.form.email")} description={t("customers.form.emailOptional")} error={message(errors.email?.message)}>
        <Input type="email" autoComplete="off" aria-invalid={!!errors.email} data-testid="customer-form-email" {...form.register("email")} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("customers.form.source")} description={t("customers.form.sourceHint")}>
          <Controller
            control={form.control}
            name="source"
            render={({ field }) => (
              <Select value={field.value ?? NO_SOURCE} onValueChange={(value) => field.onChange(value === NO_SOURCE ? null : value)}>
                <SelectTrigger data-testid="customer-form-source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_SOURCE}>{t("customers.origin.none")}</SelectItem>
                  {CUSTOMER_SOURCES.map((source) => (
                    <SelectItem key={source} value={source}>
                      {t(SOURCE_KEYS[source])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        {!customer && (
          <Field label={t("customers.form.referralCode")} description={t("customers.form.referralCodeHint")} error={message(errors.referralCode?.message)}>
            <Input autoComplete="off" className="uppercase" aria-invalid={!!errors.referralCode} data-testid="customer-form-referral" {...form.register("referralCode", { setValueAs: (value: string) => value.toUpperCase().replace(/\s+/g, "") })} />
          </Field>
        )}
      </div>

      <Collapsible open={showMore} onOpenChange={setShowMore} className="rounded-xl border border-border/60">
        <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50" data-testid="customer-form-more">
          <span className="flex flex-col gap-0.5">
            <Text as="span" variant="label">
              {t("customers.form.more")}
            </Text>
            <Text as="span" variant="muted" className="text-xs">
              {t("customers.form.moreHint")}
            </Text>
          </span>
          <ChevronDown className={cn("size-4 shrink-0 text-text-muted transition-transform duration-200 motion-reduce:transition-none", showMore && "rotate-180")} aria-hidden />
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4 border-t border-border/60 px-4 py-4">
          <Controller
            control={form.control}
            name="birthDate"
            render={({ field }) => (
              <Field label={t("customers.form.birthDate")} error={message(errors.birthDate?.message)}>
                <DatePicker value={fromIsoDate(field.value)} onChange={(date) => field.onChange(date ? toIsoDate(date) : "")} maxDate={new Date()} pickYear clearable />
              </Field>
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CustomerPlaceFields
              value={{ country, state, city }}
              onChange={(place) => {
                form.setValue("country", place.country, { shouldDirty: true });
                form.setValue("state", place.state, { shouldDirty: true });
                form.setValue("city", place.city, { shouldDirty: true });
              }}
            />
            <Field label={t("customers.form.zipcode")}>
              <Input autoComplete="off" inputMode="numeric" {...form.register("zipcode")} />
            </Field>
          </div>
          <Field label={t("customers.form.address")}>
            <Input autoComplete="off" {...form.register("address")} />
          </Field>
          <Controller
            control={form.control}
            name="onlineOnly"
            render={({ field }) => (
              <label className="flex items-start justify-between gap-4 rounded-lg bg-surface-subtle p-3">
                <span className="flex flex-col gap-0.5">
                  <Text as="span" variant="label">
                    {t("customers.form.onlineOnly")}
                  </Text>
                  <Text as="span" variant="muted" className="text-xs">
                    {t("customers.form.onlineOnlyHint")}
                  </Text>
                </span>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </label>
            )}
          />
        </CollapsibleContent>
      </Collapsible>
    </form>
  );
}
