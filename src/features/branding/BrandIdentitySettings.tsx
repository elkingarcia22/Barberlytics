import * as React from "react";
import { logoShape } from "@/components/app-shell";
import { Field, FormSection } from "@/components/forms";
import { Heading, Text } from "@/components/typography";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { UploadZone } from "@/components/upload";
import { QueryBoundary } from "@/lib/query";
import { LoadingRegion, SkeletonForm } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemaIcon } from "@/icons";
import { BrandMenuPreview } from "./BrandMenuPreview";
import { useLogoEditor } from "./useLogoEditor";
import { logoQualityWarning } from "./logoFile";
import { useBrandingQuery, useSaveBranding } from "./queries";
import { BRAND_NAME_MAX, LOGO_ACCEPT, LOGO_MAX_MB, type Branding } from "./types";
import { useAppT } from "@/app/i18n";

interface Draft {
  name: string;
  logo: string | null;
  logoDark: string | null;
}

type LogoKey = "logo" | "logoDark";

const FALLBACK_NAME = "Barberlytics";

function toDraft(branding: Branding): Draft {
  return { name: branding.name ?? "", logo: branding.logo, logoDark: branding.logoDark };
}

const sameDraft = (a: Draft, b: Draft) => a.name.trim() === b.name.trim() && a.logo === b.logo && a.logoDark === b.logoDark;

export function LogoUpload({
  label,
  description,
  value,
  name,
  onChange,
}: {
  label: string;
  description: string;
  value: string | null;
  name: string;
  onChange: (dataUrl: string | null) => void;
}) {
  const t = useAppT();
  const [error, setError] = React.useState<string | null>(null);
  const [warning, setWarning] = React.useState<string | null>(null);
  const editor = useLogoEditor({
    name,
    onApply: (logo) => {
      onChange(logo.dataUrl);
      setWarning(logoQualityWarning(logo));
    },
  });

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    try {
      setError(null);
      await editor.edit(file);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("branding.upload.readError"));
    }
  };

  return (
    <div className="space-y-3">
      {value ? (
        <Field label={label} description={description}>
          <div className="flex items-center gap-4 rounded-xl border border-border/60 bg-surface-subtle p-3">
            <span className="flex h-12 min-w-0 flex-1 items-center">
              <img src={value} alt={label} className="max-h-full max-w-full object-contain object-left" />
            </span>
            <Button type="button" size="sm" variant="outline" className="shrink-0" onClick={() => editor.editExisting(value)}>
              <ThemaIcon name="crop" size="sm" />
              {t("branding.upload.crop")}
            </Button>
            <Button type="button" size="sm" variant="ghost" className="shrink-0" onClick={() => onChange(null)}>
              {t("branding.upload.remove")}
            </Button>
          </div>
        </Field>
      ) : (
        <UploadZone
          label={label}
          description={description}
          value={[]}
          onChange={(files) => void handleFiles(files)}
          accept={LOGO_ACCEPT}
          maxSizeMB={LOGO_MAX_MB * 10}
          idleText={t("branding.upload.idle")}
          activeText={t("branding.upload.active")}
          error={error ?? undefined}
        />
      )}
      {warning && value && (
        <Alert variant="warning">
          <AlertDescription>{warning}</AlertDescription>
        </Alert>
      )}
      {editor.dialog}
    </div>
  );
}

