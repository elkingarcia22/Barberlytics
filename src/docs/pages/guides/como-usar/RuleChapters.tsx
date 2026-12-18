import { motion } from "framer-motion";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../../components/EntryVisuals";
import { RULES, ruleAnchor } from "./rules";

/**
 * Las reglas una por una, como capítulos: el número enorme a un lado, la regla en dos líneas y su
 * escena viva. Se alternan de lado para que el ojo baje en zigzag y entran al llegar a ellas.
 */
export function RuleChapters() {
  const reduced = useReducedMotion();
  return (
    <ol className="space-y-16 lg:space-y-24">
      {RULES.map((rule, i) => {
        const flip = i % 2 === 1;
        const Scene = rule.scene;
        return (
          <motion.li
            key={rule.id}
            id={ruleAnchor(rule.id)}
            className="grid scroll-mt-24 items-center gap-6 lg:grid-cols-2 lg:gap-12"
            initial={reduced ? false : { opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={cn("relative min-w-0", flip && "lg:order-2")}>
              <span
                aria-hidden
                className="pointer-events-none absolute -top-10 left-0 select-none font-heading text-[clamp(6rem,4rem+6vw,10rem)] font-bold leading-none text-transparent opacity-40 [-webkit-text-stroke:1.5px_hsl(var(--primary))]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="relative space-y-3 pt-16 lg:pt-20">
                <h3 className="flex items-center gap-3 font-heading text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <ThemaIcon name={rule.icon} size="sm" />
                  </span>
                  {rule.title}
                </h3>
                <p className="max-w-md text-[15px] leading-relaxed text-text-secondary">{rule.text}</p>
                <a href={rule.href} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                  {rule.link} <ThemaIcon name="arrowRight" size="xs" />
                </a>
              </div>
            </div>
            <VisualStage className={cn("min-h-[300px]", flip && "lg:order-1")}>
              <Scene />
            </VisualStage>
          </motion.li>
        );
      })}
    </ol>
  );
}
