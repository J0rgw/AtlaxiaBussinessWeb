import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeFigure } from "./lib.mjs";
import { BUS_Y, NET_Y, SHEET_Z, flows, netNodes, stages, strength } from "./plant-layers-data.mjs";
import { A, k } from "./plant/core.mjs";
import { scene, FLOOR } from "./plant/scene.mjs";
import { CSS } from "./plant/theme.mjs";

/*
  Prototype "del plano a la planta" (2026-12-13): the drinking-water plant of
  the INCYDE pitch (scripts/anatomy/plant, copied from AtlaxiaBussiness
  decks/proyecto/examples/incyde-acto/plant) seen first from above, as a
  blueprint, then from the pitch's own camera, then built part by part.

  One world, two cameras. The plan is every part's true footprint on the floor
  (the hull of its recorded shape seen from above) and every pipe's
  centreline. Its morph frames are the same lines projected by cameras that
  tilt from straight down (elevation 90°, azimuth 90°: the long side
  horizontal) to the pitch camera (elevation 30°, azimuth 50°): a real camera
  move, sampled, not a shape tween. On the last frame the floor lines land on
  the plant's own floor, and the parts rise in painter's order on top.

  Output: public/animations/anatomy/plant-rise.svg and .json (ScrubFigure).
  Usage: node scripts/anatomy/plant-rise.mjs [--audit]
*/

/**
 * The layers of the model as exploded SVG sheets over this same plant. Off since 2026-12-14: the
 * three.js scene (PlantLayers3D) draws them with a real camera, and it reads better. The sheets
 * weigh little (about 8 KB); the cost of keeping both is the plant, which the page would carry
 * twice. Set to true to bring the sheets back (the cues and the timeline follow; the story steps
 * for the layers have to be added again).
 */
const WITH_SHEETS = false;

const V2 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const W = 1100;
const H = 700;
const FRAMES = 13;

// The pitch camera, exactly as decks/.../plant/build.mjs fits it
const mainPts = [
  ...k.boxCorners(FLOOR, -10, 0),
  [-20, 272, 142],
  [130, 170, 172],
  [355, 100, 172],
  [585, 150, 112],
  [682, 120, 112],
  [605, 62, 80],
];
const P1 = k.fitProjection(mainPts, W, H, { pad: 18, azimuth: 50, elevation: 30 });

const lerp = (a, b, u) => a + (b - a) * u;
/**
 * Camera at u (0: plan, 1: pitch camera). Every frame is fitted to the same
 * points as the pitch camera, so the plant stays framed all the way down and
 * the last frame is the pitch camera itself (at 90° the heights drop out).
 * On the first frame the plan keeps the left third free for the headline.
 */
const SIDE = 0; // share of the width kept free on the left for a headline on the first frame (none in the home)
const cameraAt = (u) => {
  // The plan starts in the right part of the sheet, beside the headline, and the frame widens as the camera tilts
  const free = SIDE * (1 - u) * W;
  const P = k.fitProjection(mainPts, W - free, H, {
    pad: lerp(60, 18, u),
    azimuth: lerp(90, 50, u),
    elevation: lerp(90, 30, u),
  });
  return { ...P, origin: [P.origin[0] + free, P.origin[1]] };
};

/* ---------- The plant, as the pitch builds it ---------- */

const sc = scene(P1, {});
const R = sc.C.R;
A.settle(R, P1);
R.items.sort((a, b) => a.key - b.key);
if (process.argv.includes("--audit")) A.auditOrExit(R, P1);

/* ---------- Footprints: what each part covers on the floor ---------- */

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const local = (F, s, x, y) => add(add(add(F.o, mul(F.a, s)), mul(F.u, x)), mul(F.v, y));

function pointsOf(shape) {
  if (shape.kind === "prism") {
    return shape.poly.flatMap(([x, y]) => [
      local(shape.F, shape.s0, x, y),
      local(shape.F, shape.s1, x, y),
    ]);
  }
  if (shape.kind === "body") {
    const out = [];
    for (const [s, r] of shape.poly) {
      for (let i = 0; i < 24; i++) {
        const t = (i / 24) * Math.PI * 2;
        out.push(local(shape.F, s, Math.cos(t) * r, Math.sin(t) * r));
      }
    }
    return out;
  }
  if (shape.kind === "box") {
    const out = [];
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        for (const sz of [-1, 1]) {
          let p = shape.o;
          p = add(p, mul(shape.axes[0], sx * shape.half[0]));
          p = add(p, mul(shape.axes[1], sy * shape.half[1]));
          p = add(p, mul(shape.axes[2], sz * shape.half[2]));
          out.push(p);
        }
    return out;
  }
  if (shape.kind === "ball") {
    return Array.from({ length: 24 }, (_, i) => {
      const t = (i / 24) * Math.PI * 2;
      return add(shape.o, [Math.cos(t) * shape.r, Math.sin(t) * shape.r, 0]);
    });
  }
  return [];
}

