"use client";

import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { Button } from "@/components/primitives/Button";
import { Container } from "@/components/primitives/Container";
import { Section } from "@/components/primitives/Section";
import {
  ChoreographedScene,
  CueElement,
  CueSnapshot,
} from "@/components/storytelling/ChoreographedScene";
import { SectionIntro } from "@/components/storytelling/SectionIntro";
import type { Dictionary } from "@/content";
import { company } from "@/content/shared/company";
import { chapterNumber } from "@/content/shared/sections";
import type { Engine } from "@/lib/choreography/engines/types";
import { cx } from "@/lib/cx";
import { mailto } from "@/lib/mailto";
import { SCENE_LENGTH, buildCues, settled, stepOrder, type StepId } from "./cues";
import type { Design } from "./geometry";
import { OntologyWindow } from "./Ontology";
import { NetworkStage, TrainingStage, WeeklyStage } from "./Stages";
import styles from "./Integration.module.css";

type IntegrationContent = Dictionary["integration"];

const TITLE_ID = "integration-title";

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
function Visual({ content, id }: { content: IntegrationContent; id: StepId }) {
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

/** What the reader can count on at this step: read-only, learns from normal, data at the plant. */
function Guarantee({ content, id }: { content: IntegrationContent; id: StepId }) {
  const step = content.steps[id];
  if (!("guarantee" in step)) return null;
  return (
    <p className={styles.guarantee}>
      <ShieldCheck aria-hidden="true" className={styles.guaranteeIcon} />
      <span>
        <strong>{step.guarantee.title}.</strong> {step.guarantee.text}
      </span>
    </p>
  );
}

/** One step's text: number and name, what happens, and its guarantee. */
function StepText({
  content,
  id,
  index,
}: {
  content: IntegrationContent;
  id: StepId;
  index: number;
}) {
  return (
    <>
      <h3 className={styles.stepTitle}>
        <span className={styles.stepNumber}>{number(index)}</span>
        {content.steps[id].label}
      </h3>
      <p className={styles.stepBody}>{content.steps[id].description}</p>
      <Guarantee content={content} id={id} />
    </>
  );
}

export type IntegrationProps = {
  content: IntegrationContent;
  engine?: Engine;
};

/**
 * How ATLAXIA comes into a plant, its own chapter (owner, 2026-11-30). The
 * cover, then the scene told with the scroll: a pinned stage where the four
 * steps take turns under a rail that fills as each is read, beside one drawing
 * per step that hands over to the next. Step 1 is the product itself: Atlaxia
 * Ontology, where the technician adds a sensor letter by letter, saves it and
 * downloads the plant's inventory. That file goes to the ATLAXIA computer at
 * the plant, which listens to the OT network once its manager allows it (2);
 * the same sensor's signal is then tuned with the operators (3) and retrained
 * every week (4). Each step carries the guarantee that belongs to it. The
 * chapter closes on how the value is measured and the way in: a scoped trial,
 * the demo and the spec sheet. The drawings are decorative: the steps carry
 * the text, and the scene has a description.
 */
export function Integration({ content, engine }: IntegrationProps) {
  const cues = useMemo(
    () => buildCues(content.scene.ontology.typed),
    [content.scene.ontology.typed],
  );
  return (
    <Section id="integration" labelledBy={TITLE_ID} tone="dark" className={styles.section}>
      <SectionIntro
        titleId={TITLE_ID}
        index={chapterNumber("integration")}
        eyebrow={content.eyebrow}
        title={content.title}
        emphasis={content.intro.emphasis}
        beats={content.intro.beats}
        length={1.5}
      />

      <ChoreographedScene
        cues={cues}
        length={SCENE_LENGTH}
        engine={engine}
        className={styles.scene}
        stageClassName={styles.stage}
        fallback={<Fallback content={content} cues={cues} />}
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
            <ol role="list" className={styles.steps} aria-labelledby={TITLE_ID}>
              {stepOrder.map((id, i) => (
                <CueElement as="li" key={id} name={`step-${id}`} className={styles.step}>
                  <StepText content={content} id={id} index={i} />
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

      <Container>
        <Closing content={content} />
      </Container>
    </Section>
  );
}

/** How the value is shown, the way in and what the product does today. */
function Closing({ content }: { content: IntegrationContent }) {
  return (
    <div className={styles.closing}>
      <div className={styles.close}>
        <p className={styles.closeText}>{content.measure}</p>
        <div className={styles.ctas}>
          <Button href={mailto(content.trialCta)} endIcon={<ArrowRight />}>
            {content.trialCta}
          </Button>
          <Button
            href={company.demoUrl}
            target="_blank"
            rel="noopener"
            variant="secondary"
            endIcon={<ArrowUpRight />}
          >
            {content.demoCta}
          </Button>
        </div>
      </div>
      <details className={styles.spec}>
        <summary>{content.specLabel}</summary>
        <ul role="list">
          {content.spec.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}

/** Reduced motion and no JavaScript: each step with its drawing, finished. */
function Fallback({
  content,
  cues,
}: {
  content: IntegrationContent;
  cues: ReturnType<typeof buildCues>;
}) {
  return (
    <Container className={styles.static}>
      <ol role="list" className={styles.staticSteps} aria-labelledby={TITLE_ID}>
        {stepOrder.map((id, i) => (
          <li key={id} className={styles.staticStep}>
            <div className={styles.staticText}>
              <StepText content={content} id={id} index={i} />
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
