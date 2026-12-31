import * as React from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { ConfirmDialog } from "@/components/overlays";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility";
import { useSettingsSection } from "@/features/settings/settingsQueries";
import { billingSchema, type BillingSettings } from "@/features/settings/settingsTypes";
import { CreditCard } from "@/icons/glyphs/CreditCard";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toastError } from "@/lib/query";
import { usePlanCards, useStartPlanPayment } from "./plansApi";

type Card = BillingSettings["methods"][number];

/** Las tarjetas con las que se paga el plan: cuál es la principal, borrar las otras y agregar una en la pasarela. */
export function PlanCards() {
  const t = useAppT();
  const navigate = useNavigate();
  const { setDefault, remove } = usePlanCards();
  const cards = useSettingsSection("billing", billingSchema).data?.methods ?? [];
  const start = useStartPlanPayment();
  const [removing, setRemoving] = React.useState<Card | null>(null);
  const nameOf = (card: Card) => t("plan.card.ending", { brand: card.brand, last4: card.last4 });
  const add = () => start.mutate({ kind: "card" }, { onSuccess: (payment) => navigate(`/planes/pago/${payment.id}`), onError: (error) => toastError(error) });
  return (
    <div className="space-y-3">
      <ListItemGroup data-testid="plan-cards">
        {cards.map((card) => (
          <ListItem
            key={card.id}
            leading={<IconTile icon={<CreditCard />} tone="neutral" />}
            title={nameOf(card)}
            meta={card.isDefault ? <Badge variant="neutral">{t("plan.card.main")}</Badge> : undefined}
            actions={
              card.isDefault ? undefined : (
                <>
                  <Button type="button" size="xs" variant="outline" disabled={setDefault.isPending} onClick={() => setDefault.mutate(card.id, { onSuccess: () => toast.success(t("plan.card.mainSaved")), onError: (error) => toastError(error) })}>
                    {t("plan.card.makeMain")}
                  </Button>
                  <Button type="button" size="icon-sm" variant="destructive" aria-label={t("plan.card.removeAria", { card: nameOf(card) })} onClick={() => setRemoving(card)}>
                    <Trash2 />
                  </Button>
                </>
              )
            }
          />
        ))}
      </ListItemGroup>
      <Button type="button" size="sm" variant="outline" onClick={add} disabled={start.isPending} data-testid="plan-card-add">
        <Plus /> {t("plan.card.add")}
      </Button>
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={t("plan.card.removeTitle", { card: removing ? nameOf(removing) : "" })}
        description={t("plan.card.removeHint")}
        confirmLabel={t("action.delete")}
        variant="destructive"
        onConfirm={() => removing && remove.mutate(removing.id, { onError: (error) => toastError(error) })}
      />
    </div>
  );
}
