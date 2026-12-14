"use client";

/*
  The scene is built imperatively inside one effect, out of objects the effect owns
  (renderer, meshes, labels). The immutability check of the React Compiler cannot
  tell them from props, so it is off for this file.
*/
/* eslint-disable react-hooks/immutability */

import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";
import { useSceneProgress } from "@/components/storytelling/ScrollScene";
import { prefersReducedMotion } from "@/lib/motion";
import { withBasePath } from "@/lib/paths";
import styles from "./PlantLayers3D.module.css";

/** Part of the scene (0 to 1) in which each layer of the model is read. */
export type LayerRanges = Record<
  "physical" | "network" | "functional" | "influence",
  readonly [number, number]
>;

export type PlantLayers3DProps = {
  ranges: LayerRanges;
  /** Text equivalent of the drawing, for assistive technology. */
  description: string;
  /** Words the drawing writes itself (the rest are acronyms): the zone of the control room. */
  labels: { controlRoom: string };
};

/* ---------- The model file (scripts/anatomy/plant-lite.mjs) ---------- */

type V3 = [number, number, number];
type Frame = { o: V3; a: V3; u: V3 };
type Part =
  | { t: "p"; m: string; l: string; f: Frame; s0: number; s1: number; poly: [number, number][] }
  | { t: "b"; m: string; l: string; f: Frame; poly: [number, number][] }
  | { t: "x"; m: string; l: string; o: V3; ax: V3[]; h: V3 }
  | { t: "o"; m: string; l: string; o: V3; r: number }
  | { t: "t"; m: string; l: string; r: number; pts: V3[] };
type Model = {
  floor: { x: number; y: number; w: number; d: number };
  parts: Part[];
  layers: {
    z: Record<"network" | "functional" | "influence", number>;
    instruments: V3[];
    bus: number;
    net: number;
    netNodes: {
      x: number;
      y: number;
      text: string;
      accent?: boolean;
      onPlant?: boolean;
      tap?: boolean;
    }[];
    controlRoom: { x1: number; x2: number; y1: number; y2: number };
    stages: Record<string, [number, number]>;
    flows: [string, string][];
    strength: number[];
  };
};

/* ---------- Look: the site's own colors, read from the page ---------- */

/*
  Two looks for the same plant: light (the page) and dark (the dark acts). Everything the scene
  draws takes its color from here; the page color it fades toward is read from the page.
*/
const PALETTES = {
  light: {
    ink: 0x2a2f3b,
    cobalt: 0x2f6fd1,
    fill: { c: 0xf0eeea, s: 0xffffff, d: 0xeceff6 },
    sensor: 0xcfdcf3,
    edge: 0xdbe7fb,
    node: 0xffffff,
    wire: 0x7a8296,
    sheet: 0xffffff,
    sheetOpacity: 0.14,
    sky: 0xffffff,
    ground: 0xdfe3ee,
    skyIntensity: 2.4,
    sun: 1.0,
  },
  dark: {
    ink: 0xdde3ee,
    cobalt: 0x7da6e6,
    fill: { c: 0x2b303b, s: 0x3a4150, d: 0x323850 },
    sensor: 0x3f5f95,
    edge: 0x4a6aa6,
    node: 0x161b24,
    wire: 0x8a93a8,
    sheet: 0xffffff,
    sheetOpacity: 0.05,
    sky: 0xb8c4dc,
    ground: 0x2a2f3b,
    skyIntensity: 2.2,
    sun: 1.1,
  },
} as const;

/** Resolves a CSS color to its rgb, for any syntax the browser understands (oklch included). */
function pageColor(element: Element): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  const token = getComputedStyle(element).getPropertyValue("--color-bg").trim();
  if (!context || !token) return "#f2f4f8";
  context.fillStyle = token;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

/** Gives the main thread back, so a long build reads as several short tasks and not one freeze. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const ease = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const within = (p: number, [from, to]: readonly [number, number]) =>
  clamp01((p - from) / (to - from || 1));

/**
 * The plant of the INCYDE pitch, rebuilt in three.js from the shapes of the
 * Anatomy kit (public/models/plant-lite.json), and the layers of the model
 * (Red OT, Funcional, Influencias) as sheets that rise from it. The camera and
 * the sheets follow the progress of the scene. Same drawing, now with depth.
 *
 * Loaded on demand (three.js is not in the page's first bundle). Reduced
 * motion: one still frame with every layer apart. No WebGL: only the text
 * alternative.
 */
