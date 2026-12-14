import { Container } from "@/components/primitives/Container";
import { Section } from "@/components/primitives/Section";
import { SectionIntro } from "@/components/storytelling/SectionIntro";
import type { Dictionary } from "@/content";
import { chapterNumber } from "@/content/shared/sections";
import { cues } from "@/sections/Plant/cues.generated";
import { Outputs } from "@/sections/Plant/Outputs";
import { PlantRise, type PlantStep } from "@/sections/Plant/PlantRise";
import styles from "./Capabilities.module.css";

type CapabilitiesContent = Dictionary["capabilities"];
type StepId = keyof CapabilitiesContent["steps"];

/**
 * The five steps of the story, each on its stretch of the plant journey, and whether what it
 * shows exists in the demo today or is still being built (INCYDE pitch, DEC-142).
 */
const journey: Array<{
  id: StepId;
  range: readonly [number, number];
  status?: "today" | "developing";
  compact?: boolean;
}> = [
  { id: "observe", range: cues.steps.read, status: "today" },
  { id: "system", range: cues.steps.relate, status: "developing" },
  { id: "normal", range: cues.steps.learn, status: "today" },
  { id: "mismatch", range: cues.steps.detect, status: "today" },
  // The last step shares the stage with the three cards of what ATLAXIA gives back
  { id: "where", range: cues.steps.outputs, compact: true },
];

export type CapabilitiesProps = {
  content: CapabilitiesContent;
};

/**
 * What ATLAXIA does. The cover: the title lights up as the page scrolls and
 * the lead states the problem, one sentence at a time. Then one plant that
 * the scroll builds from its plan and reads, step by step: the instruments and
 * their cables to the unit that reads them, the relations between signals,
 * what is expected of each one, where one leaves what is expected, and what
 * comes out (dashboard, alerts, agent). It closes on how it works inside. The
 * model of the plant in four layers is told in "Qué estamos construyendo".
 */
export function Capabilities({ content }: CapabilitiesProps) {
  const { journey: text } = content;
  const steps: PlantStep[] = [
    {
      id: "problem",
      title: text.problem.title,
      text: text.problem.text,
      from: cues.steps.problem[0],
      to: cues.steps.problem[1],
    },
    ...journey.map(({ id, range, status, compact }): PlantStep => {
      const step: { title: string; body: string; note?: string } = content.steps[id];
      return {
        id,
        title: step.title,
        text: step.body,
        note: step.note,
        status: status ? { kind: status, label: text.status[status] } : undefined,
        compact,
        from: range[0],
        to: range[1],
      };
    }),
  ];

  return (
    <Section id="capabilities" labelledBy="capabilities-title">
      <SectionIntro
        titleId="capabilities-title"
        index={chapterNumber("capabilities")}
        eyebrow={content.eyebrow}
        title={content.title}
        emphasis={content.intro.emphasis}
        beats={content.intro.beats}
        length={3}
      />

      <PlantRise
        steps={steps}
        stepsLabel={content.stepsLabel}
        description={text.description}
        outputs={
          <Outputs
            content={text.outputs}
            statusLabels={text.status}
            from={cues.outputs.from}
            leave={cues.outputs.leave}
          />
        }
      />

      <Container>
        <p className={styles.inside}>
          <span className={styles.insideLabel}>{content.inside.label}</span>
          {content.inside.body}
        </p>
      </Container>
    </Section>
  );
}
