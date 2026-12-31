import * as React from "react";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toast } from "sonner";
import { describeError, isApiError } from "@/lib/api";
import { useAppT } from "@/app/i18n";
import { ListItem } from "@/components/data-display/ListItem";
import { RowActionsMenu } from "@/components/data-display/RowActionsMenu";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Field } from "@/components/forms";
import { ConfirmDialog, DrawerShell } from "@/components/overlays";
import { SearchField } from "@/components/search";
import { IconTile } from "@/components/utility";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Text } from "@/components/typography";
import { useT } from "@/i18n";
import { matchesSearchText } from "@/lib/search/personSearch";
import { useCompactViewport } from "@/lib/viewport";
import { CatalogPhotoField } from "./CatalogPhotoField";
import { CategoryContents, CategoryPicker, type CategoryItem } from "./CategoryContents";

/**
 * Las categorías de un catálogo —servicios, productos— en un solo panel: la
 * lista con su buscador y cuántos registros tiene cada una; al tocarla, lo
 * que contiene; y el alta o la edición sin salir de él. Es genérico: quien lo
 * usa trae sus textos y sus mutaciones.
 * Borrar una categoría no borra lo que contiene: pasa a la categoría fija.
 */

export type CategoryVisibility = "public" | "private";

export interface CatalogCategory {
  id: string;
  name: string;
  description: string;
  visibility?: CategoryVisibility;
  imageUrl?: string | null;
}

export interface CategoryDraft {
  name: string;
  description: string;
  visibility: CategoryVisibility;
  imageUrl: string | null;
}

export interface CategoriesDrawerMessages {
  title: string;
  hint: string;
  formHint: string;
  newLabel: string;
  createTitle: string;
  editTitle: string;
  create: string;
  save: string;
  back: string;
  name: string;
  description: string;
  nameError: string;
  uncategorizedHint: string;
  created: string;
  saved: string;
  removed: string;
  remove: string;
  /** Solo con `withVisibility`. */
  publicLabel?: string;
  publicHint?: string;
  /** Lo que se lee al abrir una sin nada dentro. */
  empty: string;
  /** Solo con `onAssign`. */
  pickTitle?: string;
  pickHint?: string;
  pickSearch?: string;
  assigned?: string;
  count: (count: number) => string;
  editAria: (name: string) => string;
  removeAria: (name: string) => string;
  removeTitle: (name: string) => string;
  removeHint: (count: number) => string;
}

export interface CategoriesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: readonly CatalogCategory[];
  /** Todo el catálogo: de aquí salen la cuenta y lo que contiene cada una. */
  items: readonly CategoryItem[];
  onOpenItem: (id: string) => void;
  /** La categoría a la que cae lo que se queda sin la suya; ni se edita ni se borra. */
  fixedId: string;
  /** Si la categoría puede ocultarse de la reserva en línea. */
  withVisibility?: boolean;
  /** El icono de respaldo de su foto; sin él, las categorías no llevan foto. */
  photoIcon?: React.ReactNode;
  messages: CategoriesDrawerMessages;
  saving: boolean;
  removing: boolean;
  /** Resuelve con la categoría guardada; si rechaza con errores de campo, se pintan sobre el nombre. */
  onSave: (id: string | null, draft: CategoryDraft) => Promise<{ name: string }>;
  onRemove: (id: string) => Promise<unknown>;
  /** Mete y saca varios a la vez; lo que sale cae en la categoría fija. Sin él, se cambia en cada ficha. */
  onAssign?: (id: string, change: CategoryChange) => Promise<unknown>;
  assigning?: boolean;
  /** Una insignia junto a cada categoría —si sale en línea, por ejemplo—. */
  renderBadge?: (category: CatalogCategory) => React.ReactNode;
  /**
   * Qué deja hacer el rol de quien mira (sus casillas de categorías en la matriz).
   * Sin ninguna, el panel es de consulta: la lista con sus conteos y nada más.
   */
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
}

/** Lo que entra y lo que sale de una categoría. */
export interface CategoryChange {
  add: string[];
  remove: string[];
}

const focusPanel = (event: Event) => {
  event.preventDefault();
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
};

/** La página abierta del panel. */
type View = { kind: "list" } | { kind: "form"; category: CatalogCategory | null } | { kind: "contents"; id: string } | { kind: "pick"; id: string };

const LIST: View = { kind: "list" };
const FORM_ID = "category-form";
const EMPTY: CategoryDraft = { name: "", description: "", visibility: "public", imageUrl: null };
const MIN_NAME_LENGTH = 2;