export function PlantLayers3D({ ranges, description, labels }: PlantLayers3DProps) {
  const host = useRef<HTMLDivElement>(null);
  const controlRoomText = labels.controlRoom;
  const scene = useSceneProgress();

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    let teardown: (() => void) | undefined;

    const boot = () =>
      (async () => {
        const [THREE, { Line2 }, { LineMaterial }, { LineGeometry }, utils, model] =
          await Promise.all([
            import("three"),
            import("three/addons/lines/Line2.js"),
            import("three/addons/lines/LineMaterial.js"),
            import("three/addons/lines/LineGeometry.js"),
            import("three/addons/utils/BufferGeometryUtils.js"),
            fetch(withBasePath("/models/plant-lite.json")).then((r) => r.json() as Promise<Model>),
          ]);
        if (cancelled) return;

        let renderer: ThreeNS.WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
          element.dataset.failed = "";
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setClearColor(0x000000, 0);
        renderer.domElement.className = styles.canvas ?? "";
        element.appendChild(renderer.domElement);
        // Left while it was being built: free the context, nothing else exists yet
        const abandon = () => {
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        };

        const palette = element.closest('[data-surface="dark"]') ? PALETTES.dark : PALETTES.light;
        const { ink: INK, cobalt: COBALT } = palette;
        // The page color, whatever syntax the token is written in: the browser paints it, we read the pixel
        const bg = new THREE.Color(pageColor(element));

        const three = new THREE.Scene();
        const world = new THREE.Group();
        world.rotation.x = -Math.PI / 2; // the kit's z is up; three.js' y is
        // The kit draws its plant as seen in a mirror: mirror it, so the picture matches the figure of the page
        world.scale.x = -1;
        three.add(world);
        three.add(new THREE.HemisphereLight(palette.sky, palette.ground, palette.skyIntensity));
        const sun = new THREE.DirectionalLight(0xffffff, palette.sun);
        sun.position.set(-300, 600, 350);
        three.add(sun);

        const V = (a: V3 | number[]) => new THREE.Vector3(a[0], a[1], a[2]);
        const basis = (
          x: ThreeNS.Vector3,
          y: ThreeNS.Vector3,
          z: ThreeNS.Vector3,
          at: ThreeNS.Vector3,
        ) => new THREE.Matrix4().makeBasis(x, y, z).setPosition(at);

        /* ----- The plant: every recorded shape, merged by layer and material ----- */
        const fills = new Map<string, ThreeNS.BufferGeometry[]>();
        const edgesBy = new Map<string, ThreeNS.BufferGeometry[]>();
        const keep = (geometry: ThreeNS.BufferGeometry) => {
          const flat = geometry.index ? geometry.toNonIndexed() : geometry;
          for (const name of Object.keys(flat.attributes))
            if (name !== "position" && name !== "normal") flat.deleteAttribute(name);
          return flat;
        };
        const add = (layer: string, material: string, geometry: ThreeNS.BufferGeometry) => {
          const key = `${layer}${material}`;
          (edgesBy.get(layer) ?? edgesBy.set(layer, []).get(layer)!).push(
            new THREE.EdgesGeometry(geometry, 28),
          );
          (fills.get(key) ?? fills.set(key, []).get(key)!).push(keep(geometry));
        };
        await pause();
        if (cancelled) return abandon();
        for (const part of model.parts) {
          if (part.t === "p") {
            const a = V(part.f.a);
            const u = V(part.f.u);
            const v = new THREE.Vector3().crossVectors(a, u);
            const shape = new THREE.Shape(part.poly.map(([x, y]) => new THREE.Vector2(x, y)));
            const geometry = new THREE.ExtrudeGeometry(shape, {
              depth: part.s1 - part.s0,
              bevelEnabled: false,
            });
            geometry.applyMatrix4(basis(u, v, a, V(part.f.o).addScaledVector(a, part.s0)));
            add(part.l, part.m, geometry);
          } else if (part.t === "b") {
            const a = V(part.f.a);
            const u = V(part.f.u);
            const z = new THREE.Vector3().crossVectors(u, a);
            const geometry = new THREE.LatheGeometry(
              part.poly.map(([s, r]) => new THREE.Vector2(Math.max(r, 0.01), s)),
              22,
            );
            geometry.applyMatrix4(basis(u, a, z, V(part.f.o)));
            add(part.l, part.m, geometry);
          } else if (part.t === "x") {
            const [x, y] = part.ax.map(V) as [ThreeNS.Vector3, ThreeNS.Vector3];
            const z = new THREE.Vector3().crossVectors(x, y);
            const geometry = new THREE.BoxGeometry(part.h[0] * 2, part.h[1] * 2, part.h[2] * 2);
            geometry.applyMatrix4(basis(x, y, z, V(part.o)));
            add(part.l, part.m, geometry);
          } else if (part.t === "o") {
            const geometry = new THREE.SphereGeometry(part.r, 14, 10);
            geometry.translate(...part.o);
            add(part.l, part.m, geometry);
          } else {
            const curve = new THREE.CatmullRomCurve3(part.pts.map(V), false, "centripetal");
            const geometry = new THREE.TubeGeometry(
              curve,
              Math.max(8, part.pts.length * 2),
              Math.max(part.r, 0.6),
              7,
              false,
            );
            add(part.l, part.m, geometry);
          }
        }

        type Fade = { color: ThreeNS.Color; base: ThreeNS.Color; apply: (mix: number) => void };
        const fades: Fade[] = [];
        const fade = (target: ThreeNS.Color, base: ThreeNS.Color): Fade => {
          const item: Fade = {
            color: target,
            base,
            apply: (mix) => target.copy(base).lerp(bg, mix),
          };
          fades.push(item);
          return item;
        };
        await pause();
        if (cancelled) return abandon();
        const plant = new THREE.Group();
        world.add(plant);
        for (const [key, geometries] of fills) {
          const layer = key[0];
          const kind = key[1] as keyof typeof palette.fill;
          const merged = utils.mergeGeometries(geometries);
          if (!merged) continue;
          const base = new THREE.Color(
            layer === "s" ? palette.sensor : layer === "e" ? palette.edge : palette.fill[kind],
          );
          const material = new THREE.MeshLambertMaterial({
            color: base.clone(),
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          });
          fade(material.color, base);
          plant.add(new THREE.Mesh(merged, material));
        }
        // The edges of the plant: they fade with it, so a sheet in focus reads alone
        const plantLines: { material: ThreeNS.LineBasicMaterial; base: number }[] = [];
        await pause();
        if (cancelled) return abandon();
        for (const [layer, geometries] of edgesBy) {
          const merged = utils.mergeGeometries(geometries);
          if (!merged) continue;
          const base = new THREE.Color(layer === "s" || layer === "e" ? COBALT : INK);
          const material = new THREE.LineBasicMaterial({
            color: base.clone(),
            transparent: true,
            opacity: layer === "b" ? 0.55 : 0.8,
          });
          fade(material.color, base);
          plantLines.push({ material, base: material.opacity });
          plant.add(new THREE.LineSegments(merged, material));
        }
        // The floor under everything, as the kit draws it: a concrete slab
        const { floor, layers } = model;

        await pause();
        if (cancelled) return abandon();
        /* ----- The sheets ----- */
        const lineMaterials: InstanceType<typeof LineMaterial>[] = [];
        const thick = (points: ThreeNS.Vector3[], color: number, width: number, opacity = 1) => {
          const geometry = new LineGeometry();
          geometry.setPositions(points.flatMap((p) => [p.x, p.y, p.z]));
          const material = new LineMaterial({
            color,
            linewidth: width,
            transparent: true,
            opacity,
            side: THREE.DoubleSide,
          });
          lineMaterials.push(material);
          return new Line2(geometry, material);
        };
        type Sheet = {
          group: ThreeNS.Group;
          z: number;
          materials: { material: ThreeNS.Material & { opacity: number }; base: number }[];
        };
        const sheets: Record<"network" | "functional" | "influence", Sheet> = {} as never;
        const makeSheet = (id: "network" | "functional" | "influence"): Sheet => {
          const group = new THREE.Group();
          const sheet: Sheet = { group, z: layers.z[id], materials: [] };
          const track = <T extends ThreeNS.Material & { opacity: number }>(
            material: T,
            base = material.opacity,
          ) => {
            material.transparent = true;
            sheet.materials.push({ material, base });
            return material;
          };
          // Thick lines belong to the sheet too: they fade with it
          const line = (points: ThreeNS.Vector3[], color: number, width: number) => {
            const mesh = thick(points, color, width);
            track(mesh.material);
            return mesh;
          };
          const shape = new THREE.Shape([
            new THREE.Vector2(floor.x, floor.y),
            new THREE.Vector2(floor.x + floor.w, floor.y),
            new THREE.Vector2(floor.x + floor.w, floor.y + floor.d),
            new THREE.Vector2(floor.x, floor.y + floor.d),
          ]);
          group.add(
            new THREE.Mesh(
              new THREE.ShapeGeometry(shape),
              track(
                new THREE.MeshBasicMaterial({
                  color: palette.sheet,
                  opacity: palette.sheetOpacity,
                  side: THREE.DoubleSide,
                  depthWrite: false,
                }),
              ),
            ),
          );
          const border = new THREE.LineLoop(
            new THREE.BufferGeometry().setFromPoints(
              shape.getPoints().map((p) => new THREE.Vector3(p.x, p.y, 0)),
            ),
            track(new THREE.LineBasicMaterial({ color: INK, opacity: 0.5 })),
          );
          group.add(border);
          const node = (x: number, y: number, radius: number, color: number, flat = true) => {
            const mesh = new THREE.Mesh(
              new THREE.CylinderGeometry(radius, radius, 3, 24),
              track(new THREE.MeshBasicMaterial({ color: palette.node, opacity: 1 })),
            );
            mesh.rotation.x = Math.PI / 2;
            mesh.position.set(x, y, 1.5);
            const ring = new THREE.LineSegments(
              new THREE.EdgesGeometry(mesh.geometry),
              track(new THREE.LineBasicMaterial({ color, opacity: 1 })),
            );
            mesh.add(ring);
            if (flat) mesh.scale.set(1, 1, 1);
            return mesh;
          };
          const box = (x: number, y: number, w: number, d: number, color: number) => {
            const mesh = new THREE.Mesh(
              new THREE.BoxGeometry(w, d, 3),
              track(new THREE.MeshBasicMaterial({ color: palette.node, opacity: 1 })),
            );
            mesh.position.set(x, y, 1.5);
            mesh.add(
              new THREE.LineSegments(
                new THREE.EdgesGeometry(mesh.geometry),
                track(new THREE.LineBasicMaterial({ color, opacity: 1 })),
              ),
            );
            return mesh;
          };
          const p = (x: number, y: number, z = 0.5) => new THREE.Vector3(x, y, z);

          if (id === "network") {
            const inst = layers.instruments;
            const wire = (a: ThreeNS.Vector3, b: ThreeNS.Vector3) => {
              const line = new THREE.Line(
                new THREE.BufferGeometry().setFromPoints([a, b]),
                track(
                  new THREE.LineDashedMaterial({
                    color: palette.wire,
                    dashSize: 6,
                    gapSize: 5,
                    opacity: 0.9,
                  }),
                ),
              );
              line.computeLineDistances();
              return line;
            };
            const plc = layers.netNodes[0]!;
            group.add(
              wire(p(plc.x, layers.bus), p(700, layers.bus)),
              wire(p(plc.x, layers.bus), p(plc.x, layers.net)),
            );
            for (const [x, y] of inst) {
              group.add(wire(p(x, y), p(x, layers.bus)), box(x, y, 10, 10, INK));
            }
            const first = layers.netNodes[0]!;
            const last = layers.netNodes.at(-1)!;
            group.add(line([p(first.x, layers.net), p(last.x, layers.net)], INK, 2.2));
            for (const n of layers.netNodes) {
              group.add(box(n.x, n.y, 26, 18, n.accent ? COBALT : INK));
              // ATLAXIA listens from a tap: a short stub to the line, not a stop along it
              if (n.tap) group.add(line([p(n.x, n.y), p(n.x, layers.net)], COBALT, 1.6));
            }
            // What is not on the plant belongs to the control room
            const room = layers.controlRoom;
            group.add(
              new THREE.LineLoop(
                new THREE.BufferGeometry().setFromPoints([
                  p(room.x1, room.y1),
                  p(room.x2, room.y1),
                  p(room.x2, room.y2),
                  p(room.x1, room.y2),
                ]),
                track(
                  new THREE.LineDashedMaterial({
                    color: INK,
                    dashSize: 8,
                    gapSize: 5,
                    opacity: 0.55,
                  }),
                ),
              ),
            );
            (group.children.at(-1) as ThreeNS.LineLoop).computeLineDistances();
          } else if (id === "functional") {
            const at = (name: string) => layers.stages[name]!;
            for (const [a, b] of layers.flows) {
              const [ax, ay] = at(a);
              const [bx, by] = at(b);
              group.add(line([p(ax, ay), p(bx, by)], INK, 2.2));
              const arrow = new THREE.Mesh(
                new THREE.ConeGeometry(5, 12, 3),
                track(new THREE.MeshBasicMaterial({ color: INK, opacity: 1 })),
              );
              arrow.position.set((ax + bx) / 2, (ay + by) / 2, 1);
              arrow.rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2;
              group.add(arrow);
            }
            for (const [x, y] of Object.values(layers.stages)) group.add(node(x, y, 9, INK));
          } else {
            const inst = layers.instruments;
            inst.slice(0, -1).forEach(([x, y], i) => {
              const [nx, ny] = inst[i + 1]!;
              group.add(line([p(x, y), p(nx, ny)], COBALT, 1.2 + layers.strength[i]! * 1.5));
            });
            for (const [x, y] of inst) group.add(node(x, y, 7, COBALT));
          }
          sheets[id] = sheet;
          world.add(group);
          // A thin vertical guide from each instrument up to the sheet: what is above is the same plant
          return sheet;
        };
        makeSheet("network");
        makeSheet("functional");
        makeSheet("influence");
        const guides = new THREE.Group();
        const guideMaterial = new THREE.LineDashedMaterial({
          color: palette.wire,
          dashSize: 4,
          gapSize: 6,
          transparent: true,
          opacity: 0.45,
        });
        const guideLines = layers.instruments.map(([x, y]) => {
          const line = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(x, y, 0),
              new THREE.Vector3(x, y, 1),
            ]),
            guideMaterial,
          );
          line.computeLineDistances();
          guides.add(line);
          return line;
        });
        world.add(guides);

        await pause();
        if (cancelled) return abandon();
        /* ----- Labels: HTML over the canvas, projected from the sheets ----- */
        const makeLabel = (text: string, accent: boolean, at: ThreeNS.Vector3, below = false) => {
          const span = document.createElement("span");
          span.className = styles.label ?? "";
          span.textContent = text;
          if (accent) span.dataset.accent = "";
          element.appendChild(span);
          return { span, at, below };
        };
        const labels = [
          ...layers.netNodes
            .filter((n) => n.text)
            .map((n) =>
              // A tap hangs in front of the line: its name goes under it, clear of the line
              makeLabel(n.text, Boolean(n.accent), new THREE.Vector3(n.x, n.y, 0), Boolean(n.tap)),
            ),
          // The zone of the control room, named at its corner
          makeLabel(
            controlRoomText,
            false,
            new THREE.Vector3(layers.controlRoom.x1 + 80, layers.controlRoom.y2, 0),
            true,
          ),
        ];

        // The devices that stand on the plant are tied to the place where they stand
        const anchored = layers.netNodes.filter((n) => n.onPlant);
        const anchors = new THREE.Group();
        const anchorMaterial = new THREE.LineDashedMaterial({
          color: COBALT,
          dashSize: 5,
          gapSize: 4,
          transparent: true,
          opacity: 0.6,
        });
        const anchorLines = anchored.map((n) => {
          const stem = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([
              new THREE.Vector3(n.x, n.y, 0),
              new THREE.Vector3(n.x, n.y, 1),
            ]),
            anchorMaterial,
          );
          stem.computeLineDistances();
          const ring = new THREE.LineLoop(
            new THREE.BufferGeometry().setFromPoints(
              Array.from(
                { length: 24 },
                (_, i) =>
                  new THREE.Vector3(
                    n.x + Math.cos((i / 24) * Math.PI * 2) * 11,
                    n.y + Math.sin((i / 24) * Math.PI * 2) * 11,
                    1,
                  ),
              ),
            ),
            new THREE.LineBasicMaterial({ color: COBALT, transparent: true, opacity: 0.9 }),
          );
          anchors.add(stem, ring);
          return stem;
        });
        world.add(anchors);

        /* ----- Camera ----- */
        const camera = new THREE.PerspectiveCamera(20, 1, 10, 6000);
        const center = new THREE.Vector3(floor.x + floor.w / 2, floor.y + floor.d / 2, 150);
        const topZ = layers.z.influence;
        // Where the sheets can rise to, and the box the picture must hold: the plant, then the plant with its sheets
        const plantTop = 175;
        let portrait = false;
        let distance = 1600;
        const corners = [0, 1].flatMap((i) =>
          [0, 1].flatMap((j) =>
            [0, 1].map((k) => new THREE.Vector3(floor.x + floor.w * i, floor.y + floor.d * j, k)),
          ),
        );

        const size = () => {
          const w = element.clientWidth || 1;
          const h = element.clientHeight || 1;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          portrait = camera.aspect < 0.8;
          camera.updateProjectionMatrix();
          for (const m of lineMaterials) m.resolution.set(w, h);
        };

        const tmp = new THREE.Vector3();
        const draw = (p: number) => {
          const aperture = within(p, [ranges.physical[0], ranges.influence[1]]);
          // Phones are tall: look along the plant, so its length runs up the screen
          const azimuth = THREE.MathUtils.degToRad(
            (portrait ? 14 : 50) - (portrait ? 6 : 24) * ease(aperture),
          );
          const elevation = THREE.MathUtils.degToRad((portrait ? 26 : 30) - 6 * ease(aperture));
          // Zoom out as the sheets rise: the plant alone first, then the whole stack
          const zoom = ease(within(p, [ranges.network[0] - 0.04, ranges.influence[0] + 0.04]));
          const height = plantTop + (topZ + 30 - plantTop) * zoom;
          center.z = height / 2;
          // The kit's frame: x, y on the floor and z up; the world group turns it to y up
          world.updateMatrixWorld(true);
          const dir = new THREE.Vector3(
            Math.cos(azimuth) * Math.cos(elevation),
            Math.sin(azimuth) * Math.cos(elevation),
            Math.sin(elevation),
          );
          const target = center.clone().applyMatrix4(world.matrixWorld);
          camera.up.set(0, 1, 0);
          // Back off or come closer until the box of the picture fills the view (a few passes settle it)
          for (let pass = 0; pass < 4; pass++) {
            camera.position.copy(
              center.clone().addScaledVector(dir, distance).applyMatrix4(world.matrixWorld),
            );
            camera.lookAt(target);
            camera.updateMatrixWorld(true);
            let spread = 0;
            for (const corner of corners) {
              tmp
                .set(corner.x, corner.y, corner.z * height)
                .applyMatrix4(world.matrixWorld)
                .project(camera);
              spread = Math.max(spread, Math.abs(tmp.x) / 0.9, Math.abs(tmp.y) / 0.82);
            }
            distance = Math.min(
              5000,
              Math.max(300, distance * Math.max(0.6, Math.min(1.6, spread))),
            );
          }
          camera.position.copy(
            center.clone().addScaledVector(dir, distance).applyMatrix4(world.matrixWorld),
          );
          camera.lookAt(target);

          // The sheets rise one after another, each when its step starts; earlier ones step back
          const lifts = {
            network: ease(within(p, [ranges.network[0], ranges.network[0] + 0.05])),
            functional: ease(within(p, [ranges.functional[0], ranges.functional[0] + 0.05])),
            influence: ease(within(p, [ranges.influence[0], ranges.influence[0] + 0.05])),
          };
          const next = {
            network: within(p, [ranges.functional[0], ranges.functional[0] + 0.03]),
            functional: within(p, [ranges.influence[0], ranges.influence[0] + 0.03]),
            influence: 0,
          };
          for (const id of ["network", "functional", "influence"] as const) {
            const sheet = sheets[id];
            sheet.group.position.z = sheet.z * lifts[id];
            sheet.group.visible = lifts[id] > 0.001;
            const dim =
              1 -
              0.82 * next[id] -
              (id === "network"
                ? 0.1 * within(p, [ranges.influence[0], ranges.influence[0] + 0.03])
                : 0);
            for (const { material, base } of sheet.materials)
              material.opacity = base * lifts[id] * dim;
          }
          // The plant steps back behind each sheet: its colors drift toward the page's
          const mix =
            0.76 * within(p, [ranges.network[0], ranges.network[0] + 0.04]) +
            0.1 * within(p, [ranges.functional[0], ranges.functional[0] + 0.04]) +
            0.05 * within(p, [ranges.influence[0], ranges.influence[0] + 0.04]);
          for (const f of fades) f.apply(mix);
          for (const { material, base } of plantLines)
            material.opacity = base * (1 - 0.8 * Math.min(1, mix / 0.8));

          const top = Math.max(sheets.influence.z * lifts.influence, 0.001);
          for (const line of guideLines) line.scale.z = top;
          guideMaterial.opacity = 0.28 * lifts.network;
          guides.visible = lifts.network > 0.001;

          renderer.render(three, camera);

          const w = element.clientWidth;
          const h = element.clientHeight;
          // Names and ties appear once the sheet is up, not while it is still rising from the plant
          const settled = clamp01((lifts.network - 0.85) / 0.15) * (1 - next.network * 0.9);
          const networkTop = Math.max(sheets.network.z * lifts.network, 0.001);
          for (const stem of anchorLines) stem.scale.z = networkTop;
          anchorMaterial.opacity = 0.7 * settled;
          anchors.visible = settled > 0.01;
          for (const label of labels) {
            tmp.copy(label.at);
            tmp.z += sheets.network.group.position.z;
            tmp.applyMatrix4(world.matrixWorld).project(camera);
            label.span.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, ${label.below ? 90 : -170}%)`;
            label.span.style.opacity = String(settled);
          }
        };

        size();
        const observer = new ResizeObserver(() => {
          size();
          draw(current);
        });
        observer.observe(element);

        /* ----- Follow the scene ----- */
        let current = prefersReducedMotion() || !scene ? 1 : scene.get();
        draw(current);
        let unsubscribe: (() => void) | undefined;
        if (scene && !prefersReducedMotion()) {
          let target = current;
          let running = false;
          const follow = () => {
            running = false;
            current += (target - current) * 0.25;
            if (Math.abs(target - current) < 0.0004) current = target;
            draw(current);
            if (current !== target) {
              running = true;
              scene.frame(follow);
            }
          };
          unsubscribe = scene.subscribe((value) => {
            target = value;
            if (!running) {
              running = true;
              scene.frame(follow);
            }
          });
        }

        teardown = () => {
          unsubscribe?.();
          observer.disconnect();
          for (const label of labels) label.span.remove();
          three.traverse((object) => {
            const mesh = object as ThreeNS.Mesh;
            mesh.geometry?.dispose();
            const materials = Array.isArray(mesh.material)
              ? mesh.material
              : mesh.material
                ? [mesh.material]
                : [];
            for (const m of materials) m.dispose();
          });
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        };
        if (cancelled) teardown();
      })().catch(() => {
        // The model or three.js could not load: the text alternative stays
        element.dataset.failed = "";
      });

    /*
      Nothing is fetched or created until the scene is about to be seen: three.js (about 190 KB
      compressed), the model and the WebGL context would otherwise weigh on every visit from the
      first paint, for a scene that sits several screens down the page.
    */
    let watcher: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === "undefined") {
      boot();
    } else {
      watcher = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          watcher?.disconnect();
          boot();
        },
        { rootMargin: "100% 0px" },
      );
      watcher.observe(element);
    }

    return () => {
      cancelled = true;
      watcher?.disconnect();
      teardown?.();
    };
    // The scene and the ranges are fixed for the life of the component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.root}>
      <div ref={host} className={styles.host} />
      <p className="visually-hidden">{description}</p>
    </div>
  );
}