/** Convex hull of floor points (monotone chain), counter-clockwise. */
function hull(points) {
  const pts = points
    .map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower.at(-2), lower.at(-1), p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (const p of [...pts].reverse()) {
    while (upper.length >= 2 && cross(upper.at(-2), upper.at(-1), p) <= 0) upper.pop();
    upper.push(p);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

const areaOf = (ring) =>
  Math.abs(
    ring.reduce(
      (sum, p, i) =>
        sum + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1],
      0,
    ),
  ) / 2;

/**
 * Drops near-collinear points so the plan stays light (same ring in every
 * frame). Walks the ring and keeps a point only when the turn from the last
 * kept point to the next one is visible: a dense rounded corner keeps its
 * shape, a dense straight edge collapses to its ends.
 */
function simplify(ring, tolerance = 0.6) {
  if (ring.length <= 4) return ring;
  const offLine = (a, p, b) =>
    Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (p[0] - a[0]) * (b[1] - a[1])) /
    (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
  const kept = [ring[0]];
  for (let i = 1; i < ring.length; i++) {
    const next = ring[(i + 1) % ring.length];
    if (offLine(kept.at(-1), ring[i], next) > tolerance) kept.push(ring[i]);
  }
  return kept.length >= 3 ? kept : ring;
}

/**
 * The assembly a part belongs to, from its recorded name: "pump.motor" is the
 * pump, "filter.a.shell" is filter A. A plan draws equipment, not screws.
 */
function assemblyOf(name) {
  const parts = name.split(":")[0].split(".");
  return ["filter", "pipe", "valve", "stand", "tap"].includes(parts[0])
    ? parts.slice(0, 2).join(".")
    : parts[0];
}
/** Appendages that do not belong to a footprint: nozzles, vents, ladders, hatches, blinds. */
const isAppendage = (item) =>
  /vent|nozzle|ladder|hatch|handle|blind|eyebolt|gland|nameplate|terminal/.test(item.name ?? "");
const isFloor = (item) => item.name?.startsWith("stand.slab");

// One outline per piece of equipment: the hull of its parts seen from above
const groups = new Map();
for (const item of R.items) {
  if (item.layer !== "base" || !item.shapes?.length || isFloor(item) || isAppendage(item)) continue;
  const assembly = assemblyOf(item.name ?? "");
  if (assembly.startsWith("pipe.")) continue; // pipes are drawn as centrelines
  const solids = item.shapes.filter((shape) => shape.kind !== "tube");
  if (!solids.length) continue;
  if (!groups.has(assembly)) groups.set(assembly, []);
  groups.get(assembly).push(...solids.flatMap(pointsOf));
}
if (process.env.DEBUG)
  for (const [n, pts] of groups) {
    const r = simplify(hull(pts));
    const xs = r.map((p) => p[0]),
      ys = r.map((p) => p[1]);
    console.log(
      n,
      pts.length,
      r.length,
      Math.round(areaOf(r)),
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...ys),
      Math.max(...ys),
    );
  }
const outlines = [...groups.values()]
  .map((points) => simplify(hull(points)))
  .filter((ring) => ring.length >= 3 && areaOf(ring) >= 20);
// The floor plate itself is the first outline: the sheet the plan is drawn on
const floorRing = simplify(hull(k.boxCorners(FLOOR, 0, 0)));

// Pipes and cables: centrelines on the floor
const lines = R.tubes
  .filter((tube) => Math.max(...tube.radii) >= 2.5)
  .map((tube) => tube.points.map(([x, y]) => [x, y]));

// Instruments: where each sensor stands on the floor
const sensors = R.items
  .filter((item) => item.layer === "sensors" && item.shapes?.length)
  .map((item) => {
    const pts = item.shapes.flatMap(pointsOf);
    if (!pts.length) return null;
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return [Math.round(cx), Math.round(cy)];
  })
  .filter(Boolean)
  .filter((p, i, all) => all.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 14) === i);

/* ---------- The plan's morph frames ---------- */

const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, "");
const project =
  (P) =>
  ([x, y]) =>
    k.iso([x, y, 0], P);
const ringD = (P, ring) =>
  "M" +
  ring
    .map(project(P))
    .map(([x, y]) => `${f1(x)} ${f1(y)}`)
    .join("L") +
  "Z";
const lineD = (P, pts) =>
  "M" +
  pts
    .map(project(P))
    .map(([x, y]) => `${f1(x)} ${f1(y)}`)
    .join("L");
const R_NODE = 3.2;
// A sensor is a small circle on the floor: it turns into an ellipse with the camera
const nodeD = (P, [x, y]) =>
  "M" +
  Array.from({ length: 12 }, (_, i) => {
    const t = (i / 12) * Math.PI * 2;
    const [sx, sy] = k.iso([x + Math.cos(t) * R_NODE * 2, y + Math.sin(t) * R_NODE * 2, 0], P);
    return `${f1(sx)} ${f1(sy)}`;
  }).join("L") +
  "Z";

