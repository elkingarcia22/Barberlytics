import * as React from "react";
import { Eye, Lock } from "lucide-react";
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
  const template = custom ?? defaultTemplateOf(t, sender, reason, play?.action);
  // Quien ya pregunta qué pasó no necesita además la salida de «aún no».
  const context = isPlayReason(reason) && play?.askContext && play.action !== "askWhy" ? t(sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context") : null;
  const fixed = [lineOf(play), context].filter(Boolean).join(" ");
  // Una caja: arriba el texto que se edita; abajo, en la misma caja, lo que va fijo (no se puede tocar).
  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="follow-up-rules-preview">
      <div className="rounded-md border border-input bg-background shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
        <Textarea
          rows={2}
          maxLength={MAX_MESSAGE_LENGTH}
          value={template}
          aria-label={t("book.fu.rulesModal.message.label")}
          onChange={(event) => onMessage(event.target.value)}
          // Vacío no se guarda: vuelve al de siempre.
          onBlur={() => template.trim() === "" && onMessage(null)}
          className="min-h-0 resize-none border-0 bg-transparent text-sm leading-relaxed shadow-none focus-visible:border-0 focus-visible:ring-0 [field-sizing:content]"
          data-testid="follow-up-message-text"
        />
        {fixed && (
          <p className="flex select-none items-start gap-2 px-3 pb-3 text-sm leading-relaxed text-text-muted" title={t("book.fu.rulesModal.message.fixed")} data-testid="follow-up-rules-preview-text">
            <Lock className="mt-1 size-3.5 shrink-0" aria-label={t("book.fu.rulesModal.message.fixed")} />
            <span>{fixed}</span>
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <p className="min-w-0 flex-1 text-xs text-text-muted">{t("book.fu.rulesModal.message.hint")}</p>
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
