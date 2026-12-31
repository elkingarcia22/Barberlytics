import type { NavEntry, SettingsGroup } from "@/components/app-shell";
import type { SearchHit } from "@/components/search";
import { canOpen, isBarberRole, type Access } from "@/features/access";
import { customerPermissions } from "@/features/customers/customerPermissions";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import type { UpcomingAppointments } from "@/features/customers2/api";
import { maskPhone } from "@/features/customers/customerLabels";
import type { BookRow } from "@/features/customers2/types";
import { LOYALTY_PATH } from "@/features/loyalty/loyaltyPaths";
import type { ProductsCatalog } from "@/features/products/types";
import type { ServicesCatalog } from "@/features/services/types";
import { seesManagers } from "@/features/team/teamAccess";
import { MEMBER_STATUS_KEYS, TEAM_ROLE_KEYS, memberName, type TeamMember } from "@/features/team/types";
import { ThemaIcon } from "@/icons";
import type { MessageKey, MessageParams } from "@/i18n";
import type { AppMessageKey } from "../i18n/types";
import type { AppSearchDoc } from "./appSearch";
import { PersonPhoto } from "./PersonPhoto";
import { SCREEN_WORDS, SETTING_WORDS } from "./searchWords";

/**
 * Lo que se encuentra en la búsqueda general, ya recortado a lo que quien busca puede abrir y ver.
 * El servidor recorta lo suyo; aquí se repite la regla de cada pantalla para que «Ver como» enseñe lo mismo.
 */
type Translate = (key: AppMessageKey | MessageKey, params?: MessageParams) => string;

export interface SearchContext {
  t: Translate;
  access: Access;
  go: (path: string) => void;
  branchName: (id: string) => string | undefined;
  formatMoney: (value: number) => string;
  /** El día y la hora de una cita, cortos. */
  formatWhen: (iso: string) => string;
}

/** Una pantalla que cuelga de un módulo: no sale en el menú, pero se busca por su nombre. */
interface SubScreen {
  id: string;
  parentId: string;
  labelKey: AppMessageKey;
  path: string;
  /** La misma condición con la que su módulo la enseña. */
  isVisible?: (access: Access) => boolean;
}

const seesFigures = (access: Access): boolean => access.can("kpis", "active") && !access.isBarber;

const SUB_SCREENS: readonly SubScreen[] = [
  { id: "clientes-seguimiento", parentId: "clientes", labelKey: "nav.clients2.followUps", path: "/clientes/seguimiento" },
  { id: "clientes-lista", parentId: "clientes", labelKey: "nav.clients2.list", path: "/clientes/lista" },
  { id: "clientes-barberos", parentId: "clientes", labelKey: "book.ret.tab.barbers", path: "/clientes/barberos", isVisible: seesFigures },
  { id: "clientes-metricas", parentId: "clientes", labelKey: "nav.clients2.metrics", path: "/clientes/metricas", isVisible: seesFigures },
  { id: "fidelizacion-satisfaccion", parentId: "fidelizacion", labelKey: "loyalty.tab.satisfaction", path: LOYALTY_PATH.satisfaction },
  { id: "fidelizacion-momentos", parentId: "fidelizacion", labelKey: "loyalty.tab.moments", path: LOYALTY_PATH.moments },
  { id: "fidelizacion-campanas", parentId: "fidelizacion", labelKey: "loyalty.tab.campaigns", path: LOYALTY_PATH.campaigns },
  { id: "fidelizacion-metricas", parentId: "fidelizacion", labelKey: "loyalty.tab.summary", path: LOYALTY_PATH.summary },
  { id: "equipo-horarios", parentId: "equipo", labelKey: "teamHours.title", path: "/usuarios/horarios", isVisible: (access) => access.can("team", "edit") },
  { id: "equipo-ausencias", parentId: "equipo", labelKey: "team.absence.title", path: "/usuarios/ausencias" },
  { id: "equipo-niveles", parentId: "equipo", labelKey: "teamLevels.title", path: "/usuarios/niveles", isVisible: (access) => access.can("levels", "create") },
  { id: "equipo-orden", parentId: "equipo", labelKey: "teamOrder.title", path: "/usuarios/orden", isVisible: (access) => access.can("barber-order", "edit") },
  { id: "equipo-fila", parentId: "equipo", labelKey: "teamLineup.titleShort", path: "/usuarios/fila", isVisible: (access) => access.can("lineup", "edit") },
];

/** La pantalla del módulo se busca más por su nombre que las que cuelgan de ella. */
const MODULE_WEIGHT = 1.3;

