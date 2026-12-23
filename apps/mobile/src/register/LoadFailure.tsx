import { describeError } from "@/lib/api/errors";
import { EmptyState } from "~/vaho/feedback";
import { Button } from "~/vaho/primitives";

export function LoadFailure({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { title, description } = describeError(error);
  return (
    <EmptyState
      icon="warning"
      title={title}
      description={description}
      action={
        <Button variant="outline" onPress={onRetry}>
          Intentar de nuevo
        </Button>
      }
    />
  );
}
