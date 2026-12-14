/*
  The layers of the model drawn over the INCYDE pitch plant, as plan coordinates
  (x, y on the floor, in the units of scripts/anatomy/plant). One source for
  the SVG sheets (plant-rise.mjs) and the three.js scene (plant-lite.mjs).
*/

/** Heights of the exploded sheets above the plant's floor. */
export const SHEET_Z = { network: 230, functional: 330, influence: 430 };

/** Red OT: the instruments wire into the controllers along a bus; the network runs beneath. */
export const BUS_Y = 218;
export const NET_Y = 256;
/**
 * Where each device lives. `onPlant`: it stands at that spot of the plant (the PLC/RTU in the control
 * cabinet, ATLAXIA in its own unit beside it); the rest belong to the control room (`controlRoom`).
 * ATLAXIA hangs from the network by a tap: it listens, it does not sit in the line.
 */
export const netNodes = [
  { x: 5, y: 256, text: "PLC/RTU", onPlant: true },
  { x: 63, y: 272, text: "ATLAXIA", accent: true, onPlant: true, tap: true },
  { x: 150, y: 256, text: "" },
  { x: 610, y: 256, text: "SCADA" },
  { x: 700, y: 256, text: "HIST." },
];
export const controlRoom = { x1: 570, x2: 735, y1: 232, y2: 284 };

/** Funcional: the water's way as a directed graph. */
export const stages = {
  inlet: [-50, 158],
  pump: [150, 158],
  meter: [185, 158],
  decanter: [355, 130],
  filterA: [457, 155],
  filterB: [457, 65],
  tank: [585, 120],
  chlorine: [676, 120],
  outlet: [735, 120],
};
export const flows = [
  ["inlet", "pump"],
  ["pump", "meter"],
  ["meter", "decanter"],
  ["decanter", "filterA"],
  ["decanter", "filterB"],
  ["filterA", "tank"],
  ["filterB", "tank"],
  ["tank", "chlorine"],
  ["chlorine", "outlet"],
];

/** Influencias: how strong the learned relation is between consecutive instruments. */
export const strength = [2.6, 2.1, 1.6, 1.3, 1.0];
