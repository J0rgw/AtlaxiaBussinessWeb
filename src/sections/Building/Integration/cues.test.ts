import { describe, expect, it } from "vitest";
import { dictionaries } from "@/content";
import { stateAt } from "@/lib/choreography/choreography";
import { buildCues, settled, stepOrder, stretch } from "./cues";
import { fieldOrder } from "./geometry";

describe("Integration cues", () => {
  it("splits the scroll into four stretches, in order and without gaps", () => {
    const ranges = stepOrder.map((id) => stretch[id]);
    expect(ranges[0]![0]).toBe(0);
    expect(ranges.at(-1)![1]).toBe(1);
    ranges.slice(1).forEach(([from], i) => expect(from).toBe(ranges[i]![1]));
    for (const id of stepOrder) {
      const [from, to] = stretch[id];
      expect(settled[id]).toBeGreaterThan(from);
      expect(settled[id]).toBeLessThanOrEqual(to);
    }
  });

  it.each(["es", "en"] as const)(
    "types every letter of the sensor in both designs (%s)",
    (locale) => {
      const typed = dictionaries[locale].building.method.scene.ontology.typed;
      const targets = new Set(buildCues(typed).map((cue) => cue.target));
      for (const design of ["wide", "compact"]) {
        for (const field of fieldOrder) {
          [...typed[field]].forEach((_, i) => {
            expect(targets).toContain(`${design}-${field}-char-${i}`);
            expect(targets).toContain(`${design}-${field}-caret-${i}`);
          });
        }
      }
    },
  );

  it("shows one drawing at a time: each step's own when it settles", () => {
    const cues = buildCues(dictionaries.es.building.method.scene.ontology.typed);
    const visuals = ["visual-ontology", "visual-network", "visual-training", "visual-weekly"];
    stepOrder.forEach((id, i) => {
      const state = stateAt(cues, settled[id]);
      visuals.forEach((name, j) => expect(state.get(name)?.opacity ?? 1).toBe(i === j ? 1 : 0));
    });
  });
});
