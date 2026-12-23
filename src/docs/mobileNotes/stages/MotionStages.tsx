import * as React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { DeviceBar, StageBackdrop } from "./StageFrame";
import { SIDES, type NoteSide, type StageProps } from "./sides";

/** Los dos a la vez: el movimiento se compara mirándolos juntos, no recordando el anterior. */
const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SPRING = { type: "spring", damping: 26, stiffness: 300 } as const;
const PLAIN = { opacity: 1, x: 0, y: 0 };

interface DuoProps extends StageProps {
  web: React.ReactNode;
  app: React.ReactNode;
  footer?: React.ReactNode;
}

function Duo({ side, onSide, web, app, footer }: DuoProps) {
  return (
    <StageBackdrop>
      <div className="relative flex h-full flex-col items-center justify-center gap-5 p-3 sm:p-5">
        <div className="flex w-full items-end justify-center gap-3 sm:gap-5">
          <DuoDevice side="web" isActive={side === "web"} onSide={onSide}>{web}</DuoDevice>
          <DuoDevice side="app" isActive={side === "app"} onSide={onSide}>{app}</DuoDevice>
        </div>
        {footer && <div className="flex min-h-9 flex-wrap items-center justify-center gap-4">{footer}</div>}
      </div>
    </StageBackdrop>
  );
}

function DuoDevice({ side, isActive, onSide, children }: { side: NoteSide; isActive: boolean; onSide: (side: NoteSide) => void; children: React.ReactNode }) {
  const isApp = side === "app";
  return (
    <div className={cn("flex min-w-0 flex-col gap-2.5 transition-opacity duration-500", isApp ? "w-[44%] max-w-[190px]" : "w-[56%] max-w-[300px]", !isActive && "opacity-60")}>
      <button
        type="button"
        aria-pressed={isActive}
        onClick={() => onSide(side)}
        className={cn("flex items-center gap-1.5 self-center rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", isActive ? "bg-primary/15 text-primary" : "text-text-secondary hover:text-text-primary")}
      >
        <ThemaIcon name={SIDES[side].icon} className="size-3.5" />
        {SIDES[side].label}
      </button>
      <div className={cn("flex flex-col overflow-hidden border bg-popover shadow-2xl transition-colors duration-500", isActive ? "border-primary/50" : "border-border")} style={{ height: isApp ? 330 : 250, borderRadius: isApp ? 32 : 16 }}>
        <DeviceBar side={side} />
        <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
      </div>
    </div>
  );
}

const Replay = ({ onClick }: { onClick: () => void }) => (
  <Button size="sm" variant="outline" onClick={onClick}>
    <ThemaIcon name="refresh" size="sm" />
    Repetir
  </Button>
);

function useReplay() {
  const [run, setRun] = React.useState(0);
  return { run, replay: () => setRun((value) => value + 1) };
}

const Block = ({ className }: { className?: string }) => <span className={cn("block h-9 rounded-xl border border-border/60 bg-card", className)} />;

export function FollowStage(props: StageProps) {
  const reduced = useReducedMotion();
  const [isOut, setIsOut] = React.useState(false);
  const row = "flex h-14 items-center rounded-xl border border-border bg-popover px-3 text-sm text-text-primary";
  return (
    <Duo
      {...props}
      web={
        <div className="grid h-full content-center gap-4 p-4">
          <motion.div initial={false} animate={{ x: isOut ? "55%" : "0%" }} transition={{ duration: reduced ? 0 : 0.3, ease: EXPO }} className={row}>
            Carlos Rojas
          </motion.div>
          <Button size="sm" onClick={() => setIsOut((value) => !value)}>
            {isOut ? "Volver" : "Mover"}
          </Button>
        </div>
      }
      app={
        <div className="grid h-full content-center p-3">
          <div className="relative rounded-xl bg-primary">
            <span className="absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-primary-foreground">Cobrar</span>
            <motion.div
              drag="x"
              dragConstraints={{ left: -72, right: 0 }}
              dragElastic={0.12}
              dragSnapToOrigin
              dragTransition={{ bounceStiffness: 300, bounceDamping: 26 }}
              initial={false}
              animate={reduced ? undefined : { x: [0, -44, 0] }}
              transition={{ duration: 1.4, delay: 0.8, ease: "easeInOut" }}
              className={cn(row, "relative cursor-grab touch-none select-none active:cursor-grabbing")}
            >
              Carlos Rojas
            </motion.div>
          </div>
        </div>
      }
      footer={<p className="text-sm text-text-secondary">Pulsa «Mover» y luego desliza la fila del teléfono.</p>}
    />
  );
}

