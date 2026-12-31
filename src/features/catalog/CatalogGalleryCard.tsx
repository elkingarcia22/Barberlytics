import * as React from "react";
import { useAppT } from "@/app/i18n";
import { InfoCard } from "@/components/layout";
import { GalleryViewer } from "@/features/booking/flow/GalleryViewer";

/** Las fotos de una ficha del catálogo. Tocar una la abre a pantalla completa. */
export function CatalogGalleryCard({ photos, name }: { photos: readonly string[]; name: string }) {
  const t = useAppT();
  const [open, setOpen] = React.useState<number | null>(null);
  if (photos.length === 0) return null;
  return (
    <InfoCard title={t("catalog.gallery.title")}>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5" data-testid="catalog-gallery">
        {photos.map((src, index) => (
          <li key={`${index}-${src.slice(-24)}`}>
            <button
              type="button"
              onClick={() => setOpen(index)}
              aria-label={t("booking.barber.openPhoto", { current: index + 1, total: photos.length })}
              className="block aspect-square w-full cursor-zoom-in overflow-hidden rounded-lg border border-border transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <img src={src} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <GalleryViewer photos={photos} index={open} title={name} onClose={() => setOpen(null)} />
    </InfoCard>
  );
}
