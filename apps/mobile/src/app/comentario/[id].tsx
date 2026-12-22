import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { EmptyState } from "~/vaho/feedback";
import { dropFeedback, FeedbackDialog, readFeedback } from "~/vaho/feedback-loop";

/** La hoja de comentarios: la abre `useFeedbackEntry()`, que ya dejó la captura tomada. */
export default function FeedbackRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [request] = React.useState(() => readFeedback(id));
  React.useEffect(() => () => dropFeedback(id), [id]);
  if (!request) return <EmptyState icon="feedback" title="Este comentario ya se cerró" description="Vuelve y toca «Contar algo» para empezar otro." />;
  return <FeedbackDialog {...request} />;
}
