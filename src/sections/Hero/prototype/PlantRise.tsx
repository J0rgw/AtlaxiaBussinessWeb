import { CircleCheck, CircleDashed } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { ScrubFigure } from "@/components/data-display/ScrubFigure";
import { Tag } from "@/components/primitives/Tag";
import { ScrollScene } from "@/components/storytelling/ScrollScene";
import { cues } from "./cues.generated";
import styles from "./PlantRise.module.css";

/** Where a capability stands: in the demo today, or still being built. */
export type StepStatus = { kind: "today" | "developing"; label: string };

export type PlantStep = {
  id: string;
  title: string;
  text: string;
  /** A second, shorter sentence under the text. */
  note?: string;
  status?: StepStatus;
  /** On narrow screens only the title is shown (the text would not leave room for what the step shows). */
  compact?: boolean;
  /** Where the card sits on the stage: the top-left corner (default) or the bottom-left one. */
  placement?: "start" | "end";
  /** Part of the scene (0 to 1) in which this step is on screen. */
  from: number;
  to: number;
};

export type PlantRiseProps = {
  /** What sits on the plan before the camera moves: the hero's headline and lead. */
  intro: ReactNode;
  /** One card per moment of the story, shown while the scene is in its range. */
  steps: readonly PlantStep[];
  /** Accessible name of the list of steps. */
  stepsLabel: string;
  /** What the product gives back: appears under the plant once it has stepped back (see cues.outputs). */
  outputs?: ReactNode;
  /** Text equivalent of the drawing, for assistive technology. */
  description: string;
  /** Scroll length, in viewport heights. */
  length?: number;
};

/** The ranges the CSS reads (the plant stepping back, the pan on phones), from the generated cues. */
const figureVars = {
  "--sh0": cues.shrink[0],
  "--sh1": cues.shrink[1],
  "--ex0": cues.explode[0],
  "--ex1": cues.explode[1],
  "--a0": cues.pan.a[0],
  "--a1": cues.pan.a[1],
  "--b0": cues.pan.b[0],
  "--b1": cues.pan.b[1],
  "--c0": cues.pan.c[0],
  "--c1": cues.pan.c[1],
  "--d0": cues.pan.d[0],
  "--d1": cues.pan.d[1],
  "--e0": cues.pan.e[0],
  "--e1": cues.pan.e[1],
} as CSSProperties;

/**
 * PROTOTYPE (2026-12-13), not on the home: the hero over the plan of the
 * plant; on scroll the headline steps aside, the camera tilts from the plan to
 * the isometric view, the plant rises on its own footprints and, over the
 * finished plant, the layers of the product are read one after another
 * (scripts/anatomy/plant-rise.mjs): what it reads, how the signals relate, what is expected of each one and where it breaks.
 * Then the model in four layers, exploded over the same plant. The ranges come from cues.generated.ts (written by that script). Reduced motion: the
 * headline, the finished plant and every step, in the flow.
 */
export function PlantRise({
  intro,
  steps,
  stepsLabel,
  outputs,
  description,
  length = cues.length,
}: PlantRiseProps) {
  return (
    <ScrollScene length={length} stageClassName={styles.stage}>
      <div className={styles.figure} style={figureVars}>
        <ScrubFigure src="/animations/anatomy/plant-rise" aspect={1100 / 700} />
        <p className="visually-hidden">{description}</p>
      </div>
      <div className={styles.intro}>{intro}</div>
      <ol className={styles.steps} aria-label={stepsLabel}>
        {steps.map((step) => (
          <li
            key={step.id}
            className={styles.step}
            data-compact={step.compact ? "" : undefined}
            data-end={step.placement === "end" ? "" : undefined}
            style={{ "--from": step.from, "--to": step.to } as CSSProperties}
          >
            {step.status ? (
              <Tag
                tone={step.status.kind === "today" ? "neutral-strong" : "neutral-faint"}
                icon={step.status.kind === "today" ? <CircleCheck /> : <CircleDashed />}
              >
                {step.status.label}
              </Tag>
            ) : null}
            <h2 className={styles.stepTitle}>{step.title}</h2>
            <p className={styles.stepText}>{step.text}</p>
            {step.note ? <p className={styles.stepNote}>{step.note}</p> : null}
          </li>
        ))}
      </ol>
      {outputs ? <div className={styles.outputs}>{outputs}</div> : null}
    </ScrollScene>
  );
}