const paths = [
  { cls: "plan-floor", d: (P) => ringD(P, floorRing) },
  ...outlines.map((ring) => ({ cls: "plan-part", d: (P) => ringD(P, ring) })),
  ...lines.map((pts) => ({ cls: "plan-pipe", d: (P) => lineD(P, pts) })),
  ...sensors.map((p) => ({ cls: "plan-node", d: (P) => nodeD(P, p) })),
];

// Frames bunch up toward the end, where the tilt changes the picture fastest
const cameras = Array.from({ length: FRAMES }, (_, i) => cameraAt(i / (FRAMES - 1)));
const morph = cameras.map((P) => paths.map((p) => p.d(P)));

/* ---------- SVG ---------- */

const scoped = CSS.replace(/\.iso\[data-theme="light"\]/g, "svg.plant-rise").replace(
  /\.iso\b/g,
  "svg.plant-rise",
);
const planCss = `
svg.plant-rise .plan path{fill:none;vector-effect:non-scaling-stroke;stroke-linejoin:round}
svg.plant-rise .plan-floor{stroke:var(--color-border-strong,#9aa3b5);stroke-width:1.2}
svg.plant-rise .plan-part{stroke:var(--color-border-strong,#9aa3b5);stroke-width:1}
svg.plant-rise .plan-pipe{stroke:var(--color-text-subtle,#a3abbd);stroke-width:1;stroke-dasharray:3 6}
svg.plant-rise .plan-node{stroke:var(--color-accent,#2f6fd1);stroke-width:1.2}
`;

// The floor plate goes under the plan; every other part rises on top of it
const floor = R.items.filter((item) => item.layer === "base" && isFloor(item));
const items = R.items.filter((item) => item.layer === "base" && !isFloor(item));
const wrap = (item, i) =>
  `<g class="m-${item.mat}" data-g="part" data-at="${(i / Math.max(1, items.length - 1)).toFixed(3)}">${item.svg}</g>`;
const plain = (item) => `<g class="m-${item.mat}">${item.svg}</g>`;

/* ---------- Layer "Lee": the instruments, their cables to the cabinet, the unit ---------- */

// Instruments appear from the pump to the last tank; each name is sensor.<id>[.part]
const sensorOrder = ["pressure", "flow", "level-dec", "turbidity", "level-cw", "chlorine"];
const sensorLayer = R.items
  .filter((item) => item.layer === "sensors")
  .map((item) => {
    const at = Math.max(0, sensorOrder.indexOf(item.name.split(".")[1])) / (sensorOrder.length - 1);
    return `<g class="m-${item.mat}" data-g="sensor" data-at="${at.toFixed(3)}">${item.svg}</g>`;
  })
  .join("");

// Each cable is revealed along its route, from the instrument to the cabinet: the data travels
const routes = new Map(
  R.tubes.filter((tube) => tube.name?.startsWith("sig.")).map((tube) => [tube.name, tube]),
);
const lastChunk = new Map();
for (const item of R.items) {
  if (item.layer === "signals" && item.chunk != null)
    lastChunk.set(item.route, Math.max(lastChunk.get(item.route) ?? 0, item.chunk));
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const signalAt = (item) => {
  if (item.chunk != null) return item.chunk / Math.max(1, lastChunk.get(item.route));
  // A connector shell: the end of its route it sits at
  const tube = routes.get(item.name.replace(/\.shell$/, ""));
  const where = item.shapes?.[0]?.F?.o ?? item.shapes?.[0]?.o;
  if (!tube || !where) return 0;
  return dist(where, tube.points[0]) <= dist(where, tube.points.at(-1)) ? 0 : 1;
};
const signalLayer = R.items
  .filter((item) => item.layer === "signals")
  .map(
    (item) =>
      `<g class="m-${item.mat}" data-g="signal" data-at="${signalAt(item).toFixed(3)}">${item.svg}</g>`,
  )
  .join("");

/* ---------- Layer "Relaciona": the relations between instruments, over the plant ---------- */

const relPaths = (cls) =>
  [
    ...(sc.knowledge ?? "").matchAll(new RegExp(`<path class="${cls}"[^>]*? d="([^"]+)"/>`, "g")),
  ].map((m) => m[1]);
const halos = relPaths("kn-halo");
const chains = relPaths("kn");
const relNodes = [
  ...(sc.knowledge ?? "").matchAll(
    /<circle class="kn-node"[^>]*\/><circle class="kn-dot"[^>]*\/>/g,
  ),
].map((m) => m[0]);
const stroke = ' fill="none" stroke-linejoin="round" stroke-linecap="round" pathLength="1"';
const relationLayer =
  halos.map((d, i) => `<path class="kn-halo" data-g="rel-${i}"${stroke} d="${d}"/>`).join("") +
  chains.map((d, i) => `<path class="kn" data-g="rel-${i}"${stroke} d="${d}"/>`).join("") +
  relNodes.map((node, i) => `<g data-g="relnode-${i}">${node}</g>`).join("");

// Some kit curves come with two paths in one d (d="A"/>B"): close B as a path of its own (as the pitch build does)
const fix = (svg) =>
  svg.replace(
    /"\/>(M[^<"]*)(?=<|$)/g,
    '"/><path class="iso-line iso-bevel" data-tone="faint" fill="none" d="$1"/>',
  );

