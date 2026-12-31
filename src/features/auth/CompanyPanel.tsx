import * as React from "react";
import { Loader2 } from "@/icons/glyphs/Loader2";
import { useAppT } from "@/app/i18n";
import { SelectableRow } from "@/components/selection";
import { Heading, Text } from "@/components/typography";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TEAM_ROLE_KEYS } from "@/features/team/types";
import { ThemaIcon } from "@/icons";
import { describeError } from "@/lib/api";
import type { AccountCompany } from "./types";
import { useAuth } from "./useAuth";

/** Quien trabaja en más de una barbería elige a cuál entra; solo al iniciar sesión. */
export function CompanyPanel({ companies }: { companies: readonly AccountCompany[] }) {
  const t = useAppT();
  const { chooseCompany } = useAuth();
  const [chosen, setChosen] = React.useState(companies[0]?.id ?? "");
  const [isEntering, setIsEntering] = React.useState(false);
  const [problem, setProblem] = React.useState<string | null>(null);

  const enter = async () => {
    setIsEntering(true);
    setProblem(null);
    try {
      await chooseCompany(chosen);
    } catch (error) {
      setProblem(describeError(error).description);
      setIsEntering(false);
    }
  };

  return (
    <>
      <Heading level={3} id="login-heading">
        {t("auth.company.title")}
      </Heading>
      <Text tone="secondary" className="mt-1.5">
        {t("auth.company.hint")}
      </Text>
      <div role="radiogroup" aria-labelledby="login-heading" className="mt-6 space-y-1" data-testid="login-companies">
        {companies.map((company) => {
          const roles = company.roles.map((role) => t(TEAM_ROLE_KEYS[role])).join(", ");
          const status = company.status === "active" ? null : t(company.status === "expired" ? "auth.company.expired" : "auth.company.none");
          return (
            <SelectableRow
              key={company.id}
              role="radio"
              size="lg"
              checked={company.id === chosen}
              label={[company.name, roles, status].filter(Boolean).join(". ")}
              onClick={() => setChosen(company.id)}
              leading={
                <Avatar className="size-10 rounded-lg after:rounded-lg">
                  {company.logo && <AvatarImage src={company.logo} alt="" className="object-contain" />}
                  <AvatarFallback className="rounded-lg">{company.name.slice(0, 1)}</AvatarFallback>
                </Avatar>
              }
            >
              <span className="flex flex-wrap items-center gap-2">
                <Text as="span" weight="semibold">
                  {company.name}
                </Text>
                {status && <Badge variant="outline">{status}</Badge>}
              </span>
              <Text as="span" variant="muted">
                {roles}
              </Text>
            </SelectableRow>
          );
        })}
      </div>
      {problem && (
        <Text size="xs" tone="negative" role="alert" className="mt-3">
          {problem}
        </Text>
      )}
      <Button type="button" size="lg" className="mt-6 w-full" disabled={isEntering || !chosen} onClick={() => void enter()} data-testid="login-company-enter">
        {isEntering ? <Loader2 className="animate-spin" /> : <ThemaIcon name="arrowRight" size="sm" tone="inverse" />}
        {t("auth.company.enter")}
      </Button>
    </>
  );
}
