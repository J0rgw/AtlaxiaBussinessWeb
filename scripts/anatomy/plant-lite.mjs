import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { k } from "./plant/core.mjs";
import { FLOOR, scene } from "./plant/scene.mjs";
import {
  BUS_Y,
  NET_Y,
  SHEET_Z,
  controlRoom,
  flows,
  netNodes,
  stages,
  strength,
} from "./plant-layers-data.mjs";

/*
  The INCYDE pitch plant as data for three.js (the web's 3D prototype of the
  layers of the model): the shapes the kit recorded for its audit, with no
  drawn paths. Four kinds, all in world coordinates (x, y on the floor, z up):
  - prism: a polygon extruded along an axis (slabs, plinths, plates);
  - body: a profile turned about an axis (tanks, casings, valves, flanges);
  - box: an oriented box;
  - ball, tube: a sphere and a pipe or cable along a polyline.
  The page rebuilds them with ExtrudeGeometry, LatheGeometry, BoxGeometry,
  SphereGeometry and TubeGeometry, so the plant is the same one, now with a camera.

  Output: public/models/plant-lite.json
  Usage: node scripts/anatomy/plant-lite.mjs
*/

const V2 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const P = k.fitProjection([...k.boxCorners(FLOOR, 0, 0)], 1100, 700, {
  azimuth: 50,
  elevation: 30,
});
const sc = scene(P, {});
const R = sc.C.R;

const r1 = (v) => Math.round(v * 10) / 10;
const v3 = (a) => a.map(r1);
const frame = (F) => ({
  o: v3(F.o),
  a: F.a.map((v) => Math.round(v * 1e4) / 1e4),
  u: F.u.map((v) => Math.round(v * 1e4) / 1e4),
});
const MAT = { conc: "c", steel: "s", dark: "d" };

/** Thins a closed polygon or an open profile: drops points closer than `eps` to the last one kept. */
function thin(points, eps = 0.15) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const last = out.at(-1);
    if (
      Math.hypot(points[i][0] - last[0], points[i][1] - last[1]) >= eps ||
      i === points.length - 1
    )
      out.push(points[i]);
  }
  return out;
}

const parts = [];
for (const item of R.items) {
  if (!["base", "sensors", "edge"].includes(item.layer)) continue;
  for (const shape of item.shapes ?? []) {
    const m = MAT[item.mat] ?? "s";
    const layer = item.layer[0];
    if (shape.kind === "prism") {
      parts.push({
        t: "p",
        m,
        l: layer,
        f: frame(shape.F),
        s0: r1(shape.s0),
        s1: r1(shape.s1),
        poly: thin(shape.poly).map((p) => p.map(r1)),
      });
    } else if (shape.kind === "body") {
      parts.push({
        t: "b",
        m,
        l: layer,
        f: frame(shape.F),
        poly: thin(shape.poly).map((p) => p.map(r1)),
      });
    } else if (shape.kind === "box") {
      parts.push({
        t: "x",
        m,
        l: layer,
        o: v3(shape.o),
        ax: shape.axes.map((a) => a.map((v) => Math.round(v * 1e4) / 1e4)),
        h: v3(shape.half),
      });
    } else if (shape.kind === "ball") {
      parts.push({ t: "o", m, l: layer, o: v3(shape.o), r: r1(shape.r) });
    }
  }
}
// Whole routes, not their chunks
for (const tube of R.tubes) {
  const radius = tube.radii.reduce((a, b) => a + b, 0) / tube.radii.length;
  const pts = tube.points.filter((_, i) => i % 2 === 0 || i === tube.points.length - 1);
  const layer = tube.name?.startsWith("sig.") ? "g" : tube.name?.startsWith("edge.") ? "e" : "b";
  parts.push({ t: "t", m: "s", l: layer, r: r1(radius * 10) / 10, pts: pts.map(v3) });
}

const instruments = Object.values(sc.nodes).map(([x, y, z]) => [r1(x), r1(y), r1(z)]);
const model = {
  floor: { x: FLOOR.x, y: FLOOR.y, w: FLOOR.w, d: FLOOR.d },
  parts,
  layers: {
    z: SHEET_Z,
    instruments,
    bus: BUS_Y,
    net: NET_Y,
    netNodes,
    controlRoom,
    stages,
    flows,
    strength,
  },
};

const out = path.join(V2, "public/models");
mkdirSync(out, { recursive: true });
const json = JSON.stringify(model);
writeFileSync(path.join(out, "plant-lite.json"), json);
const kinds = parts.reduce((acc, p) => ({ ...acc, [p.t]: (acc[p.t] ?? 0) + 1 }), {});
console.log(
  `plant-lite: ${parts.length} shapes ${JSON.stringify(kinds)}, ${(json.length / 1024).toFixed(0)} KB`,
);
