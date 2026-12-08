import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { OUTCOME_KEYS, pauseUntil } from "./followUpModel";
import { REPLY_KEYS } from "./followUpResultsModel";
import type { CallOutcome } from "./followUpTypes";
import { useDiscardFollowUp, useLogContact, usePauseFollowUp } from "./queries";

/** A quién se le hace algo: basta con su id y su nombre (para el aviso). */
export interface FollowUpTarget {
  clientId: string;
  name: string;
}

export interface FollowUpActions {
  pause: (targets: readonly FollowUpTarget[], days: number) => void;
  resume: (targets: readonly FollowUpTarget[]) => void;
  discard: (targets: readonly FollowUpTarget[]) => void;
  reopen: (target: FollowUpTarget) => void;
  /** Cómo fue la llamada (`call`) o qué respondió al mensaje (`whatsapp`). */
  /** `note`: lo que contestó, en palabras de quien lo anota. Se guarda igual en cada uno. */
  log: (targets: readonly FollowUpTarget[], outcome: CallOutcome, channel: "call" | "whatsapp", note?: string) => void;
  busy: boolean;
}

const LONG_DATE: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };

/**
 * Lo que se le hace a un caso desde «Por hacer», «Resultados» o su panel, para uno o para varios: siempre con
 * el mismo aviso, y descartar con «Deshacer». Cada acción va al servidor una vez por cliente.
 */
export function useFollowUpActions(onDone?: () => void): FollowUpActions {
  const t = useAppT();
  const { formatDate } = useLocale();
  const pauseMutation = usePauseFollowUp();
  const discardMutation = useDiscardFollowUp();
  const logMutation = useLogContact();

  const fail = (error: unknown) => toast.error(describeError(error).title, { description: describeError(error).description });
  const who = (targets: readonly FollowUpTarget[]) => (targets.length === 1 ? targets[0].name : `${targets.length} ${t("customers.noun")}`);
  /** Lanza una por cliente; avisa una vez, al terminar todas, o con el primer error. */
  const each = async (targets: readonly FollowUpTarget[], run: (target: FollowUpTarget) => Promise<unknown>, success: () => void) => {
    try {
      await Promise.all(targets.map(run));
      success();
      onDone?.();
    } catch (error) {
      fail(error);
    }
  };

  return {
    busy: pauseMutation.isPending || discardMutation.isPending || logMutation.isPending,
    pause: (targets, days) => {
      const until = pauseUntil(days);
      void each(
        targets,
        (target) => pauseMutation.mutateAsync({ clientId: target.clientId, pausedUntil: until }),
        () => toast.success(t("book.fu.pause.done"), { description: t("book.fu.pause.doneHint", { name: who(targets), date: formatDate(new Date(until), LONG_DATE) }) }),
      );
    },
    resume: (targets) => void each(targets, (target) => pauseMutation.mutateAsync({ clientId: target.clientId, pausedUntil: null }), () => toast.success(t("book.fu.pause.resumed"), { description: who(targets) })),
    discard: (targets) =>
      void each(
        targets,
        (target) => discardMutation.mutateAsync({ clientId: target.clientId, discarded: true }),
        () =>
          toast.success(t("book.fu.discard.done"), {
            description: t("book.fu.discard.doneHint", { name: who(targets) }),
            action: { label: t("book.fu.discard.undo"), onClick: () => void each(targets, (target) => discardMutation.mutateAsync({ clientId: target.clientId, discarded: false }), () => toast.success(t("book.case.reopened"))) },
          }),
      ),
    reopen: (target) => void each([target], () => discardMutation.mutateAsync({ clientId: target.clientId, discarded: false }), () => toast.success(t("book.case.reopened"), { description: target.name })),
    log: (targets, outcome, channel, note) =>
      void each(
        targets,
        (target) => logMutation.mutateAsync({ clientId: target.clientId, outcome, channel, note }),
        () => toast.success(t(channel === "call" ? "book.fu.call.done" : "book.fu.reply.done"), { description: `${who(targets)} · ${t(channel === "call" ? OUTCOME_KEYS[outcome] : REPLY_KEYS[outcome])}` }),
      ),
  };
}