/** Las pantallas del menú de quien mira, las que cuelgan de ellas, toda la configuración y el centro de ayuda. */
export function screenDocs(navigation: readonly NavEntry[], { t, access, go }: SearchContext, helpHref: string): AppSearchDoc[] {
  const actionLabel = t("globalSearch.go");
  const items = navigation.flatMap((entry) => (entry.kind === "item" ? [entry] : []));
  const modules = items.flatMap((entry): AppSearchDoc[] => {
    const { id, label, path, icon: Icon } = entry;
    if (!path) return [];
    return [{ id, group: "screens", title: label, keywords: SCREEN_WORDS[id], weight: MODULE_WEIGHT, hit: { id, title: label, icon: <Icon />, actionLabel, onSelect: () => go(path) } }];
  });
  const inner = SUB_SCREENS.flatMap((screen): AppSearchDoc[] => {
    const parent = items.find((entry) => entry.id === screen.parentId);
    if (!parent || (screen.isVisible && !screen.isVisible(access))) return [];
    const title = t(screen.labelKey);
    const Icon = parent.icon;
    return [{ id: screen.id, group: "screens", title, context: parent.label, keywords: SCREEN_WORDS[screen.id], hit: { id: screen.id, title, path: [parent.label], icon: <Icon />, actionLabel, onSelect: () => go(screen.path) } }];
  });
  const single = (id: string, title: string, icon: SearchHit["icon"], path: string): AppSearchDoc => ({
    id,
    group: "screens",
    title,
    keywords: SCREEN_WORDS[id],
    hit: { id, title, icon, actionLabel, onSelect: () => go(path) },
  });
  return [
    ...modules,
    ...inner,
    ...(canOpen(access, "settings") ? [single("configuracion", t("settings.title"), <ThemaIcon name="settings" />, "/configuracion")] : []),
    single("ayuda", t("help.title"), <ThemaIcon name="help" />, helpHref),
  ];
}

/** Los ajustes que ve quien mira y la personalización, que es de todos. */
export function settingDocs(groups: readonly SettingsGroup[], { t, go }: SearchContext, openPersonalization: () => void): AppSearchDoc[] {
  const actionLabel = t("globalSearch.go");
  const settings = groups.flatMap((group) =>
    group.items.flatMap((item): AppSearchDoc[] => {
      const { path } = item;
      if (!path) return [];
      const id = `settings-${item.id}`;
      const Icon = group.icon;
      return [
        {
          id,
          group: "settings",
          title: item.label,
          context: group.label,
          keywords: SETTING_WORDS[item.id],
          body: item.description,
          hit: { id, title: item.label, path: [group.label], icon: Icon ? <Icon /> : <ThemaIcon name="settings" />, actionLabel, onSelect: () => go(path) },
        },
      ];
    })
  );
  const title = t("shell.personalization");
  return [
    ...settings,
    { id: "personalizacion", group: "settings", title, keywords: SETTING_WORDS.personalizacion, hit: { id: "personalizacion", title, icon: <ThemaIcon name="settings" />, onSelect: openPersonalization } },
  ];
}

/** Mirando como barbero, el servidor contesta con la sesión del dueño: se recorta a los que son de ese barbero. */
const isPreviewedOwn = (access: Access, row: BookRow): boolean =>
  access.member !== null && (row.preferredBarberId === access.member.id || row.state.relationship.barberId === access.member.id);

/** Cuántas citas por venir se nombran en el resultado; el resto se cuenta. */
const MAX_UPCOMING = 3;

export function customerDocs(rows: readonly BookRow[], { t, access, go, branchName, formatWhen }: SearchContext, upcoming?: UpcomingAppointments): AppSearchDoc[] {
  if (!canOpen(access, "customers")) return [];
  const { showContact } = customerPermissions(access);
  const visible = access.previewing && access.scope === "own" ? rows.filter((row) => isPreviewedOwn(access, row)) : rows;
  const appointments = new Map((upcoming?.items ?? []).map((item) => [item.clientId, item.appointments]));
  const canBook = access.can("calendar", "create");
  const nextOf = (id: string): string | undefined => {
    const next = appointments.get(id) ?? [];
    if (next.length === 0) return undefined;
    const rest = next.length - MAX_UPCOMING;
    return `${t("search.upcoming")}: ${next.slice(0, MAX_UPCOMING).map((item) => formatWhen(item.start)).join(" · ")}${rest > 0 ? ` +${rest}` : ""}`;
  };
  return visible.map((row) => {
    const id = `customer-${row.id}`;
    const contact = showContact && row.phone ? maskPhone(row.phone) : undefined;
    return {
      id,
      group: "customers",
      title: row.name,
      person: { name: row.name, phone: showContact ? row.phone : null, email: showContact ? row.email : null },
      hit: {
        id,
        title: row.name,
        path: [[t("search.customer"), row.state.stage === "none" ? undefined : t(STAGE_KEYS[row.state.stage]), contact, branchName(row.branchId)].filter(Boolean).join(" · ")],
        snippet: nextOf(row.id),
        media: <PersonPhoto name={row.name} src={row.avatarUrl} />,
        secondaryAction: canBook ? { label: t("search.book"), icon: <ThemaIcon name="calendar" size="sm" />, onSelect: () => go(`/calendario?cliente=${encodeURIComponent(row.id)}`) } : undefined,
        onSelect: () => go(`/clientes/${encodeURIComponent(row.id)}`),
      },
    };
  });
}

