import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback";
import { useAppT } from "@/app/i18n";
import { CopyReportButton } from "../components/CopyReportButton";

export function NotFoundPage() {
  const t = useAppT();
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 p-6">
      <EmptyState title={t("pages.notFound.title")} description={t("pages.notFound.body")} />
      <Button asChild>
        <Link to="/">{t("pages.goHome")}</Link>
      </Button>
      <CopyReportButton />
    </div>
  );
}
