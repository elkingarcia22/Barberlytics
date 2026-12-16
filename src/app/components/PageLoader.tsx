import { LoadingRegion, SkeletonPage, type SkeletonPageLayout } from "@/components/feedback";

/**
 * La espera de página completa (rutas perezosas, resolución de sesión): el
 * skeleton de una pantalla —título, cifras y tabla— en vez de un spinner, para
 * que al llegar el contenido ocupe el mismo sitio.
 */
export function PageLoader({ label, layout = "dashboard" }: { label?: string; layout?: SkeletonPageLayout }) {
  return (
    <LoadingRegion label={label} className="w-full">
      <SkeletonPage layout={layout} />
    </LoadingRegion>
  );
}
