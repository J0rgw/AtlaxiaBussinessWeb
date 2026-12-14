import type { LayerRanges } from "./PlantLayers3D";

/**
 * Part of the scroll scene (0 to 1) in which each layer of the model is read,
 * and in which its sheet rises from the plant. Shared by the section and the
 * stories so the cards and the drawing always agree.
 */
export const layerRanges: LayerRanges = {
  physical: [0, 0.2],
  network: [0.2, 0.45],
  functional: [0.45, 0.7],
  influence: [0.7, 1.01],
};
