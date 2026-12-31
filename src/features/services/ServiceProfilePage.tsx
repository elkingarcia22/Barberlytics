import * as React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { CalendarOff } from "@/icons/glyphs/CalendarOff";
import { Check } from "@/icons/glyphs/Check";
import { FolderTree } from "@/icons/glyphs/FolderTree";
import { Gift } from "@/icons/glyphs/Gift";
import { Globe } from "@/icons/glyphs/Globe";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { Layers } from "@/icons/glyphs/Layers";
import { Palette } from "@/icons/glyphs/Palette";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Percent } from "@/icons/glyphs/Percent";
import { Plus } from "@/icons/glyphs/Plus";
import { Power } from "@/icons/glyphs/Power";
import { PowerOff } from "@/icons/glyphs/PowerOff";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { X } from "@/icons/glyphs/X";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ScreenActions } from "@/components/app-shell";
import { type RailActionSpec } from "@/components/action-rail";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState, LoadingRegion, SkeletonDetail } from "@/components/feedback";
import { ConfirmDialog } from "@/components/overlays";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/typography";
import { initialsOf, ScheduleColorDot } from "@/components/scheduling";
import { calendarLocale } from "@/components/date/calendarLocale";
import { useAccess } from "@/features/access";
import { BranchAvailabilityCard } from "@/features/catalog/BranchAvailability";
import { catalogAccess } from "@/features/catalog/catalogAccess";
import { useCatalogTax } from "@/features/catalog/useCatalogTax";
import { useMoney } from "@/features/calendar/calendarFormat";
import { InfoRow } from "@/features/team/teamShared";
import { creatableRoles } from "@/features/team/teamAccess";
import { useBranchId } from "@/features/team/teamUtils";
import type { TeamRole } from "@/features/team/types";
import { restrictionHours, restrictionsByDay } from "./bookingRestrictions";
import { COLOR_FAMILY_KEYS, findServiceColor } from "./serviceColors";
import { ServiceFormDrawer } from "./ServiceFormDrawer";
import { ServiceStatusConfirm, type ServiceStatusChange } from "./ServiceStatusConfirm";
import { useRemoveService, useServiceQuery, useServicesQuery, useSetServiceTeam } from "./queries";
import { ActiveBadge, ServiceGlyph, VisibilityBadge } from "./servicesShared";
import { categoryName, comboTotals, formatDuration, marginOf } from "./servicesUtils";
import type { CatalogService, ServiceCategory, ServiceDetail } from "./types";
import { InfoCard } from "@/components/layout";
import { MetricRow, ModuleShell } from "@/components/blocks";

/**
 * La ficha de un servicio o de un combo. El resumen junta lo que antes
 * estaba en «General» y «Avanzado» —qué es, cuánto vale, cuánto deja y cómo
 * se agenda—; la pestaña Equipo dice quién lo ofrece y con qué valores. La
 * pestaña vive en la URL.
 */

const TABS = ["resumen", "equipo"] as const;
type ProfileTab = (typeof TABS)[number];
const TAB_KEYS: Readonly<Record<ProfileTab, AppMessageKey>> = { resumen: "services.tab.overview", equipo: "services.tab.team" };
const DATE_LONG: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };

/** El camino hasta la ficha: la lista y, cuando llega, el nombre. */
function useCrumbs() {
  const t = useAppT();
  const navigate = useNavigate();
  return (name: string) => [{ label: t("services.title"), onClick: () => navigate("/servicios") }, name];
}

export function ServiceProfilePage() {
  const crumbs = useCrumbs();
  const t = useAppT();
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const branchId = useBranchId();
  const service = useServiceQuery(id, branchId);
  const catalog = useServicesQuery(branchId);

  return (
    <QueryBoundary
      query={service}
      loading={
        <ModuleShell breadcrumbs={crumbs(t("services.profile.title"))}>
          <LoadingRegion label={t("services.profile.title")} data-testid="service-loading">
            <SkeletonDetail />
          </LoadingRegion>
        </ModuleShell>
      }
      error={(error, retry) => (
        <ModuleShell breadcrumbs={crumbs(t("services.profile.title"))}>
          <EmptyState
            title={t("services.profile.notFound")}
            description={`${t("services.profile.notFoundHint")} ${describeError(error).description}`}
            action={
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => navigate("/servicios")}>
                  <ArrowLeft /> {t("services.profile.back")}
                </Button>
                <Button onClick={retry}>{t("common.retry")}</Button>
              </div>
            }
          />
        </ModuleShell>
      )}
    >
      {(data) => <ServiceProfile service={data} categories={catalog.data?.categories ?? []} items={catalog.data?.items ?? []} branchId={branchId} />}
    </QueryBoundary>
  );
}

