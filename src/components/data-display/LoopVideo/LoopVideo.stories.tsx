import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Surface } from "@/components/primitives/Surface";
import { LoopVideo, type LoopVideoSource } from "./LoopVideo";

const source = (design: "wide" | "compact"): LoopVideoSource => ({
  src: `/media/ontology/ontology-${design}-es.mp4`,
  poster: `/media/ontology/ontology-${design}-es.webp`,
  ...(design === "wide" ? { width: 1520, height: 1180 } : { width: 716, height: 1160 }),
});

const meta = {
  title: "Data display/LoopVideo",
  component: LoopVideo,
  args: {
    wide: source("wide"),
    compact: source("compact"),
    label: "Demostración del configurador de planta",
    caption: "Atlaxia Ontology: el inventario de la planta, señal a señal",
    pauseLabel: "Pausar la demostración",
    playLabel: "Reproducir la demostración",
  },
  decorators: [
    (Story) => (
      <Surface tone="dark" padding="lg" style={{ maxWidth: 820 }}>
        <Story />
      </Surface>
    ),
  ],
} satisfies Meta<typeof LoopVideo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Wide from 40rem, compact below it: resize the canvas to switch. */
export const TwoDesigns: Story = {};

/** One design that scales down on phones. */
export const SingleDesign: Story = { args: { compact: undefined } };

/** No caption: the toggle sits alone at the end of the row. */
export const NoCaption: Story = { args: { caption: undefined } };
