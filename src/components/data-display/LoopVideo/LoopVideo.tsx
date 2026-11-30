"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./LoopVideo.module.css";

export type LoopVideoSource = {
  /** Video file (H.264 MP4 plays everywhere). */
  src: string;
  /** Still shown before it plays and, with reduced motion, instead of it. */
  poster: string;
  /** Intrinsic size, so the box is reserved before anything loads. */
  width: number;
  height: number;
};

export type LoopVideoProps = {
  /** The design for wide screens. */
  wide: LoopVideoSource;
  /** A narrower design for phones (below 40rem); without it the wide one scales down. */
  compact?: LoopVideoSource;
  /** What the video shows, for assistive technology. */
  label: string;
  /** Accessible names of the toggle. */
  pauseLabel: string;
  playLabel: string;
  /** Caption under the video, beside the toggle. */
  caption?: ReactNode;
  className?: string;
};

/**
 * A short silent demo that loops: it plays while on screen and pauses off it,
 * stays on its poster under reduced motion, and has its own pause button
 * (motion that runs more than five seconds must be stoppable). It downloads
 * nothing until it first plays, and only the design for the current width.
 */
export function LoopVideo({
  wide,
  compact,
  label,
  pauseLabel,
  playLabel,
  caption,
  className,
}: LoopVideoProps) {
  const root = useRef<HTMLElement>(null);
  // Paused by the visitor, or by the system asking for less motion
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) setPaused(true);
  }, []);

  useEffect(() => {
    const videos = [...(root.current?.querySelectorAll("video") ?? [])];
    if (typeof IntersectionObserver === "undefined") return;
    // A design hidden by the media query never intersects, so it never loads
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && !paused) video.play().catch(() => {});
        else video.pause();
      }
    });
    for (const video of videos) observer.observe(video);
    return () => observer.disconnect();
  }, [paused]);

  const video = (source: LoopVideoSource, which: "wide" | "compact") => (
    <video
      className={styles.video}
      data-design={compact ? which : undefined}
      src={source.src}
      poster={source.poster}
      width={source.width}
      height={source.height}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    />
  );

  return (
    <figure ref={root} className={cx(styles.root, className)}>
      {video(wide, "wide")}
      {compact ? video(compact, "compact") : null}
      <figcaption className={styles.footer}>
        {caption ? <span className={styles.caption}>{caption}</span> : null}
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          <span className="visually-hidden">{paused ? playLabel : pauseLabel}</span>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            {paused ? (
              <path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" />
            ) : (
              <path d="M4.5 3h2.2v10H4.5zM9.3 3h2.2v10H9.3z" />
            )}
          </svg>
        </button>
      </figcaption>
    </figure>
  );
}
