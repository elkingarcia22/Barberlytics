import { describeError } from "@/lib/api/errors";
import { EmptyState } from "~/vaho/feedback";
import { Button } from "~/vaho/primitives";

/** No llegaron los datos y no hay nada guardado que enseñar. */
export function AgendaError({ error, onRetry }: { error: unknown; onRetry: () => unknown }) {
  const { title, description } = describeError(error);
  return (
    <EmptyState
      icon="warning"
      title={title}
      description={description}
      action={
        <Button variant="outline" onPress={() => void onRetry()}>
          Intentar de nuevo
        </Button>
      }
    />
  );
}