interface ServiceProfileProps {
  service: ServiceDetail;
  categories: readonly ServiceCategory[];
  items: readonly CatalogService[];
  branchId: string;
}

function ServiceProfile({ service, categories, items, branchId }: ServiceProfileProps) {
  const t = useAppT();
  const crumbs = useCrumbs();
  const navigate = useNavigate();
  const formatMoney = useMoney();
  const [searchParams, setSearchParams] = useSearchParams();
  const remove = useRemoveService();
  const [editing, setEditing] = React.useState(false);
  const [confirmRemove, setConfirmRemove] = React.useState(false);
  const [statusChange, setStatusChange] = React.useState<ServiceStatusChange | null>(null);
  const can = catalogAccess(useAccess(), "services");

  const tabParam = searchParams.get("pestana");
  const tab: ProfileTab = TABS.find((item) => item === tabParam) ?? "resumen";
  const setTab = (next: ProfileTab) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "resumen") params.delete("pestana");
        else params.set("pestana", next);
        return params;
      },
      { replace: true }
    );

  const toggleActive = React.useCallback(() => setStatusChange({ services: [service], active: !service.active }), [service]);

  const { canToggle, canDelete, canEdit } = can;
  const actions = React.useMemo<readonly RailActionSpec[]>(
    () => [
      ...(!canToggle
        ? []
        : service.active
        ? [{ id: "deactivate", label: t("services.action.deactivate"), icon: <PowerOff className="size-5" strokeWidth={2} />, scope: ["screen"] as const, onSelect: toggleActive }]
        : [{ id: "activate", label: t("services.action.activate"), icon: <Power className="size-5" strokeWidth={2} />, scope: ["screen"] as const, onSelect: toggleActive }]),
      ...(canDelete ? [{ id: "delete", label: t("action.delete"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["screen"] as const, tone: "danger" as const, overflow: true, onSelect: () => setConfirmRemove(true) }] : []),
      ...(canEdit ? [{ id: "edit", label: t("action.edit"), icon: <Pencil className="size-4" strokeWidth={2.5} />, scope: ["screen"] as const, primary: true, onSelect: () => setEditing(true) }] : []),
    ],
    [canDelete, canEdit, canToggle, service.active, t, toggleActive]
  );

  return (
    <ModuleShell
      breadcrumbs={crumbs(service.name)}
      back
      leading={<ServiceGlyph kind={service.kind} size="xl" imageUrl={service.imageUrl} />}
      title={
        <span className="flex flex-wrap items-center gap-2">
          {service.name}
          <ActiveBadge active={service.active} />
          <VisibilityBadge visibility={service.visibility} />
        </span>
      }
      description={[t(service.kind === "combo" ? "services.kind.combo" : "services.kind.service"), categoryName(categories, service.categoryId), formatDuration(service.durationMin), formatMoney(service.branchPrice ?? service.price)].join(" · ")}
      tabs={TABS.map((item) => ({ id: item, label: t(TAB_KEYS[item]), badge: item === "equipo" ? service.offeredBy : undefined }))}
      tab={tab}
      onTabChange={(next) => setTab(next as ProfileTab)}
    >
      {tab === "resumen" ? <ServiceOverview service={service} categories={categories} items={items} formatMoney={formatMoney} showMoney={can.seesMoney} /> : <ServiceTeam key={service.id} service={service} branchId={branchId} formatMoney={formatMoney} canEdit={can.canEdit} />}

      <ScreenActions moreLabel={t("action.more")} actions={actions} selectedCount={0} onClearSelection={() => undefined} isBlocked={editing || confirmRemove || statusChange !== null} />

      <ServiceFormDrawer open={editing} onOpenChange={setEditing} service={service} categories={categories} items={items} branchId={branchId} />

      <ServiceStatusConfirm change={statusChange} branchId={branchId} onClose={() => setStatusChange(null)} />

      <ConfirmDialog
        open={confirmRemove}
        onOpenChange={setConfirmRemove}
        variant="destructive"
        title={t("services.remove.title", { name: service.name })}
        description={t("services.remove.hint")}
        confirmLabel={t("action.delete")}
        loading={remove.isPending}
        onConfirm={() =>
          remove.mutate(service.id, {
            onSuccess: () => {
              toast.success(t("services.remove.done"), { description: service.name });
              navigate("/servicios");
            },
            onError: (error) => {
              toast.error(describeError(error).title, { description: describeError(error).description });
              setConfirmRemove(false);
            },
          })
        }
      />
    </ModuleShell>
  );
}

