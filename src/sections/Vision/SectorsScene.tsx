import { ScrubFigure } from "@/components/data-display/ScrubFigure";
import { ScrubLottie } from "@/components/data-display/ScrubLottie";
import { ParallaxLayer, ScrollScene, ScrollTrack } from "@/components/storytelling/ScrollScene";
import type { Dictionary } from "@/content";
import styles from "./VisionScenes.module.css";

type SectorsContent = Dictionary["vision"]["scenes"]["sectors"];
type SectorId = keyof SectorsContent["items"];

/** Water only: the other sectors are one line under the heading (owner, 2026-12-13). */
const sectors: SectorId[] = ["water"];

/*
  ScrollTrack centers panel i at progress (START + i) / (START + 2): the first
  panel enters a little more than half a step right of center and the last one
  ends centered. Each drawing plays while its panel slides from the previous
  center to its own.
*/
const START = 0.55;
const TRAVEL = START + (sectors.length - 1);
const centerOf = (index: number) => (START + index) / TRAVEL;
const rangeOf = (index: number): [number, number] => [
  index === 0 ? 0 : centerOf(index - 1),
  centerOf(index),
];

/**
 * Which drawings play: the Lottie P&ID sketches (public/animations, the
 * approved ones) or the isometric anatomy models of the same storyboards
 * (public/animations/anatomy, scripts/anatomy).
 */
export type SceneDrawing = "lottie" | "anatomy";

type SectorsSceneProps = {
  content: SectorsContent;
  drawing?: SceneDrawing;
};

/** The anatomy sector models are drawn on a 600 x 400 sheet. */
const ANATOMY_ASPECT = 3 / 2;

/** Opacity of a sector that is not the one in the center: present, but not competing. */
const DIM = 0.28;
/** The first sector fades in right after the scene pins (its drawing starts empty). */
const FIRST_IN: [number, number] = [0, 0.06];

/**
 * Scene B, "Dónde empezamos": the heading holds while the water sector
 * slides in sideways; the possible expansion sectors are one line under it. Each sector is one column (its name over its drawing),
 * clearly apart from the next. Only the sector in the center is at full
 * strength; its neighbours are dimmed, so two names never compete. The name
 * rises into place (vertical parallax) and the drawing plays as it arrives.
 */
export function SectorsScene({ content, drawing = "lottie" }: SectorsSceneProps) {
  const last = sectors.length - 1;
  return (
    <ScrollScene length={2} stageClassName={styles.stage}>
      <ParallaxLayer className={styles.grid} x={["0vw", "-8vw"]} opacity={[0.6, 0.4]} />

      <div className={styles.sectorsLayout}>
        {/* No sideways travel: it would eat the gutter, and the title would leave the page's margin */}
        <ParallaxLayer className={styles.heading}>
          <h3 className={styles.title}>{content.title}</h3>
          <p className={styles.expansion}>{content.expansion}</p>
        </ParallaxLayer>

        <ScrollTrack start={START} className={styles.track}>
          {sectors.map((id, index) => {
            const range = rangeOf(index);
            const center = centerOf(index);
            // The last sector never dims: its fade-out range starts after the scene ends
            const next = index === last ? 2 : centerOf(index + 1);
            return (
              <li key={id} className={styles.panel}>
                {/*
                  Brightens as it reaches the center, dims as it leaves. The first
                  sector is hidden until the scene is pinned, so nothing shows
                  while the heading is still moving into place.
                */}
                <ParallaxLayer
                  className={styles.panelFocus}
                  opacity={index === 0 ? [0, 1] : [DIM, 1]}
                  range={index === 0 ? FIRST_IN : range}
                >
                  <ParallaxLayer
                    className={styles.panelBody}
                    opacity={[1, DIM]}
                    range={[center, next]}
                  >
                    {/*
                      With a single sector its name and note only repeat the heading ("Empezamos por
                      el agua"): they stay for assistive technology and leave the page.
                    */}
                    <ParallaxLayer
                      y={["1.5rem", "0rem"]}
                      range={range}
                      className={sectors.length === 1 ? "visually-hidden" : undefined}
                    >
                      <h4 className={styles.sectorName}>{content.items[id].name}</h4>
                      {/* Where ATLAXIA starts, or a possible expansion: never presence */}
                      <p className={styles.sectorNote}>{content.items[id].note}</p>
                    </ParallaxLayer>
                    <div className={styles.panelDrawing} data-drawing={drawing}>
                      {drawing === "anatomy" ? (
                        <ScrubFigure
                          src={`/animations/anatomy/sector-${id}`}
                          range={range}
                          align="start"
                          aspect={ANATOMY_ASPECT}
                          className={styles.figure}
                        />
                      ) : (
                        <ScrubLottie
                          src={`/animations/sector-${id}.json`}
                          range={range}
                          align="start"
                          className={styles.lottie}
                        />
                      )}
                    </div>
                  </ParallaxLayer>
                </ParallaxLayer>
                <p className="visually-hidden">{content.items[id].description}</p>
              </li>
            );
          })}
        </ScrollTrack>
      </div>
    </ScrollScene>
  );
}
