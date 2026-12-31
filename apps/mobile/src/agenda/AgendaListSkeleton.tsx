import { LoadingRegion, SkeletonRow } from "~/vaho/feedback";

/** La silueta de una lista mientras llega: el mismo bloque con borde que tendrá después. */
export function AgendaListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <LoadingRegion className="rounded-2xl border border-border/60 bg-card px-card">
      {Array.from({ length: rows }, (_, index) => (
        <SkeletonRow key={index} />
      ))}
    </LoadingRegion>
  );
}
