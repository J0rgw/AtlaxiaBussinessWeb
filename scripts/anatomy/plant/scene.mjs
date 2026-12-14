// Planta de agua potable: toda la geometria, para una camara P dada.
// opts.zoom: solo la estacion de la bomba 2, con la tuberia cortada en dos placas.
import { k, G, A, core } from "./core.mjs";

export const PX = 70; // cara de la boquilla de aspiracion de la bomba
export const YP = 158; // eje de la bomba y de la linea
export const ZA = 36; // altura del eje de la bomba
export const ZD = 104; // altura de la impulsion
const R_IN = 8;
const R_OUT = 6.5;

// puntos del mundo que fijan el encuadre
export const FLOOR = { x: -70, y: 20, w: 810, d: 290, r: 6 };
export const FLOOR_ZOOM = { x: 0, y: 118, w: 322, d: 104, r: 6 };

export function scene(P, { zoom = false } = {}) {
  const C = core(P);
  const {
    alongOf,
    R,
    V,
    KS,
    at,
    S,
    Ln,
    Dots,
    mode,
    put,
    box,
    cyl,
    turn,
    disc,
    ball,
    pipe,
    gateValve,
    tap,
    cable,
    faceRectY,
    faceRectX,
    tubeItems,
  } = C;
  const out = { know: [], ai: [], anchors: {}, nodes: {} };
  const ANOM_X = 262;
  const anomAt = (p) => p[0] <= ANOM_X;

  // ---------------------------------------------------------------- suelo
  const FL = zoom ? FLOOR_ZOOM : FLOOR;
  const joints = [];
  if (!zoom)
    for (const x of [90, 250, 420, 600])
      joints.push(k.lineOnTop([x, FL.y], [x, FL.y + FL.d], 0, P));
  else for (const x of [110, 220]) joints.push(k.lineOnTop([x, FL.y], [x, FL.y + FL.d], 0, P));
  const flCorners = k.corners(FL, 9);
  mode("base", false, "conc");
  const flHalo = `<path class="iso-halo" d="${k.haloOf(FL, -10, 10, P)}"/>`;
  box(FL, -10, 10, {
    tone: "lo",
    bevel: 1.4,
    steps: 6,
    name: "stand.slab",
    key: -1e9,
    extra:
      Ln(joints.join(""), { tone: "faint" }) +
      Ln(k.planOutline(k.insetPlan(FL, 5), 0, P, 6), { tone: "faint" }) +
      Dots(
        flCorners.map(([x, y]) => at([x, y, 0])),
        { size: 0.55 },
      ),
  });
  out.halo = flHalo;
  mode("base", false, "steel");

  // ------------------------------------------------- estacion de la bomba 2
  mode("base", true, "steel");
  const PLINTH = { x: 56, y: YP - 42, w: 206, d: 84, r: 3 };
  mode("base", true, "conc");
  box(PLINTH, 0, 4, {
    tone: "lo",
    bevel: 0.8,
    name: "stand.plinth",
    extra: Dots(
      k.corners(PLINTH, 5).map(([x, y]) => at([x, y, 4])),
      { size: 0.5 },
    ),
  });
  mode("base", true, "steel");
  const BED = { x: 62, y: YP - 36, w: 194, d: 72, r: 2 };
  const bedTop = 10;
  box(BED, 4, bedTop - 4, {
    tone: "mid",
    bevel: 0.8,
    name: "pump.bedplate",
    owner: "pump",
    extra:
      Ln(k.planOutline(k.insetPlan(BED, 3), bedTop, P, 3), { tone: "faint" }) +
      Dots(
        [
          ...k.corners(BED, 6),
          [BED.x + BED.w / 2, BED.y + 6],
          [BED.x + BED.w / 2, BED.y + BED.d - 6],
        ].map(([x, y]) => at([x, y, bedTop])),
        { size: 0.5 },
      ),
  });

  const FC = G.frameOf([PX, YP, ZA], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const casing = [
    [0, 14],
    [8, 14],
    [8, 22],
    [34, 22],
    [34, 18],
    [38, 18],
  ];
  const casingShape = turn(FC, casing, {
    tone: "hi",
    bevel: 0.4,
    name: "pump.casing",
    owner: "pump",
    inner: G.arcOf(FC, 21, 22, P),
    extra:
      Dots(G.dotsOf(FC, 34, 20, 10, P, { all: true }), { size: 0.45, tone: "mid" }) +
      Ln(G.circleOf(FC, 38, 12, P, 24), { tone: "faint" }) +
      Dots(G.dotsOf(FC, 38, 15, 6, P, { all: true }), { size: 0.4, tone: "mid" }),
  });
  // pie de la voluta y silleta de la brida de impulsion
  box({ x: PX + 14, y: YP - 13, w: 16, d: 26, r: 1 }, bedTop, ZA - 22 - bedTop + 0.0, {
    tone: "mid",
    bevel: 0.4,
    name: "pump.foot",
    owner: "pump",
    extra: Dots([at([PX + 22, YP - 9, ZA - 22]), at([PX + 22, YP + 9, ZA - 22])], { size: 0 }),
  });
  const FP = G.frameOf([PX + 21, YP, ZA], [0, 0, 1], [0, 1, 0], [1, 0, 0]);
  const padLow = Math.min(
    ...Array.from({ length: 48 }, (_, i) =>
      Math.sqrt(22 * 22 - 11 * 11 * Math.cos((i / 48) * Math.PI * 2) ** 2),
    ),
  );
  put(
    [PX + 21, YP, ZA + 24],
    S(G.saddleOf(FP, 11, 22, 26, P), { tone: "hi" }) +
      Ln(G.circleOf(FP, 26, 8, P, 20), { tone: "faint" }),
    {
      name: R.nameFor("pump.discharge-pad"),
      shapes: [
        R.solid(
          A.disc(FP, padLow - 0.05, 26, 11, {
            name: "pump.discharge-pad",
            owner: "pump",
            seated: true,
            cut: [casingShape],
          }),
        ),
      ],
    },
  );

  // linterna y proteccion del acoplamiento
  const FG = G.frameOf([PX + 38, YP, ZA], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const guardProfile = [
    [0, 13],
    [12, 13],
    [12, 16],
    [32, 16],
  ];
  turn(FG, guardProfile, {
    tone: "mid",
    bevel: 0.3,
    name: "pump.guard",
    owner: "pump",
    extra:
      k.fadedSvg(G.ribsOf(FG, 12, 32, 16, 16, P, { fade: [0.1, 0.55], seams: true }), {
        tone: "lo",
      }) +
      Ln(G.circleOf(FG, 32, 11, P, 24), { tone: "faint" }) +
      Dots(G.dotsOf(FG, 32, 13.5, 8, P, { all: true }), { size: 0.4, tone: "mid" }),
  });

  // motor electrico
  const MX = PX + 70;
  const FM = G.frameOf([MX, YP, ZA], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const motor = [
    [0, 21],
    [5, 21],
    [5, 24],
    [82, 24],
    [82, 21],
    [90, 21],
    [90, 19],
    [104, 19],
  ];
  const motorShape = turn(FM, motor, {
    tone: "hi",
    bevel: 0.4,
    name: "pump.motor",
    owner: "pump",
    extra:
      k.fadedSvg(G.ribsOf(FM, 5, 82, 24, 44, P, { fade: [0.1, 0.55], seams: true }), {
        tone: "lo",
      }) +
      Ln(
        [
          G.circleOf(FM, 104, 6, P, 20),
          G.circleOf(FM, 104, 11, P, 24),
          G.circleOf(FM, 104, 16, P, 28),
          G.spokesOf(FM, 104, 6, 16, 12, P),
        ].join(""),
        { tone: "faint" },
      ) +
      Dots(G.dotsOf(FM, 5, 22.6, 12, P, { all: true }), { size: 0.4, tone: "mid" }),
  });
  for (const fx of [MX + 14, MX + 64]) {
    box({ x: fx, y: YP - 28, w: 22, d: 56, r: 1.2 }, bedTop, 2, {
      tone: "mid",
      bevel: 0.4,
      name: "pump.motor-foot",
      owner: "pump",
      extra: Dots(
        [
          at([fx + 4, YP - 25, bedTop + 6]),
          at([fx + 18, YP - 25, bedTop + 6]),
          at([fx + 4, YP + 25, bedTop + 6]),
          at([fx + 18, YP + 25, bedTop + 6]),
        ],
        { size: 0.5 },
      ),
    });
  }
  // caja de bornes
  const TB = { x: MX + 46, y: YP - 13, w: 26, d: 26, r: 2 };
  const FT = G.frameOf([TB.x + 13, YP, ZA], [0, 0, 1], [0, 1, 0], [1, 0, 0]);
  const tLow = Math.min(
    ...Array.from({ length: 48 }, (_, i) =>
      Math.sqrt(24 * 24 - 18.4 * 18.4 * Math.cos((i / 48) * Math.PI * 2) ** 2),
    ),
  );
  put([TB.x + 13, YP, ZA + 25], S(G.saddleOf(FT, 18.4, 24, 27, P), { tone: "mid" }), {
    name: R.nameFor("pump.terminal-pad"),
    shapes: [
      R.solid(
        A.disc(FT, tLow - 0.05, 27, 18.4, {
          name: "pump.terminal-pad",
          owner: "pump",
          seated: true,
          cut: [motorShape],
        }),
      ),
    ],
  });
  box(TB, ZA + 27, 16, {
    tone: "hi",
    bevel: 0.5,
    name: "pump.terminal-box",
    owner: "pump",
    extra:
      Ln(k.planOutline(k.insetPlan(TB, 2), ZA + 43, P, 3), { tone: "faint" }) +
      Dots(
        [
          at([TB.x + 3.5, TB.y + 3.5, ZA + 43]),
          at([TB.x + TB.w - 3.5, TB.y + 3.5, ZA + 43]),
          at([TB.x + 3.5, TB.y + TB.d - 3.5, ZA + 43]),
          at([TB.x + TB.w - 3.5, TB.y + TB.d - 3.5, ZA + 43]),
        ],
        { size: 0.5 },
      ),
  });
  const FGL = G.frameOf([TB.x + TB.w, YP, ZA + 35], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  disc(FGL, 0, 4, 3, { tone: "mid", name: "pump.gland", owner: "pump", bevel: 0.3 });
  // placa de caracteristicas en la cara frontal de la caja
  box({ x: TB.x + 4, y: TB.y + TB.d, w: 18, d: 0.8, r: 0.3 }, ZA + 31, 8, {
    tone: "lo",
    bevel: 0,
    steps: 2,
    name: "pump.nameplate",
    owner: "pump",
    extra: Ln(
      [
        k.segment(
          [TB.x + 6, TB.y + TB.d + 0.8, ZA + 36.5],
          [TB.x + 20, TB.y + TB.d + 0.8, ZA + 36.5],
          P,
        ),
        k.segment(
          [TB.x + 6, TB.y + TB.d + 0.8, ZA + 34],
          [TB.x + 17, TB.y + TB.d + 0.8, ZA + 34],
          P,
        ),
      ].join(""),
      { tone: "lo", free: true },
    ),
  });
  // cancamo
  const eye = [MX + 22, YP];
  cyl(eye[0], eye[1], 2.2, ZA + 24, 3, {
    tone: "mid",
    name: "pump.eyebolt",
    owner: "pump",
    extra: Ln(k.ring(eye[0], eye[1], 3.4, ZA + 27, P, 16), { tone: "lo" }),
  });

  // linea de aspiracion
  const vaultX = -25;
  const inletStart = zoom ? 18 : vaultX;
  const inlet = pipe(
    [
      [inletStart, YP, ZA],
      [PX, YP, ZA],
    ],
    R_IN,
    {
      name: "pipe.inlet",
      tone: "hi",
      maxLength: 60,
      anomAt: (p) => p[0] >= 54,
      cuts: [{ axis: "x", at: zoom ? 44 : 38, half: R_IN * 2.4 }],
    },
  );
  gateValve(inlet, inlet.cutAt[0], { name: "valve.inlet" });
  const postAt = (x, y, zTop, pipeLine, { name = "post" } = {}) => {
    const o = pipeLine.owner;
    box({ x: x - 9, y: y - 9, w: 18, d: 18, r: 1.5 }, 0, 2.2, {
      tone: "lo",
      bevel: 0.4,
      name: `${o}.${name}-base`,
      owner: o,
      extra: Dots(
        [
          at([x - 6, y - 6, 2.2]),
          at([x + 6, y - 6, 2.2]),
          at([x - 6, y + 6, 2.2]),
          at([x + 6, y + 6, 2.2]),
        ],
        { size: 0.5 },
      ),
    });
    box({ x: x - 3.5, y: y - 3.5, w: 7, d: 7, r: 0.8 }, 2.2, zTop - 6 - 2.2, {
      tone: "mid",
      bevel: 0.4,
      name: `${o}.${name}-column`,
      owner: o,
      extra: Ln(k.segment([x + 3.5, y + 3.5, 2.2], [x + 3.5, y + 3.5, zTop - 6], P), {
        tone: "faint",
      }),
    });
    box({ x: x - 7, y: y - 7, w: 14, d: 14, r: 1.5 }, zTop - 6, 6, {
      tone: "mid",
      bevel: 0.4,
      name: `${o}.${name}-cradle`,
      owner: o,
    });
  };
  if (!zoom) {
    postAt(-6, YP, ZA - R_IN, inlet, { name: "post-a" });
    postAt(40 + 0, YP, ZA - R_IN, inlet, { name: "post-b" });
  }

  // linea de impulsion
  const ROOF = 58;
  const DEC = { x: 355, y: 130, r: 52 };
  const NOZ_IN = [326, 158];
  const discharge = zoom
    ? [
        [PX + 21, YP, ZA + 26],
        [PX + 21, YP, ZD],
        [300, YP, ZD],
      ]
    : [
        [PX + 21, YP, ZA + 26],
        [PX + 21, YP, ZD],
        [NOZ_IN[0], YP, ZD],
        [NOZ_IN[0], NOZ_IN[1], ROOF],
      ];
  const XM = 185; // caudalimetro
  const XP = 124; // toma de presion
  const XV = 236; // valvula
  const dis = pipe(discharge, R_OUT, {
    name: "pipe.discharge",
    tone: "hi",
    maxLength: 30,
    bend: 3.2,
    anomAt,
    cuts: [
      { axis: "x", at: XM, half: 20 },
      { axis: "x", at: XV, half: R_OUT * 2.4 },
    ],
  });
  // caudalimetro: cuerpo bridado en el hueco de la tuberia
  const FMtr = G.frameAlong([XM, YP, ZD], [1, 0, 0]);
  const meterBody = [
    [-20, 10.5],
    [-17, 10.5],
    [-17, 8],
    [17, 8],
    [17, 10.5],
    [20, 10.5],
  ];
  const meterPath = G.lathe([[-20, 0], ...meterBody, [20, 0]], FMtr, P, { steps: 36 });
  mode("base", true, "steel");
  put(
    [XM, YP, ZD],
    S(meterPath, { tone: "hi" }) +
      Dots(
        [
          ...G.dotsOf(FMtr, -20, 8.4, 8, P, { all: true }),
          ...G.dotsOf(FMtr, 20, 8.4, 8, P, { all: true }),
        ].filter((_, i) => i % 2 === 0),
        { size: 0.4, tone: "mid" },
      ),
    {
      name: R.nameFor("meter.body"),
      shapes: [
        R.solid(
          A.body(FMtr, [[-20, 0], ...meterBody, [20, 0]], { name: "meter.body", owner: dis.owner }),
        ),
      ],
    },
  );
  gateValve(dis, dis.cutAt[1], { name: "valve.discharge" });

  // soportes de la impulsion
  const gapMeter = [dis.total, 0];
  void gapMeter;
  if (zoom) {
    // placas de corte de la tuberia (la linea sigue en la planta completa)
    const platePlan = (x, zc, hz) => ({ x, y: YP - 20, w: 4, d: 40, r: 1 });
    box(platePlan(300, ZD, 20), ZD - 20, 40, {
      tone: "mid",
      bevel: 0.4,
      name: "stand.cut-plate-out",
      extra: Dots(
        [
          at([304, YP - 14, ZD + 14]),
          at([304, YP + 14, ZD + 14]),
          at([304, YP - 14, ZD - 14]),
          at([304, YP + 14, ZD - 14]),
        ],
        { size: 0.5 },
      ),
    });
    box({ x: 296, y: YP - 7, w: 8, d: 14, r: 1 }, 0, ZD - 20, {
      tone: "mid",
      bevel: 0.4,
      name: "stand.cut-post-out",
    });
    box({ x: 14, y: YP - 20, w: 4, d: 40, r: 1 }, ZA - 20, 40, {
      tone: "mid",
      bevel: 0.4,
      name: "stand.cut-plate-in",
      extra: Dots(
        [
          at([18, YP - 14, ZA + 14]),
          at([18, YP + 14, ZA + 14]),
          at([18, YP - 14, ZA - 14]),
          at([18, YP + 14, ZA - 14]),
        ],
        { size: 0.5 },
      ),
    });
    box({ x: 10, y: YP - 7, w: 8, d: 14, r: 1 }, 0, ZA - 20, {
      tone: "mid",
      bevel: 0.4,
      name: "stand.cut-post-in",
    });
    postAt(272, YP, ZD - R_OUT, dis, { name: "post-a" });
  } else {
    postAt(272, YP, ZD - R_OUT, dis, { name: "post-a" });
    postAt(296, YP, ZD - R_OUT, dis, { name: "post-b" });
  }

  // transmisor de presion (impulsion de la bomba 2)
  mode("sensors", true, "dark");
  const tapP = tap(dis, alongOf(dis, "x", XP), 4, {
    name: "tap.pressure",
    layer: "base",
    anom: true,
    mat: "steel",
  });
  const TP = tapP.top;
  const FPt = G.frameAlong(TP, [0, 0, 1]);
  const prof = [
    [0, 3.4],
    [6, 3.4],
    [6, 2.2],
    [9, 2.2],
    [9, 5.2],
    [22, 5.2],
    [22, 5.8],
    [24, 5.8],
    [24, 7.4],
    [37, 7.4],
    [37, 6.6],
    [39, 6.6],
  ];
  turn(FPt, prof, {
    tone: "hi",
    bevel: 0.3,
    name: "sensor.pressure",
    owner: "sensor.pressure",
    inner: [G.arcOf(FPt, 30, 7.4, P), G.arcOf(FPt, 12, 5.2, P)].join(""),
    extra:
      Ln(G.circleOf(FPt, 39, 4.4, P, 20), { tone: "lo" }) +
      Ln(G.circleOf(FPt, 39, 2.2, P, 16), { tone: "faint" }),
  });
  const pGl = [TP[0], TP[1] + 7.1, TP[2] + 30.5];
  disc(G.frameAlong(pGl, [0, 1, 0]), 0, 3.4, 1.8, {
    tone: "mid",
    name: "sensor.pressure.gland",
    owner: "sensor.pressure",
    bevel: 0.2,
  });
  const pGlEnd = [pGl[0], pGl[1] + 3.4, pGl[2]];
  out.nodes.pressure = [TP[0], TP[1], TP[2] + 39];

  // caudalimetro: caja de bobinas y cabezal
  const coilPlan = { x: XM - 9, y: YP - 10, w: 18, d: 20, r: 1.5 };
  box(coilPlan, ZD + 8, 9, {
    tone: "hi",
    bevel: 0.5,
    name: "sensor.flow.coil",
    owner: dis.owner,
    extra:
      Ln(k.sideSeam(coilPlan, ZD + 12, P, 3), { tone: "faint" }) +
      Dots(
        [
          at([XM - 5, YP - 6, ZD + 17]),
          at([XM + 5, YP - 6, ZD + 17]),
          at([XM - 5, YP + 6, ZD + 17]),
          at([XM + 5, YP + 6, ZD + 17]),
        ],
        { size: 0.5 },
      ),
  });
  const FN = G.frameAlong([XM, YP, ZD + 17], [0, 0, 1]);
  disc(FN, 0, 8, 3.6, { tone: "mid", name: "sensor.flow.neck", owner: dis.owner, bevel: 0.3 });
  const headPlan = { x: XM - 8, y: YP - 7, w: 16, d: 14, r: 1.6 };
  box(headPlan, ZD + 25, 15, {
    tone: "hi",
    bevel: 0.5,
    name: "sensor.flow.head",
    owner: dis.owner,
    extra:
      Ln(faceRectY(YP + 7, XM - 5.5, XM + 5.5, ZD + 31, ZD + 37), { tone: "lo" }) +
      Ln(k.planOutline(k.insetPlan(headPlan, 2), ZD + 40, P, 3), { tone: "faint" }) +
      Dots([at([XM, YP + 7, ZD + 28]), at([XM - 3, YP + 7, ZD + 28])], { size: 0.5, tone: "hi" }),
  });
  const fGl = [XM + 3, YP + 7 - 0.3, ZD + 34];
  disc(G.frameAlong(fGl, [0, 1, 0]), 0, 3.3, 1.8, {
    tone: "mid",
    name: "sensor.flow.gland",
    owner: dis.owner,
    bevel: 0.2,
  });
  const fGlEnd = [fGl[0], fGl[1] + 3.3, fGl[2]];
  out.nodes.flow = [XM, YP, ZD + 40];

  out.anchors.bomba2 = at([MX - 70 + 60, YP, ZA + 6]);
  out.anchors.sensorPresion = at([TP[0], TP[1], TP[2] + 20]);
  out.anchors.caudalimetro = at([XM, YP, ZD + 33]);

  if (zoom) {
    // en el encuadre ampliado los cables solo salen del cabezal (sin armario): no se dibujan
    return finish(C, out);
  }

  // ------------------------------------------------------------ bocatoma
  mode("base", false, "conc");
  const vault = (x0, y0, name) => {
    const plan = { x: x0, y: y0, w: 30, d: 60, r: 2 };
    box(plan, 0, 52, {
      tone: "lo",
      bevel: 1,
      name: `stand.${name}`,
      extra:
        Ln(k.planOutline(k.insetPlan(plan, 4), 52, P, 3), { tone: "faint" }) +
        Ln(
          [6, 12, 18, 24, 30]
            .map((dx) =>
              k.lineOnTop([x0 + 4, y0 + 4 + dx * 1.7], [x0 + 26, y0 + 4 + dx * 1.7], 52, P),
            )
            .join(""),
          { tone: "faint" },
        ) +
        Ln(k.sideSeam(plan, 22, P, 3), { tone: "faint" }),
    });
    // tapa de registro con asa
    box({ x: x0 + 8, y: y0 + 8, w: 14, d: 14, r: 1.5 }, 52, 2.2, {
      tone: "mid",
      bevel: 0.4,
      name: `stand.${name}-hatch`,
      extra:
        Ln(
          k.planOutline(k.insetPlan({ x: x0 + 8, y: y0 + 8, w: 14, d: 14, r: 1.5 }, 2), 54.2, P, 3),
          { tone: "faint" },
        ) +
        Dots(
          [
            at([x0 + 11, y0 + 11, 54.2]),
            at([x0 + 19, y0 + 11, 54.2]),
            at([x0 + 11, y0 + 19, 54.2]),
            at([x0 + 19, y0 + 19, 54.2]),
          ],
          { size: 0.45 },
        ),
    });
    box({ x: x0 + 12, y: y0 + 13, w: 6, d: 4, r: 0.8 }, 54.2, 1.6, {
      tone: "mid",
      bevel: 0.2,
      steps: 2,
      name: `stand.${name}-handle`,
    });
  };
  vault(-55, YP - 30, "vault-in");
  mode("base", false, "steel");

  // ----------------------------------------------------- decantador (cubierto)
  mode("base", false, "steel");
  const { x: dcx, y: dcy, r: dr } = DEC;
  const FD = G.frameOf([dcx, dcy, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  cyl(dcx, dcy, 54, 0, 5, {
    tone: "lo",
    bevel: 0.6,
    name: "stand.dec-skirt",
    extra: Dots(
      Array.from({ length: 24 }, (_, i) =>
        at([
          dcx + 52.4 * Math.cos((i / 24) * Math.PI * 2),
          dcy + 52.4 * Math.sin((i / 24) * Math.PI * 2),
          5,
        ]),
      ),
      { size: 0.42 },
    ),
  });
  cyl(dcx, dcy, dr, 5, 45, {
    tone: "mid",
    bevel: 0.6,
    name: "dec.shell",
    owner: "dec",
    inner: [k.sideArc(dcx, dcy, dr, 20, P, 36), k.sideArc(dcx, dcy, dr, 35, P, 36)].join(""),
    extra: k.fadedSvg(G.ribsOf(FD, 5, 50, dr, 28, P, { fade: [0.1, 0.55], seams: true }), {
      tone: "lo",
    }),
  });
  cyl(dcx, dcy, 53, 50, 3, {
    tone: "hi",
    bevel: 0.7,
    name: "dec.roof",
    owner: "dec",
    extra:
      Ln(
        Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.3;
          return k.lineOnTop(
            [dcx + 12 * Math.cos(a), dcy + 12 * Math.sin(a)],
            [dcx + 53 * Math.cos(a), dcy + 53 * Math.sin(a)],
            53,
            P,
          );
        }).join(""),
        { tone: "faint" },
      ) +
      Ln(k.ring(dcx, dcy, 48, 53, P, 48), { tone: "lo" }) +
      Dots(
        Array.from({ length: 30 }, (_, i) =>
          at([
            dcx + 48 * Math.cos((i / 30) * Math.PI * 2),
            dcy + 48 * Math.sin((i / 30) * Math.PI * 2),
            53,
          ]),
        ),
        { size: 0.45 },
      ),
  });
  cyl(dcx, dcy, 12, 53, 7, { tone: "mid", bevel: 0.4, name: "dec.pier", owner: "dec" });
  box({ x: dcx - 14, y: dcy - 14, w: 28, d: 28, r: 2 }, 60, 12, {
    tone: "hi",
    bevel: 0.7,
    name: "dec.gearbox",
    owner: "dec",
    extra:
      Ln(k.sideSeam({ x: dcx - 14, y: dcy - 14, w: 28, d: 28, r: 2 }, 66, P, 3), {
        tone: "faint",
      }) +
      Dots(
        k.corners({ x: dcx - 14, y: dcy - 14, w: 28, d: 28 }, 3.5).map(([x, y]) => at([x, y, 72])),
        { size: 0.5 },
      ),
  });
  const FDM = G.frameOf([dcx, dcy, 72], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  turn(
    FDM,
    [
      [0, 9],
      [3, 9],
      [3, 10],
      [26, 10],
      [26, 8.4],
      [30, 8.4],
      [30, 7],
      [36, 7],
    ],
    {
      tone: "hi",
      bevel: 0.3,
      name: "dec.drive",
      owner: "dec",
      extra:
        k.fadedSvg(G.ribsOf(FDM, 3, 26, 10, 22, P, { fade: [0.1, 0.55], seams: true }), {
          tone: "lo",
        }) + Ln(G.circleOf(FDM, 36, 4, P, 16), { tone: "faint" }),
    },
  );
  // bocas del techo: entrada, salida, nivel y registro
  const roofBoss = (x, y, r, name, h = 5, bolts = 8) =>
    disc(G.frameOf([x, y, 53], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, h, r, {
      tone: "hi",
      bevel: 0.4,
      name,
      owner: "dec",
      bolts,
      boltR: r * 0.78,
    });
  roofBoss(NOZ_IN[0], NOZ_IN[1], 10.4, "dec.nozzle-in");
  const NOZ_OUT = [385, 152];
  roofBoss(NOZ_OUT[0], NOZ_OUT[1], 11, "dec.nozzle-out");
  const LEV_DEC = [342, 96];
  roofBoss(LEV_DEC[0], LEV_DEC[1], 7, "dec.nozzle-level", 5, 6);
  const HATCH = [388, 112];
  cyl(HATCH[0], HATCH[1], 8, 53, 3, {
    tone: "mid",
    bevel: 0.4,
    name: "dec.hatch",
    owner: "dec",
    extra:
      Ln(k.ring(HATCH[0], HATCH[1], 5.6, 56, P, 20), { tone: "faint" }) +
      Dots(
        Array.from({ length: 6 }, (_, i) =>
          at([
            HATCH[0] + 6.8 * Math.cos((i / 6) * 6.283),
            HATCH[1] + 6.8 * Math.sin((i / 6) * 6.283),
            56,
          ]),
        ),
        { size: 0.42 },
      ),
  });
  box({ x: HATCH[0] - 2.5, y: HATCH[1] - 1.2, w: 5, d: 2.4, r: 0.6 }, 56, 1.8, {
    tone: "mid",
    bevel: 0.2,
    steps: 2,
    name: "dec.hatch-handle",
    owner: "dec",
  });
  // escalera marinera por el costado de cara al espectador
  {
    const ang = Math.PI / 4;
    const n = [Math.cos(ang), Math.sin(ang)];
    const t = [-Math.sin(ang), Math.cos(ang)];
    const rails = [-5.5, 5.5].map((off) => [
      dcx + n[0] * 56.5 + t[0] * off,
      dcy + n[1] * 56.5 + t[1] * off,
    ]);
    rails.forEach(([x, y], i) => {
      cyl(x, y, 1.3, 5, 50, { tone: "mid", crease: "none", name: "dec.ladder-rail", owner: "dec" });
      for (const z of [14, 40]) {
        const wall = [
          dcx + (x - dcx) * (dr / Math.hypot(x - dcx, y - dcy)),
          dcy + (y - dcy) * (dr / Math.hypot(x - dcx, y - dcy)),
        ];
        const dir = G.unit3([x - wall[0], y - wall[1], 0]);
        const Fb = G.frameAlong([wall[0] - dir[0] * 0.4, wall[1] - dir[1] * 0.4, z], dir);
        disc(Fb, 0, Math.hypot(x - wall[0], y - wall[1]) + 0.4 - 1.3, 0.9, {
          tone: "mid",
          name: "dec.ladder-bracket",
          owner: "dec",
        });
      }
    });
    const rungs = [];
    for (let z = 10; z <= 50; z += 8)
      rungs.push(k.segment([rails[0][0], rails[0][1], z], [rails[1][0], rails[1][1], z], P));
    put([rails[0][0], rails[0][1], 30], Ln(rungs.join(""), { tone: "mid" }), {
      name: R.nameFor("dec.ladder-rungs"),
      shapes: [
        R.solid(
          A.orientedBox(
            [(rails[0][0] + rails[1][0]) / 2, (rails[0][1] + rails[1][1]) / 2, 30],
            [
              [t[0], t[1], 0],
              [0, 0, 1],
              [n[0], n[1], 0],
            ],
            [4.1, 20.5, 0.05],
            { name: "dec.ladder-rungs", owner: "dec" },
          ),
        ),
      ],
      bias: 0.5,
    });
  }
  void ball;
  mode("base", false, "steel");

  // ------------------------------------------------------ filtros a presion
  const VESSELS = [
    [455, 152, "a"],
    [455, 62, "b"],
  ];
  const vesselRadius = (s) =>
    s <= 72 ? 28 : 28 * Math.sqrt(Math.max(0, 1 - ((s - 72) / 13) ** 2));
  const vesselSlope = (s) => {
    if (s <= 72) return 0;
    const u = Math.min(0.995, (s - 72) / 13);
    return (-28 * u) / (13 * Math.sqrt(1 - u * u));
  };
  const tMax = Math.acos(12 / 28);
  const dome = Array.from({ length: 13 }, (_, i) => {
    const t = (i / 12) * tMax;
    return [72 + 13 * Math.sin(t), 28 * Math.cos(t), i && i < 12 ? 1 : 0];
  });
  const vesselProfile = [[0, 28], [72, 28, 1], ...dome.slice(1)];
  const vTop = 20 + vesselProfile[vesselProfile.length - 1][0];
  const vesselShapes = {};
  for (const [vx, vy, id] of VESSELS) {
    cyl(vx, vy, 27, 0, 2, {
      tone: "lo",
      bevel: 0.4,
      name: `filter.${id}.plate`,
      owner: `filter.${id}`,
      extra: Dots(
        Array.from({ length: 8 }, (_, i) =>
          at([
            vx + 25.4 * Math.cos((i / 8) * 6.283 + 0.4),
            vy + 25.4 * Math.sin((i / 8) * 6.283 + 0.4),
            2,
          ]),
        ),
        { size: 0.5 },
      ),
    });
    cyl(vx, vy, 24, 2, 18, {
      tone: "mid",
      bevel: 0.4,
      name: `filter.${id}.skirt`,
      owner: `filter.${id}`,
      inner: k.sideArc(vx, vy, 24, 11, P, 24),
    });
    const FV = G.frameOf([vx, vy, 20], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    vesselShapes[id] = turn(FV, vesselProfile, {
      tone: "hi",
      bevel: 0.3,
      name: `filter.${id}.shell`,
      owner: `filter.${id}`,
      smooth: { slope: vesselSlope, radius: vesselRadius, rows: 4 },
      inner: [24, 48, 72].map((s) => G.arcOf(FV, s, 28, P, { slope: 0 })).join(""),
      extra: Ln(G.circleOf(FV, vesselProfile[vesselProfile.length - 1][0], 9, P, 20), {
        tone: "faint",
      }),
    });
    // boquilla lateral de salida (silleta sobre la virola)
    const FN2 = G.frameOf([vx, vy, 34], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    const low = Math.sqrt(28 * 28 - 9 * 9);
    put(
      [vx + 30, vy, 34],
      S(G.saddleOf(FN2, 9, 28, 32, P), { tone: "hi" }) +
        Ln(G.circleOf(FN2, 32, 6.2, P, 18), { tone: "faint" }),
      {
        name: R.nameFor(`filter.${id}.outlet-pad`),
        shapes: [
          R.solid(
            A.disc(FN2, low - 0.05, 32, 9, {
              name: `filter.${id}.outlet-pad`,
              owner: `filter.${id}`,
              seated: true,
              cut: [vesselShapes[id]],
            }),
          ),
        ],
      },
    );
    // registro de hombre en la virola, de cara al espectador
    const FMn = G.frameOf([vx, vy, 62], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const lowM = Math.sqrt(28 * 28 - 10 * 10);
    put([vx, vy + 30, 62], S(G.saddleOf(FMn, 10, 28, 31, P), { tone: "hi" }), {
      name: R.nameFor(`filter.${id}.manway-pad`),
      shapes: [
        R.solid(
          A.disc(FMn, lowM - 0.05, 31, 10, {
            name: `filter.${id}.manway-pad`,
            owner: `filter.${id}`,
            seated: true,
            cut: [vesselShapes[id]],
          }),
        ),
      ],
    });
    disc(G.frameOf([vx, vy + 31, 62], [0, 1, 0], [1, 0, 0], [0, 0, 1]), 0, 2.4, 8, {
      tone: "mid",
      bevel: 0.3,
      name: `filter.${id}.manway-cover`,
      owner: `filter.${id}`,
      bolts: 8,
      boltR: 6.4,
    });
  }

  // cabecera de entrada con te esferica, valvula y bajantes
  const TEE = [VESSELS[0][0], VESSELS[0][1], 136];
  const RB = 9;
  const feeder = pipe(
    [
      [NOZ_OUT[0], NOZ_OUT[1], ROOF],
      [NOZ_OUT[0], NOZ_OUT[1], TEE[2]],
      [TEE[0] - Math.sqrt(RB * RB - 36), TEE[1], TEE[2]],
    ],
    6,
    { name: "pipe.feeder", tone: "hi", flanges: [true, false], maxLength: 30 },
  );
  ball(TEE, RB, { tone: "hi", name: "filter.tee", owner: "filter.tee" });
  pipe(
    [
      [TEE[0], TEE[1], TEE[2] - Math.sqrt(RB * RB - 36)],
      [TEE[0], TEE[1], vTop],
    ],
    6,
    { name: "pipe.drop-a", tone: "hi", flanges: [false, true], maxLength: 30 },
  );
  const BB = [TEE[0], VESSELS[1][1], TEE[2]];
  const headerB = pipe(
    [
      [TEE[0], TEE[1] - Math.sqrt(RB * RB - 36), TEE[2]],
      [BB[0], BB[1] + Math.sqrt(RB * RB - 36), BB[2]],
    ],
    6,
    {
      name: "pipe.header-b",
      tone: "hi",
      flanges: [false, false],
      maxLength: 40,
      cuts: [{ axis: "along", at: 38, half: 14.4 }],
    },
  );
  ball(BB, RB, { tone: "hi", name: "filter.elbow-b", owner: "filter.elbow-b" });
  pipe(
    [
      [BB[0], BB[1], BB[2] - Math.sqrt(RB * RB - 36)],
      [BB[0], BB[1], vTop],
    ],
    6,
    { name: "pipe.drop-b", tone: "hi", flanges: [false, true], maxLength: 30 },
  );
  gateValve(headerB, headerB.cutAt[0], { name: "valve.header" });
  // sin soporte intermedio: el tramo es corto

  // ----------------------------------------------------------- agua tratada
  const CW = { x: 545, y: 40, w: 80, d: 160, r: 3 };
  mode("base", false, "conc");
  box({ x: CW.x - 4, y: CW.y - 4, w: CW.w + 8, d: CW.d + 8, r: 3 }, 0, 4, {
    tone: "lo",
    bevel: 0.6,
    name: "stand.cw-plinth",
    extra: Dots(
      k
        .corners({ x: CW.x - 4, y: CW.y - 4, w: CW.w + 8, d: CW.d + 8 }, 2)
        .map(([x, y]) => at([x, y, 4])),
      { size: 0.5 },
    ),
  });
  mode("base", false, "steel");
  box(CW, 4, 52, {
    tone: "mid",
    bevel: 0.8,
    name: "cw.tank",
    owner: "cw",
    inner: [20, 38].map((z) => k.sideSeam(CW, z, P, 3)).join(""),
    extra: Ln(
      [CW.x + 20, CW.x + 40, CW.x + 60]
        .map((x) => k.segment([x, CW.y + CW.d, 4], [x, CW.y + CW.d, 56], P))
        .join("") +
        [CW.y + 40, CW.y + 80, CW.y + 120]
          .map((y) => k.segment([CW.x + CW.w, y, 4], [CW.x + CW.w, y, 56], P))
          .join(""),
      { tone: "faint" },
    ),
  });
  const roofPlan = { x: CW.x - 1.5, y: CW.y - 1.5, w: CW.w + 3, d: CW.d + 3, r: 3 };
  box(roofPlan, 56, 2.4, {
    tone: "hi",
    bevel: 0.6,
    name: "cw.roof",
    owner: "cw",
    extra:
      Ln(k.planOutline(k.insetPlan(roofPlan, 5), 58.4, P, 3), { tone: "faint" }) +
      Dots(
        k.corners(roofPlan, 3).map(([x, y]) => at([x, y, 58.4])),
        { size: 0.5 },
      ),
  });
  // registro, ventilacion, boca de nivel
  box({ x: 566, y: 62, w: 18, d: 18, r: 2 }, 58.4, 3.4, {
    tone: "mid",
    bevel: 0.4,
    name: "cw.hatch",
    owner: "cw",
    extra:
      Ln(k.planOutline(k.insetPlan({ x: 566, y: 62, w: 18, d: 18, r: 2 }, 2.4), 61.8, P, 3), {
        tone: "faint",
      }) +
      Dots(
        k.corners({ x: 566, y: 62, w: 18, d: 18 }, 4.2).map(([x, y]) => at([x, y, 61.8])),
        { size: 0.45 },
      ),
  });
  box({ x: 572, y: 69, w: 6, d: 4, r: 0.8 }, 61.8, 1.8, {
    tone: "mid",
    bevel: 0.2,
    steps: 2,
    name: "cw.hatch-handle",
    owner: "cw",
  });
  const VENT = [605, 62];
  cyl(VENT[0], VENT[1], 4, 58.4, 16, {
    tone: "mid",
    name: "cw.vent",
    owner: "cw",
    extra: Ln(k.sideArc(VENT[0], VENT[1], 4, 68, P, 12), { tone: "faint" }),
  });
  cyl(VENT[0], VENT[1], 7, 74.4, 3, {
    tone: "hi",
    bevel: 0.4,
    name: "cw.vent-cap",
    owner: "cw",
    extra: Ln(k.ring(VENT[0], VENT[1], 4.6, 77.4, P, 16), { tone: "faint" }),
  });
  const LEV_CW = [600, 172];
  disc(G.frameOf([LEV_CW[0], LEV_CW[1], 58.4], [0, 0, 1], [1, 0, 0], [0, 1, 0]), 0, 5, 7, {
    tone: "hi",
    bevel: 0.4,
    name: "cw.nozzle-level",
    owner: "cw",
    bolts: 6,
    boltR: 5.4,
  });
  // escalera de pates por la fachada frontal
  {
    const y = CW.y + CW.d;
    const xs = [555, 567];
    for (const x of xs)
      box({ x: x - 1.2, y, w: 2.4, d: 2.4, r: 0.4 }, 4, 52, {
        tone: "mid",
        bevel: 0.2,
        steps: 2,
        name: "cw.ladder-rail",
        owner: "cw",
      });
    const rungs = [];
    for (let z = 10; z <= 54; z += 8)
      rungs.push(k.segment([xs[0] - 1.2, y + 2.4, z], [xs[1] + 1.2, y + 2.4, z], P));
    put([561, y + 1.2, 30], Ln(rungs.join(""), { tone: "mid" }), {
      name: R.nameFor("cw.ladder-rungs"),
      shapes: [
        R.solid(
          A.box([xs[0] + 1.2, y + 2.3, 10], [xs[1] - 1.2, y + 2.4, 54], {
            name: "cw.ladder-rungs",
            owner: "cw",
          }),
        ),
      ],
      bias: 0.5,
    });
  }
  // desague/rebose y salida
  const overflow = pipe(
    [
      [605, CW.y + CW.d, 30],
      [605, CW.y + CW.d + 22, 30],
    ],
    4.5,
    { name: "pipe.overflow", tone: "hi", flanges: [true, true], maxLength: 30 },
  );
  void overflow;
  disc(G.frameAlong([605, CW.y + CW.d + 22, 30], [0, 1, 0]), 0, 1.8, 4.5 * 1.55, {
    tone: "mid",
    bevel: 0.2,
    name: "cw.blind",
    owner: "cw.blind",
  });
  const outlet = pipe(
    [
      [CW.x + CW.w, 120, 22],
      [695, 120, 22],
    ],
    7,
    {
      name: "pipe.outlet",
      tone: "hi",
      flanges: [true, true],
      maxLength: 40,
      cuts: [{ axis: "x", at: 647, half: 16.8 }],
    },
  );
  gateValve(outlet, outlet.cutAt[0], { name: "valve.outlet" });
  mode("base", false, "conc");
  const vault2 = { x: 695, y: 90, w: 30, d: 60, r: 2 };
  box(vault2, 0, 52, {
    tone: "lo",
    bevel: 1,
    name: "stand.vault-out",
    extra:
      Ln(k.planOutline(k.insetPlan(vault2, 4), 52, P, 3), { tone: "faint" }) +
      Ln(k.sideSeam(vault2, 22, P, 3), { tone: "faint" }),
  });
  box({ x: 703, y: 98, w: 14, d: 14, r: 1.5 }, 52, 2.2, {
    tone: "mid",
    bevel: 0.4,
    name: "stand.vault-out-hatch",
    extra: Ln(k.planOutline(k.insetPlan({ x: 703, y: 98, w: 14, d: 14, r: 1.5 }, 2), 54.2, P, 3), {
      tone: "faint",
    }),
  });
  mode("base", false, "steel");

  // salidas de los filtros hacia el deposito
  const outA = pipe(
    [
      [VESSELS[0][0] + 32, VESSELS[0][1], 34],
      [CW.x, VESSELS[0][1], 34],
    ],
    5,
    {
      name: "pipe.outlet-a",
      tone: "hi",
      flanges: [true, true],
      maxLength: 30,
      cuts: [{ axis: "x", at: 507, half: 12 }],
    },
  );
  const outB = pipe(
    [
      [VESSELS[1][0] + 32, VESSELS[1][1], 34],
      [CW.x, VESSELS[1][1], 34],
    ],
    5,
    {
      name: "pipe.outlet-b",
      tone: "hi",
      flanges: [true, true],
      maxLength: 30,
      cuts: [{ axis: "x", at: 507, half: 12 }],
    },
  );
  gateValve(outA, outA.cutAt[0], { name: "valve.outlet-a" });
  gateValve(outB, outB.cutAt[0], { name: "valve.outlet-b" });

  // ------------------------------------------------------- armario de control
  mode("base", false, "steel");
  const CAB = { x: -25, y: 246, w: 50, d: 44, r: 2 };
  const CY = CAB.y + CAB.d; // cara frontal
  box({ x: -23, y: 248, w: 46, d: 40, r: 1.5 }, 0, 8, {
    tone: "lo",
    bevel: 0.6,
    name: "stand.cab-plinth",
    extra: Dots(
      k.corners({ x: -23, y: 248, w: 46, d: 40 }, 3).map(([x, y]) => at([x, y, 8])),
      { size: 0.5 },
    ),
  });
  const hmiRect = faceRectY(CY, -15, 15, 72, 104);
  box(CAB, 8, 118, {
    tone: "mid",
    bevel: 0.8,
    name: "cab.body",
    owner: "cab",
    extra:
      Ln(
        faceRectY(CY, -21, 21, 14, 120) +
          faceRectY(CY, -17, 17, 16, 36) +
          [20, 24, 28, 32].map((z) => k.segment([-17, CY, z], [17, CY, z], P)).join("") +
          hmiRect +
          faceRectY(CY, -13, 13, 74, 102) +
          faceRectX(25, 248, 288, 10, 124),
        { tone: "faint" },
      ) +
      Ln(k.sideSeam(CAB, 126, P, 3), { tone: "faint" }) +
      Dots(
        [-10, -6, -2]
          .map((x) => at([x, CY, 62]))
          .concat([-19, 19].flatMap((x) => [18, 118].map((z) => at([x, CY, z])))),
        { size: 0.5, tone: "mid" },
      ),
  });
  box({ x: 16.5, y: CY, w: 3, d: 2.4, r: 0.5 }, 52, 22, {
    tone: "hi",
    bevel: 0.3,
    name: "cab.handle",
    owner: "cab",
  });
  box({ x: -26.5, y: 244.5, w: 53, d: 47, r: 2.5 }, 126, 4, {
    tone: "hi",
    bevel: 0.6,
    name: "cab.hood",
    owner: "cab",
    extra: Ln(
      k.planOutline(k.insetPlan({ x: -26.5, y: 244.5, w: 53, d: 47, r: 2.5 }, 5), 130, P, 3),
      { tone: "faint" },
    ),
  });
  cyl(0, 268, 3.4, 130, 5, { tone: "mid", name: "cab.beacon", owner: "cab" });
  cyl(0, 268, 3.4, 135, 3, { tone: "hi", bevel: 0.5, name: "cab.beacon-cap", owner: "cab" });
  const GPL = { x: 25, y: 250, w: 2, d: 39, r: 0.6 };
  box(GPL, 14, 22, {
    tone: "mid",
    bevel: 0.3,
    steps: 2,
    name: "cab.gland-plate",
    owner: "cab",
    extra: Dots(
      [
        [252, 16],
        [252, 34],
        [287, 16],
        [287, 34],
      ].map(([y, z]) => at([27, y, z])),
      { size: 0.45 },
    ),
  });
  // repisa lateral con el equipo local
  box({ x: 25, y: 256, w: 57, d: 30, r: 1 }, 74, 3, {
    tone: "mid",
    bevel: 0.4,
    name: "cab.shelf",
    owner: "cab",
    extra: Ln(k.planOutline(k.insetPlan({ x: 25, y: 256, w: 57, d: 30, r: 1 }, 2.5), 77, P, 3), {
      tone: "faint",
    }),
  });
  const PC = { x: 48, y: 260, w: 30, d: 24, r: 1.5 };
  const PCY = PC.y + PC.d;
  box(PC, 77, 18, {
    tone: "hi",
    bevel: 0.6,
    name: "pc.body",
    owner: "pc",
    extra:
      Ln(
        [54, 57, 60, 63, 66, 69, 72, 75]
          .map((x) => k.lineOnTop([x, PC.y], [x, PCY], 95, P))
          .join(""),
        { tone: "faint" },
      ) +
      Ln(
        faceRectY(PCY, 51, 66, 82, 92) +
          faceRectY(PCY, 68, 76, 79.5, 92) +
          [82, 84.5, 87, 89.5].map((z) => k.segment([68, PCY, z], [76, PCY, z], P)).join("") +
          faceRectY(PCY, 51, 56, 79, 81),
        { tone: "faint" },
      ) +
      Dots(
        [58, 61, 64].map((x) => at([x, PCY, 80])),
        { size: 0.5, tone: "mid" },
      ),
  });
  out.anchors.armario = at([0, CY, 66]);
  out.anchors.equipoLocal = at([63, 272, 86]);
  out.anchors.depositoTratada = at([585, 120, 34]);

  // ------------------------------------------------------ sensores restantes
  mode("sensors", false, "dark");
  const prof2 = [
    [0, 3.4],
    [6, 3.4],
    [6, 2.2],
    [9, 2.2],
    [9, 5.2],
    [22, 5.2],
    [22, 5.8],
    [24, 5.8],
    [24, 7.4],
    [37, 7.4],
    [37, 6.6],
    [39, 6.6],
  ];
  const transmitter = (name, TPt) => {
    const F = G.frameAlong(TPt, [0, 0, 1]);
    turn(F, prof2, {
      tone: "hi",
      bevel: 0.3,
      name,
      owner: name,
      inner: [G.arcOf(F, 30, 7.4, P), G.arcOf(F, 12, 5.2, P)].join(""),
      extra:
        Ln(G.circleOf(F, 39, 4.4, P, 20), { tone: "lo" }) +
        Ln(G.circleOf(F, 39, 2.2, P, 16), { tone: "faint" }),
    });
    const gl = [TPt[0], TPt[1] + 7.1, TPt[2] + 30.5];
    disc(G.frameAlong(gl, [0, 1, 0]), 0, 3.4, 1.8, {
      tone: "mid",
      name: `${name}.gland`,
      owner: name,
      bevel: 0.2,
    });
    return { gEnd: [gl[0], gl[1] + 3.4, gl[2]], node: [TPt[0], TPt[1], TPt[2] + 39] };
  };
  const decTop = [LEV_DEC[0], LEV_DEC[1], 58];
  const S3 = transmitter("sensor.level-dec", decTop);
  mode("base", false, "steel");
  const tapT = tap(outA, alongOf(outA, "x", 534), 3.6, {
    name: "tap.turbidity",
    layer: "base",
    anom: false,
    mat: "steel",
  });
  mode("sensors", false, "dark");
  const S4 = transmitter("sensor.turbidity", tapT.top);
  const S5 = transmitter("sensor.level-cw", [LEV_CW[0], LEV_CW[1], 63.4]);
  mode("base", false, "steel");
  const tapC = tap(outlet, alongOf(outlet, "x", 676), 4, {
    name: "tap.chlorine",
    layer: "base",
    anom: false,
    mat: "steel",
  });
  mode("sensors", false, "dark");
  const S6 = transmitter("sensor.chlorine", tapC.top);
  out.nodes.dec = S3.node;
  out.nodes.turb = S4.node;
  out.nodes.cw = S5.node;
  out.nodes.cl = S6.node;

  // ------------------------------------------------------------- senales
  mode("signals", false, "dark");
  const lanes = [254, 260.2, 266.4, 272.6, 278.8, 285];
  const zEs = [20, 30, 20, 30, 20, 30];
  const sigs = [
    [pGlEnd, 214],
    [fGlEnd, 214],
    [S3.gEnd, 214],
    [S4.gEnd, S4.gEnd[1] + 14],
    [S5.gEnd, 232],
    [S6.gEnd, S6.gEnd[1] + 14],
  ];
  sigs.forEach(([g, yd], i) => {
    const yl = lanes[i];
    cable(
      [
        g,
        [g[0], yd, g[2]],
        [g[0], yd, 2.6],
        [g[0], yl, 2.6],
        [34, yl, 2.6],
        [34, yl, zEs[i]],
        [27, yl, zEs[i]],
      ],
      { r: 0.9, bend: 6, shells: [true, true], name: `sig.s${i + 1}` },
    );
  });

  // ---------------------------------------------- enlace de solo lectura (edge)
  mode("edge", false, "dark");
  const DB = { x: 32, y: 267, w: 8, d: 8, r: 0.8 };
  const DY = DB.y + DB.d;
  box(DB, 77, 7, {
    tone: "hi",
    bevel: 0.4,
    name: "edge.diode",
    owner: "edge",
    extra:
      Ln(
        [
          [34.2, 78.4],
          [34.2, 82.6],
          [37.8, 80.5],
          [34.2, 78.4],
        ]
          .slice(0, 3)
          .map((p, i, a) =>
            k.segment([p[0], DY, p[1]], [a[(i + 1) % 3][0], DY, a[(i + 1) % 3][1]], P),
          )
          .join("") +
          k.segment([37.8, DY, 78.4], [37.8, DY, 82.6], P) +
          k.segment([32, DY, 80.5], [34.2, DY, 80.5], P) +
          k.segment([37.8, DY, 80.5], [40, DY, 80.5], P),
        { tone: "mid" },
      ) + Dots([at([37.8, DY, 78.4]), at([37.8, DY, 82.6])], { size: 0.45, tone: "hi" }),
  });
  box({ x: 34, y: 269.5, w: 4, d: 3, r: 0.4 }, 84, 4.5, {
    tone: "mid",
    bevel: 0.3,
    steps: 2,
    name: "edge.lock-body",
    owner: "edge",
    extra:
      Ln(
        Array.from({ length: 8 }, (_, i) => {
          const a0 = Math.PI * (i / 8);
          const a1 = Math.PI * ((i + 1) / 8);
          return k.segment(
            [36 - 1.6 * Math.cos(a0), 272.5, 88.5 + 2.2 * Math.sin(a0)],
            [36 - 1.6 * Math.cos(a1), 272.5, 88.5 + 2.2 * Math.sin(a1)],
            P,
          );
        }).join(""),
        { tone: "hi" },
      ) + Dots([at([36, 272.5, 86])], { size: 0.4, tone: "hi" }),
  });
  cable(
    [
      [25, 271, 80.5],
      [32, 271, 80.5],
    ],
    { r: 1, bend: 4, shells: [true, true], name: "edge.link-in", tone: "mid" },
  );
  cable(
    [
      [40, 271, 80.5],
      [48, 271, 80.5],
    ],
    { r: 1, bend: 4, shells: [true, true], name: "edge.link-out", tone: "mid" },
  );

  // ------------------------------------------------ conocimiento y ia (sin recorder)
  const poly = (pts) =>
    "M" +
    pts
      .map((p) =>
        at(p)
          .map((v) => v.toFixed(1))
          .join(" "),
      )
      .join("L");
  const nd = out.nodes;
  const chains = [
    [nd.pressure, [nd.pressure[0], 158, 156], [nd.flow[0], 158, 156], nd.flow],
    [nd.flow, [nd.flow[0], 158, 156], [342, 158, 156], [342, 96, 156], nd.dec],
    [nd.dec, [342, 96, 156], [nd.turb[0], 96, 156], [nd.turb[0], nd.turb[1], 156], nd.turb],
    [nd.turb, [nd.turb[0], nd.turb[1], 114], [nd.cw[0], nd.turb[1], 114], nd.cw],
    [nd.cw, [nd.cw[0], nd.cw[1], 114], [nd.cw[0], 120, 114], [nd.cl[0], 120, 114], nd.cl],
  ];
  const nodePts = [nd.pressure, nd.flow, nd.dec, nd.turb, nd.cw, nd.cl];
  out.knowledge =
    chains
      .map(
        (c) =>
          `<path class="kn-halo" fill="none" stroke-linejoin="round" stroke-linecap="round" d="${poly(c)}"/>`,
      )
      .join("") +
    chains
      .map(
        (c) =>
          `<path class="kn" fill="none" stroke-linejoin="round" stroke-linecap="round" d="${poly(c)}"/>`,
      )
      .join("") +
    nodePts
      .map((p) => {
        const [x, y] = at(p);
        return `<circle class="kn-node" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4"/><circle class="kn-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.4"/>`;
      })
      .join("");
  const sp = (x, z) =>
    at([x, PCY, z])
      .map((v) => v.toFixed(1))
      .join(",");
  out.aiSvg =
    `<ellipse class="ai-glow" cx="${at([58.5, PCY, 87])[0].toFixed(1)}" cy="${at([58.5, PCY, 87])[1].toFixed(1)}" rx="16" ry="9"/>` +
    `<polygon class="ai-screen" points="${[sp(51, 82), sp(66, 82), sp(66, 92), sp(51, 92)].join(" ")}"/>` +
    `<polyline class="ai-trace" points="${[sp(52.5, 84), sp(55, 88), sp(57.5, 85), sp(60, 90), sp(63, 86), sp(64.5, 88)].join(" ")}"/>` +
    [58, 61, 64]
      .map((x) => {
        const [px, py] = at([x, PCY, 80]);
        return `<circle class="ai-led" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1"/>`;
      })
      .join("");

  return finish(C, out);
}

function finish(C, out) {
  out.C = C;
  return out;
}
