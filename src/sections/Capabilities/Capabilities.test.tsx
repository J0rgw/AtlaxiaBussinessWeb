import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { dictionaries } from "@/content";
import { cues } from "@/sections/Plant/cues.generated";
import { Capabilities } from "./Capabilities";

describe("Capabilities", () => {
  const { capabilities } = dictionaries.es;

  it("opens on its cover: the section title names the region, the lead is read one sentence at a time", () => {
    const { container } = render(<Capabilities content={capabilities} />);

    expect(screen.getByRole("region", { name: capabilities.title })).toHaveAttribute(
      "id",
      "capabilities",
    );
    expect(
      screen.getAllByRole("heading", { level: 2, name: capabilities.title }).length,
    ).toBeGreaterThan(0);
    const beats = Array.from(
      container.querySelectorAll('[data-cue^="intro-beat-"]'),
      (beat) => beat.textContent,
    );
    expect(beats).toEqual(capabilities.intro.beats.map((beat) => beat.text));
  });

  it("tells the problem first and then the five steps, in order, each with its text", () => {
    render(<Capabilities content={capabilities} />);

    const list = screen.getByRole("list", { name: capabilities.stepsLabel });
    const titles = within(list)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(titles).toEqual([
      capabilities.journey.problem.title,
      ...(["observe", "system", "normal", "mismatch", "where"] as const).map(
        (id) => capabilities.steps[id].title,
      ),
    ]);
    for (const id of ["observe", "system", "normal", "mismatch", "where"] as const) {
      expect(within(list).getByText(capabilities.steps[id].body)).toBeInTheDocument();
    }
  });

  it("keeps the stretches of the steps in order and apart, on the generated timeline", () => {
    const ranges = [
      cues.steps.problem,
      cues.steps.read,
      cues.steps.relate,
      cues.steps.learn,
      cues.steps.detect,
      cues.steps.outputs,
    ];
    ranges.forEach(([from, to], i) => {
      expect(to).toBeGreaterThan(from);
      if (i > 0) expect(from).toBeGreaterThanOrEqual(ranges[i - 1]![1] - 1e-9);
    });
  });

  it("marks what exists today and what is in development, and keeps the two fixed messages", () => {
    render(<Capabilities content={capabilities} />);

    const { status } = capabilities.journey;
    expect(screen.getAllByText(status.today).length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText(status.developing).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Solo lee: nunca toca el control.").length).toBeGreaterThan(0);
    expect(screen.getAllByText("La decisión sigue siendo suya.").length).toBeGreaterThan(0);
  });

  it("says what comes out in three cards, marked as an illustration with synthetic data", () => {
    render(<Capabilities content={capabilities} />);

    const { outputs } = capabilities.journey;
    const group = screen.getByRole("list", { name: outputs.label });
    const titles = within(group)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(titles).toEqual([outputs.panel.title, outputs.alerts.title, outputs.agent.title]);
    expect(within(group).getByText(outputs.illustration)).toBeInTheDocument();
    // The anomaly levels run from 0 to 5; the agent does not state a cause
    expect(
      within(group).getByRole("group", { name: outputs.alerts.levelsLabel }),
    ).toBeInTheDocument();
    expect(group).toHaveTextContent("debe comprobarse");
  });

  it("describes the drawing in words, and does not promise what it cannot show", () => {
    const { container } = render(<Capabilities content={capabilities} />);

    expect(screen.getByText(capabilities.journey.description)).toHaveClass("visually-hidden");
    expect(container.textContent).not.toMatch(/mejora cada semana|zero trust|certificad[oa]s?\b/i);
  });

  it("closes on how it works inside", () => {
    render(<Capabilities content={capabilities} />);

    expect(screen.getByText(capabilities.inside.label)).toBeInTheDocument();
    expect(screen.getByText(capabilities.inside.body, { exact: false })).toBeInTheDocument();
  });
});
