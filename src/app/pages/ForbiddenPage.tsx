import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback";
import { useAppT } from "@/app/i18n";

export function ForbiddenPage() {
  const t = useAppT();
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 p-6">
      <EmptyState title={t("pages.forbidden.title")} description={t("pages.forbidden.body")} />
      <Button asChild variant="outline">
        <Link to="/metricas">{t("pages.home")}</Link>
      </Button>
    </div>
  );
}
