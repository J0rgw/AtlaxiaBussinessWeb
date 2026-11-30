"use client";

import { useId, useMemo, type ReactNode } from "react";
import { Container } from "@/components/primitives/Container";
import {
  ChoreographedScene,
  CueElement,
  CueSnapshot,
} from "@/components/storytelling/ChoreographedScene";
import type { Dictionary } from "@/content";
import type { Engine } from "@/lib/choreography/engines/types";
import { cx } from "@/lib/cx";
import { SCENE_LENGTH, buildCues, settled, stepOrder, type StepId } from "./cues";
import type { Design } from "./geometry";
import { OntologyWindow } from "./Ontology";
import { NetworkStage, TrainingStage, WeeklyStage } from "./Stages";
import styles from "./Integration.module.css";

type MethodContent = Dictionary["building"]["method"];

const number = (i: number) => String(i + 1).padStart(2, "0");

/** Both designs of a drawing; the box's width picks one (container query). */
function Designs({ render }: { render: (design: Design) => ReactNode }) {
  return (
    <>
      <div className={styles.wideOnly}>{render("wide")}</div>
      <div className={styles.compactOnly}>{render("compact")}</div>
    </>
  );
}

/** The drawing of one step, in both designs. */
function Visual({ content, id }: { content: MethodContent; id: StepId }) {
  const scene = content.scene;
  switch (id) {
    case "arrive":
      return (
        <Designs render={(design) => <OntologyWindow content={scene.ontology} design={design} />} />
      );
    case "connect":
      return <Designs render={(design) => <NetworkStage content={scene} design={design} />} />;
    case "adapt":
      return <Designs render={(design) => <TrainingStage content={scene} design={design} />} />;
    case "run":
      return (
        <Designs
          render={(design) => <WeeklyStage content={scene} design={design} loop={content.loop} />}
        />
      );
  }
}

const visualName: Record<StepId, string> = {
  arrive: "visual-ontology",
  connect: "visual-network",
  adapt: "visual-training",
  run: "visual-weekly",
};

export type IntegrationProps = {
  content: MethodContent;
  engine?: Engine;
};

/**
 * How ATLAXIA comes into a plant, told with the scroll. A pinned stage: on one
 * side the four steps take turns under a rail that fills as each is read; on
 * the other, one drawing per step, handing over to the next. Step 1 is the
 * product itself: Atlaxia Ontology, where the technician adds a sensor letter
 * by letter, saves it and downloads the plant's inventory. That file goes to
 * the ATLAXIA computer at the plant, which listens to the OT network once its
 * manager allows it (2); the same sensor's signal is then tuned with the
 * operators (3) and retrained every week (4). The drawings are decorative: the
 * steps carry the text, and the scene has a description.
 */
export function Integration({ content, engine }: IntegrationProps) {
  const cues = useMemo(
    () => buildCues(content.scene.ontology.typed),
    [content.scene.ontology.typed],
  );
  const titleId = useId();
  return (
    <div className={styles.root}>
      <Container className={styles.head}>
        <p className={styles.eyebrow}>{content.eyebrow}</p>
        <h3 id={titleId} className={styles.title}>
          {content.title}
        </h3>
        <p className={styles.body}>{content.body}</p>
      </Container>

      <ChoreographedScene
        cues={cues}
        length={SCENE_LENGTH}
        engine={engine}
        className={styles.scene}
        stageClassName={styles.stage}
        fallback={<Fallback content={content} cues={cues} titleId={titleId} />}
      >
        <Container className={styles.layout}>
          <div className={styles.text}>
            {/* How far along the four steps the reader is */}
            <ol role="list" className={styles.rail} aria-hidden="true">
              {stepOrder.map((id, i) => (
                <li key={id} className={styles.railStep}>
                  <span className={styles.railNumber}>{number(i)}</span>
                  <span className={styles.railTrack}>
                    <CueElement as="span" name={`fill-${id}`} className={styles.railFill} />
                  </span>
                </li>
              ))}
            </ol>
            <ol role="list" className={styles.steps} aria-labelledby={titleId}>
              {stepOrder.map((id, i) => (
                <CueElement as="li" key={id} name={`step-${id}`} className={styles.step}>
                  <h4 className={styles.stepTitle}>
                    <span className={styles.stepNumber}>{number(i)}</span>
                    {content.steps[id].label}
                  </h4>
                  <p className={styles.stepBody}>{content.steps[id].description}</p>
                  {id === "run" ? (
                    <CueElement as="p" name="closing" className={styles.closing}>
                      {content.measure}
                    </CueElement>
                  ) : null}
                </CueElement>
              ))}
            </ol>
          </div>
          <div className={styles.visual} role="img" aria-label={content.scene.label}>
            {stepOrder.map((id) => (
              <CueElement
                key={id}
                name={visualName[id]}
                className={styles.visualLayer}
                aria-hidden="true"
              >
                <Visual content={content} id={id} />
              </CueElement>
            ))}
          </div>
        </Container>
      </ChoreographedScene>
    </div>
  );
}

/** Reduced motion and no JavaScript: each step with its drawing, finished. */
function Fallback({
  content,
  cues,
  titleId,
}: {
  content: MethodContent;
  cues: ReturnType<typeof buildCues>;
  titleId: string;
}) {
  return (
    <Container className={styles.static}>
      <ol role="list" className={styles.staticSteps} aria-labelledby={titleId}>
        {stepOrder.map((id, i) => (
          <li key={id} className={styles.staticStep}>
            <div className={styles.staticText}>
              <h4 className={styles.stepTitle}>
                <span className={styles.stepNumber}>{number(i)}</span>
                {content.steps[id].label}
              </h4>
              <p className={styles.stepBody}>{content.steps[id].description}</p>
              {id === "run" ? <p className={styles.closing}>{content.measure}</p> : null}
            </div>
            <div className={cx(styles.visual, styles.staticVisual)} aria-hidden="true">
              <CueSnapshot cues={cues} progress={settled[id]}>
                <div className={styles.visualLayer}>
                  <Visual content={content} id={id} />
                </div>
              </CueSnapshot>
            </div>
          </li>
        ))}
      </ol>
    </Container>
  );
}
