import type { CSSProperties, ReactNode } from "react";
import { Check, Cpu, FileJson, Lock, RefreshCw, ShieldCheck } from "lucide-react";
import { CueElement } from "@/components/storytelling/ChoreographedScene";
import type { Dictionary } from "@/content";
import { cx } from "@/lib/cx";
import { WEEKS } from "./cues";
import { SIZE, place, type Box, type Design } from "./geometry";
import styles from "./Stages.module.css";

type SceneContent = Dictionary["building"]["method"]["scene"];

const icon = { strokeWidth: 1.6, "aria-hidden": true } as const;

function Drawing({ design, children }: { design: Design; children: ReactNode }) {
  return <div className={cx(styles.drawing, styles[design])}>{children}</div>;
}

/** A positioned box (em of the drawing) whose text is one level in. */
function At({ box, className, children }: { box: Box; className?: string; children?: ReactNode }) {
  return (
    <div className={cx(styles.at, className)} style={place(box)}>
      {children}
    </div>
  );
}

/* ---------- 2. The OT network ---------- */

type NetGeometry = {
  field: Box;
  plc: Box;
  scada: Box;
  bus: Box;
  busLabel: Box;
  links: { field: Box; plc: Box; scada: Box; computer: Box };
  fieldAxis: "x" | "y";
  permission: Box;
  computer: Box;
  file: Box;
  listen: Box;
};

const net: Record<Design, NetGeometry> = {
  wide: {
    field: { x: 40, y: 70, w: 210, h: 160 },
    plc: { x: 304, y: 120, w: 150, h: 60 },
    scada: { x: 560, y: 120, w: 160, h: 60 },
    bus: { x: 280, y: 299, w: 440, h: 2 },
    busLabel: { x: 280, y: 270, w: 160, h: 20 },
    links: {
      field: { x: 250, y: 144, w: 54, h: 12 },
      plc: { x: 373, y: 180, w: 12, h: 120 },
      scada: { x: 634, y: 180, w: 12, h: 120 },
      computer: { x: 534, y: 300, w: 12, h: 100 },
    },
    fieldAxis: "x",
    permission: { x: 420, y: 333, w: 240, h: 34 },
    computer: { x: 430, y: 400, w: 220, h: 110 },
    file: { x: 455, y: 404, w: 170, h: 32 },
    listen: { x: 430, y: 520, w: 220, h: 20 },
  },
  compact: {
    field: { x: 20, y: 14, w: 320, h: 96 },
    plc: { x: 20, y: 142, w: 140, h: 44 },
    scada: { x: 200, y: 142, w: 140, h: 44 },
    bus: { x: 20, y: 229, w: 320, h: 2 },
    busLabel: { x: 20, y: 236, w: 140, h: 16 },
    links: {
      field: { x: 84, y: 110, w: 12, h: 32 },
      plc: { x: 84, y: 186, w: 12, h: 44 },
      scada: { x: 264, y: 186, w: 12, h: 44 },
      computer: { x: 174, y: 230, w: 12, h: 102 },
    },
    fieldAxis: "y",
    permission: { x: 60, y: 266, w: 240, h: 30 },
    computer: { x: 80, y: 332, w: 200, h: 86 },
    file: { x: 95, y: 336, w: 170, h: 28 },
    listen: { x: 80, y: 422, w: 200, h: 16 },
  },
};

const fieldTags = ["LT-101", "P-101", "FT-102", "PT-102"];

/** A link between two parts of the network; data runs along it as dots. */
function Link({ box, axis, flow }: { box: Box; axis: "x" | "y"; flow?: string }) {
  return (
    <div className={cx(styles.link, styles[`link-${axis}`])} style={place(box)}>
      {flow ? <CueElement name={flow} className={cx(styles.flow, styles[`flow-${axis}`])} /> : null}
    </div>
  );
}