interface OverviewProps {
  service: ServiceDetail;
  categories: readonly ServiceCategory[];
  items: readonly CatalogService[];
  formatMoney: (value: number) => string;
  /** Costo y margen: solo para quien gestiona el catálogo. */
  showMoney: boolean;
}

function ServiceOverview({ service, categories, items, formatMoney, showMoney }: OverviewProps) {
  const t = useAppT();
  const { locale, current, formatNumber, formatDate } = useLocale();
  const color = findServiceColor(service.color);
  const restrictions = restrictionsByDay(service.bookingRestrictions ?? [], calendarLocale(locale));
  const tax = useCatalogTax();
  const margin = marginOf(service);
  const included = service.includes.map((id) => items.find((item) => item.id === id)).filter((item): item is CatalogService => item !== undefined);
  const totals = comboTotals(service.includes, items);
  const saving = totals.price - service.price;
  const percent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;

  return (
    <div className="space-y-section">
      <MetricRow
        label={t("services.overview.numbersAria")}
        items={[
          { label: t("services.column.price"), value: formatMoney(service.branchPrice ?? service.price), caption: tax.captionOf(service), tone: "brand", icon: "chart" },
          { label: t("services.column.duration"), value: formatDuration(service.durationMin), caption: service.prep.enabled ? t(service.prep.position === "start" ? "services.overview.prepStart" : "services.overview.prepEnd", { minutes: service.prep.minutes }) : t("services.overview.noPrep"), tone: "positive", icon: "clock" },
          showMoney && { label: t("services.column.cost"), value: service.cost === null ? "—" : formatMoney(service.cost), caption: service.cost === null ? t("services.overview.costMissing") : t("services.overview.costCaption"), hint: t("services.overview.costHint"), tone: "warning", icon: "file" },
          showMoney && { label: t("services.column.margin"), value: margin === null ? "—" : percent(margin), caption: margin === null || service.cost === null ? t("services.overview.marginMissing") : t("services.overview.marginCaption", { amount: formatMoney(service.price - service.cost) }), hint: t("services.pulse.marginHint"), tone: "brand", icon: "award" },
        ]}
      />

      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-stack">
          <InfoCard title={t("services.overview.about")}>
            <Text tone={service.description ? "default" : "muted"}>{service.description || t("services.overview.noDescription")}</Text>
          </InfoCard>

          {service.kind === "combo" && (
            <InfoCard title={t("services.overview.includes")} description={t("services.overview.includesHint")}>
              <ListItemGroup plain data-testid="service-includes">
                {included.map((item) => (
                  <ListItem key={item.id} size="sm" leading={<ServiceGlyph kind="service" size="sm" imageUrl={item.imageUrl} />} title={item.name} description={formatDuration(item.durationMin)} meta={<span className="tabular-nums">{formatMoney(item.price)}</span>} />
                ))}
              </ListItemGroup>
              <dl className="mt-4 grid gap-3 sm:grid-cols-3">
                <ComboFigure label={t("services.overview.separately")} value={formatMoney(totals.price)} />
                <ComboFigure label={t("services.overview.comboPrice")} value={formatMoney(service.price)} />
                <ComboFigure label={t("services.overview.saving")} value={saving > 0 ? formatMoney(saving) : "—"} highlight={saving > 0} />
              </dl>
            </InfoCard>
          )}
          <BranchAvailabilityCard activeBranchIds={service.activeBranchIds ?? []} />
        </div>

        <InfoCard title={t("services.overview.booking")}>
          <InfoRow icon={<FolderTree />} label={t("services.column.category")}>
            {categoryName(categories, service.categoryId)}
          </InfoRow>
          <InfoRow icon={<Percent />} label={t("catalog.tax")}>
            {tax.nameOf(service)}
          </InfoRow>
          <InfoRow icon={<Globe />} label={t("services.form.public")}>
            {t(service.visibility === "public" ? "services.overview.publicOn" : "services.overview.publicOff")}
          </InfoRow>
          <InfoRow icon={<Layers />} label={t("services.form.multiservice")}>
            {t(service.multiservice ? "services.overview.multiserviceOn" : "services.overview.multiserviceOff")}
          </InfoRow>
          <InfoRow icon={<Hourglass />} label={t("services.form.prep")}>
            {service.prep.enabled ? t(service.prep.position === "start" ? "services.overview.prepStart" : "services.overview.prepEnd", { minutes: service.prep.minutes }) : t("services.overview.noPrep")}
          </InfoRow>
          <InfoRow icon={<CalendarOff />} label={t("services.form.restrictions")}>
            {restrictions.length === 0 ? (
              t("services.overview.noRestrictions")
            ) : (
              <span className="flex flex-col gap-0.5" data-testid="service-restrictions-list">
                {restrictions.map(({ day, label, items: hours }) => (
                  <span key={day}>{`${label}, ${hours.map((item) => restrictionHours(item, current.intl)).join(" · ")}`}</span>
                ))}
              </span>
            )}
          </InfoRow>
          <InfoRow icon={<Palette />} label={t("services.form.color")}>
            <span className="inline-flex items-center gap-2" data-testid="service-color">
              {color && <ScheduleColorDot color={color.hex} className="size-3" />}
              {color ? t(COLOR_FAMILY_KEYS[color.family], { tone: color.tone }) : t("services.color.auto")}
            </span>
          </InfoRow>
          {service.kind === "combo" && (
            <InfoRow icon={<Gift />} label={t("services.form.giftCards")}>
              {t(service.giftCards ? "services.overview.yes" : "services.overview.no")}
            </InfoRow>
          )}
          <InfoRow icon={<CalendarClock />} label={t("services.overview.createdAt")}>
            {formatDate(new Date(service.createdAt), DATE_LONG)}
          </InfoRow>
        </InfoCard>
      </div>
    </div>
  );
}

