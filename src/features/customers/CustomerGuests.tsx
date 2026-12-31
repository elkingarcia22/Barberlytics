import * as React from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { FormDrawer } from "@/components/blocks";
import { RowActionsMenu, type RowAction } from "@/components/data-display";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { EmptyState } from "@/components/feedback";
import { Field, PhoneInput } from "@/components/forms";
import { ConfirmDialog, DrawerShell } from "@/components/overlays";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconTile } from "@/components/utility";
import { useBranchCountry } from "@/features/branches";
import { useLocale } from "@/i18n";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { UserPlus } from "@/icons/glyphs/UserPlus";
import { UserRound } from "@/icons/glyphs/UserRound";
import { isApiError } from "@/lib/api";
import { toastError } from "@/lib/query";
import { useCustomerPermissions } from "./customerAccess";
import { APPOINTMENT_STATUS_BADGE } from "./customersUtils";
import { GuestFields } from "./GuestForm";
import { phoneCountryOf } from "./newCustomerPrefill";
import { isValidCustomerPhone } from "./phoneRule";
import { useAddGuest, useConvertGuest, useRemoveGuest, useUpdateGuest } from "./queries";
import { APPOINTMENT_STATUS_KEYS, GUEST_LASTNAME_MAX, GUEST_NAME_MIN, type CustomerDetail, type CustomerGuest, type GuestInput } from "./types";

/**
 * Los invitados en la ficha: quién viene con el cliente. Tocar uno enseña sus visitas; en su «⋮», corregirlo,
 * volverlo cliente o borrarlo. Cada cosa sale solo con su permiso (fila «Invitados del cliente» de la matriz).
 */

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

type Task = "form" | "convert" | "visits" | "remove";

export function CustomerGuestsTab({ customer }: { customer: CustomerDetail }) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  // El invitado se queda puesto mientras el cajón se cierra: así no se vacía a la vista.
  const [guest, setGuest] = React.useState<CustomerGuest | null>(null);
  const [task, setTask] = React.useState<Task | null>(null);
  const start = (next: Task, target: CustomerGuest | null) => {
    setGuest(target);
    setTask(next);
  };
  const close = () => setTask(null);

  const actionsOf = (item: CustomerGuest): RowAction[] => [
    { id: "visits", label: t("customers.guests.seeVisits"), icon: <CalendarClock />, onSelect: () => start("visits", item) },
    ...(perms.canEditGuests
      ? [
          { id: "edit", label: t("customers.guests.edit"), icon: <Pencil />, onSelect: () => start("form", item) },
          { id: "convert", label: t("customers.guests.convert"), icon: <UserPlus />, onSelect: () => start("convert", item) },
        ]
      : []),
    ...(perms.canDeleteGuests ? [{ id: "delete", label: t("action.delete"), icon: <Trash2 />, tone: "danger" as const, onSelect: () => start("remove", item) }] : []),
  ];

  const addButton = perms.canCreateGuests ? (
    <Button variant="outline" size="sm" onClick={() => start("form", null)} data-testid="customer-add-guest">
      <Plus /> {t("customers.guests.add")}
    </Button>
  ) : undefined;

  return (
    <div className="space-y-4">
      {customer.guests.length === 0 ? (
        <EmptyState icon="users" title={t("customers.guests.emptyTitle")} description={t("customers.guests.hint")} action={addButton} />
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="min-w-0 text-sm text-text-secondary lg:flex-1 lg:basis-48 lg:line-clamp-1">{t("customers.guests.hint")}</p>
            {addButton}
          </div>
          <ListItemGroup plain data-testid="customer-guests">
            {customer.guests.map((item) => (
              <ListItem
                key={item.id}
                leading={<IconTile icon={<UserRound />} tone="neutral" shape="circle" />}
                title={item.name}
                description={[item.relation, t("customers.guests.visits", { count: item.visits })].filter(Boolean).join(" · ")}
                onClick={() => start("visits", item)}
                actions={<RowActionsMenu actions={actionsOf(item)} rowLabel={item.name} />}
              />
            ))}
          </ListItemGroup>
        </>
      )}

      <GuestFormDrawer key={`form-${guest?.id ?? "new"}-${task === "form"}`} open={task === "form"} guest={guest} customer={customer} onClose={close} />
      <GuestConvertDrawer key={`convert-${guest?.id ?? ""}-${task === "convert"}`} open={task === "convert"} guest={guest} customer={customer} onClose={close} />
      <GuestVisitsDrawer open={task === "visits"} guest={guest} customer={customer} onClose={close} />
      <GuestRemoveDialog open={task === "remove"} guest={guest} customer={customer} onClose={close} />
    </div>
  );
}

interface GuestTaskProps {
  open: boolean;
  guest: CustomerGuest | null;
  customer: CustomerDetail;
  onClose: () => void;
}