export function NetworkStage({ content, design }: { content: SceneContent; design: Design }) {
  const g = net[design];
  const c = content.network;
  const p = `${design}-net`;
  return (
    <Drawing design={design}>
      <CueElement name={`${p}-field`} className={cx(styles.node, styles.at)} style={place(g.field)}>
        <span className={styles.nodeLabel}>{c.field}</span>
        <span className={styles.tags}>
          {fieldTags.map((tag) => (
            <span key={tag} className={cx(styles.tag, tag === "PT-102" ? styles.tagNew : null)}>
              {tag}
            </span>
          ))}
        </span>
      </CueElement>
      <Link box={g.links.field} axis={g.fieldAxis} flow={`${p}-flow-field`} />
      <CueElement
        name={`${p}-plc`}
        className={cx(styles.node, styles.at, styles.center)}
        style={place(g.plc)}
      >
        <span className={styles.nodeLabel}>{c.controllers}</span>
      </CueElement>
      <Link box={g.links.plc} axis="y" flow={`${p}-flow-plc`} />
      <CueElement
        name={`${p}-scada`}
        className={cx(styles.node, styles.at, styles.center)}
        style={place(g.scada)}
      >
        <span className={styles.nodeLabel}>{c.scada}</span>
      </CueElement>
      <Link box={g.links.scada} axis="y" />
      <CueElement name={`${p}-bus`} className={cx(styles.bus, styles.at)} style={place(g.bus)} />
      <At box={g.busLabel}>
        <span className={styles.mono}>{c.network}</span>
      </At>

      {/* The computer's link: closed until the OT manager's permission opens it */}
      <Link box={g.links.computer} axis="y" />
      <CueElement
        name={`${p}-link-live`}
        className={cx(styles.link, styles["link-y"], styles.live)}
        style={place(g.links.computer)}
      >
        <CueElement name={`${p}-flow-computer`} className={cx(styles.flow, styles["flow-y"])} />
      </CueElement>
      <CueElement
        name={`${p}-permission`}
        className={cx(styles.permission, styles.at)}
        style={place(g.permission)}
      >
        <span className={styles.permissionIcon}>
          <CueElement as="span" name={`${p}-lock`} className={styles.swap}>
            <Lock {...icon} />
          </CueElement>
          <CueElement as="span" name={`${p}-check`} className={cx(styles.swap, styles.ok)}>
            <ShieldCheck {...icon} />
          </CueElement>
        </span>
        <span className={styles.small}>{c.permission}</span>
      </CueElement>

      <CueElement
        name={`${p}-computer`}
        className={cx(styles.computer, styles.at)}
        style={place(g.computer)}
      >
        <span className={styles.computerHead}>
          <Cpu {...icon} className={styles.accent} />
          <span>
            <span className={styles.nodeLabel}>{c.computer}</span>
            <span className={cx(styles.mono, styles.muted)}>{c.inPlant}</span>
          </span>
        </span>
        <CueElement as="span" name={`${p}-file-in`} className={styles.fileIn}>
          <FileJson {...icon} />
          <span className={styles.monoSmall}>{c.file}</span>
          <Check {...icon} className={styles.ok} />
        </CueElement>
      </CueElement>
      <CueElement
        name={`${p}-listen`}
        className={cx(styles.at, styles.listen)}
        style={place(g.listen)}
      >
        <span className={styles.mono}>{c.listen}</span>
      </CueElement>

      {/* The inventory from the configurator, on its way in */}
      <CueElement name={`${p}-file`} className={cx(styles.file, styles.at)} style={place(g.file)}>
        <FileJson {...icon} />
        <span className={styles.monoSmall}>{c.file}</span>
      </CueElement>
    </Drawing>
  );
}

/* ---------- 3. Tuning the model ---------- */

type TrainGeometry = {
  title: Box;
  plot: Box;
  normal: Box;
  normalLabel: Box;
  expectedLabel: Box;
  review: Box;
  markNormal: Box;
  markAnomaly: Box;
  history: Box;
  /** Where the two reviewed events sit along the plot, 0 to 1. */
  events: [number, number];
};

const train: Record<Design, TrainGeometry> = {
  wide: {
    title: { x: 40, y: 36, w: 680, h: 24 },
    plot: { x: 40, y: 84, w: 680, h: 280 },
    normal: { x: 40, y: 84, w: 360, h: 280 },
    normalLabel: { x: 52, y: 94, w: 300, h: 20 },
    expectedLabel: { x: 560, y: 94, w: 150, h: 20 },
    review: { x: 410, y: 382, w: 310, h: 20 },
    markNormal: { x: 410, y: 410, w: 140, h: 32 },
    markAnomaly: { x: 566, y: 410, w: 154, h: 32 },
    history: { x: 40, y: 470, w: 680, h: 60 },
    events: [0.66, 0.88],
  },
  compact: {
    title: { x: 16, y: 12, w: 328, h: 20 },
    plot: { x: 16, y: 44, w: 328, h: 196 },
    normal: { x: 16, y: 44, w: 170, h: 196 },
    normalLabel: { x: 24, y: 50, w: 160, h: 30 },
    expectedLabel: { x: 214, y: 50, w: 124, h: 16 },
    review: { x: 16, y: 256, w: 328, h: 18 },
    markNormal: { x: 16, y: 280, w: 150, h: 30 },
    markAnomaly: { x: 178, y: 280, w: 166, h: 30 },
    history: { x: 16, y: 330, w: 328, h: 62 },
    events: [0.66, 0.88],
  },
};

