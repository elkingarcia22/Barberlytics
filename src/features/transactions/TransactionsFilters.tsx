import { useAppT } from "@/app/i18n";
import { FilterPanel, FilterPanelSelect } from "@/components/filters";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUS_KEYS, appointmentStatusSchema, paymentMethodSchema } from "@/features/calendar/types";
import { METHOD_KEYS } from "./types";
import { ALL, ORIGINS, type useTransactionsFilters } from "./useTransactionsFilters";

interface TransactionsFiltersProps {
  filters: ReturnType<typeof useTransactionsFilters>;
  /** Los barberos con cuentas en el periodo. */
  barbers: readonly { id: string; name: string }[];
  /** Hay ventas importadas en el periodo: sin ellas, elegir el origen no sirve de nada. */
  hasImported: boolean;
}

interface FilterField {
  id: string;
  /** El nombre del criterio, en la hoja. */
  label: string;
  /** El nombre accesible del select de escritorio, que no lleva etiqueta. */
  ariaLabel: string;
  anyLabel: string;
  width: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string; standalone?: string }[];
}

/** Quién atendió, con qué se pagó, cómo está la cita y, si hay importadas, el origen: lo mismo en las dos formas. */
function useFilterFields({ filters, barbers, hasImported }: TransactionsFiltersProps): readonly FilterField[] {
  const t = useAppT();
  return [
    {
      id: "transactions-barber",
      label: t("transactions.barberLabel"),
      ariaLabel: t("transactions.barberFilter"),
      anyLabel: t("transactions.barberAll"),
      width: "w-[180px]",
      value: filters.barber,
      onChange: filters.setBarber,
      options: barbers.map(({ id, name }) => ({ value: id, label: name })),
    },
    {
      id: "transactions-method",
      label: t("transactions.column.method"),
      ariaLabel: t("transactions.methodFilter"),
      anyLabel: t("transactions.methodAll"),
      width: "w-[170px]",
      value: filters.method,
      onChange: filters.setMethod,
      options: paymentMethodSchema.options.map((method) => ({ value: method, label: t(METHOD_KEYS[method]) })),
    },
    {
      id: "transactions-appointment",
      label: t("transactions.appointmentFilter"),
      ariaLabel: t("transactions.appointmentFilter"),
      anyLabel: t("transactions.appointmentAll"),
      width: "w-[220px]",
      value: filters.appointment,
      onChange: filters.setAppointment,
      options: appointmentStatusSchema.options.map((status) => ({ value: status, label: t(STATUS_KEYS[status]), standalone: t("transactions.appointmentIs", { status: t(STATUS_KEYS[status]) }) })),
    },
    ...(hasImported || filters.origin !== ALL
      ? [
          {
            id: "transactions-origin",
            label: t("transactions.origin.label"),
            ariaLabel: t("transactions.origin.filter"),
            anyLabel: t("transactions.origin.all"),
            width: "w-[170px]",
            value: filters.origin,
            onChange: filters.setOrigin,
            options: ORIGINS.map((origin) => ({ value: origin, label: t(`transactions.origin.${origin}`) })),
          },
        ]
      : []),
  ];
}

/** En escritorio, todos a la vista junto al periodo. */
export function TransactionsFilterSelects(props: TransactionsFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {useFilterFields(props).map((field) => (
        <Select key={field.id} value={field.value} onValueChange={field.onChange}>
          <SelectTrigger className={field.width} aria-label={field.ariaLabel} data-testid={field.id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{field.anyLabel}</SelectItem>
            {field.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.standalone ?? option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
    </div>
  );
}

/** En pantalla chica, dentro de la hoja «Filtros» de la lista. */
export function TransactionsFilterPanel(props: TransactionsFiltersProps) {
  const t = useAppT();
  const fields = useFilterFields(props);
  return (
    <FilterPanel count={fields.filter((field) => field.value !== ALL).length} onClear={props.filters.clearPanel} clearLabel={t("transactions.clearFilters")} testId="transactions-filters">
      {fields.map((field) => (
        <FilterPanelSelect key={field.id} id={field.id} label={field.label} value={field.value === ALL ? null : field.value} anyLabel={field.anyLabel} options={field.options} onChange={(value) => field.onChange(value ?? ALL)} />
      ))}
    </FilterPanel>
  );
}
