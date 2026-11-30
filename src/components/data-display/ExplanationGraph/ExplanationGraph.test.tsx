import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExplanationGraph, type ExplanationEdge, type ExplanationNode } from "./ExplanationGraph";

const nodes: ExplanationNode[] = [
  { id: "a", x: 100, y: 100, label: "A-1", detail: "first", state: "anomaly" },
  { id: "b", x: 200, y: 40, label: "B-1", kind: "actuator", state: "related" },
  { id: "c", x: 20, y: 160, label: "C-1" },
];

const edges: ExplanationEdge[] = [
  { from: "b", to: "a", state: "explains" },
  { from: "c", to: "a" },
  { from: "c", to: "missing" },
];

describe("ExplanationGraph", () => {
  it("names the image when it has a description, and hides it when it has none", () => {
    const { rerender, container } = render(
      <ExplanationGraph width={240} height={200} nodes={nodes} edges={edges} description="Grafo" />,
    );
    expect(screen.getByRole("img", { name: "Grafo" })).toBeInTheDocument();

    rerender(<ExplanationGraph width={240} height={200} nodes={nodes} edges={edges} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("draws one mark per node, squares for actuators, and a ring on the anomaly", () => {
    const { container } = render(
      <ExplanationGraph width={240} height={200} nodes={nodes} edges={edges} />,
    );
    expect(container.querySelectorAll("[data-node]")).toHaveLength(3);
    expect(container.querySelectorAll('[data-node="related"] rect')).toHaveLength(1);
    // The anomaly: its node and the ring around it
    expect(container.querySelectorAll('[data-node="anomaly"] circle')).toHaveLength(2);
    expect(screen.getByText("first")).toBeInTheDocument();
  });

  it("draws directed edges between known nodes, the ones that explain on top", () => {
    const { container } = render(
      <ExplanationGraph width={240} height={200} nodes={nodes} edges={edges} />,
    );
    const lines = [...container.querySelectorAll("line[data-edge]")];
    expect(lines.map((line) => line.getAttribute("data-edge"))).toEqual(["context", "explains"]);
    for (const line of lines) {
      expect(line.getAttribute("marker-end")).toMatch(/^url\(#.+\)$/);
    }
  });

  it("stops each arrow short of the node it points to", () => {
    const { container } = render(
      <ExplanationGraph width={240} height={200} nodes={nodes} edges={edges} />,
    );
    const line = container.querySelector('line[data-edge="explains"]')!;
    const tip = { x: Number(line.getAttribute("x2")), y: Number(line.getAttribute("y2")) };
    const distance = Math.hypot(tip.x - 100, tip.y - 100);
    // Radius of the anomaly plus the gap
    expect(distance).toBeCloseTo(15, 0);
  });

  it("draws groups behind with their names, and extra marks on top", () => {
    render(
      <ExplanationGraph
        width={240}
        height={200}
        nodes={nodes}
        edges={edges}
        groups={[{ id: "g", label: "Proceso", x: 0, y: 0, w: 240, h: 200, state: "anomaly" }]}
      >
        <text>nota</text>
      </ExplanationGraph>,
    );
    expect(screen.getByText("Proceso")).toBeInTheDocument();
    expect(screen.getByText("nota")).toBeInTheDocument();
  });
});
