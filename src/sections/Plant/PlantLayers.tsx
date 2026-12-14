import type { CSSProperties } from "react";
import { ScrollScene } from "@/components/storytelling/ScrollScene";
import { PlantLayers3D, type LayerRanges } from "./PlantLayers3D";
import type { PlantStep } from "./PlantRise";
import styles from "./PlantLayers.module.css";

export type PlantLayersProps = {
  steps: readonly PlantStep[];
  stepsLabel: string;
  ranges: LayerRanges;
  description: string;
  labels: { controlRoom: string };
  /** Scroll length, in viewport heights. */
  length?: number;
};

/**
 * PROTOTYPE (2026-12-13), not on the home: the layers of the model as a
 * three.js scene (PlantLayers3D) pinned to the stage, with one card per layer
 * at the foot. Compare with the SVG sheets of PlantRise.
 */
export function PlantLayers({
  steps,
  stepsLabel,
  ranges,
  description,
  labels,
  length = 8,
}: PlantLayersProps) {
  return (
    <ScrollScene length={length} stageClassName={styles.stage}>
      <div className={styles.canvas}>
        <PlantLayers3D ranges={ranges} description={description} labels={labels} />
      </div>
      <ol className={styles.steps} aria-label={stepsLabel}>
        {steps.map((step) => (
          <li
            key={step.id}
            className={styles.step}
            style={{ "--from": step.from, "--to": step.to } as CSSProperties}
          >
            <h3 className={styles.title}>{step.title}</h3>
            <p className={styles.text}>{step.text}</p>
          </li>
        ))}
      </ol>
    </ScrollScene>
  );
}
