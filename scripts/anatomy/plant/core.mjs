// Helpers compartidos del dibujo de la planta (anatomy kit): cada pieza se registra en el
// grabador de la auditoria con su forma real, igual que en el ejemplo raptor-engine.
const KIT = new URL("../kit/", import.meta.url).href;
export const k = await import(KIT + "iso-kit.mjs");
export const G = await import(KIT + "lathe.mjs");
export const A = await import(KIT + "audit.mjs");
export const { tubePieces, tubeSvg, crossingsOf } = await import(KIT + "tube.mjs");

export function core(P) {
  const R = A.recorder(P);
  const V = G.viewOf(P);
  const KS = G.scaleOf(P);
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const Ln = (d, style) => k.lineSvg(d, style);
  const Dots = (pts, style) => k.dotsSvg(pts, style);
  const state = { layer: "base", anom: false, mat: "steel" };
  const mode = (layer, anom = false, mat = "steel") => Object.assign(state, { layer, anom, mat });

  function put(where, svg, o = {}) {
    return R.put({
      at: where,
      bias: o.bias ?? 0,
      key: o.key,
      svg,
      shapes: o.shapes ?? [],
      name: o.name,
      layer: o.layer ?? state.layer,
      anom: o.anom ?? state.anom,
      mat: o.mat ?? state.mat,
      route: o.route,
      chunk: o.chunk,
    });
  }

  // caja con plano redondeado
  function box(
    plan,
    z,
    h,
    {
      tone = "mid",
      bevel = 0.5,
      steps = 3,
      extra = "",
      inner = "",
      name = "box",
      owner,
      bias = 0,
      crease,
      lit,
      ...o
    } = {},
  ) {
    const id = R.nameFor(name);
    put(
      [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2],
      S(k.slabOf(plan, z, h, P, steps, bevel), { tone, crease, lit, inner }) + extra,
      {
        bias,
        name: id,
        shapes: [R.solid(A.slab(plan, z, h, { name: id, owner }, steps))],
        ...o,
      },
    );
    return id;
  }
  // cilindro vertical
  function cyl(
    cx,
    cy,
    r,
    z,
    h,
    {
      tone = "mid",
      bevel = 0,
      steps,
      extra = "",
      inner = "",
      name = "cyl",
      owner,
      bias = 0,
      crease,
      ...o
    } = {},
  ) {
    const id = R.nameFor(name);
    const st = steps ?? G.stepsFor(r, 20, 72, KS);
    put(
      [cx, cy, z + h / 2],
      S(k.cylinder(cx, cy, r, z, h, P, st, bevel), { tone, crease, inner }) + extra,
      {
        bias,
        name: id,
        shapes: [R.solid(A.cylinder(cx, cy, r, z, h, { name: id, owner }))],
        ...o,
      },
    );
    return id;
  }
  // pieza torneada (meridiano sin los puntos del eje)
  function turn(
    F,
    profile,
    {
      tone = "hi",
      bevel = 0,
      steps,
      extra = "",
      inner = "",
      name = "turned",
      owner,
      bias = 0,
      smooth,
      rims,
      ...o
    } = {},
  ) {
    const id = R.nameFor(name);
    const opts = { bevel };
    if (smooth !== undefined) opts.smooth = smooth;
    if (steps) opts.steps = steps;
    if (rims) opts.rims = rims;
    const paths = G.solidOf(profile, F, P, opts);
    const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
    const hasSmooth = profile.some((q) => q[2]);
    const analytic = smooth && smooth.slope;
    const shape = R.solid(
      A.solid(F, profile, {
        name: id,
        owner,
        radius: smooth && smooth.radius,
        curve: hasSmooth && !analytic ? profile : undefined,
      }),
    );
    put(
      G.add3(F.o, G.mul3(F.a, mid)),
      S(paths, { tone, inner: inner ? Ln(inner, { tone: "faint" }) : "" }) + extra,
      { bias, name: id, shapes: [shape], ...o },
    );
    return shape;
  }
  function disc(
    F,
    s0,
    s1,
    r,
    {
      tone = "mid",
      bevel = 0,
      steps,
      extra = "",
      name = "disc",
      owner,
      bias = 0,
      bolts = 0,
      boltR,
      ...o
    } = {},
  ) {
    const id = R.nameFor(name);
    const opts = { bevel };
    if (steps) opts.steps = steps;
    const paths = G.disc(s0, s1, r, F, P, opts);
    const face = G.dot3(F.a, V) > 0 ? s1 : s0;
    const facing = Math.abs(G.dot3(F.a, V)) > 0.12;
    const dots =
      bolts && facing
        ? Dots(G.dotsOf(F, face, boltR ?? r * 0.72, bolts, P, { all: true }), {
            size: 0.42,
            tone: "mid",
          })
        : "";
    const shape = R.solid(A.disc(F, s0, s1, r, { name: id, owner }));
    put(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), S(paths, { tone }) + dots + extra, {
      bias,
      name: id,
      shapes: [shape],
      ...o,
    });
    return shape;
  }
  function ball(centre, r, { tone = "hi", name = "ball", owner, bias = 0, ...o } = {}) {
    const id = R.nameFor(name);
    put(centre, S(G.sphereOf(centre, r, P, { steps: G.stepsFor(r, 32) }), { tone }), {
      bias,
      name: id,
      shapes: [R.solid(A.ball(centre, r, { name: id, owner }))],
      ...o,
    });
  }

  // tuberias y cables
  function tubeItems(
    route,
    r,
    {
      name,
      tone = "hi",
      bias = 0,
      maxLength,
      spacing,
      closed = false,
      owner,
      touch,
      bundle,
      limp = false,
      breaks = [],
      gaps = [],
      caps = true,
      ends = [true, true],
      rims,
      free = [false, false],
      anomAt,
      ...o
    } = {},
  ) {
    const id = R.nameFor(name);
    const runs = R.route(id, route, r, {
      owner: owner ?? id,
      touch,
      bundle,
      limp,
      gaps,
      closed,
      ends,
      rims,
      free,
    });
    tubePieces(route, r, P, { maxLength, spacing, closed, breaks, gaps, caps }).forEach(
      (part, index) =>
        put(part.mid, tubeSvg(part, { tone }), {
          bias,
          name: `${id}:${index}`,
          route: id,
          chunk: index,
          shapes: [A.tube(part.points, part.radii)],
          anom: anomAt ? anomAt(part.mid) : undefined,
          ...o,
        }),
    );
    return { id, runs };
  }

  function flangeAt(
    centre,
    axis,
    r,
    thick,
    { bolts = 8, tone = "hi", name, owner, bias = 0, ...o } = {},
  ) {
    const F = G.frameAlong(centre, axis);
    const id = R.nameFor(name);
    const paths = G.disc(-thick / 2, thick / 2, r, F, P);
    const face = G.dot3(F.a, V) > 0 ? thick / 2 : -thick / 2;
    const dots =
      Math.abs(G.dot3(F.a, V)) > 0.12 && bolts
        ? Dots(G.dotsOf(F, face, r * 0.74, bolts, P, { all: true }), { size: 0.42, tone: "mid" })
        : "";
    put(centre, S(paths, { tone }) + dots, {
      bias,
      name: id,
      shapes: [R.solid(A.disc(F, -thick / 2, thick / 2, r, { name: id, owner }))],
      ...o,
    });
  }

  // tuberia con bridas, collares (huecos) y soportes registrados
  function pipe(
    control,
    r,
    {
      bend = 2.6,
      tone = "hi",
      flanges = [true, true],
      flangeR = 1.55,
      name,
      maxLength = 26,
      gaps: extra = [],
      bands = [],
      cuts = [],
      ends,
      anomAt,
      ...o
    } = {},
  ) {
    const line = G.fillet(control, Math.max(r * bend, 3), r > 3 ? 24 : 12, { P, tube: r });
    const total = G.pathLength(line);
    const collars = [];
    const thick = Math.max(0.9, r * 0.55);
    [
      [0, -1],
      [total, 1],
    ].forEach(([along, sign], index) => {
      if (!flanges[index]) return;
      const tangent = G.tangentAlong(line, along);
      collars.push({
        kind: "flange",
        centre: G.add3(G.pointAlong(line, along), G.mul3(tangent, (-sign * thick) / 2)),
        tangent,
        radius: r * flangeR,
        thick,
        gap: sign < 0 ? [0, thick] : [total - thick, total],
      });
    });
    for (const share of bands) {
      const along = share > 1 ? share : total * share;
      const t = Math.max(0.8, r * 0.5);
      collars.push({
        kind: "band",
        centre: G.pointAlong(line, along),
        tangent: G.tangentAlong(line, along),
        radius: r * 1.2,
        thick: t,
        gap: [along - t / 2, along + t / 2],
      });
    }
    const cutAt = cuts.map(({ axis, at: v, half }) => {
      let best = 0;
      if (axis === "along") best = v;
      else {
        const idx = axis === "x" ? 0 : axis === "y" ? 1 : 2;
        let bd = 1e9;
        for (let s = 0; s <= total; s += 0.25) {
          const d = Math.abs(G.pointAlong(line, s)[idx] - v);
          if (d < bd) ((bd = d), (best = s));
        }
      }
      return { along: best, half };
    });
    const gaps = [
      ...collars.map(({ gap }) => gap),
      ...extra,
      ...cutAt.map(({ along, half }) => [along - half, along + half]),
    ];
    const { id, runs } = tubeItems(line, r, {
      name: name ?? "pipe",
      tone,
      maxLength,
      spacing: Math.max(0.8, Math.min(2.4, r * 0.18)),
      gaps,
      anomAt,
      ends: ends ?? [true, true],
      rims: flanges.map((f) => (f ? r * flangeR : r)),
      ...o,
    });
    for (const { kind, centre, tangent, radius, thick: th } of collars)
      flangeAt(centre, tangent, radius, th, {
        bolts: kind === "flange" && r > 3 ? 8 : 0,
        tone: kind === "flange" ? tone : "mid",
        name: `${id}.${kind}`,
        owner: id,
        anom: anomAt ? anomAt(centre) : undefined,
        mat: o.mat,
        layer: o.layer,
      });
    line.owner = id;
    line.cutAt = cutAt.map((q) => q.along);
    line.runs = runs;
    line.r = r;
    line.total = total;
    line.anomAt = anomAt;
    return line;
  }

  // valvula de compuerta con volante, sobre un tramo recto
  function gateValve(line, along, { size = 1, name } = {}) {
    const r = line.r;
    const centre = G.pointAlong(line, along);
    const tangent = G.tangentAlong(line, along);
    const F = G.frameAlong(centre, tangent);
    const id = R.nameFor(name ?? `${line.owner}.gate`);
    const owner = line.owner;
    const half = r * 2.4;
    const crown = r * 2;
    const bulge = (x) =>
      r * 1.5 + (crown - r * 1.5) * Math.sqrt(Math.max(0, 1 - (x / (r * 1.6)) ** 2));
    const slope = (x) => {
      if (Math.abs(x) >= r * 1.6 - 1e-9) return 0;
      const t = Math.max(-0.995, Math.min(0.995, x / (r * 1.6)));
      return (-(crown - r * 1.5) * t) / (r * 1.6 * Math.sqrt(1 - t * t));
    };
    const body = [
      [-half, r * 1.5],
      ...Array.from({ length: 17 }, (_, i) => {
        const x = r * 1.6 * Math.sin(((i - 8) / 8) * (Math.PI / 2));
        return [x, bulge(x), i && i < 16 ? 1 : 0];
      }),
      [half, r * 1.5],
    ];
    const anom = line.anomAt ? line.anomAt(centre) : undefined;
    const bodyShape = R.solid(A.body(F, [[-half, 0], ...body, [half, 0]], { name: id, owner }));
    const paths = G.lathe([[-half, 0], ...body, [half, 0]], F, P, {
      steps: 36,
      smooth: { slope, rows: 3 },
    });
    put(
      centre,
      S(paths, { tone: "hi" }) +
        Dots(
          [
            ...G.dotsOf(F, -half, r * 1.2, 8, P, { all: true }),
            ...G.dotsOf(F, half, r * 1.2, 8, P, { all: true }),
          ].filter((_, i) => i % 2 === 0),
          { size: 0.4, tone: "mid" },
        ),
      { name: id, shapes: [bodyShape], anom },
    );
    const up = [0, 0, 1];
    const N = G.frameAlong(centre, up);
    const s0 = crown - 0.3;
    const bonnet = s0 + r * 1.1;
    const yoke = bonnet + r * 2;
    disc(N, s0, bonnet, r * 0.9, { name: `${id}.bonnet`, owner, tone: "hi", bevel: 0.3, anom });
    disc(N, bonnet, yoke, r * 0.32, { name: `${id}.stem`, owner, tone: "mid", anom });
    const wheelF = G.frameAlong(centre, up);
    const wo = r * 1.55;
    const wi = r * 1.15;
    const wz0 = yoke;
    const wz1 = yoke + 1.1;
    const ringId = R.nameFor(`${id}.wheel`);
    put(
      G.add3(centre, [0, 0, wz1]),
      S(G.disc(wz0, wz1, wo, wheelF, P, { bevel: 0.2 }), { tone: "hi" }) +
        Ln(G.circleOf(wheelF, wz1, wi, P, 28), { tone: "faint" }) +
        Ln(G.spokesOf(wheelF, wz1, r * 0.34, wi, 4, P, { phase: Math.PI / 4 }), { tone: "mid" }),
      {
        name: ringId,
        shapes: [R.solid(A.disc(wheelF, wz0, wz1, wo, { name: ringId, owner }))],
        anom,
        bias: 0.1,
      },
    );
    disc(N, wz1, wz1 + 1.6, r * 0.34, { name: `${id}.hub`, owner, tone: "hi", anom, bias: 0.2 });
    return { port: G.add3(centre, [0, 0, wz1 + 1.6]) };
  }

  // toma en una tuberia recta (silleta sobre el tubo, eje del tubo en v)
  function tap(line, along, a, { up = [0, 0, 1], h = 4.2, name, anom, mat, layer } = {}) {
    const c = G.pointAlong(line, along);
    const t = G.tangentAlong(line, along);
    const u = G.unit3(G.cross3(t, up));
    const F = G.frameOf(c, up, u, t);
    const Rh = line.r;
    const s1 = Rh + h;
    const low = Math.min(
      ...Array.from({ length: 48 }, (_, i) =>
        Math.sqrt(Rh * Rh - a * a * Math.cos((i / 48) * Math.PI * 2) ** 2),
      ),
    );
    const id = R.nameFor(name ?? `${line.owner}.tap`);
    put(
      G.add3(c, G.mul3(up, s1 / 2)),
      S(G.saddleOf(F, a, Rh, s1, P), { tone: "hi" }) +
        (G.dot3(up, V) > 0.15 ? Ln(G.circleOf(F, s1, a * 0.6, P, 16), { tone: "faint" }) : ""),
      {
        name: id,
        shapes: [
          R.solid(
            A.disc(F, low - 0.05, s1, a, {
              name: id,
              owner: line.owner,
              seated: true,
              cut: line.runs,
            }),
          ),
        ],
        anom: anom ?? (line.anomAt ? line.anomAt(c) : undefined),
        mat,
        layer,
      },
    );
    return { top: G.add3(c, G.mul3(up, s1)), frame: G.frameAlong(G.add3(c, G.mul3(up, s1)), up) };
  }

  // cable con terminales
  const SHELL = 2.2;
  function cable(
    points,
    {
      r = 1.1,
      bend = 6,
      name = "cable",
      shells = [false, false],
      bias = 0.2,
      tone = "mid",
      bundle,
      gaps = [],
      ...o
    } = {},
  ) {
    const route = G.fillet(points, bend, 12, { P, tube: r });
    const total = G.pathLength(route);
    const g = [
      ...gaps,
      ...(shells[0] ? [[0, SHELL]] : []),
      ...(shells[1] ? [[total - SHELL, total]] : []),
    ];
    const { id } = tubeItems(route, r, {
      name,
      tone,
      bias,
      maxLength: 14,
      spacing: 1,
      bundle,
      gaps: g,
      limp: true,
      rims: shells.map((on) => (on ? r * 2 : r)),
      ...o,
    });
    [0, 1].forEach((index) => {
      const end = index ? route[route.length - 1] : route[0];
      if (!shells[index]) {
        put(end, Dots([at(end)], { size: 0.55, tone: "hi" }), {
          bias: bias + 0.15,
          name: `${id}.end`,
          shapes: [A.ball(end, 0.5 / KS)],
          layer: o.layer,
          mat: o.mat,
        });
        return;
      }
      const tangent = G.tangentAlong(route, index ? total : 0);
      const F = G.frameAlong(end, tangent);
      const [s0, s1] = index ? [-SHELL, 0] : [0, SHELL];
      const outer = index ? s0 : s1;
      const face =
        G.dot3(G.mul3(F.a, index ? -1 : 1), V) > 0.2
          ? Ln(G.circleOf(F, outer, r * 1.1, P, 12), { tone: "faint" })
          : "";
      put(
        G.add3(end, G.mul3(tangent, (s0 + s1) / 2)),
        S(G.disc(s0, s1, r * 2, F, P, { bevel: 0.25 }), { tone: "mid" }) + face,
        {
          bias: bias + 0.1,
          name: `${id}.shell`,
          shapes: [R.solid(A.disc(F, s0, s1, r * 2, { name: `${id}.shell`, owner: id }))],
          layer: o.layer,
          mat: o.mat,
        },
      );
    });
    return route;
  }

  const faceRectY = (y, x0, x1, z0, z1) =>
    [
      k.segment([x0, y, z0], [x1, y, z0], P),
      k.segment([x1, y, z0], [x1, y, z1], P),
      k.segment([x1, y, z1], [x0, y, z1], P),
      k.segment([x0, y, z1], [x0, y, z0], P),
    ].join("");
  const faceRectX = (x, y0, y1, z0, z1) =>
    [
      k.segment([x, y0, z0], [x, y1, z0], P),
      k.segment([x, y1, z0], [x, y1, z1], P),
      k.segment([x, y1, z1], [x, y0, z1], P),
      k.segment([x, y0, z1], [x, y0, z0], P),
    ].join("");

  const alongOf = (line, axis, v) => {
    const idx = axis === "x" ? 0 : axis === "y" ? 1 : 2;
    let best = 0;
    let bd = 1e9;
    for (let s = 0; s <= line.total; s += 0.25) {
      const d = Math.abs(G.pointAlong(line, s)[idx] - v);
      if (d < bd) ((bd = d), (best = s));
    }
    return best;
  };

  return {
    alongOf,
    R,
    V,
    KS,
    at,
    S,
    Ln,
    Dots,
    mode,
    state,
    put,
    box,
    cyl,
    turn,
    disc,
    ball,
    tubeItems,
    flangeAt,
    pipe,
    gateValve,
    tap,
    cable,
    faceRectY,
    faceRectX,
  };
}
