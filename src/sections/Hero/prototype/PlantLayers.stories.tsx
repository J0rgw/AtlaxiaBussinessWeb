import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { dictionaries } from "@/content";
import { PlantLayers } from "./PlantLayers";
import type { PlantStep } from "./PlantRise";

const { layers } = dictionaries.es.building;

/** Ranges of the scene (0 to 1) in which each layer is read: the sheets rise when theirs starts. */
const ranges = {
  physical: [0, 0.2],
  network: [0.2, 0.45],
  functional: [0.45, 0.7],
  influence: [0.7, 1.01],
} as const;

/** The approved texts of Qué estamos construyendo, one card per layer. */
const steps: PlantStep[] = (["physical", "network", "functional", "influence"] as const).map(
  (id): PlantStep => ({
    id,
    title: layers[id].name,
    text: layers[id].body,
    from: ranges[id][0],
    to: ranges[id][1],
  }),
);

const meta = {
  title: "Prototypes/Capas de la ontología (three.js)",
  component: PlantLayers,
  parameters: { layout: "fullscreen" },
  args: {
    steps,
    stepsLabel: "Un modelo de la planta en cuatro capas",
    ranges,
    labels: { controlRoom: "Sala de control" },
    description:
      "Animación en 3D: la planta de agua potable y, sobre ella, tres láminas que se separan una tras otra. Red OT: los instrumentos cableados a los controladores y la red: PLC/RTU y ATLAXIA, que están en la planta, y SCADA y el historizador, en la sala de control. Funcional: el recorrido del agua de la entrada a la salida como un grafo dirigido. Influencias: las relaciones que ha aprendido el modelo entre los instrumentos, más gruesas cuanto más fuertes.",
  },
  decorators: [
    (Story) => (
      <div>
        <Story />
        <div style={{ height: "60vh" }} />
      </div>
    ),
  ],
} satisfies Meta<typeof PlantLayers>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Scroll the canvas: the camera turns and the layers of the model rise from the plant. */
export const Default: Story = {};

export const Mobile: Story = {
  name: "Narrow screen",
  globals: { viewport: { value: "mobile2", isRotated: false } },
};
