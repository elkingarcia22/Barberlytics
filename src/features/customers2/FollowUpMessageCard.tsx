import * as React from "react";
import { Eye } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MAX_MESSAGE_LENGTH, baseSenderOf, isPlayReason, playOf, type FollowUpReason } from "@/features/customers/engine";
import { defaultTemplateOf } from "./followUpModel";
import type { FollowUpRulesInput } from "./followUpTypes";
import { usePlayLine } from "./useFollowUpGift";

/**
 * El mensaje del motivo, simple: un cuadro con el texto de siempre que se edita como se quiera. Los campos entre llaves
 * ({nombre}, {barbero}…) se cambian por los de cada cliente. Debajo, en una línea, lo que se suma solo al final (el
 * descuento, el regalo, la salida de «aún no») y, si se cambió, volver al de siempre.
 */
export function FollowUpMessageCard({ rules, reason, onMessage }: { rules: FollowUpRulesInput; reason: FollowUpReason; onMessage: (message: string | null) => void }) {
  const t = useAppT();
  const lineOf = usePlayLine();
  const play = playOf(rules, reason);
  const sender = baseSenderOf(rules, reason);
  const custom = play?.message ?? null;
  const template = custom ?? defaultTemplateOf(t, sender, reason);
  const context = isPlayReason(reason) && play?.askContext ? t(sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context") : null;
  const tail = [lineOf(play), context].filter(Boolean).join(" ");
  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="follow-up-rules-preview">
      <Textarea
        rows={3}
        maxLength={MAX_MESSAGE_LENGTH}
        value={template}
        aria-label={t("book.fu.rulesModal.message.label")}
        onChange={(event) => onMessage(event.target.value)}
        // Vacío no se guarda: vuelve al de siempre.
        onBlur={() => template.trim() === "" && onMessage(null)}
        className="resize-none text-sm leading-relaxed [field-sizing:content]"
        data-testid="follow-up-message-text"
      />
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        {tail ? (
          <p className="min-w-0 flex-1 text-xs text-text-muted" data-testid="follow-up-rules-preview-text">
            {t("book.fu.rulesModal.message.tail", { tail })}
          </p>
        ) : (
          <span />
        )}
        {custom !== null && (
          <Button type="button" size="sm" variant="link" className="h-auto px-0 text-xs" onClick={() => onMessage(null)} data-testid="follow-up-message-reset">
            {t("book.fu.rulesModal.message.reset")}
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * Dónde se ve el mensaje: si el motivo solo manda el mensaje (o pregunta qué pasó), a la vista, porque es lo único que
 * lleva; si lleva algo más (un descuento, un regalo, saldo), un botón que lo abre en un panel lateral para verlo y
 * editarlo sin alargar la página.
 */
export function FollowUpMessageSection({ rules, reason, onMessage }: { rules: FollowUpRulesInput; reason: FollowUpReason; onMessage: (message: string | null) => void }) {
  const t = useAppT();
  const [open, setOpen] = React.useState(false);
  const action = playOf(rules, reason)?.action;
  const messageOnly = action === "reminder" || action === "askWhy";
  if (messageOnly) return <FollowUpMessageCard rules={rules} reason={reason} onMessage={onMessage} />;
  return (
    <>
      <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setOpen(true)} data-testid="follow-up-message-open">
        <Eye /> {t("book.fu.rulesModal.message.open")}
      </Button>
      <DrawerShell open={open} onOpenChange={setOpen} title={t("book.fu.rulesModal.message.title")} description={t("book.fu.rulesPage.previewHint")}>
        <FollowUpMessageCard rules={rules} reason={reason} onMessage={onMessage} />
      </DrawerShell>
    </>
  );
}