/** Agregar uno o corregir el que está. */
function GuestFormDrawer({ open, guest, customer, onClose }: GuestTaskProps) {
  const t = useAppT();
  const add = useAddGuest();
  const update = useUpdateGuest();
  const [value, setValue] = React.useState<GuestInput>({ name: guest?.name ?? "", relation: guest?.relation ?? "" });
  const input: GuestInput = { name: value.name.trim(), relation: value.relation.trim() };
  const done = (title: string) => {
    toast.success(title, { description: input.name });
    onClose();
  };
  const submit = () => {
    if (guest) update.mutate({ id: customer.id, guestId: guest.id, input }, { onSuccess: () => done(t("customers.guests.updated")), onError: toastError });
    else add.mutate({ id: customer.id, input }, { onSuccess: () => done(t("customers.guests.added")), onError: toastError });
  };
  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={t(guest ? "customers.guests.edit" : "customers.guests.add")}
      description={t(guest ? "customers.guests.editHint" : "customers.guests.addHint", { name: customer.name })}
      submitLabel={t(guest ? "common.save" : "customers.guests.save")}
      disabled={input.name.length < GUEST_NAME_MIN}
      pending={add.isPending || update.isPending}
      onSubmit={submit}
      submitTestId="customer-guest-submit"
    >
      <GuestFields value={value} onChange={setValue} />
    </FormDrawer>
  );
}

/** Con su propio celular pasa a ser cliente. Si ese celular ya es de alguien, se une a esa ficha. */
function GuestConvertDrawer({ open, guest, customer, onClose }: GuestTaskProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const convert = useConvertGuest();
  const country = phoneCountryOf(useBranchCountry());
  const [phone, setPhone] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [phoneError, setPhoneError] = React.useState<string | undefined>();

  const submit = () => {
    if (!guest) return;
    if (!isValidCustomerPhone(phone)) {
      setPhoneError(t("customers.guests.phoneInvalid"));
      return;
    }
    convert.mutate(
      { id: customer.id, guestId: guest.id, input: { phone, lastName: lastName.trim() } },
      {
        onSuccess: ({ convertedTo, merged, moved }) => {
          toast.success(t(merged ? "customers.guests.merged" : "customers.guests.converted", { name: convertedTo.name }), {
            description: t("customers.guests.moved", { count: moved }),
            action: { label: t("customers.guests.openProfile"), onClick: () => navigate(`/clientes/${convertedTo.id}`) },
          });
          onClose();
        },
        onError: (error) => {
          const field = isApiError(error) ? error.fieldErrors?.phone?.[0] : undefined;
          if (field) setPhoneError(field);
          else toastError(error);
        },
      }
    );
  };

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={t("customers.guests.convertTitle", { name: guest?.name ?? "" })}
      description={t("customers.guests.convertHint")}
      submitLabel={t("customers.guests.convert")}
      disabled={!phone}
      pending={convert.isPending}
      onSubmit={submit}
      submitTestId="customer-guest-convert"
    >
      <Field label={t("customers.form.phone")} required error={phoneError}>
        <PhoneInput
          key={country}
          defaultCountry={country}
          autoComplete="off"
          value={phone}
          onValueChange={(next) => {
            setPhone(next);
            setPhoneError(undefined);
          }}
          aria-invalid={Boolean(phoneError)}
          data-testid="customer-guest-phone"
        />
      </Field>
      <Field label={t("customers.guests.lastName")} description={t("customers.guests.optional")}>
        <Input value={lastName} onChange={(event) => setLastName(event.target.value)} maxLength={GUEST_LASTNAME_MAX} autoComplete="off" />
      </Field>
      <Alert>
        <UserRound />
        <AlertDescription>{t("customers.guests.mergeHint")}</AlertDescription>
      </Alert>
    </FormDrawer>
  );
}

function GuestVisitsDrawer({ open, guest, customer, onClose }: GuestTaskProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const appointments = guest?.appointments ?? [];
  return (
    <DrawerShell open={open} onOpenChange={(next) => !next && onClose()} size="md" title={guest?.name ?? ""} description={[guest?.relation, t("customers.guests.of", { name: customer.name })].filter(Boolean).join(" · ")}>
      {appointments.length === 0 ? (
        <EmptyState icon="calendar" title={t("customers.guests.noVisitsTitle")} description={t("customers.guests.noVisitsHint")} />
      ) : (
        <ListItemGroup plain data-testid="customer-guest-visits">
          {appointments.map((item) => (
            <ListItem
              key={item.id}
              title={item.service}
              description={[formatDate(new Date(item.start), DATE_OPTIONS), item.barber].filter(Boolean).join(" · ")}
              badge={<StatusBadge status={APPOINTMENT_STATUS_BADGE[item.status]} label={t(APPOINTMENT_STATUS_KEYS[item.status])} />}
            />
          ))}
        </ListItemGroup>
      )}
    </DrawerShell>
  );
}

function GuestRemoveDialog({ open, guest, customer, onClose }: GuestTaskProps) {
  const t = useAppT();
  const remove = useRemoveGuest();
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      variant="destructive"
      title={t("customers.guests.removeTitle", { name: guest?.name ?? "" })}
      description={t("customers.guests.removeHint")}
      confirmLabel={t("action.delete")}
      loading={remove.isPending}
      onConfirm={() => {
        if (!guest) return;
        remove.mutate(
          { id: customer.id, guestId: guest.id },
          {
            onSuccess: () => {
              toast.success(t("customers.guests.removed"), { description: guest.name });
              onClose();
            },
            onError: toastError,
          }
        );
      }}
    />
  );
}
