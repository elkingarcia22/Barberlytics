import * as React from "react";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import type { IconName } from "@/icons";
import { toast } from "sonner";
import type { ZodType } from "zod";
import { useAppT } from "@/app/i18n";
import { describeError, isApiError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState, LoadingRegion } from "@/components/feedback";
import { ConfirmDialog } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/typography";
import { useCompactViewport } from "@/lib/viewport";
import type { FieldErrors } from "./SettingsFormParts";
import { useSettingsList, useSettingsListMutations } from "./settingsQueries";
import type { SettingsListId } from "./settingsTypes";
import { FormDrawer, PageActions } from "@/components/blocks";
import { SearchField } from "@/components/search";
import { normalizeSearch } from "@/lib/search/personSearch";
import { SettingsReadOnlyContext } from "./settingsReadOnly";

/**
 * Un ajuste que es una lista —sucursales, cierres, impuestos, datáfonos—:
 * las filas, el alta y la edición en un panel, y el borrado con
 * confirmación. Cada ajuste declara cómo se lee una fila y qué campos tiene
 * su formulario; el resto es común.
 */

export interface ListFormContext<D> {
  draft: D;
  set: <K extends keyof D>(key: K, value: D[K]) => void;
  /** Cambiar varios campos a la vez (elegir el país pone moneda, zona e idioma). */
  replace: (next: D) => void;
  errors: FieldErrors;
  /** `true` al editar una fila existente. */
  editing: boolean;
}

export interface SettingsListMessages {
  count: (count: number) => string;
  add: string;
  emptyTitle: string;
  emptyHint: string;
  createTitle: string;
  editTitle: string;
  formHint: string;
  created: string;
  saved: string;
  removed: string;
  removeTitle: (label: string) => string;
  removeHint: string;
  editAria: (label: string) => string;
  removeAria: (label: string) => string;
}

export interface SettingsListProps<T extends { id: string }, D> {
  list: SettingsListId;
  schema: ZodType<T>;
  icon: IconName;
  messages: SettingsListMessages;
  labelOf: (item: T) => string;
  renderRow: (item: T) => { description?: React.ReactNode; meta?: React.ReactNode; badge?: React.ReactNode; leading?: React.ReactNode };
  emptyDraft: D;
  toDraft: (item: T) => D;
  validate: (draft: D) => FieldErrors;
  /** Lo que se manda al guardar, si no es el borrador tal cual. */
  toBody?: (draft: D) => unknown;
  renderForm: (context: ListFormContext<D>) => React.ReactNode;
  drawerSize?: "md" | "lg" | "xl";
  /** El texto en el que se busca. Con él, la lista trae buscador en cuanto tiene varias filas. */
  searchText?: (item: T) => string;
  searchPlaceholder?: string;
  /** Lo que acota la lista desde fuera (la sucursal de los datáfonos). */
  filter?: { control: React.ReactNode; matches: (item: T) => boolean };
  /** La ficha de una fila: se abre al tocarla y desde ahí se edita o se borra. */
  renderDetail?: (context: ListDetailContext<T>) => React.ReactNode;
  /** Borrar pide escribir esto tal cual: para lo que se lleva mucho por delante. */
  removeConfirmation?: (item: T) => string;
}

export interface ListDetailContext<T> {
  item: T;
  onClose: () => void;
  onEdit: () => void;
  onRemove: () => void;
}

/** Desde cuántas filas vale la pena buscar. */
const SEARCH_FROM = 3;
const LIST_ROWS = [0, 1, 2, 3];

