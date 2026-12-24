import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { FormDrawer } from "@/components/blocks";
import { Field } from "@/components/forms";
import { ThemaTabs } from "@/components/navigation";
import { Input } from "@/components/ui/input";
import { useBulkTags, useTagCatalog } from "./loyalty";

/** Poner o quitar una etiqueta a los clientes marcados, de una vez. */
export function CustomerTagDialog({ ids, onClose, onDone }: { ids: readonly string[]; onClose: () => void; /** Se guardó; cancelar no lo llama. */ onDone?: () => void }) {
  const t = useAppT();
  const bulk = useBulkTags();
  const catalog = useTagCatalog();
  const [mode, setMode] = React.useState<"add" | "remove">("add");
  const [tag, setTag] = React.useState("");
  const listId = React.useId();
  const submit = () => {
    const value = tag.trim().toLowerCase();
    if (!value) return;
    bulk.mutate(mode === "add" ? { ids, add: [value] } : { ids, remove: [value] }, {
      onSuccess: (result) => {
        toast.success(t(mode === "add" ? "customers.tags.bulkAdded" : "customers.tags.bulkRemoved", { tag: value, count: result.updated }));
        onDone?.();
        onClose();
      },
      onError: (error) => toast.error(describeError(error).description),
    });
  };
  return (
    <FormDrawer
      as="modal"
      open
      onClose={onClose}
      title={t("customers.tags.bulkTitle", { count: ids.length })}
      description={t("customers.tags.bulkHint")}
      submitLabel={t(mode === "add" ? "customers.tags.bulkAdd" : "customers.tags.bulkRemove")}
      disabled={!tag.trim()}
      pending={bulk.isPending}
      onSubmit={submit}
      testId="customer-tag-bulk"
      submitTestId="customer-tag-bulk-save"
    >
      <ThemaTabs
        className="mb-0"
        fitContent
        tabs={[
          { id: "add", label: t("customers.tags.bulkAdd") },
          { id: "remove", label: t("customers.tags.bulkRemove") },
        ]}
        activeTabId={mode}
        onTabChange={(id) => setMode(id as "add" | "remove")}
      />
      <Field label={t("customers.tags.title")}>
        <Input value={tag} onChange={(event) => setTag(event.target.value)} list={listId} placeholder={t("customers.tags.placeholder")} maxLength={24} autoFocus data-testid="customer-tag-bulk-input" />
      </Field>
      <datalist id={listId}>
        {(catalog.data?.items ?? []).map((item) => (
          <option key={item.name} value={item.name} />
        ))}
      </datalist>
    </FormDrawer>
  );
}
