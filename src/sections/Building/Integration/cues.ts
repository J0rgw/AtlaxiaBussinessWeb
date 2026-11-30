import type { Cue, Range } from "@/lib/choreography/choreography";
import { SIZE, fieldOrder, ontology, pressPoint, type Design, type FieldId } from "./geometry";

/*
  Choreography of the integration, one timeline for the whole scene (0 when it
  pins, 1 when it releases). Four steps, each with its stretch:

  1. Arrive (the longest): Atlaxia Ontology, the plant configurator. The
     cursor adds a sensor, types its tag, name, unit and range letter by
     letter, saves it into the process and downloads the plant's JSON.
  2. Connect: that file goes to the ATLAXIA computer at the plant; the OT
     network appears around it, the OT manager's permission opens and the
     data flows to the computer, which listens without intervening.
  3. Tune: the same signal the technician added, its stretch of normal
     operation, what the model expects, the operators' review and the
     labelled history that comes out of it.
  4. Run: the weeks go by, each with its scheduled window.

  Everything is opacity and transform, so the engine keeps it on the
  compositor and the same cues give the static snapshots.
*/

export const stepOrder = ["arrive", "connect", "adapt", "run"] as const;
export type StepId = (typeof stepOrder)[number];

/** Scroll length of the pinned scene, in viewport heights. */
export const SCENE_LENGTH = 9;

/** Stretch of the scene each step holds. */
export const stretch: Record<StepId, Range> = {
  arrive: [0, 0.44],
  connect: [0.44, 0.63],
  adapt: [0.63, 0.82],
  run: [0.82, 1],
};

/** Where each step is complete: the static version shows its drawing at this point. */
export const settled: Record<StepId, number> = {
  arrive: 0.43,
  connect: 0.62,
  adapt: 0.815,
  run: 1,
};

const SWAP = 0.012;
/** A change that should read as instant (a key press, a screen that is replaced). */
const SNAP = 0.0015;

const at = (from: number, length: number): Range => [from, from + length];

/* ---------- Text: the steps take turns, and the rail fills as each one is read ---------- */

const textCues = stepOrder.flatMap((id, i): Cue[] => {
  const [from, to] = stretch[id];
  const list: Cue[] = [{ target: `fill-${id}`, at: [from, to], scaleX: [0, 1], ease: "linear" }];
  if (i > 0) {
    list.push({
      target: `step-${id}`,
      at: at(from, SWAP),
      opacity: [0, 1],
      y: [12, 0],
      ease: "out",
    });
  }
  if (i < stepOrder.length - 1) {
    list.push({ target: `step-${id}`, at: [to - SWAP, to], opacity: [1, 0], y: [0, -8] });
  }
  return list;
});

/* ---------- 1. Atlaxia Ontology ---------- */

type Point = { x: number; y: number };

/** When each field is typed: the cursor reaches it, clicks, and the letters follow. */
const typing: Record<FieldId, { move: Range; text: Range }> = {
  tag: { move: [0.07, 0.09], text: [0.096, 0.124] },
  alias: { move: [0.128, 0.145], text: [0.15, 0.205] },
  unit: { move: [0.208, 0.222], text: [0.227, 0.24] },
  min: { move: [0.243, 0.257], text: [0.262, 0.268] },
  max: { move: [0.27, 0.282], text: [0.287, 0.297] },
};

const ADD: Range = [0.02, 0.05];
const SAVE: Range = [0.3, 0.322];
const DOWNLOAD: Range = [0.356, 0.378];
const PRESS = 0.006;

