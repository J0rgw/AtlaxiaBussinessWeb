/*
  Geometry of the integration drawings, in design pixels. Each drawing has two
  designs: wide (760 x 560) and compact (360 x 440, phones). The drawings are
  laid out in em at 10 design px per em and their font size follows the width
  of their box (container units), so they scale as one picture and the cues
  know where every control is (the cursor moves between these points).
*/

export type Design = "wide" | "compact";

export type Box = { x: number; y: number; w: number; h: number };

export const SIZE: Record<Design, { w: number; h: number }> = {
  wide: { w: 760, h: 560 },
  compact: { w: 360, h: 440 },
};

/** Inline position of a box, in em of its drawing (10 design px per em). */
export const place = ({ x, y, w, h }: Box) => ({
  left: `${x / 10}em`,
  top: `${y / 10}em`,
  width: `${w / 10}em`,
  height: `${h / 10}em`,
});

/** The fields the technician fills in, in the order they are typed. */
export const fieldOrder = ["tag", "alias", "unit", "min", "max"] as const;
export type FieldId = (typeof fieldOrder)[number];

type OntologyGeometry = {
  header: number;
  importButton?: Box;
  download: Box;
  docs?: Box;
  crumbs: Box;
  section: Box;
  sectionHead: number;
  cards: Box[];
  newCard: Box;
  add: Box;
  /** How far the Add button sits lower once the new card is in. */
  addShift: number;
  navTop: number;
  back: Box;
  save: Box;
  groups: Box[];
  fields: Record<FieldId, Box>;
  kind: Box;
  role?: Box;
  toast: Box;
  /** Where the cursor rests before it moves. */
  rest: { x: number; y: number };
};

const card = (x: number, w: number, h: number, gap: number, top: number) => (i: number) => ({
  x,
  y: top + i * (h + gap),
  w,
  h,
});

const wideCard = card(216, 512, 50, 8, 146);
const compactCard = card(26, 308, 46, 8, 124);

export const ontology: Record<Design, OntologyGeometry> = {
  wide: {
    header: 48,
    importButton: { x: 548, y: 9, w: 92, h: 30 },
    download: { x: 648, y: 9, w: 96, h: 30 },
    docs: { x: 0, y: 48, w: 184, h: 512 },
    crumbs: { x: 204, y: 62, w: 520, h: 18 },
    section: { x: 204, y: 94, w: 540, h: 448 },
    sectionHead: 40,
    cards: [0, 1, 2].map(wideCard),
    newCard: wideCard(3),
    add: { x: 216, y: 378, w: 136, h: 30 },
    addShift: 58,
    navTop: 482,
    back: { x: 216, y: 496, w: 76, h: 30 },
    save: { x: 586, y: 496, w: 146, h: 30 },
    groups: [
      { x: 216, y: 146, w: 516, h: 92 },
      { x: 216, y: 246, w: 516, h: 92 },
      { x: 216, y: 346, w: 516, h: 92 },
    ],
    fields: {
      tag: { x: 230, y: 194, w: 238, h: 30 },
      alias: { x: 480, y: 194, w: 238, h: 30 },
      unit: { x: 230, y: 294, w: 132, h: 30 },
      min: { x: 230, y: 394, w: 238, h: 30 },
      max: { x: 480, y: 394, w: 238, h: 30 },
    },
    kind: { x: 374, y: 294, w: 166, h: 30 },
    role: { x: 552, y: 294, w: 166, h: 30 },
    toast: { x: 514, y: 438, w: 216, h: 36 },
    rest: { x: 600, y: 440 },
  },
  compact: {
    header: 44,
    download: { x: 250, y: 8, w: 96, h: 28 },
    crumbs: { x: 14, y: 54, w: 332, h: 16 },
    section: { x: 14, y: 80, w: 332, h: 352 },
    sectionHead: 34,
    cards: [0, 1, 2].map(compactCard),
    newCard: compactCard(3),
    add: { x: 26, y: 340, w: 124, h: 28 },
    addShift: 54,
    navTop: 384,
    back: { x: 26, y: 394, w: 70, h: 28 },
    save: { x: 196, y: 394, w: 138, h: 28 },
    groups: [
      { x: 26, y: 124, w: 308, h: 80 },
      { x: 26, y: 210, w: 308, h: 80 },
      { x: 26, y: 296, w: 308, h: 80 },
    ],
    fields: {
      tag: { x: 38, y: 166, w: 102, h: 28 },
      alias: { x: 148, y: 166, w: 176, h: 28 },
      unit: { x: 38, y: 252, w: 122, h: 28 },
      min: { x: 38, y: 338, w: 138, h: 28 },
      max: { x: 186, y: 338, w: 138, h: 28 },
    },
    kind: { x: 168, y: 252, w: 156, h: 28 },
    toast: { x: 156, y: 330, w: 192, h: 34 },
    rest: { x: 280, y: 300 },
  },
};

/** Where the cursor presses: a little left of a control's middle, as a hand would. */
export const pressPoint = ({ x, y, w, h }: Box) => ({ x: x + w * 0.42, y: y + h * 0.55 });
