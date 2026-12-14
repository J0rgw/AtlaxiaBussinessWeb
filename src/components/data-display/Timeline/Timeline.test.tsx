import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Timeline, type Milestone } from "./Timeline";

const items: Milestone[] = [
  { id: "a", label: "Fase 1", title: "Hecho", text: "Ya pasó.", state: "done" },
  { id: "b", label: "Fase 2", title: "Ahora", state: "current" },
  { id: "c", label: "Fase 3", title: "Después", text: "Todavía no.", state: "next" },
];

describe("Timeline", () => {
  it("lists the milestones in order under its accessible name", () => {
    render(<Timeline label="Trayectoria" currentLabel="Ahora" items={items} />);

    const list = screen.getByRole("list", { name: "Trayectoria" });
    const titles = within(list)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(titles).toEqual(["Hecho", "Ahora", "Después"]);
  });

  it("marks only the current milestone, and says so to assistive technology", () => {
    render(<Timeline label="Trayectoria" currentLabel="Estamos aquí" items={items} />);

    const entries = screen.getAllByRole("listitem");
    expect(entries.map((li) => li.getAttribute("aria-current"))).toEqual([null, "step", null]);
    expect(entries[1]).toHaveTextContent("Estamos aquí: Fase 2");
    expect(entries.map((li) => li.dataset.state)).toEqual(["done", "current", "next"]);
  });

  it("leaves the text out when a milestone has none", () => {
    render(<Timeline label="Trayectoria" currentLabel="Ahora" items={items} />);

    expect(screen.getAllByRole("listitem")[1]!.querySelectorAll("p")).toHaveLength(1);
  });
});