function BrandIdentityForm({ branding }: { branding: Branding }) {
  const t = useAppT();
  const initial = React.useMemo(() => toDraft(branding), [branding]);
  const [draft, setDraft] = React.useState(initial);
  const [shape, setShape] = React.useState<ReturnType<typeof logoShape> | null>(null);
  const save = useSaveBranding();
  const dirty = !sameDraft(draft, initial);
  const name = draft.name.trim() || FALLBACK_NAME;
  const previewLogo = draft.logo ? { src: draft.logo, darkSrc: draft.logoDark } : null;

  React.useEffect(() => {
    if (!draft.logo) return;
    let active = true;
    const probe = new Image();
    probe.onload = () => active && setShape(logoShape(probe.naturalWidth, probe.naturalHeight));
    probe.src = draft.logo;
    return () => {
      active = false;
    };
  }, [draft.logo]);

  const setLogo = (key: LogoKey) => (value: string | null) =>
    setDraft((current) => (key === "logo" && !value ? { ...current, logo: null, logoDark: null } : { ...current, [key]: value }));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    save.mutate({ name: draft.name.trim() || null, logo: draft.logo, logoDark: draft.logo ? draft.logoDark : null });
  };

  return (
    <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <FormSection
        title={t("branding.form.title")}
        description={t("branding.form.description")}
      >
        <Field label={t("branding.form.name")} description={t("branding.form.nameHint")}>
          <Input
            value={draft.name}
            maxLength={BRAND_NAME_MAX}
            placeholder={t("branding.form.namePlaceholder")}
            onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
          />
        </Field>

        <LogoUpload
          label={t("branding.form.logo")}
          description={t("branding.form.logoHint")}
          value={draft.logo}
          name={name}
          onChange={setLogo("logo")}
        />

        {draft.logo && shape === "wide" && (
          <Alert variant="warning">
            <AlertDescription>{t("branding.form.wideWarning")}</AlertDescription>
          </Alert>
        )}

        {draft.logo && (
          <LogoUpload
            label={t("branding.form.logoDark")}
            description={t("branding.form.logoDarkHint")}
            value={draft.logoDark}
            name={name}
            onChange={setLogo("logoDark")}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
          {branding.logo ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setDraft((current) => ({ ...current, logo: null, logoDark: null }))}>
              {t("branding.form.removeLogo")}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={!dirty || save.isPending} onClick={() => setDraft(initial)}>
              {t("branding.form.discard")}
            </Button>
            <Button type="submit" size="sm" disabled={!dirty || save.isPending}>
              {save.isPending ? t("branding.form.saving") : t("branding.form.save")}
            </Button>
          </div>
        </div>
      </FormSection>

      <Card className="space-y-4 p-card lg:sticky lg:top-4">
        <div>
          <Heading level={5}>{t("branding.preview.title")}</Heading>
          <Text tone="secondary">{t("branding.preview.lead")}</Text>
        </div>
        <BrandMenuPreview mode="light" logo={previewLogo} name={name} />
        <BrandMenuPreview mode="dark" logo={previewLogo} name={name} />
        <Text size="xs" tone="muted">
          {t("branding.preview.tip")}
        </Text>
      </Card>
    </form>
  );
}

/**
 * La identidad de marca mientras llega: la sección con su título, el campo del nombre y la zona del isologo, y al lado
 * la vista previa con sus dos menús (claro y oscuro).
 */
function BrandIdentitySkeleton() {
  const t = useAppT();
  return (
    <LoadingRegion label={t("branding.loading")} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <FormSection
        title={t("branding.form.title")}
        description={t("branding.form.description")}
      >
        <SkeletonForm fields={1} />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-20" />
          <div className="flex items-center gap-4 rounded-xl border border-dashed border-border p-card">
            <Skeleton className="size-12 shrink-0 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        </div>
      </FormSection>
      <Card className="space-y-4 p-card">
        <div>
          <Heading level={5}>{t("branding.preview.title")}</Heading>
          <Text tone="secondary">{t("branding.preview.lead")}</Text>
        </div>
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </Card>
    </LoadingRegion>
  );
}

/**
 * Ajuste «Identidad de marca»: la empresa sube su logo y su nombre, y el
 * menú lateral los encaja con `BrandSlot`. La vista previa usa ese mismo
 * componente, así lo que se ve aquí es exactamente lo que verá el equipo.
 */
export function BrandIdentitySettings() {
  const query = useBrandingQuery();
  return <QueryBoundary query={query} loading={<BrandIdentitySkeleton />}>{(branding) => <BrandIdentityForm key={branding.updatedAt ?? "sin-marca"} branding={branding} />}</QueryBoundary>;
}
