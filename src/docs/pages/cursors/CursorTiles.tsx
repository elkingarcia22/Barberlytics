import { CopyAction } from "../dos/DosDocLayout";
import { GlowCard } from "../dos/DosBits";
import { Heading, Text } from "@/components/typography";
import { BARBER_CURSORS, cursorSvg, cursorSvgUrl, useTheme, type BarberCursorId, type CursorStroke } from "@/themes";
import { cn } from "@/lib/utils";
import { BARBER_CURSOR_DOCS } from "./cursorsData";
import { NATIVE_CURSOR_ART, type NativeCursorId } from "./nativeCursorArt";
import { CURSOR_FAMILIES, NATIVE_CURSOR_DOCS, UNUSED_CURSOR_IDS, USED_CURSOR_IDS, type CursorFamily } from "./nativeCursorDocs";

/** Las clases enteras: Tailwind no ve las que se arman con plantillas. */
const CURSOR_CLASS: Readonly<Record<BarberCursorId, string>> = { book: "cursor-book", tidy: "cursor-tidy", seat: "cursor-seat", look: "cursor-look" };

const ART: Readonly<Record<BarberCursorId | NativeCursorId, { strokes: readonly CursorStroke[]; rotate?: number }>> = { ...NATIVE_CURSOR_ART, ...BARBER_CURSORS };

/** El dibujo de un puntero con el color del tema. Los de la barbería son los reales; los del sistema, una guía. */
export function CursorImage({ id, size = 32, className }: { id: BarberCursorId | NativeCursorId; size?: number; className?: string }) {
  const { preset, resolvedMode } = useTheme();
  const { strokes, rotate } = ART[id];
  return <img src={cursorSvgUrl(cursorSvg(strokes, preset.primary[resolvedMode], rotate))} alt="" width={size} height={size} draggable={false} className={className} />;
}

/** Los cuatro de la barbería: en grande, a su tamaño real y con la tarjeta entera para probarlos. */
export function BarberCursorTiles() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {BARBER_CURSOR_DOCS.map((item) => (
        <GlowCard key={item.id} data-cursor={item.id} className={cn("flex flex-col gap-4 p-5", CURSOR_CLASS[item.id])}>
          <div className="flex h-36 items-center justify-center gap-8 rounded-xl border border-border/50 bg-surface-subtle">
            <CursorImage id={item.id} size={96} />
            <CursorImage id={item.id} />
          </div>
          <div className="flex flex-col gap-1">
            <Heading level={5}>{item.name}</Heading>
            <Text size="sm">{item.says}</Text>
            <Text size="sm" tone="muted">
              {item.where}. Si no se puede pintar, sale {item.fallback}.
            </Text>
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
            <code className="font-mono text-xs text-text-muted">{CURSOR_CLASS[item.id]}</code>
            <CopyAction text={CURSOR_CLASS[item.id]} label="Copiar clase" variant="ghost" />
          </div>
        </GlowCard>
      ))}
    </div>
  );
}

const TILE = "rounded-xl border border-border/60 bg-card transition-colors duration-instant hover:border-primary/40 hover:bg-primary/5 motion-reduce:transition-none";

/** Los del sistema que sí salen en la plataforma: dibujo, qué avisa y dónde. Cada tarjeta lleva el suyo puesto. */
export function UsedCursorTiles() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {USED_CURSOR_IDS.map((id) => {
        const item = NATIVE_CURSOR_DOCS[id];
        return (
          <li key={id} data-native-cursor={id} style={{ cursor: id }} className={cn("flex flex-col gap-3 p-4", TILE)}>
            <div className="flex h-24 items-center justify-center rounded-lg bg-surface-subtle">
              <CursorImage id={id} size={56} />
            </div>
            <div className="flex flex-col gap-1">
              <Text weight="semibold">{item.name}</Text>
              <Text size="sm">{item.says}</Text>
              <Text size="sm" tone="muted">{item.where}</Text>
            </div>
            <code className="mt-auto font-mono text-xs text-text-muted">cursor-{id}</code>
          </li>
        );
      })}
    </ul>
  );
}

/** Los que existen y no usamos, por familia: qué dicen y qué va en su lugar. */
export function UnusedCursorList() {
  return (
    <div className="flex flex-col gap-8">
      {(Object.keys(CURSOR_FAMILIES) as CursorFamily[]).map((family) => {
        const ids = UNUSED_CURSOR_IDS.filter((id) => NATIVE_CURSOR_DOCS[id].family === family);
        if (ids.length === 0) return null;
        return (
          <section key={family} aria-label={CURSOR_FAMILIES[family]} className="flex flex-col gap-3">
            <Heading level={5}>{CURSOR_FAMILIES[family]}</Heading>
            <ul className="grid gap-3 sm:grid-cols-2">
              {ids.map((id) => (
                <li key={id} data-native-cursor={id} style={{ cursor: id }} className={cn("flex items-start gap-4 p-4", TILE)}>
                  <CursorImage id={id} size={40} className="shrink-0" />
                  <div className="flex min-w-0 flex-col gap-1">
                    <Text weight="semibold">{NATIVE_CURSOR_DOCS[id].name}</Text>
                    <Text size="sm">{NATIVE_CURSOR_DOCS[id].says}</Text>
                    <Text size="sm" tone="muted">{NATIVE_CURSOR_DOCS[id].instead}</Text>
                    <code className="mt-1 font-mono text-xs text-text-muted">cursor-{id}</code>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