function ontologyCues(design: Design, typed: Record<FieldId, string>): Cue[] {
  const g = ontology[design];
  const { w, h } = SIZE[design];
  const p = `${design}`;
  // The cursor's box is the whole window, its tip at the top left: % of the window
  const pct = ({ x, y }: Point) => ({ x: (x / w) * 100, y: (y / h) * 100 });

  const stops: Array<[Range, Point]> = [
    [ADD, pressPoint(g.add)],
    ...fieldOrder.map((id): [Range, Point] => [typing[id].move, pressPoint(g.fields[id])]),
    [SAVE, pressPoint(g.save)],
    [DOWNLOAD, pressPoint(g.download)],
  ];

  const cues: Cue[] = [];
  let from = pct(g.rest);
  for (const [range, point] of stops) {
    const to = pct(point);
    cues.push({ target: `${p}-cursor`, at: range, x: [from.x, to.x], y: [from.y, to.y] });
    // The press: the arrow dips as it clicks
    cues.push({ target: `${p}-cursor`, at: at(range[1], PRESS / 2), scale: [1, 0.86] });
    cues.push({ target: `${p}-cursor`, at: at(range[1] + PRESS / 2, PRESS / 2), scale: [0.86, 1] });
    from = to;
  }
  cues.push({ target: `${p}-cursor`, at: [0.4, 0.41], opacity: [1, 0] });

  const press = (name: string, start: number) => [
    { target: `${p}-press-${name}`, at: at(start, PRESS / 2), opacity: [0, 1] } satisfies Cue,
    {
      target: `${p}-press-${name}`,
      at: at(start + PRESS / 2, PRESS),
      opacity: [1, 0],
    } satisfies Cue,
  ];

  // Add sensor: the form replaces the list, and the app says the sensor exists
  const added = ADD[1] + PRESS;
  cues.push(...press("add", ADD[1]));
  cues.push({ target: `${p}-list`, at: at(added, 0.008), opacity: [1, 0] });
  cues.push({ target: `${p}-sensor`, at: at(added + 0.004, 0.01), opacity: [0, 1], y: [1.5, 0] });
  cues.push({ target: `${p}-crumb`, at: at(added + 0.004, 0.008), opacity: [0, 1], x: [-12, 0] });
  cues.push({
    target: `${p}-toast-created`,
    at: at(added + 0.006, 0.008),
    opacity: [0, 1],
    y: [30, 0],
    ease: "out",
  });
  cues.push({ target: `${p}-toast-created`, at: [0.105, 0.112], opacity: [1, 0] });
  if (design === "wide") {
    cues.push({ target: "wide-help-process", at: at(added, 0.008), opacity: [1, 0] });
    cues.push({ target: "wide-help-sensor", at: at(added + 0.004, 0.008), opacity: [0, 1] });
  }

  // Each field: focus when clicked, letters one by one, the caret after the last one
  fieldOrder.forEach((id, f) => {
    const { move, text } = typing[id];
    const next = fieldOrder[f + 1];
    const blur = next ? typing[next].move[1] + PRESS : SAVE[1] + PRESS;
    cues.push({ target: `${p}-focus-${id}`, at: at(move[1] + PRESS / 2, SNAP), opacity: [0, 1] });
    cues.push({ target: `${p}-focus-${id}`, at: at(blur, SNAP), opacity: [1, 0] });
    const letters = typed[id].length;
    const step = (text[1] - text[0]) / letters;
    cues.push({
      target: `${p}-${id}-caret-start`,
      at: at(move[1] + PRESS / 2, SNAP),
      opacity: [0, 1],
    });
    cues.push({ target: `${p}-${id}-caret-start`, at: at(text[0], SNAP), opacity: [1, 0] });
    for (let i = 0; i < letters; i += 1) {
      const t = text[0] + i * step;
      cues.push({ target: `${p}-${id}-char-${i}`, at: at(t, SNAP), opacity: [0, 1] });
      cues.push({ target: `${p}-${id}-caret-${i}`, at: at(t, SNAP), opacity: [0, 1] });
      const off = i < letters - 1 ? text[0] + (i + 1) * step : blur;
      cues.push({ target: `${p}-${id}-caret-${i}`, at: at(off, SNAP), opacity: [1, 0] });
    }
  });

  // Save and return: back to the process, with the new sensor in the list
  const saved = SAVE[1] + PRESS;
  cues.push(...press("save", SAVE[1]));
  cues.push({ target: `${p}-sensor`, at: at(saved, 0.008), opacity: [1, 0] });
  cues.push({ target: `${p}-list`, at: at(saved + 0.004, 0.01), opacity: [0, 1] });
  cues.push({ target: `${p}-crumb`, at: at(saved, 0.008), opacity: [1, 0] });
  // The Add button makes room as the card drops in (its slot is the lower one)
  const shift = (-g.addShift / g.add.h) * 100;
  cues.push({ target: `${p}-add`, at: at(saved + 0.008, 0.014), y: [shift, 0], ease: "out" });
  cues.push({
    target: `${p}-new-card`,
    at: at(saved + 0.012, 0.014),
    opacity: [0, 1],
    y: [-24, 0],
    ease: "out",
  });
  if (design === "wide") {
    cues.push({ target: "wide-help-sensor", at: at(saved, 0.008), opacity: [1, 0] });
    cues.push({ target: "wide-help-process", at: at(saved + 0.004, 0.008), opacity: [0, 1] });
  }

  // Download: the plant's inventory leaves as JSON
  cues.push(...press("download", DOWNLOAD[1]));
  cues.push({
    target: `${p}-toast-downloaded`,
    at: at(DOWNLOAD[1] + PRESS, 0.01),
    opacity: [0, 1],
    y: [30, 0],
    ease: "out",
  });
  return cues;
}