/** One signal over a few weeks: steady cycles, a reviewed event that is normal, then an anomaly. */
function series(n: number) {
  const expected: number[] = [];
  const observed: number[] = [];
  for (let i = 0; i < n; i += 1) {
    const t = i / (n - 1);
    const base = 0.5 + 0.16 * Math.sin(t * Math.PI * 9) + 0.05 * Math.sin(t * Math.PI * 23);
    expected.push(base);
    // Small, fixed jitter (no randomness: the drawing is the same on every render)
    let value = base + 0.035 * Math.sin(i * 2.7) + 0.02 * Math.cos(i * 5.3);
    // A dip that the operators review as normal (a pump changeover)
    value -= 0.2 * Math.exp(-(((t - 0.66) / 0.012) ** 2));
    // The anomaly: the pressure climbs away from what is expected
    if (t > 0.84) value += Math.min(0.26, (t - 0.84) * 3.2);
    observed.push(value);
  }
  return { expected, observed };
}

const toPath = (values: number[], box: Box) =>
  values
    .map((v, i) => {
      const x = box.x + (i / (values.length - 1)) * box.w;
      const y = box.y + box.h * (1 - (0.1 + v * 0.8));
      return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

function band(values: number[], box: Box, half: number) {
  const top = values.map((v) => v + half);
  const bottom = values.map((v) => v - half).reverse();
  const upper = toPath(top, box);
  const lower = toPath(bottom, { ...box, x: box.x + box.w, w: -box.w });
  return `${upper} ${lower.replace("M", "L")} Z`;
}

/** An SVG sheet the size of the drawing, so its coordinates are design pixels. */
function Sheet({ design, children }: { design: Design; children: ReactNode }) {
  const { w, h } = SIZE[design];
  return (
    <svg className={styles.sheet} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {children}
    </svg>
  );
}

export function TrainingStage({ content, design }: { content: SceneContent; design: Design }) {
  const g = train[design];
  const c = content.training;
  const p = `${design}-tr`;
  const data = series(design === "wide" ? 160 : 110);
  const eventX = (e: number) => g.plot.x + g.plot.w * e;
  const cover: CSSProperties = place(g.plot);
  return (
    <Drawing design={design}>
      <CueElement name={`${p}-title`} className={styles.at} style={place(g.title)}>
        <span className={styles.signal}>{c.signal}</span>
      </CueElement>

      {/* What the model expects: a band, drawn on from the left */}
      <CueElement name={`${p}-expected`} className={styles.layer}>
        <Sheet design={design}>
          <path className={styles.band} d={band(data.expected, g.plot, 0.06)} />
          <path className={styles.expected} d={toPath(data.expected, g.plot)} />
        </Sheet>
        <CueElement
          name={`${p}-expected-cover`}
          className={cx(styles.at, styles.cover)}
          style={cover}
        />
      </CueElement>
      <CueElement name={`${p}-expected-label`} className={styles.at} style={place(g.expectedLabel)}>
        <span className={cx(styles.mono, styles.legendExpected)}>{c.expected}</span>
      </CueElement>

      {/* What the plant did */}
      <div className={styles.layer}>
        <Sheet design={design}>
          <path className={styles.observed} d={toPath(data.observed, g.plot)} />
        </Sheet>
        <CueElement
          name={`${p}-observed-cover`}
          className={cx(styles.at, styles.cover)}
          style={cover}
        />
      </div>

      {/* Over the lines and their covers: the frame and the stretch of normal operation */}
      <div className={cx(styles.at, styles.plot)} style={place(g.plot)} />
      <CueElement
        name={`${p}-normal`}
        className={cx(styles.at, styles.normal)}
        style={place(g.normal)}
      />
      <CueElement name={`${p}-normal-label`} className={styles.at} style={place(g.normalLabel)}>
        <span className={cx(styles.mono, styles.accent)}>{c.normal}</span>
      </CueElement>

      {/* The operators' review: one event they call normal, one anomaly */}
      <CueElement name={`${p}-review`} className={styles.at} style={place(g.review)}>
        <span className={cx(styles.mono, styles.muted)}>{c.review}</span>
      </CueElement>
      <CueElement name={`${p}-mark-normal`} className={styles.layer}>
        <Sheet design={design}>
          <line
            className={styles.eventLine}
            x1={eventX(g.events[0])}
            x2={eventX(g.events[0])}
            y1={g.plot.y}
            y2={g.plot.y + g.plot.h}
          />
        </Sheet>
        <At box={g.markNormal} className={cx(styles.chip, styles.chipNormal)}>
          <Check {...icon} />
          <span className={styles.chipText}>{c.normalLabel}</span>
        </At>
      </CueElement>
      <CueElement name={`${p}-mark-anomaly`} className={styles.layer}>
        <Sheet design={design}>
          <line
            className={cx(styles.eventLine, styles.eventAnomaly)}
            x1={eventX(g.events[1])}
            x2={eventX(g.events[1])}
            y1={g.plot.y}
            y2={g.plot.y + g.plot.h}
          />
        </Sheet>
        <At box={g.markAnomaly} className={cx(styles.chip, styles.chipAnomaly)}>
          <span className={styles.dot} />
          <span className={styles.chipText}>{c.anomalyLabel}</span>
        </At>
      </CueElement>

      <CueElement
        name={`${p}-history`}
        className={cx(styles.at, styles.history)}
        style={place(g.history)}
      >
        <span className={styles.nodeLabel}>{c.history}</span>
        <span className={cx(styles.mono, styles.muted)}>{c.historyNote}</span>
      </CueElement>
    </Drawing>
  );
}

/* ---------- 4. Week after week ---------- */

type WeekGeometry = { week: (i: number) => Box; notes: Box; loop: Box };

const week: Record<Design, WeekGeometry> = {
  wide: {
    week: (i) => ({ x: 40 + i * 116, y: 80, w: 104, h: 220 }),
    notes: { x: 40, y: 330, w: 680, h: 60 },
    loop: { x: 40, y: 430, w: 680, h: 80 },
  },
  compact: {
    week: (i) => ({ x: 16 + (i % 3) * 112, y: 12 + Math.floor(i / 3) * 128, w: 104, h: 116 }),
    notes: { x: 16, y: 274, w: 328, h: 64 },
    loop: { x: 16, y: 360, w: 328, h: 64 },
  },
};

export function WeeklyStage({
  content,
  design,
  loop,
}: {
  content: SceneContent;
  design: Design;
  loop: string;
}) {
  const g = week[design];
  const c = content.weekly;
  const p = `${design}-wk`;
  return (
    <Drawing design={design}>
      {Array.from({ length: WEEKS }, (_, i) => (
        <CueElement
          key={i}
          name={`${p}-${i}`}
          className={cx(styles.at, styles.week)}
          style={place(g.week(i))}
        >
          <CueElement name={`${p}-on-${i}`} className={styles.weekOn} />
          <span className={cx(styles.mono, styles.muted)}>
            {c.week} {i + 1}
          </span>
          {/* The week's operation, quiet, then its scheduled window */}
          <span className={styles.days} aria-hidden="true">
            {Array.from({ length: 7 }, (_, d) => (
              <span key={d} className={styles.day} />
            ))}
          </span>
          <span className={styles.window}>
            <CueElement as="span" name={`${p}-fill-${i}`} className={styles.windowFill} />
          </span>
        </CueElement>
      ))}
      <CueElement
        name={`${p}-notes`}
        className={cx(styles.at, styles.notes)}
        style={place(g.notes)}
      >
        <span className={styles.note}>
          <span className={styles.windowKey} />
          <span className={styles.mono}>{c.window}</span>
        </span>
        <span className={cx(styles.small, styles.muted)}>
          {c.retrain}. {c.reviewed}.
        </span>
      </CueElement>
      <CueElement name={`${p}-loop`} className={cx(styles.at, styles.loop)} style={place(g.loop)}>
        <RefreshCw {...icon} className={styles.accent} />
        <span className={styles.loopText}>{loop}</span>
      </CueElement>
    </Drawing>
  );
}
