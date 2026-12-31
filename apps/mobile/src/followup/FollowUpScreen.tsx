import * as React from "react";
import { View } from "react-native";

import { FollowUpScopeContext, useFollowUpsOnFocus, type CaseScope } from "~/data/followUps";
import { t } from "~/i18n";
import { ModuleScreen, ThemaTabs } from "~/vaho/navigation";

import { QueueList } from "./QueueList";
import { ResultsList } from "./ResultsList";
import { useFollowUpAccess } from "./useFollowUpAccess";

interface FollowUpScreenProps {
  /** Qué casos: los de recuperar (Seguimiento, por defecto) o los de los momentos (Fidelización). */
  scope?: CaseScope;
  title?: string;
  /** Lo del módulo que la contiene, sobre «Por hacer» y «Resultados». */
  above?: React.ReactNode;
}

/** Seguimiento: a quién hay que llamar, agendar o escribirle, y qué pasó con los que ya se contactaron. */
export function FollowUpScreen({ scope = "recovery", title = t("book.fu.title"), above }: FollowUpScreenProps) {
  return (
    <FollowUpScopeContext.Provider value={scope}>
      <FollowUpHome title={title} above={above} />
    </FollowUpScopeContext.Provider>
  );
}

function FollowUpHome({ title, above }: { title: string; above: React.ReactNode }) {
  const { forbidden } = useFollowUpAccess();
  if (forbidden) return <ModuleScreen title={title} forbidden={forbidden} />;
  return <FollowUpViews title={title} above={above} />;
}

function FollowUpViews({ title, above }: { title: string; above: React.ReactNode }) {
  const [tab, setTab] = React.useState("hacer");
  useFollowUpsOnFocus();
  const tabs = (
    <View className="gap-4 px-page pt-2">
      {above}
      <ThemaTabs
        aria-label={title}
        activeTabId={tab}
        onTabChange={setTab}
        tabs={[
          { id: "hacer", label: t("book.fu.tab.today") },
          { id: "resultados", label: t("book.fu.tab.results") },
        ]}
      />
    </View>
  );
  return tab === "hacer" ? <QueueList tabs={tabs} title={title} /> : <ResultsList tabs={tabs} title={title} />;
}
