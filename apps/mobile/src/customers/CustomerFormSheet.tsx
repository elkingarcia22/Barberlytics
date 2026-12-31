import { format, parseISO } from "date-fns";
import * as React from "react";
import { View } from "react-native";
import { z } from "zod";

import type { AppMessageKey } from "@/app/i18n/types";
import { SOURCE_KEYS } from "@/features/customers/customerLabels";
import { CUSTOMER_SOURCES, type CustomerSource } from "@/features/customers/loyaltyModel";
import { customerInputSchema, duplicateFrom, EMPTY_CUSTOMER_INPUT, inputFromDetail, type CustomerDetail, type CustomerInput } from "@/features/customers/types";
import { isApiError } from "@/lib/api/errors";
import { useSaveCustomer } from "~/data/customers";
import { t } from "~/i18n";
import { BranchAlert } from "~/session/BranchAlert";
import { useSession } from "~/session/SessionProvider";
import { Collapsible } from "~/vaho/data-display";
import { DatePicker } from "~/vaho/date";
import { Alert, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Input, PhoneInput } from "~/vaho/forms";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";
import { Select, Switch, type SelectOption } from "~/vaho/selection";

import { openCustomer } from "./customerRoutes";

type FormErrors = Partial<Record<keyof CustomerInput, string>>;
const NO_SOURCE = "none";
const SOURCES: readonly SelectOption<CustomerSource | typeof NO_SOURCE>[] = [{ value: NO_SOURCE, label: t("customers.origin.none") }, ...CUSTOMER_SOURCES.map((value) => ({ value, label: t(SOURCE_KEYS[value]) }))];
/** Lo que va plegado: con un error ahí, se abre. */
const FOLDED: readonly (keyof CustomerInput)[] = ["birthDate", "address", "city", "state", "zipcode", "country", "onlineOnly"];
const ISO_DAY = "yyyy-MM-dd";

/** El esquema guarda claves del diccionario; un error del servidor ya viene escrito. */
const messageOf = (value: string): string => (value.startsWith("customers.") ? t(value as AppMessageKey) : value);
const firstErrors = (fields: Readonly<Record<string, readonly string[] | undefined>>): FormErrors =>
  Object.fromEntries(Object.entries(fields).flatMap(([name, messages]) => (messages?.[0] ? [[name, messageOf(messages[0])]] : [])));

/** Crear o editar un cliente. Con nombre, apellido y celular basta; lo demás va plegado. */
export function CustomerFormSheet({ customer }: { customer: CustomerDetail | null }) {
  const { access, branch, branchError, retryBranches } = useSession();
  const save = useSaveCustomer();
  const [initial] = React.useState(() => (customer ? inputFromDetail(customer) : EMPTY_CUSTOMER_INPUT));
  const [input, setInput] = React.useState(initial);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [duplicate, setDuplicate] = React.useState<{ id: string; name: string } | null>(null);
  const [showMore, setShowMore] = React.useState(Boolean(initial.address || initial.city || initial.birthDate || initial.onlineOnly));
  // A dónde ir cuando la hoja ya no cuida lo escrito: se cierra en el render siguiente.
  const [leave, setLeave] = React.useState<{ openId: string | null } | null>(null);
  React.useEffect(() => {
    if (!leave) return;
    goBack();
    if (leave.openId) openCustomer(access, leave.openId);
  }, [leave, access]);

  const change = <K extends keyof CustomerInput>(key: K, value: CustomerInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    if (key === "phone") setDuplicate(null);
  };
  const fail = (next: FormErrors) => {
    setErrors(next);
    if (FOLDED.some((key) => next[key])) setShowMore(true);
  };

  const submit = async () => {
    const parsed = customerInputSchema.safeParse(input);
    if (!parsed.success) {
      fail(firstErrors(z.flattenError(parsed.error).fieldErrors));
      throw parsed.error;
    }
    try {
      const saved = await save.mutateAsync({ id: customer?.id ?? null, input: parsed.data, branchId: branch?.id ?? null });
      toast.success(t(customer ? "customers.form.saved" : "customers.form.created"), { description: saved.name });
      setLeave({ openId: customer ? null : saved.id });
    } catch (error) {
      const fields = isApiError(error) ? error.fieldErrors : undefined;
      setDuplicate(isApiError(error) ? duplicateFrom(error.details) : null);
      if (fields) fail(firstErrors(fields));
      else toastError(error);
      throw error;
    }
  };

  const text = (key: "firstName" | "lastName" | "city" | "state" | "address" | "zipcode" | "referralCode", options: { required?: boolean; description?: string } = {}) => (
    <Field label={t(`customers.form.${key}`)} error={errors[key]} {...options}>
      <Input value={input[key]} onChangeText={(value) => change(key, value)} autoComplete="off" testID={`cliente-${key}`} />
    </Field>
  );

  return (
    <FormSheet
      title={t(customer ? "customers.form.editTitle" : "customers.form.createTitle")}
      description={t(customer ? "customers.form.editHint" : "customers.form.createHint")}
      submitLabel={t(customer ? "customers.form.save" : "customers.form.create")}
      onSubmit={submit}
      dirty={!leave && input !== initial}
      pending={save.isPending && !leave}
      disabled={!customer && !branch}
    >
      {!customer && branchError ? <BranchAlert error={branchError} onRetry={retryBranches} /> : null}
      {duplicate ? (
        <Alert
          tone="warning"
          title="Ese celular ya es de otro cliente"
          action={
            <Button size="sm" variant="outline" onPress={() => setLeave({ openId: duplicate.id })}>
              {t("customers.form.openDuplicate", { name: duplicate.name })}
            </Button>
          }
        />
      ) : null}
      {text("firstName", { required: true })}
      {text("lastName", { required: true })}
      <Field label={t("customers.form.phone")} required error={errors.phone} description={t("customers.form.smsConsent")}>
        <PhoneInput value={input.phone} onValueChange={(value) => change("phone", value)} autoComplete="off" inSheet />
      </Field>
      <Field label={t("customers.form.email")} error={errors.email} description={t("customers.form.emailOptional")}>
        <Input value={input.email} onChangeText={(value) => change("email", value)} inputMode="email" autoComplete="off" testID="cliente-email" />
      </Field>
      <Field label={t("customers.form.source")} error={errors.source}>
        <Select options={SOURCES} value={input.source ?? NO_SOURCE} onValueChange={(value) => change("source", value === NO_SOURCE ? null : value)} inSheet />
      </Field>
      {customer ? null : text("referralCode", { description: t("customers.form.referralCodeHint") })}
      <Collapsible title={t("customers.form.more")} open={showMore} onOpenChange={setShowMore}>
        <View className="gap-5 pt-2">
          <DatePicker
            label={t("customers.form.birthDate")}
            error={errors.birthDate}
            value={input.birthDate ? parseISO(input.birthDate) : null}
            onValueChange={(day) => change("birthDate", day ? format(day, ISO_DAY) : "")}
            maxDate={new Date()}
            clearable
          />
          {text("address")}
          {text("city")}
          {text("state")}
          {text("zipcode")}
          <Switch label={t("customers.form.onlineOnly")} description={t("customers.form.onlineOnlyHint")} checked={input.onlineOnly} onCheckedChange={(value) => change("onlineOnly", value)} />
        </View>
      </Collapsible>
    </FormSheet>
  );
}
