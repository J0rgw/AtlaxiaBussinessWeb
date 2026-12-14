import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlantLayers3D } from "./PlantLayers3D";

const ranges = {
  physical: [0, 0.2],
  network: [0.2, 0.45],
  functional: [0.45, 0.7],
  influence: [0.7, 1.01],
} as const;

describe("PlantLayers3D", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("always carries the text alternative of the drawing", () => {
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
    render(
      <PlantLayers3D
        ranges={ranges}
        description="Planta con tres láminas."
        labels={{ controlRoom: "Sala de control" }}
      />,
    );

    expect(screen.getByText("Planta con tres láminas.")).toHaveClass("visually-hidden");
  });

  it("gives up quietly when the model cannot be loaded", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
    const { container } = render(
      <PlantLayers3D
        ranges={ranges}
        description="Planta."
        labels={{ controlRoom: "Sala de control" }}
      />,
    );

    await waitFor(() => expect(container.querySelector("[data-failed]")).not.toBeNull());
    expect(container.querySelector("canvas")).toBeNull();
  });
});
