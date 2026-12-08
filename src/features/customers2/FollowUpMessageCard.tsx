import * as React from "react";
import { Eye, MessageCircle, RotateCcw, Store, UserRound } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { Chip } from "@/components/ai-interaction";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { IconTile } from "@/components/utility/IconTile";
import { MAX_MESSAGE_LENGTH, baseSenderOf, isPlayReason, playOf, type FollowUpReason, type MessageField } from "@/features/customers/engine";
import { baseMessageOf, defaultTemplateOf, milestoneLabel, tidyText, type MessageValues } from "./followUpModel";
import type { FollowUpRulesInput } from "./followUpTypes";
import { usePlayLine } from "./useFollowUpGift";

/** Los campos que tienen sentido en cada mensaje: los de siempre y, en algunos momentos, el suyo. */
function fieldsOf(reason: FollowUpReason): MessageField[] {
  const base: MessageField[] = ["nombre", "barbero", "barberia"];
  if (isPlayReason(reason)) return [...base, "dia"];
  if (reason === "anniversary") return [...base, "tiempo"];
  if (reason === "visitMilestone") return [...base, "visitas"];
  if (reason === "expiring") return [...base, "que", "fecha"];
  return base;
}

const FIELD_KEYS = { nombre: "book.fu.rulesModal.field.nombre", barbero: "book.fu.rulesModal.field.barbero", barberia: "book.fu.rulesModal.field.barberia", dia: "book.fu.rulesModal.field.dia", tiempo: "book.fu.rulesModal.field.tiempo", visitas: "book.fu.rulesModal.field.visitas", que: "book.fu.rulesModal.field.que", fecha: "book.fu.rulesModal.field.fecha" } as const;

/**
 * El mensaje del motivo: el texto se escribe ahí mismo, en la burbuja, con sus campos ({nombre}, {barbero}…) y, en
 * gris, lo que se suma solo (el descuento, el regalo, la salida de «aún no»). Debajo, cómo se lee con un cliente de
 * ejemplo. «Usar el de siempre» lo devuelve al de fábrica.
 */
export function FollowUpMessageCard({ rules, reason, onMessage }: { rules: FollowUpRulesInput; reason: FollowUpReason; onMessage: (message: string | null) => void }) {
  const t = useAppT();
  const lineOf = usePlayLine();
  const areaRef = React.useRef<HTMLTextAreaElement>(null);
  const play = playOf(rules, reason);
  const sender = baseSenderOf(rules, reason);
  const sample: MessageValues = { name: t("book.fu.rulesPage.sample.name"), barber: t("book.fu.rulesPage.sample.barber"), shop: t("book.fu.rulesPage.sample.shop"), day: t("book.fu.rulesPage.sample.day"), time: milestoneLabel(t, rules.anniversary.milestones[0] ?? 12), count: rules.visitMilestone.milestones[0] ?? 10, what: t("book.fu.rulesPage.sample.expiring"), date: t("book.fu.rulesPage.sample.date") };
  const custom = play?.message ?? null;
  const template = custom ?? defaultTemplateOf(t, sender, reason);
  const context = isPlayReason(reason) && play?.askContext ? t(sender === "shop" ? "book.fu.play.line.contextShop" : "book.fu.play.line.context") : null;
  const text = tidyText([baseMessageOf(t, custom, sender, reason, sample), lineOf(play), context].filter(Boolean).join(" "));
  const signer = sender === "shop" ? t("book.fu.rulesModal.signerShop") : t("book.fu.rulesModal.signerBarber", { name: sample.barber });

  /** Pone el campo donde está el cursor (o al final). */
  const insert = (field: MessageField) => {
    const area = areaRef.current;
    const token = `{${field}}`;
    const start = area?.selectionStart ?? template.length;
    const end = area?.selectionEnd ?? template.length;
    onMessage(`${template.slice(0, start)}${token}${template.slice(end)}`.slice(0, MAX_MESSAGE_LENGTH));
    requestAnimationFrame(() => {
      area?.focus();
      area?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  // Lo que se suma solo detrás del texto: el descuento o el regalo y, en los de ritmo, la salida de «aún no».
  const tail = [lineOf(play), context].filter(Boolean).join(" ");

  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="follow-up-rules-preview">
      {/* Un chat: quién escribe arriba y, en la burbuja, el texto que se edita ahí mismo. */}
      <div className="flex flex-col gap-3 rounded-2xl bg-surface-muted p-4">
        <div className="flex items-center gap-2">
          <IconTile icon={sender === "shop" ? <Store /> : <UserRound />} tone="primary" size="sm" shape="circle" />
          <span className="text-sm font-medium text-text-primary">{signer}</span>
          <MessageCircle className="ml-auto size-4 text-text-muted" aria-hidden />
        </div>
        <div className="max-w-prose rounded-2xl rounded-tl-sm bg-surface px-4 py-3 shadow-card transition-shadow focus-within:ring-2 focus-within:ring-ring">
          <Textarea
            ref={areaRef}
            rows={2}
            maxLength={MAX_MESSAGE_LENGTH}
            value={template}
            aria-label={t("book.fu.rulesModal.message.label")}
            onChange={(event) => onMessage(event.target.value)}
            // Vacío no se guarda: vuelve al de siempre.
            onBlur={() => template.trim() === "" && onMessage(null)}
            className="min-h-0 resize-none border-0 bg-transparent p-0 text-sm leading-relaxed text-text-primary shadow-none focus-visible:ring-0 [field-sizing:content]"
            data-testid="follow-up-message-text"
          />
          {tail && <p className="mt-1 text-sm leading-relaxed text-text-muted">{tail}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-text-muted">{t("book.fu.rulesModal.message.fields")}</span>
        {fieldsOf(reason).map((field) => (
          <Chip key={field} size="sm" label={t(FIELD_KEYS[field])} onClick={() => insert(field)} />
        ))}
        {custom !== null && (
          <Button type="button" size="sm" variant="ghost" className="ml-auto" onClick={() => onMessage(null)} data-testid="follow-up-message-reset">
            <RotateCcw /> {t("book.fu.rulesModal.message.reset")}
          </Button>
        )}
      </div>
      <p className="text-xs text-text-muted">
        <span className="font-medium text-text-secondary">{t("book.fu.rulesModal.message.sample")} </span>
        <span data-testid="follow-up-rules-preview-text">{text}</span>
      </p>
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
