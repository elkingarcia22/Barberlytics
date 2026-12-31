import * as React from "react";
import { View } from "react-native";

import { countByResult, PERSON_KEYS, PERSON_RESULTS, personResultOf, type PersonResult } from "@/features/marketing/campaignsModel";
import type { CampaignRecipient } from "@/features/marketing/campaignTypes";
import { openCustomer } from "~/customers/customerRoutes";
import { moneyText } from "~/customers/customerText";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import { FilterTiles } from "~/vaho/filters";
import { ListSection, NavRow } from "~/vaho/lists";
import { Button } from "~/vaho/primitives";

import { personText, PERSON_VOCABULARY } from "./campaignText";

const PAGE_SIZE = 20;

/** Cada persona con lo que pasó, los mejores resultados arriba. Tocarla abre su ficha. */
export function CampaignPeople({ people, result, onResult }: { people: readonly CampaignRecipient[]; result: PersonResult | "all"; onResult: (result: PersonResult | "all") => void }) {
  const { access } = useSession();
  const [shown, setShown] = React.useState(PAGE_SIZE);
  const counts = countByResult(people);
  const visible = people
    .map((person) => ({ person, outcome: personResultOf(person) }))
    .filter(({ outcome }) => result === "all" || outcome === result)
    .sort((a, b) => PERSON_RESULTS.indexOf(a.outcome) - PERSON_RESULTS.indexOf(b.outcome));
  return (
    <>
      <View className="-mx-page">
        <FilterTiles
          label={t("campaigns.people.filter")}
          value={result}
          onValueChange={(next) => {
            onResult(next);
            setShown(PAGE_SIZE);
          }}
          items={[{ value: "all" as const, label: t("campaigns.people.all"), count: people.length }, ...PERSON_RESULTS.filter((id) => counts.has(id)).map((id) => ({ value: id, label: t(PERSON_KEYS[id]), count: counts.get(id) }))]}
        />
      </View>
      <ListSection records>
        {visible.slice(0, shown).map(({ person, outcome }) => (
          <NavRow
            key={person.clientId}
            leading={<Avatar name={person.name} src={person.avatarUrl} />}
            title={person.name}
            description={[personText(person), person.revenue > 0 ? moneyText(person.revenue) : null].filter(Boolean).join(" · ")}
            badge={<StatusBadge status={outcome} vocabulary={PERSON_VOCABULARY} />}
            onPress={() => openCustomer(access, person.clientId)}
          />
        ))}
      </ListSection>
      {shown < visible.length ? (
        <Button variant="outline" onPress={() => setShown((count) => count + PAGE_SIZE)}>
          {`Ver ${Math.min(PAGE_SIZE, visible.length - shown)} más`}
        </Button>
      ) : null}
    </>
  );
}
