import { useLocalSearchParams } from "expo-router";

import { CampaignGate } from "~/campaigns/CampaignGate";
import { NewCampaignSheet } from "~/campaigns/NewCampaignSheet";

export default function Screen() {
  const { desde } = useLocalSearchParams<{ desde?: string }>();
  return (
    <CampaignGate>
      <NewCampaignSheet from={desde} />
    </CampaignGate>
  );
}
