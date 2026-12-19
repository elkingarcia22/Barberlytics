import { CopyAction } from "../dos/DosDocLayout";
import { GlowCard } from "../dos/DosBits";
import { Heading, Text } from "@/components/typography";
import { barberCursorUrl, useTheme, type BarberCursorId } from "@/themes";
import { cn } from "@/lib/utils";
import { BARBER_CURSOR_DOCS, NATIVE_CURSOR_DOCS } from "./cursorsData";

/** Las clases enteras: Tailwind no ve las que se arman con plantillas. */
const CURSOR_CLASS: Readonly<Record<BarberCursorId, string>> = { book: "cursor-book", tidy: "cursor-tidy", seat: "cursor-seat", look: "cursor-look" };

/** El dibujo del puntero, el mismo que pinta el navegador, con el color del tema de ahora. */
export function CursorImage({ id, size = 32, className }: { id: BarberCursorId; size?: number; className?: string }) {
  const { preset, resolvedMode } = useTheme();
  return <img src={barberCursorUrl(id, preset.primary[resolvedMode])} alt="" width={size} height={size} draggable={false} className={className} />;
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

/** Los del sistema operativo. No se dibujan: cada equipo pone los suyos, y se ven al pasar por encima. */
export function NativeCursorTiles() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {NATIVE_CURSOR_DOCS.map((item) => (
        <li key={item.cls} className={cn("flex flex-col gap-1 rounded-xl border border-border/60 bg-card p-4 transition-colors duration-instant hover:border-primary/40 hover:bg-primary/5 motion-reduce:transition-none", item.cls)}>
          <Text weight="semibold">{item.name}</Text>
          <Text size="sm">{item.says}</Text>
          <Text size="sm" tone="muted">{item.where}</Text>
          <code className="mt-2 font-mono text-xs text-text-muted">{item.cls}</code>
        </li>
      ))}
    </ul>
  );
}
