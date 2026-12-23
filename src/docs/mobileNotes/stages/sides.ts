export type NoteSide = "web" | "app";

export interface StageProps {
  /** Qué lado se está mirando. */
  side: NoteSide;
  onSide: (side: NoteSide) => void;
}

export const SIDES: Readonly<Record<NoteSide, { icon: "globe" | "phone"; label: string }>> = {
  web: { icon: "globe", label: "En la web" },
  app: { icon: "phone", label: "En la app" },
};

/** Lo que dura el paso de un lado al otro en todas las escenas. */
export const MORPH = "transition-all duration-700 ease-out-expo motion-reduce:transition-none";
