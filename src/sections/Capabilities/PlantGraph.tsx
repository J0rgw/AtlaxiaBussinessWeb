import {
  ExplanationGraph,
  type ExplanationEdge,
  type ExplanationGroup,
  type ExplanationNode,
} from "@/components/data-display/ExplanationGraph";
import type { Dictionary } from "@/content";
import { cx } from "@/lib/cx";
import { TAGS, type Layout } from "./illustration";
import styles from "./CoherenceChart.module.css";

type ChartContent = Dictionary["capabilities"]["chart"];

type Drawing = {
  groups: { filling: Box; pumping: Box };
  /** Node positions; a drawing may leave some out. */
  at: Partial<Record<keyof typeof GRAPH_TAGS, readonly [number, number]>>;
  /** Second line under each tag: only where there is room. */
  details: boolean;
  anomalyNote: readonly [number, number];
  legend: readonly [number, number];
  /** "Pump and flow, as usual": only beside the steps. */
  usual?: readonly [number, number];
};

type Box = { x: number; y: number; w: number; h: number };

/** Tags of the station drawn as a graph: the chart's three, and three more signals of the station. */
export const GRAPH_TAGS = {
  ...TAGS,
  inflow: "FT-101",
  valve: "MV-101",
  pressure: "PT-102",
} as const;

/*
  Same size as the two drawings of the chart, so the graph takes the chart's
  place without anything moving. Nodes are signals, as in the product's XAI
  graph: the pump and the valve are actuator states (squares), the rest
  sensor readings (circles); the tank is the equipment LT-101 observes.
*/
const drawings: Record<"wide" | "narrow", Drawing> = {
  wide: {
    groups: {
      filling: { x: 8, y: 8, w: 196, h: 372 },
      pumping: { x: 224, y: 8, w: 488, h: 372 },
    },
    at: {
      valve: [106, 110],
      inflow: [106, 270],
      level: [350, 196],
      pump: [560, 92],
      outflow: [520, 250],
      pressure: [644, 296],
    },
    details: true,
    anomalyNote: [350, 166],
    legend: [240, 334],
    usual: [700, 362],
  },
  narrow: {
    groups: {
      filling: { x: 4, y: 4, w: 92, h: 292 },
      pumping: { x: 104, y: 4, w: 232, h: 292 },
    },
    at: {
      valve: [50, 92],
      inflow: [50, 196],
      level: [176, 152],
      pump: [290, 74],
      outflow: [290, 206],
    },
    details: false,
    anomalyNote: [176, 124],
    legend: [116, 264],
  },
};

const edges: ExplanationEdge[] = [
  { from: "valve", to: "inflow" },
  { from: "inflow", to: "level" },
  { from: "pump", to: "outflow" },
  { from: "pump", to: "pressure" },
  { from: "pressure", to: "outflow" },
  // The relations that explain the anomaly: with the pump on and the outflow up, the level should drop
  { from: "pump", to: "level", state: "explains" },
  { from: "outflow", to: "level", state: "explains" },
];

const roles: Record<
  keyof typeof GRAPH_TAGS,
  Pick<ExplanationNode, "kind" | "state" | "labelAt">
> = {
  level: { state: "anomaly" },
  pump: { kind: "actuator", state: "related", labelAt: "above" },
  outflow: { state: "related" },
  inflow: {},
  valve: { kind: "actuator", labelAt: "above" },
  pressure: {},
};

function graphOf(kind: "wide" | "narrow", c: ChartContent) {
  const d = drawings[kind];
  const nodes = Object.entries(d.at).map(([id, [x, y]]): ExplanationNode => {
    const key = id as keyof typeof GRAPH_TAGS;
    // Phones name only the flagged signal
    const detail = d.details || key === "level" ? c.graph.signals[key] : undefined;
    return { id, x, y, label: GRAPH_TAGS[key], detail, ...roles[key] };
  });
  const groups: ExplanationGroup[] = [
    { id: "filling", label: c.graph.processes.filling, ...d.groups.filling },
    { id: "pumping", label: c.levels.process, state: "anomaly", ...d.groups.pumping },
  ];
  return { d, nodes, groups, edges: edges.filter((e) => e.from in d.at && e.to in d.at) };
}

/** A short line and its name, as on the legend of a drawing. */
function Key({
  x,
  y,
  label,
  explains,
}: {
  x: number;
  y: number;
  label: string;
  explains?: boolean;
}) {
  return (
    <g>
      <line
        className={explains ? styles.keyExplains : styles.keyLearned}
        x1={x}
        x2={x + 22}
        y1={y - 4}
        y2={y - 4}
      />
      <text className={styles.label} x={x + 30} y={y}>
        {label}
      </text>
    </g>
  );
}

/**
 * The pumping station of the chart as the model reads it: signals grouped by
 * process, learned relations as arrows, the level flagged and the two
 * relations that explain it. Two drawings, like the chart, so labels keep
 * their size; the parent names the image.
 */
export function PlantGraph({ content, layout }: { content: ChartContent; layout: Layout }) {
  const kind = layout.narrow ? "narrow" : "wide";
  const { d, nodes, groups, edges: drawn } = graphOf(kind, content);
  const [nx, ny] = d.anomalyNote;
  const [lx, ly] = d.legend;
  return (
    <ExplanationGraph
      width={layout.width}
      height={layout.height}
      nodes={nodes}
      edges={drawn}
      groups={groups}
      className={layout.narrow ? styles.narrow : styles.wide}
    >
      <text className={cx(styles.label, styles.alert)} x={nx} y={ny} textAnchor="middle">
        {content.notes.anomaly}
      </text>
      <Key x={lx} y={ly} label={content.graph.legend.learned} />
      <Key x={lx} y={ly + 18} label={content.graph.legend.explains} explains />
      {d.usual ? (
        <text className={styles.label} x={d.usual[0]} y={d.usual[1]} textAnchor="end">
          {content.notes.usual}
        </text>
      ) : null}
    </ExplanationGraph>
  );
}