/* ---------- Layers "Aprende" and "Detecta": what is expected at each instrument, and where it breaks ---------- */

// One small chart floating at each instrument: the expected band (cobalt) and the observed trace (ink).
// Centres are in the figure's own units, clear of the plant and of each other.
const CARD = { w: 84, h: 40, pad: 6, n: 24 };
const cardCentres = [
  [343, 42], // pressure
  [454, 99], // flow
  [616, 168], // decanter level
  [762, 294], // turbidity
  [872, 300], // treated-water level
  [975, 356], // chlorine
];
const expectedAt = (t) => 20 + 5 * Math.sin(t * Math.PI * 2 * 1.25);
const jitter = (i, seed) => Math.sin(i * 12.9898 + seed * 78.233) * 1.3;
const xAt = (i) => CARD.pad + ((CARD.w - 2 * CARD.pad) * i) / (CARD.n - 1);
const BREAK = 0.6; // where the observed signal leaves what is expected, as a share of the width
// sign -1: the signal rises (pressure), +1: it falls (flow); 0: it stays inside the band
const observed = (seed, sign) =>
  Array.from({ length: CARD.n }, (_, i) => {
    const t = i / (CARD.n - 1);
    const out = t > BREAK ? sign * ((t - BREAK) / (1 - BREAK)) * 13 : 0;
    return [xAt(i), expectedAt(t) + jitter(i, seed) + out];
  });
const pathOf = (pts) => "M" + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L");
const bandD =
  "M" +
  Array.from(
    { length: CARD.n },
    (_, i) => `${f1(xAt(i))} ${f1(expectedAt(i / (CARD.n - 1)) - 4.6)}`,
  ).join("L") +
  "L" +
  Array.from({ length: CARD.n }, (_, i) => {
    const j = CARD.n - 1 - i;
    return `${f1(xAt(j))} ${f1(expectedAt(j / (CARD.n - 1)) + 4.6)}`;
  }).join("L") +
  "Z";

// The two instruments of the case: the pressure rises and the flow of the same line falls
const broken = [-1, 1];
const cardsLayer = cardCentres
  .map(([cx, cy], i) => {
    const normal = observed(i + 1, 0);
    const bent = i < 2 ? observed(i + 1, broken[i]) : null;
    const red = bent ? bent.filter((_, k) => k / (CARD.n - 1) >= BREAK - 0.04) : null;
    return (
      `<g data-g="card-${i}"><g transform="translate(${f1(cx - CARD.w / 2)} ${f1(cy - CARD.h / 2)})">` +
      `<rect class="card-bg" width="${CARD.w}" height="${CARD.h}" rx="2"/>` +
      `<path class="card-band" d="${bandD}"/>` +
      (bent
        ? `<g data-g="trace-${i}"><path class="card-trace" d="${pathOf(normal)}"/></g>` +
          `<path class="card-red" data-g="red-${i}" pathLength="1" d="${pathOf(red)}"/>`
        : `<path class="card-trace" d="${pathOf(normal)}"/>`) +
      `</g></g>`
    );
  })
  .join("");
// The trace of the case's two instruments morphs from normal to broken
const traceMorph = [0, 1].map((i) => [
  [pathOf(observed(i + 1, 0))],
  [pathOf(observed(i + 1, broken[i]))],
]);
const morphs = [morph, ...traceMorph.map((pair) => pair)];

// Where to look: the pump's footprint on the floor, and the relation that joins the two instruments
const pumpRing = simplify(hull(groups.get("pump") ?? []));
const locate = `<path class="locate" data-g="locate" d="${ringD(P1, pumpRing)}"/>`;
const alert = chains.length
  ? `<path class="kn-alert" data-g="alert" pathLength="1" fill="none" stroke-linejoin="round" stroke-linecap="round" d="${chains[0]}"/>`
  : "";

/* ---------- The model in layers, exploded: Red OT, Funcional, Influencias (Física is the plant itself) ---------- */

