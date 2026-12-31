import * as React from "react";
import { Camera } from "@/icons/glyphs/Camera";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { ImageCropDialog } from "@/components/upload";
import { Button } from "@/components/ui/button";
import { CustomerAvatar } from "./customersShared";

export interface CustomerPhotoFieldProps {
  /** Su nombre: sin foto se ven sus iniciales, como en la lista. */
  name: string;
  value: string | null;
  onChange: (value: string | null) => void;
  error?: string;
}

/** Se ve en círculos de hasta 64 px: con esto queda nítida y pesa poco. */
const PHOTO_OUTPUT = { maxSize: 400, maxBytes: 300_000, type: "image/jpeg" } as const;

const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** La foto del cliente: cómo se verá, subirla con recorte redondo y quitarla. */
export function CustomerPhotoField({ name, value, onChange, error }: CustomerPhotoFieldProps) {
  const t = useAppT();
  const [cropSource, setCropSource] = React.useState<string | null>(null);
  const [readError, setReadError] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const pick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (!file.type.startsWith("image/")) throw new Error("not-image");
      setReadError(null);
      setCropSource(await readAsDataUrl(file));
    } catch {
      setReadError(t("catalog.photo.notImage"));
    }
  };

  return (
    <Field label={t("catalog.photo.label")} error={readError ?? error}>
      <div className="flex items-center gap-4" data-testid="customer-form-photo">
        <CustomerAvatar name={name} avatarUrl={value} size="lg" />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <Camera /> {t(value ? "catalog.photo.change" : "catalog.photo.upload")}
          </Button>
          {value && (
            <Button type="button" variant="destructive" size="sm" onClick={() => onChange(null)}>
              <Trash2 /> {t("catalog.photo.remove")}
            </Button>
          )}
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => void pick(event)} aria-label={t("catalog.photo.label")} data-testid="customer-form-photo-input" />
        </div>
      </div>
      {cropSource && (
        <ImageCropDialog
          open
          onOpenChange={(open) => !open && setCropSource(null)}
          image={cropSource}
          aspect={1}
          cropShape="round"
          title={t("catalog.photo.label")}
          onApply={(result) => {
            onChange(result.dataUrl);
            setCropSource(null);
          }}
          output={PHOTO_OUTPUT}
        />
      )}
    </Field>
  );
}