/** La regla de la lista del equipo: el dueño solo lo ve el dueño, y a los gerentes, quien tiene ese permiso. */
const seesMember = (access: Access, member: TeamMember): boolean =>
  member.id === access.member?.id || ((seesManagers(access) || isBarberRole(member.role)) && (access.role === "owner" || member.role !== "owner"));

export function teamDocs(members: readonly TeamMember[], { t, access, go }: SearchContext, levels: readonly { id: string; name: string }[] = []): AppSearchDoc[] {
  if (!canOpen(access, "team")) return [];
  const manages = access.can("team", "edit");
  return members
    .filter((member) => seesMember(access, member))
    .map((member) => {
      const id = `member-${member.id}`;
      const name = memberName(member);
      const showContact = manages || member.id === access.member?.id;
      const status = member.status === "active" ? undefined : t(MEMBER_STATUS_KEYS[member.status]);
      return {
        id,
        group: "team",
        title: name,
        person: { name, phone: showContact ? member.phone : null, email: showContact ? member.email : null },
        hit: {
          id,
          title: name,
          path: [[t(TEAM_ROLE_KEYS[member.role]), levels.find((level) => level.id === member.levelId)?.name, status].filter(Boolean).join(" · ")],
          media: <PersonPhoto name={name} src={member.avatarUrl} />,
          onSelect: () => go(`/usuarios/miembros/${encodeURIComponent(member.id)}`),
        },
      };
    });
}

/** Una categoría del catálogo: abre su lista ya filtrada. Sin nada dentro no se ofrece. */
function categoryDocs(group: "services" | "products", path: string, catalog: { categories: readonly { id: string; name: string }[]; items: readonly { categoryId: string }[] }, { t, go }: SearchContext): AppSearchDoc[] {
  return catalog.categories.flatMap((category): AppSearchDoc[] => {
    const count = catalog.items.filter((item) => item.categoryId === category.id).length;
    if (count === 0) return [];
    const id = `${group}-category-${category.id}`;
    return [{ id, group, title: category.name, hit: { id, title: category.name, path: [t("search.category", { n: String(count) })], icon: <ThemaIcon name="layers" />, onSelect: () => go(`${path}?categoria=${encodeURIComponent(category.id)}`) } }];
  });
}

export function serviceDocs(catalog: ServicesCatalog, context: SearchContext): AppSearchDoc[] {
  const { t, access, go, formatMoney } = context;
  if (!canOpen(access, "services")) return [];
  const categories = new Map(catalog.categories.map((category) => [category.id, category.name]));
  const items = catalog.items.map((item): AppSearchDoc => {
    const id = `service-${item.id}`;
    const category = categories.get(item.categoryId);
    const inactive = item.active ? undefined : t("search.inactive");
    return {
      id,
      group: "services",
      title: item.name,
      context: category,
      hit: {
        id,
        title: item.name,
        path: [[category, formatMoney(item.branchPrice ?? item.price), t("search.minutes", { n: String(item.durationMin) }), inactive].filter(Boolean).join(" · ")],
        icon: <ThemaIcon name="scissors" />,
        onSelect: () => go(`/servicios/${encodeURIComponent(item.id)}`),
      },
    };
  });
  return [...items, ...categoryDocs("services", "/servicios", catalog, context)];
}

export function productDocs(catalog: ProductsCatalog, context: SearchContext): AppSearchDoc[] {
  const { t, access, go, formatMoney } = context;
  if (!canOpen(access, "products")) return [];
  const categories = new Map(catalog.categories.map((category) => [category.id, category.name]));
  const items = catalog.items.map((item): AppSearchDoc => {
    const id = `product-${item.id}`;
    const category = categories.get(item.categoryId);
    const inactive = item.active ? undefined : t("search.inactive");
    return {
      id,
      group: "products",
      title: item.name,
      context: [category, item.brand].filter(Boolean).join(" "),
      keywords: item.sku ?? undefined,
      hit: {
        id,
        title: item.name,
        path: [[item.brand ?? category, formatMoney(item.branchPrice ?? item.price), inactive].filter(Boolean).join(" · ")],
        icon: <ThemaIcon name="grooming" />,
        onSelect: () => go(`/productos/${encodeURIComponent(item.id)}`),
      },
    };
  });
  return [...items, ...categoryDocs("products", "/productos", catalog, context)];
}
