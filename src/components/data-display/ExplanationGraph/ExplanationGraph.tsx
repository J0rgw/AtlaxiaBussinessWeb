import { useId, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./ExplanationGraph.module.css";

export type ExplanationNode = {
  id: string;
  /** Position in the graph coordinate space (see `width` and `height`). */
  x: number;
  y: number;
  /** Short name, such as an instrument tag. */
  label: string;
  /** Optional second line under the label. */
  detail?: string;
  /** "measure": a sensor reading (circle). "actuator": a pump or valve state (square). */
  kind?: "measure" | "actuator";
  /**
   * "anomaly": flagged by the model. "related": its signals behind the
   * relations that explain it. "context": the rest of the system.
   */
  state?: "anomaly" | "related" | "context";
  /** Where the label goes. */
  labelAt?: "below" | "above" | "left" | "right";
};

export type ExplanationEdge = {
  /** Directed: the relation goes from one signal to another. */
  from: string;
  to: string;
  /** "explains": a relation behind the anomaly, highlighted. "context": the rest. */
  state?: "explains" | "context";
};

export type ExplanationGroup = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** A group holding the anomaly is outlined in the alert color. */
  state?: "anomaly" | "context";
};

export type ExplanationGraphProps = {
  nodes: ExplanationNode[];
  edges: ExplanationEdge[];
  /** Areas the nodes belong to, such as the processes of a plant. Drawn behind. */
  groups?: ExplanationGroup[];
  /** Coordinate space. Text is set in these units, so pick it close to the size on screen. */
  width: number;
  height: number;
  /** Text alternative. Without it the drawing is decorative (its container names it). */
  description?: string;
  /** Extra marks in the same coordinate space (notes, legends), drawn on top. */
  children?: ReactNode;
  className?: string;
};

const SIZE = { anomaly: 11, related: 8, context: 6 } as const;
/** Room between the edge of a node and the tip of an arrow. */
const GAP = 4;

const fmt = (n: number) => Number(n.toFixed(1));

/**
 * Signals as nodes, learned relations as directed edges, and the areas they
 * belong to. It shows how a model reads an anomaly: the flagged signal, the
 * relations that explain it and the signals they come from; the rest stays
 * quiet. A static drawing: any motion belongs to the scene around it.
 */
export function ExplanationGraph({
  nodes,
  edges,
  groups = [],
  width,
  height,
  description,
  children,
  className,
}: ExplanationGraphProps) {
  const id = useId();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const arrow = (state: string) => `${id}-arrow-${state}`;
  // Context edges first, so the ones that explain are drawn on top
  const ordered = [...edges].sort(
    (a, b) => Number(a.state === "explains") - Number(b.state === "explains"),
  );

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cx(styles.graph, className)}
      focusable="false"
      {...(description
        ? { role: "img", "aria-label": description }
        : { "aria-hidden": true as const })}
    >
      <defs>
        {(["explains", "context"] as const).map((state) => (
          <marker
            key={state}
            id={arrow(state)}
            viewBox="0 0 8 8"
            refX={8}
            refY={4}
            markerWidth={state === "explains" ? 7 : 6}
            markerHeight={state === "explains" ? 7 : 6}
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M0 0L8 4L0 8Z" className={styles[`${state}Head`]} />
          </marker>
        ))}
      </defs>

      {groups.map((group) => (
        <g key={group.id} className={styles[group.state ?? "context"]}>
          <rect className={styles.group} x={group.x} y={group.y} width={group.w} height={group.h} />
          <text className={styles.groupLabel} x={group.x + 8} y={group.y + 16}>
            {group.label}
          </text>
        </g>
      ))}

      {ordered.map((edge) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) return null;
        const state = edge.state ?? "context";
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.hypot(dx, dy) || 1;
        const start = SIZE[from.state ?? "context"] + GAP;
        const end = SIZE[to.state ?? "context"] + GAP;
        return (
          <line
            key={`${edge.from}-${edge.to}`}
            data-edge={state}
            className={styles[state]}
            x1={fmt(from.x + (dx / length) * start)}
            y1={fmt(from.y + (dy / length) * start)}
            x2={fmt(to.x - (dx / length) * end)}
            y2={fmt(to.y - (dy / length) * end)}
            markerEnd={`url(#${arrow(state)})`}
          />
        );
      })}

      {nodes.map((node) => {
        const state = node.state ?? "context";
        const r = SIZE[state];
        const at = node.labelAt ?? "below";
        const lines = node.detail ? [node.label, node.detail] : [node.label];
        const anchor = at === "left" ? "end" : at === "right" ? "start" : "middle";
        const lx = at === "left" ? node.x - r - 8 : at === "right" ? node.x + r + 8 : node.x;
        // First baseline: under the node, over it, or level with it
        const ly =
          at === "below"
            ? node.y + r + 14
            : at === "above"
              ? node.y - r - 8 - (lines.length - 1) * 13
              : node.y + 4 - ((lines.length - 1) * 13) / 2;
        return (
          <g key={node.id} data-node={state} className={styles[state]}>
            {state === "anomaly" ? (
              <circle className={styles.halo} cx={node.x} cy={node.y} r={r + 6} />
            ) : null}
            {node.kind === "actuator" ? (
              <rect
                className={styles.node}
                x={node.x - r}
                y={node.y - r}
                width={r * 2}
                height={r * 2}
              />
            ) : (
              <circle className={styles.node} cx={node.x} cy={node.y} r={r} />
            )}
            <text className={styles.label} x={lx} y={ly} textAnchor={anchor}>
              {lines.map((line, i) => (
                <tspan
                  key={i}
                  x={lx}
                  dy={i === 0 ? 0 : 13}
                  className={i === 0 ? styles.tag : styles.detail}
                >
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}

      {children}
    </svg>
  );
}
