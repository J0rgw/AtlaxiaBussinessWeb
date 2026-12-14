import { Section } from "@/components/primitives/Section";
import { SectionIntro } from "@/components/storytelling/SectionIntro";
import type { Dictionary } from "@/content";
import { chapterNumber } from "@/content/shared/sections";
import { layerRanges } from "@/sections/Plant/layerRanges";
import { PlantLayers } from "@/sections/Plant/PlantLayers";
import type { PlantStep } from "@/sections/Plant/PlantRise";
import { IntroFigure, introFigureCues } from "./IntroFigure";
import { layerOrder } from "./layers";
import styles from "./Building.module.css";

type BuildingContent = Dictionary["building"];

const introCues = introFigureCues();

export type BuildingProps = {
  content: BuildingContent;
};

/**
 * The model of the plant in four layers. The cover: the title lights up as
 * the page scrolls and the four sheets stack up as the lead is read. Then the
 * same plant of "Qué hacemos", in 3D: the layers come apart from it one after
 * another (the three that describe it, the one the model learns) and a card at
 * the foot says what each represents. Without the scroll, or without WebGL,
 * the four cards and the text of the drawing remain.
 */
export function Building({ content }: BuildingProps) {
  const steps: PlantStep[] = layerOrder.map((id) => ({
    id,
    title: content.layers[id].name,
    text: content.layers[id].body,
    from: layerRanges[id][0],
    to: layerRanges[id][1],
  }));

  return (
    <Section id="building" labelledBy="building-title" tone="dark" className={styles.section}>
      <SectionIntro
        titleId="building-title"
        index={chapterNumber("building")}
        eyebrow={content.eyebrow}
        title={content.title}
        emphasis={content.intro.emphasis}
        beats={content.intro.beats}
        figure={<IntroFigure layers={content.layers} />}
        figureCues={introCues}
        length={2.5}
      />
      <PlantLayers
        steps={steps}
        stepsLabel={content.title}
        ranges={layerRanges}
        description={content.scene.description}
        labels={{ controlRoom: content.scene.controlRoom }}
      />
    </Section>
  );
}
