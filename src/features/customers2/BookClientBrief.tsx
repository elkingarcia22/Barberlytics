import { useNavigate } from "react-router";
import { ArrowRight, CalendarPlus } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { Button } from "@/components/ui/button";
import { NarrativeCard } from "@/features/narrative/NarrativeCard";
import { InfoCard } from "@/features/team/teamShared";
import { useClientBrief, type BookClientBriefProps } from "./useClientBrief";

export type { BookClientBriefProps };

/** El cliente en tres líneas: las redacta la IA con los hechos del motor y, sin ella, la plantilla. */
export function BookClientNarrative(props: BookClientBriefProps & { title?: string }) {
  const t = useAppT();
  const { facts, fallback } = useClientBrief(props);
  return <NarrativeCard title={props.title ?? t("book.brief.title")} kind="client" facts={facts} fallback={fallback} data-testid="book-brief-text" />;
}

/** Lo que toca hacer con él, decidido por una regla (`nextAction.ts`), con su botón. */
export function BookNextActionCard(props: BookClientBriefProps & { className?: string }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { next, actionTitle, hint } = useClientBrief(props);
  const { item } = props.detail;
  return (
    <InfoCard
      className={props.className}
      title={t("book.next.title")}
      description={t("book.next.description")}
      actions={
        next.cta === "followUp" && next.followUp ? (
          <Button size="sm" variant="outline" onClick={() => navigate(`/clientes/seguimiento?motivo=${next.followUp}`)} data-testid="book-next-cta">
            {t("book.next.goFollowUp")} <ArrowRight />
          </Button>
        ) : next.cta === "book" ? (
          <Button size="sm" variant="outline" onClick={() => navigate(`/calendario?cliente=${item.id}`)} data-testid="book-next-cta">
            <CalendarPlus /> {t("book.next.book")}
          </Button>
        ) : null
      }
    >
      <div data-testid="book-next" data-action={next.id}>
        <p className="text-sm font-semibold text-text-primary">{actionTitle}</p>
        <p className="mt-1 text-sm text-text-secondary">{hint}</p>
      </div>
    </InfoCard>
  );
}

/**
 * Lo primero de la ficha de «Clientes 2»: el cliente en tres líneas y lo que toca hacer con él. Las líneas las redacta
 * la IA con los hechos del motor —nunca con su nombre ni su contacto— y, sin ella, las escribe la plantilla; la acción
 * la decide una regla (`nextAction.ts`), con su botón.
 */
export function BookClientBrief(props: BookClientBriefProps) {
  return (
    <div className="flex min-w-0 flex-col gap-stack" data-testid="book-brief">
      <BookClientNarrative {...props} />
      <BookNextActionCard {...props} />
    </div>
  );
}