/** Una lista de ajustes mientras llega: el recuento y el botón de alta arriba, y filas con icono, dos líneas y sus acciones. */
function SettingsListSkeleton() {
  return (
    <LoadingRegion className="flex flex-col gap-3" data-testid="settings-loading">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>
      <div className="space-y-2">
        {LIST_ROWS.map((row) => (
          <div key={row} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-9 shrink-0 rounded-lg" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className={row % 2 ? "h-3.5 w-1/3" : "h-3.5 w-1/2"} />
              <Skeleton className="h-3 w-2/5" />
            </div>
            <Skeleton className="size-8 rounded-md" />
            <Skeleton className="size-8 rounded-md" />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

export function SettingsList<T extends { id: string }, D extends object>(props: SettingsListProps<T, D>) {
  const query = useSettingsList(props.list, props.schema);
  return (
    <QueryBoundary query={query} loading={<SettingsListSkeleton />}>
      {(data) => <ListBody {...props} items={data.items} />}
    </QueryBoundary>
  );
}

function ListBody<T extends { id: string }, D extends object>({ list, schema, icon, messages, labelOf, renderRow, emptyDraft, toDraft, validate, toBody, renderForm, drawerSize = "md", searchText, searchPlaceholder, filter, renderDetail, removeConfirmation, items }: SettingsListProps<T, D> & { items: readonly T[] }) {
  const compact = useCompactViewport();
  const readOnly = React.useContext(SettingsReadOnlyContext);
  const t = useAppT();
  const { save, remove } = useSettingsListMutations(list, schema);
  /* `null` = cerrado; `"new"` = alta; una fila = edición. */
  const [editing, setEditing] = React.useState<T | "new" | null>(null);
  const [draft, setDraft] = React.useState<D>(emptyDraft);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [removing, setRemoving] = React.useState<T | null>(null);
  const [viewingId, setViewingId] = React.useState<string | null>(null);
  const viewing = items.find((item) => item.id === viewingId) ?? null;
  const [search, setSearch] = React.useState("");
  const needle = normalizeSearch(search.trim());
  const shown = items.filter((item) => (!filter || filter.matches(item)) && (!needle || !searchText || normalizeSearch(searchText(item)).includes(needle)));

  const open = (item: T | "new") => {
    setEditing(item);
    setDraft(item === "new" ? emptyDraft : toDraft(item));
    setErrors({});
  };
  const set = <K extends keyof D>(key: K, value: D[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key as string]: undefined }));
  };
  const replace = (next: D) => {
    setDraft(next);
    setErrors({});
  };

  const submit = () => {
    const found = validate(draft);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      return;
    }
    const isNew = editing === "new";
    save.mutate(
      { itemId: isNew || editing === null ? null : editing.id, body: toBody ? toBody(draft) : draft },
      {
        onSuccess: () => {
          toast.success(isNew ? messages.created : messages.saved);
          setEditing(null);
        },
        onError: (error) => {
          const fields = isApiError(error) ? error.fieldErrors : undefined;
          if (fields) setErrors(Object.fromEntries(Object.entries(fields).map(([name, list_]) => [name, list_[0]])));
          else toast.error(describeError(error).title, { description: describeError(error).description });
        },
      }
    );
  };

  const addButton = (
    <Button onClick={() => open("new")} data-testid={`${list}-add`}>
      <Plus /> {messages.add}
    </Button>
  );

  return (
    <>
      {compact && !readOnly && items.length > 0 && (
        <PageActions isBlocked={editing !== null || removing !== null} actions={[{ id: `${list}-add`, label: messages.add, icon: <Plus />, primary: true, onSelect: () => open("new") }]} />
      )}
      {items.length === 0 ? (
        <EmptyState icon={icon} title={messages.emptyTitle} description={messages.emptyHint} action={addButton} />
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Text variant="muted">{messages.count(shown.length)}</Text>
            <div className="flex flex-wrap items-center gap-2 max-lg:w-full">
              {searchText && items.length >= SEARCH_FROM && <SearchField className="lg:w-64" value={search} onChange={setSearch} placeholder={searchPlaceholder ?? t("cfg.search")} data-testid={`${list}-search`} />}
              {filter?.control}
              {!compact && addButton}
            </div>
          </div>
          <ListItemGroup records plain data-testid={`${list}-list`}>
            {shown.map((item) => {
              const row = renderRow(item);
              const label = labelOf(item);
              return (
                <ListItem
                  key={item.id}
                  leading={row.leading}
                  title={label}
                  description={row.description ? <span className="max-lg:whitespace-normal">{row.description}</span> : undefined}
                  // Con dos botones al lado, en un teléfono la cifra le quita sitio al nombre: baja con el estado.
                  meta={compact ? undefined : row.meta}
                  badge={
                    compact && row.meta ? (
                      <>
                        {row.badge}
                        <span className="text-ui tabular-nums text-text-muted">{row.meta}</span>
                      </>
                    ) : (
                      row.badge
                    )
                  }
                  // En el teléfono se edita tocando la fila: dos botones por renglón le quitaban sitio al nombre.
                  onClick={renderDetail ? () => setViewingId(item.id) : compact ? () => open(item) : undefined}
                  actions={
                    compact ? (
                      <Button variant="destructive" size="icon" aria-label={messages.removeAria(label)} onClick={() => setRemoving(item)}>
                        <Trash2 />
                      </Button>
                    ) : (
                    <>
                      <Button variant="ghost" size="icon-sm" aria-label={messages.editAria(label)} onClick={() => open(item)}>
                        <Pencil />
                      </Button>
                      <Button variant="destructive" size="icon-sm" aria-label={messages.removeAria(label)} onClick={() => setRemoving(item)}>
                        <Trash2 />
                      </Button>
                    </>
                    )
                  }
                />
              );
            })}
          </ListItemGroup>
          {shown.length === 0 && <EmptyState variant="inline" title={t("cfg.noResults")} />}
        </div>
      )}

      {viewing &&
        renderDetail?.({
          item: viewing,
          onClose: () => setViewingId(null),
          onEdit: () => {
            setViewingId(null);
            open(viewing);
          },
          onRemove: () => {
            setViewingId(null);
            setRemoving(viewing);
          },
        })}

      <FormDrawer
        open={editing !== null}
        size={drawerSize}
        title={editing === "new" ? messages.createTitle : messages.editTitle}
        description={messages.formHint}
        onClose={() => setEditing(null)}
        submitLabel={t("cfg.save")}
        pending={save.isPending}
        onSubmit={submit}
        submitTestId={`${list}-submit`}
      >
        {editing !== null && renderForm({ draft, set, replace, errors, editing: editing !== "new" })}
      </FormDrawer>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(next) => !next && setRemoving(null)}
        variant="destructive"
        title={messages.removeTitle(removing ? labelOf(removing) : "")}
        description={messages.removeHint}
        confirmLabel={t("action.delete")}
        confirmationText={removing ? removeConfirmation?.(removing) : undefined}
        loading={remove.isPending}
        onConfirm={() => {
          if (!removing) return;
          remove.mutate(removing.id, {
            onSuccess: () => {
              toast.success(messages.removed);
              setRemoving(null);
            },
            onError: (error) => {
              toast.error(describeError(error).title, { description: describeError(error).description });
              setRemoving(null);
            },
          });
        }}
      />
    </>
  );
}