/* ---------- 2. The OT network ---------- */

const NET_IN = 0.45;
const FLOW: Range = [0.55, 0.995];

function networkCues(design: Design): Cue[] {
  const p = `${design}-net`;
  const appear = (name: string, start: number): Cue => ({
    target: `${p}-${name}`,
    at: at(start, 0.016),
    opacity: [0, 1],
    y: [10, 0],
    ease: "out",
  });
  return [
    appear("field", NET_IN + 0.002),
    appear("plc", NET_IN + 0.008),
    appear("scada", NET_IN + 0.014),
    {
      target: `${p}-bus`,
      at: at(NET_IN + 0.016, 0.018),
      opacity: [0, 1],
      scaleX: [0.2, 1],
      ease: "out",
    },
    appear("computer", NET_IN + 0.024),
    // The inventory from step 1 travels into the computer at the plant
    { target: `${p}-file`, at: [0.443, 0.452], opacity: [0, 1], scale: [0.9, 1], ease: "out" },
    // From where the configurator said it was downloaded (on phones, from above)
    {
      target: `${p}-file`,
      at: [0.472, 0.5],
      x: [design === "wide" ? 48 : 0, 0],
      y: [design === "wide" ? 112 : -360, 0],
    },
    { target: `${p}-file`, at: [0.5, 0.508], opacity: [1, 0], scale: [1, 0.8] },
    { target: `${p}-file-in`, at: [0.502, 0.512], opacity: [0, 1], x: [-6, 0], ease: "out" },
    // The OT manager's permission, then the computer listens
    appear("permission", 0.515),
    { target: `${p}-lock`, at: [0.54, 0.546], opacity: [1, 0] },
    { target: `${p}-check`, at: [0.542, 0.55], opacity: [0, 1], scale: [0.6, 1], ease: "out" },
    { target: `${p}-link-live`, at: [0.548, 0.558], opacity: [0, 1] },
    design === "wide"
      ? { target: `${p}-flow-field`, at: [0.47, 0.995], x: [-66.6667, 0], ease: "linear" }
      : { target: `${p}-flow-field`, at: [0.47, 0.995], y: [-66.6667, 0], ease: "linear" },
    { target: `${p}-flow-plc`, at: [0.47, 0.995], y: [-66.6667, 0], ease: "linear" },
    { target: `${p}-flow-computer`, at: FLOW, y: [-66.6667, 0], ease: "linear" },
    { target: `${p}-flow-computer`, at: at(FLOW[0], 0.008), opacity: [0, 1] },
    appear("listen", 0.565),
  ];
}

