import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockIntersectionObserver } from "@/test/intersectionObserver";
import { LoopVideo, type LoopVideoProps } from "./LoopVideo";

const props: LoopVideoProps = {
  wide: { src: "/wide.mp4", poster: "/wide.webp", width: 1520, height: 1180 },
  compact: { src: "/compact.mp4", poster: "/compact.webp", width: 716, height: 1160 },
  label: "Demo of the form",
  caption: "The form, one field at a time",
  pauseLabel: "Pause",
  playLabel: "Play",
};

describe("LoopVideo", () => {
  let io: ReturnType<typeof mockIntersectionObserver>;
  let play: ReturnType<typeof vi.fn<() => Promise<void>>>;
  let pause: ReturnType<typeof vi.fn<() => void>>;
  beforeEach(() => {
    io = mockIntersectionObserver();
    play = vi.fn(() => Promise.resolve());
    pause = vi.fn<() => void>();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
  });
  afterEach(() => {
    io.restore();
    vi.restoreAllMocks();
    document.documentElement.removeAttribute("data-motion");
  });

  // The observer mock finds its targets by id
  const videos = (container: HTMLElement) => {
    const [wide, compact] = Array.from(container.querySelectorAll("video"));
    if (!wide || !compact) throw new Error("expected two videos");
    wide.id = "wide";
    compact.id = "compact";
    return { wide, compact };
  };

  it("renders both designs, silent and looping, loading nothing up front", () => {
    const { container } = render(<LoopVideo {...props} />);
    const { wide, compact } = videos(container);
    expect(wide).toHaveAttribute("src", "/wide.mp4");
    expect(wide).toHaveAttribute("poster", "/wide.webp");
    expect(wide).toHaveAttribute("data-design", "wide");
    expect(compact).toHaveAttribute("data-design", "compact");
    for (const video of [wide, compact]) {
      expect(video.muted).toBe(true);
      expect(video.loop).toBe(true);
      expect(video).toHaveAttribute("preload", "none");
      expect(video).toHaveAttribute("aria-label", "Demo of the form");
    }
    expect(screen.getByText("The form, one field at a time").closest("figcaption")).not.toBeNull();
  });

  it("plays on screen and pauses off it", () => {
    const { container } = render(<LoopVideo {...props} />);
    videos(container);
    io.setIntersecting("wide", true);
    expect(play).toHaveBeenCalledTimes(1);
    io.setIntersecting("wide", false);
    expect(pause).toHaveBeenCalledTimes(1);
  });

  it("lets the visitor pause and resume it", () => {
    const { container } = render(<LoopVideo {...props} />);
    videos(container);
    const toggle = screen.getByRole("button", { name: "Pause" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Play" })).toHaveAttribute("aria-pressed", "true");
    io.setIntersecting("wide", true);
    expect(play).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    io.setIntersecting("wide", true);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("stays on its poster when less motion is asked for", () => {
    document.documentElement.dataset.motion = "reduce";
    const { container } = render(<LoopVideo {...props} />);
    videos(container);
    io.setIntersecting("wide", true);
    expect(play).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
  });

  it("works with a single design", () => {
    const { container } = render(<LoopVideo {...props} compact={undefined} />);
    const only = container.querySelectorAll("video");
    expect(only).toHaveLength(1);
    expect(only[0]).not.toHaveAttribute("data-design");
  });
});