export function EntranceStage(props: StageProps) {
  const { run, replay } = useReplay();
  const reduced = useReducedMotion();
  const enter = (index: number, step: number) => ({ initial: reduced ? false : { opacity: 0, y: 18 }, animate: PLAIN, transition: { duration: 0.6, ease: EXPO, delay: 0.25 + index * step } });
  return (
    <Duo
      {...props}
      web={
        <div key={run} className="grid grid-cols-2 gap-2 p-3">
          {Array.from({ length: 8 }, (_, index) => (
            <motion.div key={index} {...enter(index, 0.09)}>
              <Block />
            </motion.div>
          ))}
        </div>
      }
      app={
        <div key={run} className="grid gap-2 p-3">
          {[0, 1, 2].map((index) => (
            <motion.div key={index} {...enter(index, 0.04)}>
              <Block className="bg-primary/20" />
            </motion.div>
          ))}
          {[3, 4, 5].map((index) => (
            <Block key={index} />
          ))}
        </div>
      }
      footer={<Replay onClick={replay} />}
    />
  );
}

export function ScreensStage(props: StageProps) {
  const { run, replay } = useReplay();
  const reduced = useReducedMotion();
  const list = [0, 1, 2, 3].map((index) => <Block key={index} />);
  const surface = "absolute inset-0 grid content-start gap-2 bg-popover p-3";
  const title = (text: string) => <p className="font-heading text-base font-bold text-text-primary">{text}</p>;
  return (
    <Duo
      {...props}
      web={
        <motion.div key={run} initial={reduced ? false : { opacity: 0, y: 14 }} animate={PLAIN} transition={{ duration: 0.6, ease: EXPO, delay: 0.7 }} className="grid gap-2 p-3">
          {title("Ficha de Andrés")}
          {list.slice(1)}
        </motion.div>
      }
      app={
        <React.Fragment key={run}>
          <div className={surface}>
            {title("Clientes")}
            {list}
          </div>
          <motion.div initial={reduced ? false : { x: "100%" }} animate={{ x: "0%" }} transition={{ duration: 0.45, ease: EXPO, delay: 0.7 }} className={surface}>
            {title("Andrés")}
            {list.slice(2)}
          </motion.div>
          <motion.div initial={reduced ? false : { y: "100%" }} animate={{ y: "0%" }} transition={{ duration: 0.45, ease: EXPO, delay: 2 }} className="absolute inset-x-0 bottom-0 grid h-1/2 content-start gap-2 rounded-t-3xl border-t border-primary/50 bg-popover p-4">
            {title("Cobrar cita")}
            <span className="h-2.5 w-2/3 rounded-full bg-muted" />
            <span className="h-9 rounded-xl bg-primary" />
          </motion.div>
        </React.Fragment>
      }
      footer={<Replay onClick={replay} />}
    />
  );
}

export function LoadingStage(props: StageProps) {
  const reduced = useReducedMotion();
  const bars = [90, 70, 80, 55];
  const bar = "h-7 overflow-hidden rounded-lg bg-foreground/10";
  return (
    <Duo
      {...props}
      web={
        <div className="grid h-full content-center gap-3 p-4">
          {bars.map((width) => (
            <div key={width} className={bar} style={{ width: `${width}%` }}>
              {!reduced && <motion.span className="block h-full w-1/2 bg-[linear-gradient(90deg,transparent,hsl(var(--foreground)/0.22),transparent)]" initial={{ x: "-100%" }} animate={{ x: "220%" }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />}
            </div>
          ))}
        </div>
      }
      app={
        <motion.div className="grid h-full content-center gap-3 p-4" animate={reduced ? undefined : { opacity: [1, 0.45] }} transition={{ duration: 0.9, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}>
          {bars.map((width) => (
            <div key={width} className={bar} style={{ width: `${width}%` }} />
          ))}
        </motion.div>
      }
    />
  );
}

export function LessMotionStage(props: StageProps) {
  const { run, replay } = useReplay();
  const prefers = useReducedMotion();
  const [isOn, setIsOn] = React.useState(true);
  const labelId = React.useId();
  const isStill = isOn || prefers;
  const card = (side: NoteSide) => (
    <motion.div
      key={`${run}-${isStill}`}
      initial={isStill ? { opacity: 0 } : { opacity: 0, x: side === "web" ? 0 : 120, y: side === "web" ? 60 : 0 }}
      animate={PLAIN}
      transition={isStill ? { duration: 0.15, delay: 0.3 } : { ...SPRING, delay: 0.3 }}
      className="absolute inset-x-3 top-1/2 -mt-10 rounded-xl border border-primary/50 bg-card p-3"
    >
      <p className="text-sm font-semibold text-text-primary">Cita guardada</p>
      <span className="mt-2 block h-2.5 w-2/3 rounded-full bg-muted" />
    </motion.div>
  );
  return (
    <Duo
      {...props}
      web={card("web")}
      app={card("app")}
      footer={
        <>
          <span className="flex items-center gap-2 text-sm text-text-secondary">
            <Switch checked={isOn} onCheckedChange={setIsOn} aria-labelledby={labelId} />
            <span id={labelId}>Reducir movimiento</span>
          </span>
          <Replay onClick={replay} />
        </>
      }
    />
  );
}
