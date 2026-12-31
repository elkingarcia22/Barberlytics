import * as React from "react";
import { Camera } from "@/icons/glyphs/Camera";
import { X } from "@/icons/glyphs/X";
import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { prepareReferencePhoto } from "@/features/booking/flow/referencePhoto";

/** Cuántas fotos caben además de la principal: las mismas que admite el servidor. */
export const MAX_GALLERY_PHOTOS = 5;

export interface CatalogGalleryFieldProps {
  value: readonly string[];
  onChange: (value: string[]) => void;
  error?: string;
  /** Dónde se ven; sin él, «en la ficha del producto». */
  hint?: string;
  testId?: string;
}

/** Las demás fotos de una ficha del catálogo: se agregan varias de una vez y cada una se quita sola. */
export function CatalogGalleryField({ value, onChange, error, hint, testId }: CatalogGalleryFieldProps) {
  const t = useAppT();
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [reading, setReading] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const free = MAX_GALLERY_PHOTOS - value.length;

  const add = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    setReading(true);
    const results = await Promise.allSettled(files.slice(0, free).map(prepareReferencePhoto));
    const photos = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
    setReading(false);
    if (photos.length < results.length) setNotice(t("catalog.gallery.failed"));
    else setNotice(files.length > free ? t("catalog.gallery.full", { max: MAX_GALLERY_PHOTOS }) : null);
    if (photos.length > 0) onChange([...value, ...photos]);
  };

  const remove = (index: number) => {
    setNotice(null);
    onChange(value.filter((_, position) => position !== index));
  };

  return (
    <Field label={t("catalog.gallery.label", { count: value.length, max: MAX_GALLERY_PHOTOS })} description={hint ?? t("catalog.gallery.hint")} error={notice ?? error}>
      <div className="space-y-3" data-testid={testId}>
        {value.length > 0 && (
          <ul className="grid grid-cols-5 gap-2">
            {value.map((src, index) => (
              <li key={`${index}-${src.slice(-24)}`} className="relative aspect-square overflow-hidden rounded-lg border border-border">
                <img src={src} alt="" className="size-full object-cover" />
                <button
                  type="button"
                  aria-label={t("catalog.gallery.remove", { current: index + 1 })}
                  onClick={() => remove(index)}
                  className="tap-target absolute right-1 top-1 inline-flex size-6 items-center justify-center rounded-full bg-foreground/70 text-background transition-colors hover:bg-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {free > 0 && (
          <Button type="button" variant="outline" size="sm" disabled={reading} onClick={() => fileRef.current?.click()}>
            <Camera /> {t("catalog.gallery.add")}
          </Button>
        )}
        <input ref={fileRef} type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" tabIndex={-1} onChange={(event) => void add(event)} aria-label={t("catalog.gallery.add")} />
      </div>
    </Field>
  );
}
