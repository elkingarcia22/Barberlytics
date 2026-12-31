import * as React from "react";
import { useSearchParams } from "react-router";
import { CalendarOff } from "@/icons/glyphs/CalendarOff";
import { CalendarSync } from "@/icons/glyphs/CalendarSync";
import { Download } from "@/icons/glyphs/Download";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Receipt } from "@/icons/glyphs/Receipt";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { X } from "@/icons/glyphs/X";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { downloadCsv, toCsv } from "@/lib/csv";
import { QueryBoundary } from "@/lib/query";
import { useCompactViewport } from "@/lib/viewport";
import { ScreenActions } from "@/components/app-shell";
import { railFilterAction, type RailActionSpec } from "@/components/action-rail";
import { DataListBlock, MetricSummary, ModuleShell } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import { EmptyState, LoadingRegion, SkeletonTable } from "@/components/feedback";
import { ConfirmDialog } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccess } from "@/features/access";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useBranchId } from "@/features/team/teamUtils";
import { ExpenseDrawer } from "./ExpenseDrawer";
import { pulseItems, pulseSlots } from "./expensesPulse";
import { ExpenseFormDrawer } from "./ExpenseFormDrawer";
import { IncomeStatementView } from "./IncomeStatementView";
import { PayablesView } from "./PayablesView";
import { SuppliersView } from "./SuppliersView";
import { shiftMonth } from "./income";
import { ALL_BRANCHES_ID, AllBranchesNotice, useAllBranches, useBranches, useBranchToday } from "@/features/branches";
import { ALL, expenseCells, expenseColumns, expensesCsvRows, frequenciesIn, parseCategory, parseFrequency, parseKind } from "./expensesHome";
import { ExpenseGlyph, ExpenseKindBadge } from "./expensesShared";
import { activeInMonth, monthlyEquivalent, summarizeExpenses } from "./expensesUtils";
import { useEndExpense, useExpenseCategories, useExpensesQuery, useRemoveExpense } from "./queries";
import { CATEGORY_KEYS, FREQUENCY_KEYS, expenseCategorySchema, expenseFrequencySchema, isEnded, type Expense, type ExpenseKind } from "./types";
import { MonthNavigator } from "./MonthNavigator";

const PAGE_SIZE = 10;

/** Gastos mientras llegan: el selector de mes, el resumen y la lista con su cabecera. */
function ExpensesSkeleton() {
  const t = useAppT();
  return (
    <div className="flex flex-col" data-testid="expenses-loading">
      <LoadingRegion label={t("expenses.monthAria")} className="mb-stack flex items-center gap-2">
        <Skeleton className="size-8 rounded-lg" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="size-8 rounded-lg" />
      </LoadingRegion>
      <MetricSummary loading className="mb-section" label={t("expenses.summaryAria")} items={pulseSlots(t)} />
      <LoadingRegion label={t("expenses.summaryAria")}>
        <SkeletonTable rows={PAGE_SIZE} columns={5} />
      </LoadingRegion>
    </div>
  );
}

/**
 * Los gastos de la sucursal.
 *
 * Una sola lista donde antes había dos pestañas, con un selector para ver
 * solo los fijos o solo los variables. Lo que la pantalla añade es la
 * cuenta que antes había que hacer a mano: cada gasto fijo llevado a «por
 * mes» —una limpieza semanal y un seguro anual no se pueden sumar tal
 * cual—, lo variable del mes y el total que hay que cubrir. El filtro vive
 * en la URL.
 *
 * Por rol: el barbero de renta (alcance «own») ve y gestiona solo sus
 * gastos —lo que compra para su silla—, nunca los de la barbería. Registrar,
 * editar y borrar dependen de `expenses`·create/edit/delete.
 */