export function CategoriesDrawer({ open, onOpenChange, categories, items, onOpenItem, fixedId, withVisibility = false, photoIcon, messages, saving, removing: removingBusy, onSave, onRemove, onAssign, assigning = false, renderBadge, canCreate = true, canEdit = true, canDelete = true }: CategoriesDrawerProps) {
  const t = useT();
  const appT = useAppT();
  const compact = useCompactViewport();
  const [view, setView] = React.useState<View>(LIST);
  const [query, setQuery] = React.useState("");
  const [draft, setDraft] = React.useState<CategoryDraft>(EMPTY);
  const [errors, setErrors] = React.useState<{ name?: string; imageUrl?: string }>({});
  const [picked, setPicked] = React.useState<readonly string[]>([]);
  const [removing, setRemoving] = React.useState<CatalogCategory | null>(null);

  const itemsOf = (categoryId: string) => items.filter((item) => item.categoryId === categoryId);
  const nameOf = (categoryId: string) => categories.find((category) => category.id === categoryId)?.name ?? "";
  const shown = categories.filter((category) => matchesSearchText(`${category.name} ${category.description}`, query.trim()));
  const current = view.kind === "contents" || view.kind === "pick" ? categories.find((category) => category.id === view.id) : undefined;
  const currentIds = current ? itemsOf(current.id).map((item) => item.id) : [];
  const change: CategoryChange = { add: picked.filter((id) => !currentIds.includes(id)), remove: currentIds.filter((id) => !picked.includes(id)) };
  const isPickDirty = view.kind === "pick" && change.add.length + change.remove.length > 0;

  const openForm = (category: CatalogCategory | null) => {
    setView({ kind: "form", category });
    setDraft(category ? { name: category.name, description: category.description, visibility: category.visibility ?? "public", imageUrl: category.imageUrl ?? null } : EMPTY);
    setErrors({});
  };
  const openPicker = (category: CatalogCategory) => {
    setPicked(itemsOf(category.id).map((item) => item.id));
    setView({ kind: "pick", id: category.id });
  };
  const back = () => setView(view.kind === "pick" ? { kind: "contents", id: view.id } : LIST);
  const close = (next: boolean) => {
    onOpenChange(next);
    if (next) return;
    setView(LIST);
    setQuery("");
  };
  const fail = (error: unknown) => {
    const { title, description } = describeError(error);
    toast.error(title, { description });
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (view.kind !== "form") return;
    const name = draft.name.trim();
    if (name.length < MIN_NAME_LENGTH) {
      setErrors({ name: messages.nameError });
      return;
    }
    try {
      const saved = await onSave(view.category?.id ?? null, { ...draft, name, description: draft.description.trim() });
      toast.success(view.category ? messages.saved : messages.created, { description: saved.name });
      // Con una búsqueda puesta, la recién creada podría no verse.
      setQuery("");
      setView(LIST);
    } catch (error) {
      const fields = isApiError(error) ? error.fieldErrors : undefined;
      if (fields?.name || fields?.imageUrl) setErrors({ name: fields.name?.[0], imageUrl: fields.imageUrl?.[0] });
      else fail(error);
    }
  };

  const assign = async (category: CatalogCategory) => {
    if (!onAssign) return;
    try {
      await onAssign(category.id, change);
      toast.success(messages.assigned ?? messages.saved, { description: category.name });
      setView({ kind: "contents", id: category.id });
    } catch (error) {
      fail(error);
    }
  };

  const backButton = (busy: boolean) => (
    <Button type="button" variant="outline" data-sheet-cancel onClick={back} disabled={busy}>
      <ArrowLeft /> {messages.back}
    </Button>
  );

  const page = (() => {
    if (view.kind === "form") {
      return {
        title: view.category ? messages.editTitle : messages.createTitle,
        description: messages.formHint,
        actions: (
          <>
            {backButton(saving)}
            <Button type="submit" form={FORM_ID} disabled={saving} data-testid="category-form-submit">
              {view.category ? messages.save : messages.create}
            </Button>
          </>
        ),
      };
    }
    if (current && view.kind === "pick") {
      return {
        title: messages.pickTitle,
        description: messages.pickHint,
        actions: (
          <>
            {backButton(assigning)}
            <Button onClick={() => void assign(current)} disabled={!isPickDirty || assigning} data-testid="category-pick-submit">
              {messages.save}
            </Button>
          </>
        ),
      };
    }
    if (current) {
      const isAssignable = onAssign !== undefined && canEdit && current.id !== fixedId;
      return {
        title: current.name,
        description: (current.id === fixedId ? messages.uncategorizedHint : current.description) || messages.count(currentIds.length),
        actions: (
          <>
            {backButton(false)}
            {isAssignable && (
              <Button onClick={() => openPicker(current)} data-testid="category-pick">
                {messages.pickTitle}
              </Button>
            )}
          </>
        ),
      };
    }
    return {
      title: messages.title,
      description: messages.hint,
      actions: canCreate ? (
        <Button onClick={() => openForm(null)} data-testid="category-new">
          <Plus /> {messages.newLabel}
        </Button>
      ) : undefined,
    };
  })();

  const list = (
    <div className="space-y-3">
      <SearchField size="sm" value={query} onChange={setQuery} placeholder={appT("catalog.categorySearch")} data-testid="categories-search" />
      {shown.length === 0 && <EmptyState variant="inline" title={appT("catalog.categoryNoMatch", { query: query.trim() })} />}
      <div className="space-y-2" data-testid="categories-list">
        {shown.map((category) => {
          const fixed = category.id === fixedId;
          const hint = fixed ? messages.uncategorizedHint : category.description || undefined;
          const count = messages.count(itemsOf(category.id).length);
          // En el teléfono el nombre manda: la cuenta baja a la segunda línea y editar y borrar van en el «⋮».
          const rowActions = [
            ...(canEdit ? [{ id: "edit", label: t("common.edit"), icon: <Pencil />, onSelect: () => openForm(category) }] : []),
            ...(canDelete ? [{ id: "remove", label: messages.remove, icon: <Trash2 />, tone: "danger" as const, onSelect: () => setRemoving(category) }] : []),
          ];
          return (
            <ListItem
              key={category.id}
              leading={photoIcon ? <IconTile icon={photoIcon} tone="neutral" size="md" src={category.imageUrl} /> : undefined}
              title={category.name}
              description={compact ? count : hint}
              meta={compact ? undefined : <span className="whitespace-nowrap tabular-nums">{count}</span>}
              onClick={() => setView({ kind: "contents", id: category.id })}
              actions={
                fixed ? null : (
                  <>
                    {renderBadge?.(category)}
                    {compact && rowActions.length > 0 && <RowActionsMenu actions={rowActions} rowLabel={category.name} />}
                    {!compact && canEdit && (
                      <Button variant="ghost" size="icon-sm" aria-label={messages.editAria(category.name)} onClick={() => openForm(category)}>
                        <Pencil />
                      </Button>
                    )}
                    {!compact && canDelete && (
                      <Button variant="destructive" size="icon-sm" aria-label={messages.removeAria(category.name)} onClick={() => setRemoving(category)}>
                        <Trash2 />
                      </Button>
                    )}
                  </>
                )
              }
            />
          );
        })}
      </div>
    </div>
  );

  const form = (
    <form id={FORM_ID} onSubmit={(event) => void submit(event)} noValidate className="space-y-5">
      <Field label={messages.name} required error={errors.name}>
        <Input
          value={draft.name}
          onChange={(event) => {
            setDraft({ ...draft, name: event.target.value });
            setErrors({ ...errors, name: undefined });
          }}
          autoComplete="off"
          aria-invalid={!!errors.name}
          data-testid="category-form-name"
        />
      </Field>
      <Field label={messages.description}>
        <Textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={3} />
      </Field>
      {photoIcon && (
        <CatalogPhotoField
          value={draft.imageUrl}
          onChange={(imageUrl) => {
            setDraft({ ...draft, imageUrl });
            setErrors({ ...errors, imageUrl: undefined });
          }}
          icon={photoIcon}
          hint={appT("catalog.categoryPhotoHint")}
          error={errors.imageUrl}
          testId="category-form-photo"
        />
      )}
      {withVisibility && (
        <label className="flex items-start justify-between gap-4 rounded-lg bg-surface-subtle p-3">
          <span className="flex flex-col gap-0.5">
            <Text as="span" variant="label">
              {messages.publicLabel}
            </Text>
            <Text as="span" variant="muted" className="text-xs">
              {messages.publicHint}
            </Text>
          </span>
          <Switch checked={draft.visibility === "public"} onCheckedChange={(checked) => setDraft({ ...draft, visibility: checked ? "public" : "private" })} />
        </label>
      )}
    </form>
  );

  const body = () => {
    if (view.kind === "form") return form;
    if (!current) return list;
    if (view.kind === "pick") return <CategoryPicker categoryId={current.id} items={items} categoryNameOf={nameOf} selected={picked} onChange={setPicked} label={messages.pickSearch ?? ""} />;
    return <CategoryContents items={itemsOf(current.id)} empty={messages.empty} onOpenItem={onOpenItem} />;
  };

  return (
    <>
      <DrawerShell
        open={open}
        onOpenChange={close}
        size="md"
        compactBack={view.kind === "form" || current ? back : undefined}
        confirmDiscard={isPickDirty}
        // En el teléfono, el foco en el buscador subiría el teclado y taparía la lista.
        onOpenAutoFocus={compact ? focusPanel : undefined}
        title={page.title}
        description={page.description}
        actions={page.actions}
      >
        {body()}
      </DrawerShell>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(next) => !next && setRemoving(null)}
        variant="destructive"
        title={messages.removeTitle(removing?.name ?? "")}
        description={messages.removeHint(removing ? itemsOf(removing.id).length : 0)}
        confirmLabel={messages.remove}
        loading={removingBusy}
        onConfirm={() => {
          if (!removing) return;
          onRemove(removing.id)
            .then(() => {
              toast.success(messages.removed, { description: removing.name });
              setRemoving(null);
            })
            .catch(fail);
        }}
      />
    </>
  );
}