// Each sheet is the plant's floor plan at the plant's own floor; the timeline lifts it to its height
const Z_SHEET = SHEET_Z;
const COS_ELEVATION = Math.cos((30 * Math.PI) / 180);
const liftOf = (z) => Math.round(-z * COS_ELEVATION * P1.scale * 10) / 10;
const pt = ([x, y]) => k.iso([x, y, 0], P1);
const xy = (p) => {
  const [sx, sy] = pt(p);
  return `${f1(sx)} ${f1(sy)}`;
};
const poly = (pts, close = false) => "M" + pts.map(xy).join("L") + (close ? "Z" : "");
const rect = ([x, y], w, d) =>
  poly(
    [
      [x - w / 2, y - d / 2],
      [x + w / 2, y - d / 2],
      [x + w / 2, y + d / 2],
      [x - w / 2, y + d / 2],
    ],
    true,
  );
const disc = ([x, y], r) =>
  poly(
    Array.from({ length: 16 }, (_, i) => [
      x + Math.cos((i / 16) * Math.PI * 2) * r,
      y + Math.sin((i / 16) * Math.PI * 2) * r,
    ]),
    true,
  );
const label = (p, text, dx = 0, dy = 22) => {
  const [sx, sy] = pt(p);
  return `<text class="sheet-label" text-anchor="middle" x="${f1(sx + dx)}" y="${f1(sy + dy)}">${text}</text>`;
};
/** A chevron in the middle of a segment, pointing along it. */
function chevron(a, b) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const tip = [mx + Math.cos(angle) * 6, my + Math.sin(angle) * 6];
  const wing = (turn) => [
    mx - Math.cos(angle) * 4 + Math.cos(angle + turn) * 8,
    my - Math.sin(angle) * 4 + Math.sin(angle + turn) * 8,
  ];
  return poly([wing(Math.PI / 2), tip, wing(-Math.PI / 2)]);
}
const plate = `<path class="sheet-plate" d="${ringD(P1, floorRing)}"/>`;
const instruments = Object.values(sc.nodes).map(([x, y]) => [x, y]);

// Red OT: the instruments wire into the controllers; the network runs from them to SCADA, the historian and ATLAXIA
const networkSheet =
  plate +
  `<path class="sheet-wire" d="${poly([
    [netNodes[0].x, BUS_Y],
    [700, BUS_Y],
  ])}"/>` +
  instruments
    .map(
      ([x, y]) =>
        `<path class="sheet-wire" d="${poly([
          [x, y],
          [x, BUS_Y],
        ])}"/>`,
    )
    .join("") +
  `<path class="sheet-wire" d="${poly([
    [netNodes[0].x, BUS_Y],
    [netNodes[0].x, NET_Y],
  ])}"/>` +
  `<path class="sheet-net" d="${poly([
    [netNodes[0].x, NET_Y],
    [netNodes.at(-1).x, NET_Y],
  ])}"/>` +
  instruments.map((p) => `<path class="sheet-node" d="${rect(p, 10, 10)}"/>`).join("") +
  netNodes
    .map(
      (n) =>
        `<path class="sheet-node${n.accent ? " accent" : ""}" d="${rect([n.x, n.y ?? NET_Y], 26, 18)}"/>` +
        (n.text ? label([n.x, n.y ?? NET_Y], n.text) : ""),
    )
    .join("");

// Funcional: the water's way as a directed graph, one node per stage and one arrow per flow
const functionalSheet =
  plate +
  flows.map(([a, b]) => `<path class="sheet-flow" d="${poly([stages[a], stages[b]])}"/>`).join("") +
  Object.values(stages)
    .map((p) => `<path class="sheet-node" d="${disc(p, 9)}"/>`)
    .join("") +
  flows
    .map(([a, b]) => `<path class="sheet-arrow" d="${chevron(stages[a], stages[b])}"/>`)
    .join("");

// Influencias: what the model learned between the instruments; thicker is stronger
const influenceSheet =
  plate +
  instruments
    .slice(0, -1)
    .map(
      (p, i) =>
        `<path class="kn-halo" style="stroke-width:${strength[i] + 2}" fill="none" stroke-linecap="round" d="${poly([p, instruments[i + 1]])}"/>`,
    )
    .join("") +
  instruments
    .slice(0, -1)
    .map(
      (p, i) =>
        `<path class="kn" style="stroke-width:${strength[i]}" fill="none" stroke-linecap="round" d="${poly([p, instruments[i + 1]])}"/>`,
    )
    .join("") +
  instruments
    .map(
      (p) => `<path class="kn-node" d="${disc(p, 6)}"/><path class="kn-dot" d="${disc(p, 2.4)}"/>`,
    )
    .join("");

const sheetsLayer = [
  ["network", networkSheet],
  ["functional", functionalSheet],
  ["influence", influenceSheet],
]
  .map(([id, body]) => `<g data-g="sheet-${id}">${body}</g>`)
  .join("");

