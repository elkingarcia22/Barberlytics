import * as React from "react";
import { Eye, MessageCircle, Pencil, RotateCcw, Store, UserRound } from "lucide-react";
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
 * El mensaje del motivo, a la vista: como le llega a un cliente de ejemplo, con quién lo firma, lo que lleva (el
 * descuento, el regalo) y, en los de ritmo, la salida de «aún no». «Editar texto» deja escribir el suyo con sus campos
 * ({nombre}, {barbero}…), que se cambian por los de cada cliente; «Usar el de siempre» lo devuelve al de fábrica.
 */
export function FollowUpMessageCard({ rules, reason, onMessage }: { rules: FollowUpRulesInput; reason: FollowUpReason; onMessage: (message: string | null) => void }) {
  const t = useAppT();
  const lineOf = usePlayLine();
  const [editing, setEditing] = React.useState(false);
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

  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="follow-up-rules-preview">
      {/* Un chat: quién escribe arriba y la burbuja del mensaje. */}
      <div className="flex flex-col gap-3 rounded-2xl bg-surface-muted p-4">
        <div className="flex items-center gap-2">
          <IconTile icon={sender === "shop" ? <Store /> : <UserRound />} tone="primary" size="sm" shape="circle" />
          <span className="text-sm font-medium text-text-primary">{signer}</span>
          <MessageCircle className="ml-auto size-4 text-text-muted" aria-hidden />
        </div>
        <p className="max-w-prose rounded-2xl rounded-tl-sm bg-surface px-4 py-3 text-sm leading-relaxed text-text-primary shadow-card" data-testid="follow-up-rules-preview-text">
          {text}
        </p>
      </div>

      {editing ? (
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-text-primary">
            {t("book.fu.rulesModal.message.label")}
            <Textarea ref={areaRef} rows={3} maxLength={MAX_MESSAGE_LENGTH} value={template} onChange={(event) => onMessage(event.target.value)} data-testid="follow-up-message-text" />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-text-muted">{t("book.fu.rulesModal.message.fields")}</span>
            {fieldsOf(reason).map((field) => (
              <Chip key={field} size="sm" label={t(FIELD_KEYS[field])} onClick={() => insert(field)} />
            ))}
          </div>
          <p className="text-xs text-text-muted">{t("book.fu.rulesModal.message.offerNote")}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                // Vacío no se guarda: vuelve al de siempre.
                if (template.trim() === "") onMessage(null);
                setEditing(false);
              }}
            >
              {t("book.fu.rulesModal.message.done")}
            </Button>
            {custom !== null && (
              <Button type="button" size="sm" variant="ghost" onClick={() => onMessage(null)} data-testid="follow-up-message-reset">
                <RotateCcw /> {t("book.fu.rulesModal.message.reset")}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="sm" variant="outline" onClick={() => setEditing(true)} data-testid="follow-up-message-edit">
            <Pencil /> {t("book.fu.rulesModal.message.edit")}
          </Button>
          <span className="text-xs text-text-muted">{custom !== null ? t("book.fu.rulesModal.message.custom") : t("book.fu.rulesModal.message.default")}</span>
        </div>
      )}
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