export function ExpensesPage() {
  const t = useAppT();
  const access = useAccess();
  const branchId = useBranchId();
  // Con «Todas» en la cabecera, la lista junta los de todas (solo para consultar); las otras vistas van por sucursal.
  const isAll = useAllBranches().isAll && access.role === "owner";
  /* «Lo suyo» sin ficha no existe: se piden los de un dueño que no hay y la lista sale vacía. */
  const ownerMemberId = access.scope === "own" ? (access.member?.id ?? "none") : null;
  const query = useExpensesQuery(isAll ? ALL_BRANCHES_ID : branchId, ownerMemberId);
  const [searchParams, setSearchParams] = useSearchParams();
  /* El estado de resultados cruza ventas y nómina: solo para quien ve las dos y mira la sucursal entera. */
  const canSeeIncome = ownerMemberId === null && access.can("payroll") && access.can("transactions");
  const vista = searchParams.get("vista");
  // Por pagar: los vencimientos de los fijos (gerencia los de la barbería; el barbero de renta, los suyos).
  const canSeePayables = ownerMemberId !== null || access.role === "owner" || access.role === "admin";
  const view = canSeeIncome && vista === "resultado" ? "income" : canSeePayables && vista === "por-pagar" ? "payables" : canSeePayables && vista === "proveedores" ? "suppliers" : "expenses";
  const monthParam = searchParams.get("mes") ?? "";
  const today = useBranchToday();
  const month = /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : today.slice(0, 7);
  const setParam = (key: string, value: string | null) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (value === null) params.delete(key);
        else params.set(key, value);
        return params;
      },
      { replace: true }
    );

  return (
    <ModuleShell
      breadcrumbs={[t("expenses.title")]}
      title={t("expenses.title")}
      description={t(ownerMemberId ? "expenses.ownDescription" : "expenses.description")}
      // El barbero de renta sí necesita saber que aquí no están los de la barbería.
      phoneDescription={ownerMemberId ? undefined : false}
      tabs={[
        { id: "expenses", label: t("expenses.view.list") },
        ...(canSeePayables ? [{ id: "payables", label: t("expenses.view.payables") }, { id: "suppliers", label: t("expenses.view.suppliers") }] : []),
        ...(canSeeIncome ? [{ id: "income", label: t("expenses.view.income") }] : []),
      ]}
      tab={view}
      onTabChange={(next) => setParam("vista", next === "income" ? "resultado" : next === "payables" ? "por-pagar" : next === "suppliers" ? "proveedores" : null)}
    >
      {isAll && view !== "expenses" && <AllBranchesNotice branchId={branchId} />}
      {view === "income" ? (
        <IncomeStatementView branchId={branchId} month={month} onMonthChange={(next) => setParam("mes", next)} />
      ) : view === "suppliers" ? (
        <SuppliersView
          branchId={branchId}
          ownerMemberId={ownerMemberId}
          canDelete={access.role === "owner" || access.role === "admin"}
          onSeeExpenses={(name) =>
            setSearchParams(
              (current) => {
                const params = new URLSearchParams(current);
                params.delete("vista");
                params.set("proveedor", name);
                return params;
              },
              { replace: true }
            )
          }
        />
      ) : view === "payables" ? (
        <PayablesView branchId={branchId} month={month} ownerMemberId={ownerMemberId} onMonthChange={(next) => setParam("mes", next === today.slice(0, 7) ? null : next)} />
      ) : (
        <QueryBoundary
          query={query}
          loading={<ExpensesSkeleton />}
        >
          {(data) => <ExpensesHome expenses={data.items} isAll={isAll} branchId={branchId} ownerMemberId={ownerMemberId} month={month} today={today} onMonthChange={(next) => setParam("mes", next === today.slice(0, 7) ? null : next)} />}
        </QueryBoundary>
      )}
    </ModuleShell>
  );
}

type Drawer = { kind: "create"; of: ExpenseKind } | { kind: "edit"; expense: Expense };