const relCss = `
svg.plant-rise [data-g^="rel-"]{stroke-dasharray:1 1}
svg.plant-rise .card-bg{fill:var(--anatomy-paper);stroke:var(--anatomy-faint);stroke-width:.8}
svg.plant-rise .card-band{fill:var(--anatomy-accent-soft);opacity:.6}
svg.plant-rise .card-trace{fill:none;stroke:var(--anatomy-hi);stroke-width:1;stroke-linejoin:round;stroke-linecap:round}
svg.plant-rise .card-red,svg.plant-rise .kn-alert{fill:none;stroke:var(--color-signal-deviation,#c8402f);stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1}
svg.plant-rise .card-red{stroke-width:1.6}
svg.plant-rise .kn-alert{stroke-width:1.8}
svg.plant-rise{overflow:visible}
svg.plant-rise .sheet-plate{fill:var(--anatomy-paper);fill-opacity:.55;stroke:var(--anatomy-lo);stroke-width:1}
svg.plant-rise .sheet-wire{fill:none;stroke:var(--anatomy-lo);stroke-width:1;stroke-dasharray:3 3}
svg.plant-rise .sheet-net,svg.plant-rise .sheet-flow{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5}
svg.plant-rise .sheet-arrow{fill:none;stroke:var(--anatomy-hi);stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
svg.plant-rise .sheet-node{fill:var(--anatomy-paper);stroke:var(--anatomy-hi);stroke-width:1.2;stroke-linejoin:round}
svg.plant-rise .sheet-node.accent{stroke:var(--anatomy-accent);stroke-width:1.8}
svg.plant-rise .sheet-label{font:600 10px var(--font-mono,monospace);letter-spacing:.06em;fill:var(--anatomy-hi)}
svg.plant-rise .locate{fill:none;stroke:var(--color-signal-deviation,#c8402f);stroke-width:1.5;stroke-dasharray:5 4;stroke-linejoin:round}
`;

const svg =
  fix(`<svg xmlns="http://www.w3.org/2000/svg" class="iso plant-rise" viewBox="0 0 ${W} ${H}" data-theme="light">
<style>${scoped}${planCss}${relCss}</style>
<g data-g="halo">${sc.halo}</g>
<g data-g="floor">${floor.map(plain).join("")}</g>
<g data-g="plan" class="plan">${paths.map((p, i) => `<path class="${p.cls}" d="${morph[0][i]}"/>`).join("")}</g>
<g data-g="plant">${items.map(wrap).join("")}</g>
${locate}
<g>${sensorLayer}</g>
<g>${signalLayer}</g>
<g data-g="edge">${R.items
    .filter((item) => item.layer === "edge")
    .map(plain)
    .join("")}</g>
<g data-g="ai">${sc.aiSvg ?? ""}</g>
<g data-g="relations">${relationLayer}</g>
${alert}
<g>${cardsLayer}</g>
${WITH_SHEETS ? sheetsLayer : ""}
</svg>`);

/*
  Progress (0 to 1) of the scroll scene (T). The cards of the story (PlantRise.stories.tsx)
  and the pan of the figure on phones (PlantRise.module.css) follow these ranges by hand.
  0.00–0.05  the plan holds under the headline
  0.05–0.18  the camera tilts from the plan to the pitch camera
  0.16–0.20  the floor plate fades in under the plan: the plan is now drawn on it
  0.20–0.34  the parts rise in painter's order, each one on its own footprint
  0.30–0.36  the plan fades as the equipment covers it
  0.35–0.39  the plant steps back (a layer is about to be read over it)
  0.36–0.49  LEE: the instruments, their cables to the cabinet, the unit that reads
  0.50–0.65  RELACIONA: the relations between instruments draw on, floating over the plant
  0.66–0.79  APRENDE: a small chart at each instrument, with what is expected for it (from the last tank back to the pump)
  0.80–0.94  DETECTA: pressure and flow leave their band; their relation and the pump light up
*/
// The layers of the model, in scene units (after the outputs)
const LAYERS = {
  physical: [0.74, 0.8],
  network: [0.8, 0.87],
  functional: [0.87, 0.935],
  influence: [0.935, 1.01],
};
export const T = {
  tilt: [0.05, 0.18],
  floor: [0.16, 0.2],
  build: [0.2, 0.34],
  planFade: [0.3, 0.36],
  lee: [0.36, 0.49],
  relate: [0.5, 0.65],
  learn: [0.66, 0.79],
  detect: [0.8, 0.94],
  // SALIDAS (the outputs are HTML over the stage): the layers leave and the plant steps back
  out: [0.95, 1],
};

// The authored timeline above is compressed into the first K of the scene; the rest belongs to the
// outputs (HTML over the stage) and to the exploded layers of the model (sheets), in scene units.
const K = WITH_SHEETS ? 0.6 : 0.8;
const au = (scene) => scene / K;
const REL_STAGGER = 0.02;
const REL_DRAW = 0.06;
const track = (s, k, e = "io") => ({ s: `[data-g="${s}"]`, o: k, e });
const range = (from, to, a = 0, b = 1) => [
  [from, a],
  [to, b],
];