function ComboFigure({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-lg bg-surface-subtle p-3">
      <dt className="text-ui text-text-muted">{label}</dt>
      <dd className={highlight ? "text-sm font-semibold tabular-nums text-status-positive" : "text-sm font-semibold tabular-nums text-text-primary"}>{value}</dd>
    </div>
  );
}

interface TeamProps {
  service: ServiceDetail;
  branchId: string;
  formatMoney: (value: number) => string;
  /** Sin «Servicios · Editar» la lista de quién lo ofrece es de consulta. */
  canEdit: boolean;
}

/** Sin barberos en la sucursal se crea uno desde aquí: por comisión o por renta. */
const BARBER_KINDS: readonly { role: TeamRole; label: AppMessageKey }[] = [
  { role: "barbero-comision", label: "services.team.createCommission" },
  { role: "barbero-renta", label: "services.team.createRent" },
];

/**
 * Quién ofrece el servicio en la sucursal. Se marca y se guarda de una vez;
 * los valores propios de cada barbero —su precio, su duración, su comisión—
 * se ajustan en su ficha, que es donde ya vive ese formulario.
 */
function ServiceTeam({ service, branchId, formatMoney, canEdit }: TeamProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const access = useAccess();
  const save = useSetServiceTeam(branchId);
  const saved = React.useMemo(() => new Set(service.team.filter((row) => row.offered).map((row) => row.memberId)), [service.team]);
  const [draft, setDraft] = React.useState<ReadonlySet<string> | null>(null);
  const offering = draft ?? saved;
  const dirty = draft !== null && (draft.size !== saved.size || [...draft].some((id) => !saved.has(id)));

  const toggle = (memberId: string, offered: boolean) => {
    const next = new Set(offering);
    if (offered) next.add(memberId);
    else next.delete(memberId);
    setDraft(next);
  };

  const persist = () =>
    save.mutate(
      { id: service.id, memberIds: [...offering] },
      {
        onSuccess: () => {
          toast.success(t("services.team.saved"), { description: t("services.team.savedHint", { count: offering.size, name: service.name }) });
          setDraft(null);
        },
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );

  if (service.team.length === 0) {
    const creatable = BARBER_KINDS.filter(({ role }) => creatableRoles(access).includes(role));
    return (
      <EmptyState
        title={t("services.team.emptyTitle")}
        description={t("services.team.emptyHint")}
        action={
          creatable.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-2">
              {creatable.map(({ role, label }, index) => (
                <Button key={role} variant={index === 0 ? "default" : "outline"} onClick={() => navigate(`/usuarios/nuevo?rol=${role}`)}>
                  <Plus /> {t(label)}
                </Button>
              ))}
            </div>
          ) : undefined
        }
      />
    );
  }

  const allOn = offering.size === service.team.length;

  return (
    <div className="space-y-4" data-testid="service-team">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="min-w-0 text-sm text-text-secondary lg:flex-1 lg:basis-48 lg:line-clamp-1">{t("services.team.hint")}</p>
        <div className="flex items-center gap-2">
          <Badge variant="neutral">{t("services.team.count", { count: offering.size, total: service.team.length })}</Badge>
          {canEdit && (
            <Button variant="outline" size="sm" onClick={() => setDraft(allOn ? new Set() : new Set(service.team.map((row) => row.memberId)))}>
              {t(allOn ? "services.team.none" : "services.team.all")}
            </Button>
          )}
        </div>
      </div>

      <ListItemGroup plain>
        {service.team.map((row) => {
          const offered = offering.has(row.memberId);
          return (
            <ListItem
              key={row.memberId}
              leading={
                <span className="flex items-center gap-3">
                  <Switch checked={offered} disabled={!canEdit} onCheckedChange={(checked) => toggle(row.memberId, checked)} aria-label={t("services.team.offersAria", { name: row.name })} />
                  <Avatar>
                    {row.avatarUrl && <AvatarImage src={row.avatarUrl} alt="" />}
                    <AvatarFallback>{initialsOf(row.name)}</AvatarFallback>
                  </Avatar>
                </span>
              }
              title={row.name}
              description={offered ? `${formatMoney(row.price)} · ${formatDuration(row.durationMin)}` : t("services.team.notOffered")}
              badge={offered ? <Badge variant={row.custom ? "default" : "neutral"}>{t(row.custom ? "services.team.custom" : "services.team.usesCatalog")}</Badge> : null}
              actions={
                canEdit ? (
                  <Button variant="ghost" size="icon-sm" aria-label={t("services.team.adjustAria", { name: row.name })} disabled={!offered} onClick={() => navigate(`/usuarios/miembros/${row.memberId}?pestana=servicios&editar=1`)}>
                    <SlidersHorizontal />
                  </Button>
                ) : undefined
              }
            />
          );
        })}
      </ListItemGroup>

      {dirty && (
        <div className="sticky bottom-4 z-sticky flex justify-end gap-2 rounded-xl border border-border bg-surface/95 p-3 shadow-card backdrop-blur max-lg:[&>button]:h-11 max-lg:[&>button]:flex-1">
          <Button variant="outline" onClick={() => setDraft(null)} disabled={save.isPending}>
            <X /> {t("common.cancel")}
          </Button>
          <Button onClick={persist} disabled={save.isPending} data-testid="service-team-save">
            <Check /> {t("services.form.save")}
          </Button>
        </div>
      )}
    </div>
  );
}