interface ExpensesHomeProps {
  expenses: readonly Expense[];
  /** Los de todas las sucursales juntas: se consultan, no se cambian. */
  isAll: boolean;
  branchId: string;
  ownerMemberId: string | null;
  /** «AAAA-MM»: el mes que se mira (en la URL, `?mes=`). */
  month: string;
  /** Hoy en la sucursal (su zona). */
  today: string;
  onMonthChange: (month: string) => void;
}

function ExpensesHome({ expenses: allExpenses, isAll, branchId, ownerMemberId, month, today, onMonthChange }: ExpensesHomeProps) {
  const t = useAppT();
  const access = useAccess();
  const canCreate = !isAll && access.can("expenses", "create");
  const canEdit = !isAll && access.can("expenses", "edit");
  const canDelete = !isAll && access.can("expenses", "delete");
  const { formatNumber, formatDate } = useLocale();
  const formatMoney = useMoney();
  const [searchParams, setSearchParams] = useSearchParams();
  const remove = useRemoveExpense();
  const end = useEndExpense();
  const categoriesQuery = useExpenseCategories();
  const customCategories = React.useMemo(() => categoriesQuery.data?.custom ?? [], [categoriesQuery.data]);
  // El mes que se mira: los variables de ese mes y los fijos que corrían en él.
  const expenses = React.useMemo(() => allExpenses.filter((expense) => activeInMonth(expense, month)), [allExpenses, month]);
  const isCurrentMonth = month >= today.slice(0, 7);

  const kind = parseKind(searchParams.get("tipo"));
  const category = parseCategory(searchParams.get("categoria"));
  const frequency = parseFrequency(searchParams.get("frecuencia"));
  const pickCategory = (value: string) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (value === ALL) params.delete("categoria");
        else params.set("categoria", value);
        return params;
      },
      { replace: true }
    );
    setSelected(new Set());
  };
  const pickKind = (value: string) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (value === ALL) params.delete("tipo");
        else params.set("tipo", value);
        // Un variable no tiene frecuencia: con el filtro puesto la lista saldría vacía.
        if (value === "variable") params.delete("frecuencia");
        return params;
      },
      { replace: true }
    );
    setSelected(new Set());
  };

  const pickFrequency = (value: string) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (value === ALL) params.delete("frecuencia");
        else params.set("frecuencia", value);
        return params;
      },
      { replace: true }
    );
    setSelected(new Set());
  };
  // El detalle vive en la URL (`?gasto=`): se puede compartir y sobrevive a recargar.
  const detailId = searchParams.get("gasto");
  const detail = detailId === null ? null : (allExpenses.find((expense) => expense.id === detailId) ?? null);
  const setDetail = React.useCallback(
    (id: string | null) =>
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current);
          if (id === null) params.delete("gasto");
          else params.set("gasto", id);
          return params;
        },
        { replace: true }
      ),
    [setSearchParams]
  );
  const openDetail = React.useCallback((id: string) => setDetail(id), [setDetail]);
  // Un enlace a un gasto que ya no está se dice y se quita; mientras se borra, no es un enlace roto.
  const isBrokenLink = detailId !== null && detail === null && !remove.isPending;
  React.useEffect(() => {
    if (!isBrokenLink) return;
    toast.error(t("expenses.detail.notFound"), { id: "expense-not-found", description: t("expenses.detail.notFoundHint") });
    setDetail(null);
  }, [isBrokenLink, setDetail, t]);

  const compact = useCompactViewport();
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [drawer, setDrawer] = React.useState<Drawer | null>(null);
  const [removing, setRemoving] = React.useState<Expense | null>(null);

  // El resumen del mes, con los variables del mes anterior para comparar.
  const summary = React.useMemo(() => {
    const previous = allExpenses.filter((expense) => expense.kind === "variable" && activeInMonth(expense, shiftMonth(month, -1)));
    return summarizeExpenses([...expenses, ...previous], new Date(`${month}-15T12:00:00`), isCurrentMonth ? today : `${month}-01`);
  }, [allExpenses, expenses, month, isCurrentMonth, today]);
  // «Ver sus gastos» desde Proveedores: los de ese proveedor (`?proveedor=`), con un chip para quitarlo.
  const supplier = searchParams.get("proveedor");
  const filtered = React.useMemo(
    () => expenses.filter((expense) => (kind === ALL || expense.kind === kind) && (category === null || (expense.categoryId ?? "other") === category) && (frequency === null || expense.frequency === frequency) && (supplier === null || (expense.supplier ?? "").toLowerCase() === supplier.toLowerCase())),
    [expenses, kind, category, frequency, supplier]
  );
  const frequencies = React.useMemo(() => frequenciesIn(expenses), [expenses]);
  const hasFilter = kind !== ALL || category !== null || frequency !== null || supplier !== null;
  // De una sola vez: dos cambios seguidos de la URL se pisan y solo quedaría el último.
  const clearFilters = () => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        for (const key of ["tipo", "categoria", "frecuencia", "proveedor"]) params.delete(key);
        return params;
      },
      { replace: true }
    );
    setSelected(new Set());
  };
  const countOf = (of: ExpenseKind) => expenses.filter((expense) => expense.kind === of).length;
  const formatPercent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;

  const branches = useBranches();
  const branchName = React.useCallback((expense: Expense) => branches.find((item) => item.id === expense.branchId)?.name ?? "", [branches]);
  const columns = React.useMemo(() => expenseColumns(t, isAll), [t, isAll]);
  /* El nombre abre el detalle, también para quien solo puede ver; editar está en su pie. */
  const cells = React.useMemo(() => expenseCells(t, { formatMoney, formatDate, onOpen: (expense) => openDetail(expense.id), countsFrom: isCurrentMonth ? today : `${month}-01`, customCategories, branchName }), [branchName, t, formatMoney, formatDate, openDetail, isCurrentMonth, today, month, customCategories]);

  const single = selected.size === 1 ? expenses.find((expense) => expense.id === [...selected][0]) : undefined;
  /* Al registrar, el tipo arranca en lo que se está mirando: en la pestaña de variables, un variable. */
  const createKind: ExpenseKind = kind === "variable" ? "variable" : "fixed";

  /* Terminar un fijo: deja de contar desde mañana; los meses pasados lo conservan. */
  const endFixed = React.useCallback(
    (expense: Expense) =>
      end.mutate(
        { id: expense.id, endDate: today },
        {
          onSuccess: () => {
            toast.success(t("expenses.end.done"), { description: expense.name });
            setSelected(new Set());
            setDetail(null);
          },
          onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
        }
      ),
    [end, t, today, setDetail]
  );
  const exportCsv = React.useCallback(() => {
    const csv = expensesCsvRows(t, filtered, customCategories, isAll ? branchName : undefined);
    downloadCsv(`gastos-${isAll ? "todas" : branchId}-${month}.csv`, toCsv(csv.header, csv.rows));
  }, [t, filtered, branchId, month, customCategories, isAll, branchName]);

  /* Cada acción, solo si el rol tiene esa casilla de `expenses`. */
  const actions = React.useMemo<readonly RailActionSpec[]>(
    () => [
      ...(canCreate ? [{ id: "create", label: t("expenses.action.create"), icon: <Plus className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: () => setDrawer({ kind: "create", of: createKind }) } satisfies RailActionSpec] : []),
      ...(canEdit ? [{ id: "edit", label: t("action.edit"), icon: <Pencil className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && setDrawer({ kind: "edit", expense: single }) } satisfies RailActionSpec] : []),
      ...(canEdit && single?.kind === "fixed" && !isEnded(single)
        ? [{ id: "end", label: t("expenses.action.end"), icon: <CalendarOff className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && endFixed(single) } satisfies RailActionSpec]
        : []),
      { id: "export", label: t("expenses.action.export"), icon: <Download className="size-5" strokeWidth={2} />, scope: ["screen"], overflow: true, onSelect: exportCsv } satisfies RailActionSpec,
      ...(canDelete ? [{ id: "delete", label: t("action.delete"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["single"], tone: "danger", onSelect: () => single && setRemoving(single) } satisfies RailActionSpec] : []),
    ],
    [canCreate, canEdit, canDelete, createKind, single, t, endFixed, exportCsv]
  );
  // Fijos y variables también se pueden poner a la vista en la barra («Editar acciones»).
  const railActions = React.useMemo<readonly RailActionSpec[]>(() => {
    const toggleKind = (of: ExpenseKind) =>
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current);
          if (params.get("tipo") === of) params.delete("tipo");
          else params.set("tipo", of);
          if (params.get("tipo") === "variable") params.delete("frecuencia");
          return params;
        },
        { replace: true }
      );
    return [
      ...actions,
      railFilterAction({ id: "kind-fixed", label: t("expenses.kind.fixedPlural"), icon: <CalendarSync className="size-5" strokeWidth={2} />, active: kind === "fixed", onToggle: () => toggleKind("fixed") }),
      railFilterAction({ id: "kind-variable", label: t("expenses.kind.variablePlural"), icon: <Receipt className="size-5" strokeWidth={2} />, active: kind === "variable", onToggle: () => toggleKind("variable") }),
    ];
  }, [actions, kind, setSearchParams, t]);

  const formDrawer = (
    <ExpenseFormDrawer open={drawer !== null} onOpenChange={(open) => !open && setDrawer(null)} expense={drawer?.kind === "edit" ? drawer.expense : null} kind={drawer?.kind === "create" ? drawer.of : "fixed"} branchId={branchId} ownerMemberId={ownerMemberId} />
  );

  if (allExpenses.length === 0) {
    return (
      <>
        <EmptyState
          icon="file"
          title={t("expenses.emptyTitle")}
          description={t("expenses.emptyHint")}
          action={
            canCreate ? (
              <Button onClick={() => setDrawer({ kind: "create", of: "fixed" })}>
                <Plus /> {t("expenses.action.create")}
              </Button>
            ) : undefined
          }
        />
        {formDrawer}
      </>
    );
  }

  return (
    <>
      <MonthNavigator className="mb-stack max-lg:mb-4" month={month} onMonthChange={onMonthChange} max={today.slice(0, 7)} testId="expenses-month" />
      <React.Suspense fallback={<MetricSummary loading className="mb-section" label={t("expenses.summaryAria")} items={pulseSlots(t)} />}>
        <MetricSummary
          className="mb-section"
          label={t("expenses.summaryAria")}
          items={pulseItems(t, kind, summary, { formatMoney, formatPercent, onOpen: compact ? undefined : openDetail })}
        />
      </React.Suspense>

      <DataListBlock
        tableId={isAll ? "gastos-lista-todas" : "gastos-lista"}
        hostsScreenActions
        title={t("expenses.listTitle")}
        views={[
          { id: ALL, label: t("expenses.kind.all"), count: expenses.length },
          { id: "fixed", label: t("expenses.kind.fixedPlural"), icon: <CalendarSync />, count: countOf("fixed") },
          { id: "variable", label: t("expenses.kind.variablePlural"), icon: <Receipt />, count: countOf("variable") },
        ]}
        view={kind}
        onViewChange={pickKind}
        viewsLabel={t("expenses.column.kind")}
        filterCount={(category === null ? 0 : 1) + (frequency === null ? 0 : 1) + (supplier === null ? 0 : 1)}
        filters={
          <>
            {supplier && (
              <Button
                variant="outline"
                onClick={() =>
                  setSearchParams(
                    (current) => {
                      const params = new URLSearchParams(current);
                      params.delete("proveedor");
                      return params;
                    },
                    { replace: true }
                  )
                }
                data-testid="expenses-supplier-filter"
              >
                {t("expenses.suppliers.filter", { name: supplier })} <X />
              </Button>
            )}
            <Select value={category ?? ALL} onValueChange={pickCategory}>
              <SelectTrigger className="h-8 w-[200px]" aria-label={t("expenses.column.category")} data-testid="expenses-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{t("expenses.category.all")}</SelectItem>
                {expenseCategorySchema.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {t(CATEGORY_KEYS[option])}
                  </SelectItem>
                ))}
                {customCategories.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {kind !== "variable" && (frequencies.length > 1 || frequency !== null) && (
              <Select value={frequency ?? ALL} onValueChange={pickFrequency}>
                <SelectTrigger className="h-8 w-[200px]" aria-label={t("expenses.column.frequency")} data-testid="expenses-frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>{t("expenses.frequency.all")}</SelectItem>
                  {expenseFrequencySchema.options
                    .filter((option) => option === frequency || frequencies.includes(option))
                    .map((option) => (
                      <SelectItem key={option} value={option}>
                        {t(FREQUENCY_KEYS[option])}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          </>
        }
        noun={t("expenses.noun")}
        gender="m"
        rows={filtered}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchBy={(row) => `${row.name} ${row.description} ${row.supplier ?? ""}`}
        searchPlaceholder={t("expenses.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        recordActions={actions}
        noMatch={{ title: hasFilter ? t("expenses.emptyFiltered") : t("expenses.emptySearch"), onClear: hasFilter ? clearFilters : undefined, clearLabel: t("expenses.clearFilters") }}
        renderListItem={(row, state) => {
          const monthly = monthlyEquivalent(row);
          return (
            <ListItem
              leading={
                <span className="flex items-center gap-3">
                  {state.checkbox}
                  <ExpenseGlyph kind={row.kind} />
                </span>
              }
              title={row.name}
              description={row.frequency ? `${t(FREQUENCY_KEYS[row.frequency])}${monthly !== null && row.frequency !== "monthly" ? ` · ${t("expenses.perMonth", { amount: formatMoney(monthly) })}` : ""}` : row.description || undefined}
              meta={<span className="font-medium tabular-nums text-text-primary">{formatMoney(row.amount)}</span>}
              // En el teléfono el icono de la izquierda ya dice si es fijo o variable, y la insignia cortaba cada cuánto se paga.
              badge={compact ? undefined : <ExpenseKindBadge kind={row.kind} />}
              actions={state.menu}
              selected={state.selected}
              onClick={compact && !state.checkbox ? () => openDetail(row.id) : undefined}
            />
          );
        }}
      />

      <ScreenActions moreLabel={t("action.more")} selectedCount={selected.size} onClearSelection={() => setSelected(new Set())} actions={railActions} gender="m" isBlocked={drawer !== null || removing !== null || detail !== null} />

      <ExpenseDrawer
        expense={detail}
        onClose={() => setDetail(null)}
        formatMoney={formatMoney}
        today={today}
        customCategories={customCategories}
        onEdit={
          canEdit
            ? (expense) => {
                setDetail(null);
                setDrawer({ kind: "edit", expense });
              }
            : undefined
        }
        onEnd={canEdit ? endFixed : undefined}
        onDelete={canDelete ? setRemoving : undefined}
      />

      {formDrawer}

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        variant="destructive"
        title={t("expenses.remove.title", { name: removing?.name ?? "" })}
        description={t(removing?.kind === "fixed" ? "expenses.remove.fixedHint" : "expenses.remove.variableHint")}
        confirmLabel={t("action.delete")}
        loading={remove.isPending}
        onConfirm={() => {
          if (!removing) return;
          remove.mutate(removing.id, {
            onSuccess: () => {
              toast.success(t("expenses.remove.done"), { description: removing.name });
              setRemoving(null);
              setDetail(null);
              setSelected(new Set());
            },
            onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
          });
        }}
      />
    </>
  );
}
