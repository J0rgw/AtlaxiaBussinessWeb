import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { dictionaries } from "@/content";
import { Building } from "@/sections/Building/Building";

/*
  The layers of the model are the body of "Qué estamos construyendo" (src/sections/Building): the
  same plant in 3D, with three sheets that rise from it one after another (red OT, functional,
  influences). This story shows the whole section, cover included, in each language.
*/

const meta = {
  title: "Sections/Model layers (three.js)",
  component: Building,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div>
        <Story />
        <div style={{ height: "40vh" }} />
      </div>
    ),
  ],
} satisfies Meta<typeof Building>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Spanish: Story = { args: { content: dictionaries.es.building } };

export const English: Story = { args: { content: dictionaries.en.building } };

export const Mobile: Story = {
  name: "Narrow screen",
  args: { content: dictionaries.es.building },
  globals: { viewport: { value: "mobile2", isRotated: false } },
};