/* ---------- 3. Tuning the model ---------- */

function trainingCues(design: Design): Cue[] {
  const p = `${design}-tr`;
  const appear = (name: string, start: number, length = 0.014): Cue => ({
    target: `${p}-${name}`,
    at: at(start, length),
    opacity: [0, 1],
    y: [8, 0],
    ease: "out",
  });
  return [
    appear("title", 0.645),
    // The line draws on from the left: its cover slides off to the right
    { target: `${p}-observed-cover`, at: [0.652, 0.71], x: [0, 101], ease: "inOut" },
    { target: `${p}-normal`, at: [0.668, 0.69], opacity: [0, 1], scaleX: [0, 1], ease: "out" },
    appear("normal-label", 0.682),
    { target: `${p}-expected`, at: [0.7, 0.712], opacity: [0, 1] },
    { target: `${p}-expected-cover`, at: [0.7, 0.738], x: [0, 101], ease: "inOut" },
    appear("expected-label", 0.716),
    appear("review", 0.742),
    appear("mark-normal", 0.752),
    appear("mark-anomaly", 0.768),
    appear("history", 0.788, 0.016),
  ];
}

/* ---------- 4. Running, week after week ---------- */

export const WEEKS = 6;

function weeklyCues(design: Design): Cue[] {
  const p = `${design}-wk`;
  const cues: Cue[] = [];
  for (let i = 0; i < WEEKS; i += 1) {
    cues.push({
      target: `${p}-${i}`,
      at: at(0.842 + i * 0.005, 0.014),
      opacity: [0, 1],
      y: [12, 0],
      ease: "out",
    });
    // The scheduled window of each week fills in turn, and that week lights up while it does
    const start = 0.862 + i * 0.019;
    cues.push({ target: `${p}-fill-${i}`, at: at(start, 0.014), scaleY: [0, 1], ease: "out" });
    cues.push({ target: `${p}-on-${i}`, at: at(start, 0.006), opacity: [0, 1] });
    if (i < WEEKS - 1)
      cues.push({ target: `${p}-on-${i}`, at: at(start + 0.019, 0.006), opacity: [1, 0] });
  }
  cues.push({
    target: `${p}-notes`,
    at: at(0.866, 0.014),
    opacity: [0, 1],
    y: [10, 0],
    ease: "out",
  });
  cues.push({ target: `${p}-loop`, at: at(0.94, 0.016), opacity: [0, 1], y: [10, 0], ease: "out" });
  return cues;
}

/* ---------- The four drawings hand over to each other ---------- */

const visualCues: Cue[] = [
  { target: "visual-ontology", at: [0.44, 0.466], opacity: [1, 0], scale: [1, 0.94] },
  { target: "visual-network", at: [0.448, 0.47], opacity: [0, 1] },
  { target: "visual-network", at: [0.63, 0.652], opacity: [1, 0], scale: [1, 0.96] },
  { target: "visual-training", at: [0.638, 0.656], opacity: [0, 1] },
  { target: "visual-training", at: [0.82, 0.842], opacity: [1, 0], scale: [1, 0.96] },
  { target: "visual-weekly", at: [0.83, 0.848], opacity: [0, 1] },
];

export function buildCues(typed: Record<FieldId, string>): Cue[] {
  return [
    ...textCues,
    // The closing line: how the value is measured, once the loop has been told
    { target: "closing", at: at(0.958, 0.02), opacity: [0, 1], y: [12, 0], ease: "out" },
    ...visualCues,
    ...(["wide", "compact"] as const).flatMap((design) => [
      ...ontologyCues(design, typed),
      ...networkCues(design),
      ...trainingCues(design),
      ...weeklyCues(design),
    ]),
  ];
}
