import { cx } from "@/lib/cx";
import styles from "./Timeline.module.css";

/** Where a milestone stands: behind, where things are now, or still ahead. */
export type MilestoneState = "done" | "current" | "next";

export type Milestone = {
  id: string;
  /** Short mono label above the title, such as a phase or a date. */
  label: string;
  title: string;
  text?: string;
  state: MilestoneState;
};

export type TimelineProps = {
  /** Accessible name of the list. */
  label: string;
  items: readonly Milestone[];
  /** Word read before the current milestone by assistive technology, such as "Ahora". */
  currentLabel: string;
  className?: string;
};

/**
 * A few milestones in order, on one ruled line: what is done, where things
 * stand now and what comes next. Horizontal from tablet up, vertical on
 * phones. The line is solid up to the current milestone and dashed after it,
 * so the reader sees how far along it is without any color.
 */
export function Timeline({ label, items, currentLabel, className }: TimelineProps) {
  return (
    <ol role="list" aria-label={label} className={cx(styles.root, className)}>
      {items.map((item) => (
        <li
          key={item.id}
          className={styles.item}
          data-state={item.state}
          aria-current={item.state === "current" ? "step" : undefined}
        >
          <span className={styles.marker} aria-hidden="true" />
          <p className={styles.label}>
            {item.state === "current" ? (
              <span className="visually-hidden">{currentLabel}: </span>
            ) : null}
            {item.label}
          </p>
          <h3 className={styles.title}>{item.title}</h3>
          {item.text ? <p className={styles.text}>{item.text}</p> : null}
        </li>
      ))}
    </ol>
  );
}