const authored = {
  v: 1,
  morphs,
  tracks: [
    { s: '[data-g="plan"]', mo: 0, k: range(...T.tilt, 0, FRAMES - 1), e: "io" },
    track("plan", range(...T.planFade, 1, 0)),
    track("halo", range(...T.floor)),
    track("floor", range(...T.floor)),
    { s: '[data-g="part"]', rv: [T.build[0], T.build[1], 0.05] },
    {
      s: '[data-g="plant"]',
      tr: [
        [T.build[0], [0, 10]],
        [T.build[1], [0, 0]],
      ],
      e: "o",
    },
    // The plant steps back while a layer is read over it, and a bit more as the layers pile up
    track("plant", [
      [0.35, 1],
      [0.39, 0.55],
      [0.64, 0.55],
      [0.68, 0.45],
      [T.out[0], 0.45],
      [T.out[1], 0.3],
      // the layers of the model: the plant returns for Física, then steps back behind each sheet
      ...(WITH_SHEETS
        ? [
            [au(LAYERS.physical[0] - 0.02), 0.3],
            [au(LAYERS.physical[0] + 0.02), 0.9],
            [au(LAYERS.network[0] + 0.02), 0.55],
            [au(LAYERS.functional[0] + 0.02), 0.4],
            [au(LAYERS.influence[0] + 0.02), 0.35],
          ]
        : []),
    ]),
    // Lee
    { s: '[data-g="sensor"]', rv: [T.lee[0], 0.42, 0.04] },
    { s: '[data-g="signal"]', rv: [0.39, T.lee[1], 0.04] },
    track("edge", range(0.45, 0.48)),
    track("ai", range(0.46, 0.49)),
    // Relaciona
    ...chains.flatMap((_, i) => {
      const from = T.relate[0] + i * REL_STAGGER;
      return [
        { s: `[data-g="rel-${i}"]`, dr: range(from, from + REL_DRAW), e: "io" },
        track(`relnode-${i}`, range(from, from + 0.025)),
      ];
    }),
    // The last node closes the chain
    track(
      `relnode-${chains.length}`,
      range(
        T.relate[0] + chains.length * REL_STAGGER,
        T.relate[0] + chains.length * REL_STAGGER + 0.025,
      ),
    ),
    // Aprende: the charts come in from the pump to the last tank, and the relations step back so they read
    // Detecta: the case's two charts break out of their band, the other four fade, the pump and the relation light up
    ...[0, 1].flatMap((i) => [
      {
        s: `[data-g="trace-${i}"]`,
        mo: i + 1,
        k: range(T.detect[0], T.detect[0] + 0.06, 0, 1),
        e: "io",
      },
      { s: `[data-g="red-${i}"]`, dr: range(T.detect[0] + 0.03, T.detect[0] + 0.08), e: "io" },
    ]),
    ...cardCentres.map((_, i) => {
      // From the chlorine back to the pump: the last charts to come in are the case's own
      const from = T.learn[0] + (cardCentres.length - 1 - i) * 0.02;
      const arrives = [
        [from, 0],
        [from + 0.03, 1],
      ];
      // The two charts of the case stay; the other four fade back
      const leaves = [[T.out[1], 0]];
      return track(
        `card-${i}`,
        i < 2
          ? [...arrives, [T.out[0], 1], ...leaves]
          : [
              ...arrives,
              [T.detect[0] + 0.03, 1],
              [T.detect[0] + 0.07, 0.35],
              [T.out[0], 0.35],
              ...leaves,
            ],
      );
    }),
    track("relations", [
      [0.65, 1],
      [0.69, 0.35],
      [T.detect[0] + 0.07, 0.35],
      [T.detect[0] + 0.1, 0.12],
      [T.out[0], 0.12],
      [T.out[1], 0],
    ]),
    { s: '[data-g="alert"]', dr: range(T.detect[0] + 0.06, T.detect[0] + 0.12), e: "io" },
    track("locate", [
      [T.detect[0] + 0.08, 0],
      [T.detect[0] + 0.12, 1],
      ...(WITH_SHEETS
        ? [
            [au(LAYERS.physical[0] - 0.02), 1],
            [au(LAYERS.physical[0] + 0.01), 0],
          ]
        : []),
    ]),
    ...(WITH_SHEETS
      ? [
          track("alert", [
            [au(LAYERS.physical[0] - 0.02), 1],
            [au(LAYERS.physical[0] + 0.01), 0],
          ]),
        ]
      : []),
    // The exploded layers: each sheet rises from the plant's floor to its height when its step starts
    ...(WITH_SHEETS
      ? [
          [
            "network",
            Z_SHEET.network,
            [LAYERS.network[0], LAYERS.functional[0], LAYERS.influence[0]],
          ],
          ["functional", Z_SHEET.functional, [LAYERS.functional[0], LAYERS.influence[0]]],
          ["influence", Z_SHEET.influence, [LAYERS.influence[0]]],
        ].flatMap(([id, z, [from, ...next]]) => [
          track(`sheet-${id}`, [
            [au(from), 0],
            [au(from + 0.02), 1],
            // while a later sheet is read, the earlier ones step back
            ...next.map((n, i) => [au(n + 0.02), i === 0 ? 0.4 : 0.3]),
          ]),
          {
            s: `[data-g="sheet-${id}"]`,
            tr: [
              [au(from), [0, 0]],
              [au(from + 0.05), [0, liftOf(z)]],
            ],
            e: "io",
          },
        ])
      : []),
  ],
  say: [
    [0, "Plano"],
    [T.tilt[0], "La cámara se inclina"],
    [T.build[0], "Se levanta la planta"],
    [T.lee[0], "Lee: instrumentos y cables"],
    [T.relate[0], "Relaciona: las señales entre sí"],
    [T.learn[0], "Aprende: lo esperado en cada instrumento"],
    [T.detect[0], "Detecta: presión y caudal se salen de lo esperado"],
    ...(WITH_SHEETS
      ? [
          [au(LAYERS.physical[0]), "Capas: Física"],
          [au(LAYERS.network[0]), "Capas: Red OT"],
          [au(LAYERS.functional[0]), "Capas: Funcional"],
          [au(LAYERS.influence[0]), "Capas: Influencias"],
        ]
      : []),
  ],
};

