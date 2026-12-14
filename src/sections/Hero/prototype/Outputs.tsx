import { CircleCheck, CircleDashed } from "lucide-react";
import type { CSSProperties } from "react";
import { SignalChart } from "@/components/data-display/SignalChart";
import { Tag } from "@/components/primitives/Tag";
import styles from "./Outputs.module.css";

type Status = { kind: "today" | "developing"; label: string };

export type OutputsContent = {
  /** Accessible name of the group of outputs. */
  label: string;
  /** Said under every card: the pictures are illustrations, not measurements. */
  illustration: string;
  panel: {
    title: string;
    text: string;
    status: Status;
    chartDescription: string;
    legend: { observed: string; expected: string };
  };
  alerts: {
    title: string;
    text: string;
    status: Status;
    levelsLabel: string;
    rows: { label: string; level: number }[];
  };
  agent: {
    title: string;
    text: string;
    status: Status;
    turns: { who: "operator" | "atlaxia"; name: string; text: string }[];
  };
};

/** Synthetic signal for the panel: the expected band, and a trace that leaves it at the end. */
const N = 48;
const expected = Array.from(
  { length: N },
  (_, i) => 50 + 9 * Math.sin((i / (N - 1)) * Math.PI * 2.5),
);
const upper = expected.map((v) => v + 6);
const lower = expected.map((v) => v - 6);
const observed = expected.map((v, i) => {
  const t = i / (N - 1);
  return v + Math.sin(i * 12.9898) * 1.8 + (t > 0.72 ? ((t - 0.72) / 0.28) * 24 : 0);
});

type OutputsProps = {
  content: OutputsContent;
  /** Part of the scene (0 to 1) at which the first card arrives; the others follow. */
  from: number;
  /** Part of the scene in which the cards leave, all together. */
  leave: readonly [number, number];
};

/**
 * What ATLAXIA gives back, as three cards: the panel (every signal next to what
 * is expected), the alerts (which signal, which process, how far) and the agent
 * to talk to. Each carries whether it exists today or is in development.
 * Illustrations on synthetic data: not a capture of the product.
 */
export function Outputs({ content, from, leave }: OutputsProps) {
  const { panel, alerts, agent } = content;
  const card = (index: number) =>
    ({
      "--from": from + index * 0.025,
      "--leave0": leave[0],
      "--leave1": leave[1],
    }) as CSSProperties;
  const mark = (status: Status) => (
    <Tag
      tone={status.kind === "today" ? "neutral-strong" : "neutral-faint"}
      icon={status.kind === "today" ? <CircleCheck /> : <CircleDashed />}
    >
      {status.label}
    </Tag>
  );

  return (
    <ul role="list" aria-label={content.label} className={styles.outputs}>
      <li className={styles.card} style={card(0)}>
        <header className={styles.head}>
          <h3 className={styles.title}>{panel.title}</h3>
          {mark(panel.status)}
        </header>
        <p className={styles.text}>{panel.text}</p>
        <SignalChart
          className={styles.chart}
          width={360}
          height={120}
          domain={[20, 90]}
          series={[{ id: "observed", values: observed, role: "observed" }]}
          band={{ upper, lower }}
          deviations={[{ seriesId: "observed", index: N - 1 }]}
          description={panel.chartDescription}
          legend={[
            { key: "observed", label: panel.legend.observed },
            { key: "band", label: panel.legend.expected },
          ]}
        />
      </li>

      <li className={styles.card} style={card(1)}>
        <header className={styles.head}>
          <h3 className={styles.title}>{alerts.title}</h3>
          {mark(alerts.status)}
        </header>
        <p className={styles.text}>{alerts.text}</p>
        <div className={styles.levels} role="group" aria-label={alerts.levelsLabel}>
          {alerts.rows.map((row) => (
            <p key={row.label} className={styles.level}>
              <span>{row.label}</span>
              <span className={styles.meter} aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} data-on={i < row.level ? "" : undefined} />
                ))}
              </span>
              <span className={styles.figure}>{row.level} / 5</span>
            </p>
          ))}
        </div>
      </li>

      <li className={styles.card} style={card(2)} data-developing="">
        <header className={styles.head}>
          <h3 className={styles.title}>{agent.title}</h3>
          {mark(agent.status)}
        </header>
        <p className={styles.text}>{agent.text}</p>
        <div className={styles.chat}>
          {agent.turns.map((turn) => (
            <p key={turn.text} className={styles.turn} data-who={turn.who}>
              <span className={styles.who}>{turn.name}</span>
              {turn.text}
            </p>
          ))}
        </div>
      </li>

      <li className={styles.note} style={card(3)}>
        {content.illustration}
      </li>
    </ul>
  );
}
