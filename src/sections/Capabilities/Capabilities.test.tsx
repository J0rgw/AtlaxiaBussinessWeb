import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { dictionaries } from "@/content";
import { stateAt } from "@/lib/choreography/choreography";
import { Capabilities } from "./Capabilities";
import { chartLayers, cues, graphSwap, middleOf, stepOrder } from "./cues";

describe("Capabilities", () => {
  afterEach(() => {
    delete document.documentElement.dataset.motion;
  });

  it("opens on its cover: the section title names the region, the lead is read one sentence at a time", () => {
    const { capabilities } = dictionaries.es;
    const { container } = render(<Capabilities content={capabilities} />);

    expect(screen.getByRole("region", { name: capabilities.title })).toHaveAttribute(
      "id",
      "capabilities",
    );
    expect(
      screen.getAllByRole("heading", { level: 2, name: capabilities.title }).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(capabilities.eyebrow).length).toBeGreaterThan(0);
    const beats = Array.from(
      container.querySelectorAll('[data-cue^="intro-beat-"]'),
      (beat) => beat.textContent,
    );
    expect(beats).toEqual(capabilities.intro.beats.map((beat) => beat.text));
  });

  it("gives every step a heading and its text, in order, in the scene and in the static version", () => {
    const { capabilities } = dictionaries.es;
    render(<Capabilities content={capabilities} />);

    const lists = screen.getAllByRole("list", { name: capabilities.stepsLabel });
    expect(lists).toHaveLength(2);
    for (const list of lists) {
      const titles = within(list)
        .getAllByRole("heading", { level: 3 })
        .map((h) => h.textContent?.replace(/^\d+/, ""));
      expect(titles).toEqual(stepOrder.map((id) => capabilities.steps[id].title));
    }
    // One list per version: no hidden duplicate of the titles
    expect(
      screen.queryAllByRole("list", { hidden: true }).filter((l) => l.closest("[aria-hidden]")),
    ).toEqual([]);
  });

  it("keeps the two fixed messages: read only, and the decision stays with the operator", () => {
    const { capabilities } = dictionaries.es;
    render(<Capabilities content={capabilities} />);

    expect(screen.getAllByText("Solo lee: nunca toca el control.").length).toBeGreaterThan(0);
    expect(screen.getAllByText("La decisión sigue siendo suya.").length).toBeGreaterThan(0);
  });

  it("exposes the chart as one labelled image, marked as an illustration", () => {
    const { chart } = dictionaries.es.capabilities;
    render(<Capabilities content={dictionaries.es.capabilities} />);

    expect(screen.getAllByRole("img", { name: chart.description }).length).toBeGreaterThan(0);
    expect(screen.getAllByText(chart.label).length).toBeGreaterThan(0);
  });

  it("starts on the first step with the chart bare, and ends with every sheet laid down", () => {
    const start = stateAt(cues, 0);
    const end = stateAt(cues, 1);
    expect(start.get(`body-${stepOrder[0]}`)?.opacity ?? 1).toBe(1);
    for (const id of stepOrder.slice(1)) {
      expect(start.get(`title-${id}`)?.opacity).toBe(0);
      expect(start.get(`body-${id}`)?.opacity).toBe(0);
    }
    for (const layer of chartLayers) {
      expect(start.get(`layer-${layer}`)?.opacity).toBe(0);
      expect(end.get(`layer-${layer}`)?.opacity).toBe(1);
    }
    // It closes on how it works inside, with the five steps lit as a summary
    expect(end.get("inside")?.opacity).toBe(1);
    for (const id of stepOrder) {
      expect(end.get(`body-${id}`)?.opacity).toBe(0);
      expect(end.get(`title-${id}`)?.opacity ?? 1).toBe(1);
      expect(end.get(`words-${id}`)?.opacity ?? 1).toBe(1);
    }
  });

  it("reads one step at a time: its text under it, the titles read so far above", () => {
    stepOrder.forEach((id, i) => {
      const middle = stateAt(cues, middleOf(i));
      stepOrder.forEach((other, j) => {
        expect(middle.get(`body-${other}`)?.opacity ?? 1, `text ${other} at step ${id}`).toBe(
          other === id ? 1 : 0,
        );
        const title = middle.get(`title-${other}`)?.opacity ?? 1;
        const words = middle.get(`words-${other}`)?.opacity ?? 1;
        // A title read so far stays whole (its number at full contrast); only its words recede
        if (j < i) expect([title, words], `title ${other} read`).toEqual([1, 0.6]);
        if (j === i) expect([title, words], `title ${other} current`).toEqual([1, 1]);
        if (j > i) expect(title, `title ${other} to come`).toBe(0);
      });
      expect(middle.get("inside")?.opacity).toBe(0);
    });
  });

  it("keeps every title on screen from the moment it arrives", () => {
    stepOrder.forEach((id, i) => {
      const arrival = i / (stepOrder.length + 1) + 0.03;
      for (let progress = arrival; progress <= 1; progress += 0.0025) {
        const state = stateAt(cues, progress);
        const opacity =
          (state.get(`title-${id}`)?.opacity ?? 1) * (state.get(`words-${id}`)?.opacity ?? 1);
        expect(opacity, `${id} at ${progress.toFixed(4)}`).toBeGreaterThanOrEqual(0.6);
      }
    });
  });

  it("never shows two texts at once, and how it works inside only at the end", () => {
    for (let progress = 0; progress <= 1; progress += 0.0025) {
      const state = stateAt(cues, progress);
      const visible = [...stepOrder.map((id) => `body-${id}`), "inside"].filter(
        (name) => (state.get(name)?.opacity ?? 1) > 0.15,
      );
      expect(visible.length, `progress ${progress.toFixed(4)}`).toBeLessThanOrEqual(1);
      if (progress < stepOrder.length / (stepOrder.length + 1)) {
        expect(state.get("inside")?.opacity, `inside at ${progress.toFixed(4)}`).toBe(0);
      }
    }
  });

  it("on phones, shows one step at a time in the same place, then how it works inside", () => {
    // A step shows while its frame and its title are both lit
    const shown = (state: ReturnType<typeof stateAt>, id: string) =>
      (state.get(`step-${id}`)?.opacity ?? 1) * (state.get(`title-${id}`)?.opacity ?? 1);
    for (let progress = 0; progress <= 1; progress += 0.0025) {
      const state = stateAt(cues, progress);
      const visible = [
        ...stepOrder.filter((id) => shown(state, id) > 0.15),
        ...((state.get("inside")?.opacity ?? 1) > 0.15 ? ["inside"] : []),
      ];
      expect(visible.length, `progress ${progress.toFixed(4)}`).toBeLessThanOrEqual(1);
    }
    stepOrder.forEach((id, i) => {
      const middle = stateAt(cues, middleOf(i));
      expect(shown(middle, id), `step ${id}`).toBe(1);
      // The bar has one part filled per step reached
      stepOrder.forEach((other, j) => {
        expect(middle.get(`tick-${other}`)?.scaleX ?? 1, `bar ${other} at ${id}`).toBe(
          j <= i ? 1 : 0,
        );
      });
    });
    const end = stateAt(cues, middleOf(stepOrder.length));
    expect(stepOrder.filter((id) => shown(end, id) > 0)).toEqual([]);
    expect(end.get("inside")?.opacity).toBe(1);
  });

  it("gives step 5 the station as a graph: the chart until its mark is in, the graph from then to the end", () => {
    const last = stepOrder.length - 1;
    const shown = (progress: number) => {
      const state = stateAt(cues, progress);
      return [state.get("plot")?.opacity ?? 1, state.get("graph")?.opacity ?? 1];
    };
    // Steps 1 to 4 read the chart alone
    for (let i = 0; i < last; i++) expect(shown(middleOf(i)), `step ${i + 1}`).toEqual([1, 0]);
    // The "here" mark is fully in before the chart starts to leave
    expect(stateAt(cues, graphSwap[0]).get("layer-where")?.opacity).toBe(1);
    // Step 5 and the close read the graph alone
    expect(shown(middleOf(last))).toEqual([0, 1]);
    expect(shown(middleOf(stepOrder.length))).toEqual([0, 1]);
    expect(shown(1)).toEqual([0, 1]);
  });

  it("names the chart and the graph as two images, in the scene and in the static version", () => {
    const { chart } = dictionaries.es.capabilities;
    render(<Capabilities content={dictionaries.es.capabilities} />);

    expect(screen.getAllByRole("img", { name: chart.description })).toHaveLength(2);
    expect(screen.getAllByRole("img", { name: chart.graph.description })).toHaveLength(2);
    // The flagged signal and the process it belongs to are named on the graph
    expect(screen.getAllByText(chart.graph.processes.filling).length).toBeGreaterThan(0);
    expect(screen.getAllByText(chart.graph.legend.explains).length).toBeGreaterThan(0);
  });

  it("switches to the static version with reduced motion", () => {
    document.documentElement.dataset.motion = "reduce";
    const { container } = render(<Capabilities content={dictionaries.es.capabilities} />);

    expect(container.querySelector("[data-scene]")).toHaveAttribute("data-static");
  });

  it("renders in English", () => {
    const { capabilities } = dictionaries.en;
    render(<Capabilities content={capabilities} />);

    expect(
      screen.getAllByRole("heading", { level: 2, name: capabilities.title }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText("It only reads: it never touches the control system.").length,
    ).toBeGreaterThan(0);
  });
});