// Every progress value into [0, K] (the scene's own units; see the story and the pan on phones)
const at = (p) => Math.round(p * K * 10000) / 10000;
const keys = (list) => list.map(([p, v]) => [at(p), v]);
const timeline = {
  ...authored,
  tracks: authored.tracks.map((t) => {
    const out = { ...t };
    for (const name of ["o", "tr", "dr"]) if (t[name]) out[name] = keys(t[name]);
    if (t.mo !== undefined) out.k = keys(t.k);
    if (t.rv) out.rv = [at(t.rv[0]), at(t.rv[1]), at(t.rv[2])];
    return out;
  }),
  say: keys(authored.say),
};

// The ranges the page needs, in scene units: the story reads them, so nothing is copied by hand
const S = (range) => range.map(at);
const cues = {
  length: WITH_SHEETS ? 20 : 14,
  steps: {
    problem: S([0.2, 0.36]),
    read: S([0.36, 0.5]),
    relate: S([0.5, 0.66]),
    learn: S([0.66, 0.8]),
    detect: S([0.8, 0.97]),
    outputs: WITH_SHEETS ? [0.62, 0.74] : [0.8, 1.01],
    ...(WITH_SHEETS ? LAYERS : {}),
  },
  // The outputs come in from `from`, one after another, and leave in `leave`
  // (without sheets the cards stay to the end of the scene: `leave` is out of range)
  outputs: WITH_SHEETS ? { from: 0.62, leave: [0.72, 0.745] } : { from: 0.8, leave: [2, 3] },
  // The plant shrinks and rises to leave the foot of the stage to the outputs
  shrink: WITH_SHEETS ? [0.58, 0.62] : [0.76, 0.8],
  // And shrinks again, from the bottom, to leave room above for the exploded sheets
  explode: WITH_SHEETS ? LAYERS.physical : [2, 3],
  // Phones: the drawing pans along the story
  pan: {
    a: S([0.02, 0.14]),
    b: S([0.2, 0.34]),
    c: S([0.36, 0.49]),
    d: S([0.5, 0.65]),
    e: S([0.66, 0.79]),
  },
};
writeFileSync(
  path.join(V2, "src/sections/Plant/cues.generated.ts"),
  `// Generated by scripts/anatomy/plant-rise.mjs. Do not edit by hand.\n// Every range is a part of the scene progress (0 to 1).\nexport const cues = ${JSON.stringify(cues, null, 2)} as const;\n`,
);

// Site files and the preview plate (scripts/anatomy/preview/plant-rise.html), as the other figures
writeFigure(
  { id: "plant-rise", width: W, height: H },
  { svg, timeline },
  {
    fig: "Fig H1",
    title: "Del plano a la planta",
    hint: "progreso ←→",
    caption:
      "Planta de agua potable del pitch de INCYDE: primero su plano, con la huella de cada equipo, sus tuberías y sus instrumentos; la cámara se inclina hasta la vista isométrica y los equipos se levantan sobre su huella. Después, cuatro capas: «Lee» (instrumentos y cables hasta el equipo de la planta), «Relaciona» (relaciones entre señales), «Aprende» (la banda de lo esperado en cada instrumento) y «Detecta» (presión y caudal se salen de ella).",
  },
);
console.log(
  `plant-rise: ${items.length} parts, ${outlines.length} footprints, ${lines.length} pipes, ${sensors.length} sensors, ${chains.length} relations; ` +
    `svg ${(svg.length / 1024).toFixed(0)} KB, json ${(JSON.stringify(timeline).length / 1024).toFixed(0)} KB`,
);
