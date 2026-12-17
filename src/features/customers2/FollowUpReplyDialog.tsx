import * as React from "react";
import { CalendarCheck } from "@/icons/glyphs/CalendarCheck";
import { CircleX } from "@/icons/glyphs/CircleX";
import { Clock } from "@/icons/glyphs/Clock";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { MessageCircleOff } from "@/icons/glyphs/MessageCircleOff";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { Chip } from "@/components/ai-interaction";
import { ModalShell } from "@/components/overlays";
import { OptionTile } from "@/components/selection";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CallOutcome } from "./followUpTypes";
import { REPLIES, REPLY_KEYS, withSuggestion } from "./followUpResultsModel";

/** El largo máximo de la nota; el servidor recorta al mismo. */
const NOTE_MAX = 280;

const REPLY_ICON: Readonly<Record<CallOutcome, React.ComponentType<{ className?: string }>>> = {
  booked: CalendarCheck,
  later: Clock,
  notYet: Hourglass,
  declined: CircleX,
  noAnswer: MessageCircleOff,
};

const HINT_KEYS: Readonly<Record<CallOutcome, AppMessageKey>> = {
  booked: "book.reply.hint.booked",
  later: "book.reply.hint.later",
  notYet: "book.reply.hint.notYet",
  declined: "book.reply.hint.declined",
  noAnswer: "book.reply.hint.noAnswer",
};

/** Lo que suele contestarse con cada respuesta: se toca y se suma a la nota. */
const SUGGESTION_KEYS: Readonly<Record<CallOutcome, readonly AppMessageKey[]>> = {
  booked: ["book.reply.s.booked.a", "book.reply.s.booked.b", "book.reply.s.booked.c"],
  later: ["book.reply.s.later.a", "book.reply.s.later.b", "book.reply.s.later.c"],
  notYet: ["book.reply.s.notYet.a", "book.reply.s.notYet.b", "book.reply.s.notYet.c"],
  declined: ["book.reply.s.declined.a", "book.reply.s.declined.b", "book.reply.s.declined.c"],
  noAnswer: ["book.reply.s.noAnswer.a", "book.reply.s.noAnswer.b", "book.reply.s.noAnswer.c"],
};

export interface FollowUpReplyDialogProps {
  /** A quién se le anota: un nombre o cuántos. `null` cierra el modal. */
  target: { name: string } | { count: number } | null;
  /** El título del modal; por defecto «Anotar respuesta». «Anotar llamada» cuando se le llamó. */
  title?: string;
  onClose: () => void;
  onSubmit: (outcome: CallOutcome, note: string) => void;
}

/**
 * Anotar lo que contestó un cliente (o varios marcados) al mensaje: una sola acción en vez de una por respuesta.
 * Se elige la respuesta de la lista —cada una dice qué significa— y, si se quiere, se deja en palabras lo que dijo,
 * con sugerencias según la respuesta elegida.
 */
export function FollowUpReplyDialog({ target, title, onClose, onSubmit }: FollowUpReplyDialogProps) {
  const t = useAppT();
  const [outcome, setOutcome] = React.useState<CallOutcome | null>(null);
  const [note, setNote] = React.useState("");
  const open = target !== null;

  /** Al cerrar se vacía: la próxima vez empieza en blanco. */
  const close = () => {
    setOutcome(null);
    setNote("");
    onClose();
  };
  const submit = () => {
    if (!outcome) return;
    onSubmit(outcome, note.trim());
    close();
  };
  const description = target === null ? undefined : "name" in target ? t("book.reply.forOne", { name: target.name }) : t("book.reply.forMany", { count: target.count });
  const count = target !== null && "count" in target ? target.count : 1;

  return (
    <ModalShell
      open={open}
      onOpenChange={(next) => !next && close()}
      size="md"
      title={title ?? t("book.res.action.reply")}
      description={description}
      actions={
        <>
          <Button variant="outline" onClick={close}>
            {t("book.reply.cancel")}
          </Button>
          <Button onClick={submit} disabled={!outcome} data-testid="follow-up-reply-submit">
            {count > 1 ? `${t("book.reply.submit")} (${count})` : t("book.reply.submit")}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-section" data-testid="follow-up-reply">
        <fieldset className="flex flex-col gap-stack">
          <Text as="legend" variant="label" className="mb-2">
            {t("book.reply.outcomes")}
          </Text>
          <div className="flex flex-col gap-2" role="radiogroup" aria-label={t("book.reply.outcomes")}>
            {REPLIES.map((value) => (
              <OptionTile
                key={value}
                option={{ value, label: t(REPLY_KEYS[value]), description: t(HINT_KEYS[value]), icon: REPLY_ICON[value] }}
                selected={outcome === value}
                onSelect={() => setOutcome(value)}
              />
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <Label htmlFor="follow-up-reply-note">{t("book.reply.note")}</Label>
          <Textarea
            id="follow-up-reply-note"
            value={note}
            maxLength={NOTE_MAX}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t("book.reply.notePlaceholder")}
            className="min-h-20"
          />
          {/* Las sugerencias cambian con la respuesta: sin respuesta elegida no hay qué sugerir. */}
          {outcome && (
            <div className="flex flex-wrap items-center gap-1.5" aria-label={t("book.reply.suggestions")} role="group">
              {SUGGESTION_KEYS[outcome].map((key) => (
                <Chip key={key} size="sm" label={t(key)} onClick={() => setNote((current) => withSuggestion(current, t(key)))} />
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
