import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Timeline } from "./Timeline";

const meta = {
  title: "Data display/Timeline",
  component: Timeline,
  args: {
    label: "Trayectoria",
    currentLabel: "Ahora",
    items: [
      {
        id: "one",
        label: "Fase 1",
        title: "Proyecto de investigación",
        text: "Lo que ya se hizo, en una frase.",
        state: "done",
      },
      { id: "two", label: "Fase 2", title: "Producto", text: "Dónde está hoy.", state: "current" },
      {
        id: "three",
        label: "Siguiente",
        title: "Primeros usuarios",
        text: "Lo que viene después.",
        state: "next",
      },
    ],
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Solid line up to the current milestone, dashed after it. */
export const Default: Story = {};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-surface="dark" style={{ padding: "2rem", background: "var(--color-bg)" }}>
        <Story />
      </div>
    ),
  ],
};

export const Mobile: Story = {
  name: "Narrow screen",
  globals: { viewport: { value: "mobile2", isRotated: false } },
};

export const FourMilestones: Story = {
  name: "Four milestones, long text",
  args: {
    items: [
      {
        id: "a",
        label: "2023",
        title: "Un hito con un título bastante más largo de lo normal",
        text: "Texto de varias líneas para ver cómo se reparte la altura cuando un hito dice más que los otros.",
        state: "done",
      },
      { id: "b", label: "2024", title: "Segundo", state: "done" },
      { id: "c", label: "2025", title: "Tercero", text: "Ahora.", state: "current" },
      { id: "d", label: "2026", title: "Cuarto", state: "next" },
    ],
  },
};
