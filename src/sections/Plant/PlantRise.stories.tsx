import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { dictionaries } from "@/content";
import { Capabilities } from "@/sections/Capabilities/Capabilities";

/*
  The plant journey is the body of "Qué hacemos" (src/sections/Capabilities): this story shows
  the whole section, cover included, in each language. Scroll the canvas: the plan tilts into the
  isometric view, the plant rises on its footprints and is read step by step.
*/

const meta = {
  title: "Sections/Plant journey",
  component: Capabilities,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div>
        <Story />
        <div style={{ height: "40vh" }} />
      </div>
    ),
  ],
} satisfies Meta<typeof Capabilities>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Spanish: Story = { args: { content: dictionaries.es.capabilities } };

export const English: Story = { args: { content: dictionaries.en.capabilities } };

export const Mobile: Story = {
  name: "Narrow screen",
  args: { content: dictionaries.es.capabilities },
  globals: { viewport: { value: "mobile2", isRotated: false } },
};
