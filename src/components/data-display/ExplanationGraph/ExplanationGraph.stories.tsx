import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Surface } from "@/components/primitives/Surface";
import {
  ExplanationGraph,
  type ExplanationEdge,
  type ExplanationGroup,
  type ExplanationNode,
} from "./ExplanationGraph";

const nodes: ExplanationNode[] = [
  {
    id: "valve",
    x: 106,
    y: 110,
    label: "MV-201",
    detail: "válvula",
    kind: "actuator",
    labelAt: "above",
  },
  { id: "flow", x: 106, y: 270, label: "FT-201", detail: "caudal" },
  { id: "press", x: 350, y: 196, label: "PT-202", detail: "presión", state: "anomaly" },
  {
    id: "pump",
    x: 560,
    y: 92,
    label: "P-201",
    detail: "bomba",
    kind: "actuator",
    state: "related",
    labelAt: "above",
  },
  { id: "vib", x: 520, y: 250, label: "VT-201", detail: "vibración", state: "related" },
  { id: "energy", x: 644, y: 296, label: "JT-201", detail: "energía" },
];

const edges: ExplanationEdge[] = [
  { from: "valve", to: "flow" },
  { from: "flow", to: "press" },
  { from: "pump", to: "vib" },
  { from: "pump", to: "energy" },
  { from: "energy", to: "vib" },
  { from: "pump", to: "press", state: "explains" },
  { from: "vib", to: "press", state: "explains" },
];

const groups: ExplanationGroup[] = [
  { id: "a", label: "Entrada", x: 8, y: 8, w: 196, h: 372 },
  { id: "b", label: "Impulsión", x: 224, y: 8, w: 488, h: 372, state: "anomaly" },
];

const meta = {
  title: "Data display/ExplanationGraph",
  component: ExplanationGraph,
  args: {
    nodes,
    edges,
    groups,
    width: 720,
    height: 388,
    description:
      "Grafo de ejemplo. La presión de impulsión está marcada como anomalía; la explican sus relaciones con la bomba y la vibración.",
  },
  argTypes: {
    nodes: { control: false },
    edges: { control: false },
    groups: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "45rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ExplanationGraph>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutGroups: Story = {
  args: { groups: [] },
};

/** Nothing flagged: the system at rest, every relation in neutral lines. */
export const AtRest: Story = {
  args: {
    nodes: nodes.map((node) => ({ ...node, state: undefined })),
    edges: edges.map((edge) => ({ ...edge, state: undefined })),
    groups: groups.map((group) => ({ ...group, state: undefined })),
  },
};

export const OnDarkSurface: Story = {
  render: (args) => (
    <Surface tone="dark" padding="lg">
      <ExplanationGraph {...args} />
    </Surface>
  ),
};
