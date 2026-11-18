import * as React from "react";
import { Clock, FlaskConical, PenLine, Users } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { RadioCardGroup, SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { FollowUpRulesInput } from "./followUpTypes";
import { useSaveFollowUpRules } from "./queries";

const WAIT_DAYS = [14, 30, 45] as const;
const ATTEMPTS = [1, 2, 3] as const;

function SwitchRow({ id, label, hint, checked, onChange }: { id: string; label: string; hint: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-sm font-medium text-text-primary">
          {label}
        </Label>
        <p className="text-xs text-text-muted">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

/**
 * Las reglas del seguimiento: quién firma, quién entra, cada cuánto y si se aparta a algunos para medir.
 * Las cambia el dueño o el administrador; aplican a la próxima tanda. Vive aquí mientras Clientes 2 está en
 * prueba; cuando reemplace a Clientes pasa a Configuración (docs/CLIENTES_REDISENO.md §1).
 */
export function FollowUpRulesDrawer({ open, onOpenChange, rules }: { open: boolean; onOpenChange: (open: boolean) => void; rules: FollowUpRulesInput }) {
  const t = useAppT();
  const save = useSaveFollowUpRules();
  // Se monta al abrir (ver la pantalla): arranca siempre de las reglas guardadas.
  const [draft, setDraft] = React.useState(rules);
  const set = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const submit = () =>
    save.mutate(draft, {
      onSuccess: () => {
        toast.success(t("book.fu.rules.saved"));
        onOpenChange(false);
      },
      onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
    });

  return (
    <DrawerShell
      open={open}
      onOpenChange={onOpenChange}
      title={t("book.fu.rules.title")}
      description={t("book.fu.rules.description")}
      actions={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={submit} disabled={save.isPending} data-testid="follow-up-rules-save">
            {t("book.fu.rules.save")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-stack">
        <DrawerSection icon={PenLine} tone="brand" title={t("book.fu.rules.sender")} hint={t("book.fu.rules.sender.barberHint")}>
          <RadioCardGroup
            columns={1}
            value={draft.sender}
            onChange={(value) => set("sender", value === "shop" ? "shop" : "barber")}
            options={[
              { value: "barber", label: t("book.fu.rules.sender.barber"), description: t("book.fu.rules.sender.barberHint") },
              { value: "shop", label: t("book.fu.rules.sender.shop"), description: t("book.fu.rules.sender.shopHint") },
            ]}
          />
        </DrawerSection>
        <DrawerSection icon={Users} tone="positive" title={t("book.fu.rules.who")} hint={t("book.fu.rules.includeSlippingHint")}>
          <div className="flex flex-col gap-4">
            <SwitchRow id="fu-slipping" label={t("book.fu.rules.includeSlipping")} hint={t("book.fu.rules.includeSlippingHint")} checked={draft.includeSlipping} onChange={(value) => set("includeSlipping", value)} />
            <SwitchRow id="fu-lost" label={t("book.fu.rules.includeLost")} hint={t("book.fu.rules.includeLostHint")} checked={draft.includeLost} onChange={(value) => set("includeLost", value)} />
            <SwitchRow id="fu-unreliable" label={t("book.fu.rules.includeUnreliable")} hint={t("book.fu.rules.includeUnreliableHint")} checked={draft.includeUnreliable} onChange={(value) => set("includeUnreliable", value)} />
            <SwitchRow id="fu-birthday" label={t("book.fu.rules.includeBirthday")} hint={t("book.fu.rules.includeBirthdayHint")} checked={draft.includeBirthday} onChange={(value) => set("includeBirthday", value)} />
          </div>
        </DrawerSection>
        <DrawerSection icon={Clock} tone="warning" title={t("book.fu.rules.timing")} hint={t("book.fu.rules.waitDays")}>
          <div className="flex flex-col gap-4">
            <SegmentedControl label={t("book.fu.rules.waitDays")} size="sm" value={String(draft.waitDays)} onChange={(value) => set("waitDays", Number(value) as FollowUpRulesInput["waitDays"])} options={WAIT_DAYS.map((days) => ({ value: String(days), label: t("book.fu.rules.waitOption", { count: days }) }))} />
            <SegmentedControl label={t("book.fu.rules.attempts")} size="sm" value={String(draft.attemptsBeforeCall)} onChange={(value) => set("attemptsBeforeCall", Number(value) as FollowUpRulesInput["attemptsBeforeCall"])} options={ATTEMPTS.map((count) => ({ value: String(count), label: String(count) }))} />
          </div>
        </DrawerSection>
        <DrawerSection icon={FlaskConical} tone="ai" title={t("book.fu.rules.measure")} hint={t("book.fu.rules.holdoutHint")}>
          <SwitchRow id="fu-holdout" label={t("book.fu.rules.holdout")} hint={t("book.fu.rules.holdoutHint")} checked={draft.holdout} onChange={(value) => set("holdout", value)} />
        </DrawerSection>
      </div>
    </DrawerShell>
  );
}
