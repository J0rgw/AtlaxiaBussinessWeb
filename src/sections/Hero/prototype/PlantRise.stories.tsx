import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { dictionaries } from "@/content";
import { cues } from "./cues.generated";
import { Outputs, type OutputsContent } from "./Outputs";
import { PlantRise, type PlantStep } from "./PlantRise";

const hero = dictionaries.es.hero;

/** The hero's real copy over the plan; the caption is the pitch's line for the next beat. */
function Intro() {
  return (
    <>
      <p
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--text-label)",
          letterSpacing: "var(--tracking-label)",
          textTransform: "uppercase",
          color: "var(--color-text-muted)",
        }}
      >
        {hero.eyebrow}
      </p>
      <h1
        style={{
          fontSize: "clamp(2.25rem, 1rem + 3.6vw, 4.5rem)",
          fontWeight: "var(--weight-medium)",
          lineHeight: 0.98,
          letterSpacing: "-0.045em",
          marginTop: "var(--space-3)",
        }}
      >
        {hero.title.lines.map((line) => (
          <span
            key={line}
            style={{
              display: "block",
              color: line === hero.title.emphasis ? "var(--color-accent-text)" : undefined,
            }}
          >
            {line}
          </span>
        ))}
      </h1>
      <p
        style={{
          marginTop: "var(--space-5)",
          fontSize: "var(--text-lead)",
          color: "var(--color-text-secondary)",
        }}
      >
        {hero.lead}
      </p>
    </>
  );
}

const { steps: copy } = dictionaries.es.capabilities;

/**
 * The ranges follow the timeline of scripts/anatomy/plant-rise.mjs (T). The
 * texts of Lee, Relaciona and Aprende are the approved ones of Qué hacemos (steps
 * 01 to 03); the problem line, Detecta and the Hoy / En desarrollo marks come from the INCYDE
 * pitch (TODO(owner): approve them before the home uses this).
 */
const steps: PlantStep[] = [
  {
    id: "problem",
    title: "Una planta genera datos constantemente.",
    text: "Comprenderlos todos es otra historia.",
    from: cues.steps.problem[0],
    to: cues.steps.problem[1],
  },
  {
    id: "read",
    title: copy.observe.title,
    text: copy.observe.body,
    note: copy.observe.note,
    status: { kind: "today", label: "Hoy" },
    from: cues.steps.read[0],
    to: cues.steps.read[1],
  },
  {
    id: "relate",
    title: copy.system.title,
    text: copy.system.body,
    status: { kind: "developing", label: "En desarrollo" },
    from: cues.steps.relate[0],
    to: cues.steps.relate[1],
  },
  {
    id: "learn",
    title: copy.normal.title,
    text: copy.normal.body,
    status: { kind: "today", label: "Hoy" },
    from: cues.steps.learn[0],
    to: cues.steps.learn[1],
  },
  {
    // The case of the pitch (pump 2: pressure up, flow of the same line down), not the level
    // case of step 04 of Qué hacemos. TODO(owner): choose one example for the web and the pitch.
    id: "detect",
    title: "Detecta",
    text: "La presión de la bomba 2 sube y el caudal de la misma línea baja. Por separado son dos medidas; en conjunto, pueden revelar un comportamiento anómalo del proceso.",
    status: { kind: "today", label: "Hoy" },
    from: cues.steps.detect[0],
    to: cues.steps.detect[1],
  },
  {
    // Step 05 of Qué hacemos, as approved; the three cards below say what it gives back
    id: "outputs",
    title: copy.where.title,
    text: copy.where.body,
    note: copy.where.note,
    compact: true,
    from: cues.steps.outputs[0],
    to: cues.steps.outputs[1],
  },
];

/**
 * What it gives back. The panel and the alerts exist in the demo today; the agent is
 * in development. Illustrations on synthetic data, not a capture of the product.
 * The texts come from the INCYDE pitch (the agent's dialogue is its own) and the
 * 0 to 5 scale of Qué hacemos. TODO(owner): approve them.
 */
const outputs: OutputsContent = {
  label: "Lo que entrega ATLAXIA",
  illustration: "Ilustración con datos sintéticos, no una captura del producto.",
  panel: {
    title: "Panel",
    text: "Cada señal, junto a lo esperado para ella.",
    status: { kind: "today", label: "Hoy" },
    chartDescription:
      "Ilustración: una señal a lo largo del tiempo dentro de su banda de lo esperado; al final se sale de ella y queda marcada como anomalía.",
    legend: { observed: "Medido", expected: "Esperado" },
  },
  alerts: {
    title: "Avisos",
    text: "Qué señal, qué proceso y cuánto se aparta.",
    status: { kind: "today", label: "Hoy" },
    levelsLabel: "Nivel de anomalía, de 0 a 5",
    rows: [
      { label: "Presión · bomba 2", level: 4 },
      { label: "Bombeo", level: 3 },
      { label: "Planta", level: 2 },
    ],
  },
  agent: {
    title: "Agente",
    text: "Preguntar a la planta como a un compañero.",
    status: { kind: "developing", label: "En desarrollo" },
    turns: [
      { who: "operator", name: "Operador", text: "¿Qué está ocurriendo en la línea de entrada?" },
      {
        who: "atlaxia",
        name: "ATLAXIA",
        text: "La presión de la bomba 2 ha aumentado mientras el caudal de esa misma línea ha disminuido. La causa todavía debe comprobarse.",
      },
    ],
  },
};

const meta = {
  title: "Prototypes/Del plano a la planta",
  component: PlantRise,
  parameters: { layout: "fullscreen" },
  args: {
    intro: <Intro />,
    steps,
    outputs: <Outputs content={outputs} from={cues.outputs.from} leave={cues.outputs.leave} />,
    stepsLabel: "Qué hace ATLAXIA, paso a paso",
    description:
      "Animación: el plano de una planta de agua potable, con la huella de cada equipo, sus tuberías y sus instrumentos, se inclina hasta la vista isométrica; sobre cada huella se levanta su equipo. Después, los instrumentos se encienden y sus cables llevan las señales hasta el equipo de la planta, y unas líneas relacionan las señales entre sí.",
  },
  decorators: [
    (Story) => (
      <div>
        <Story />
        <div style={{ height: "60vh" }} />
      </div>
    ),
  ],
} satisfies Meta<typeof PlantRise>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Scroll the canvas: the words leave, the plan tilts, the plant rises on its footprints. */
export const Default: Story = {};

export const Mobile: Story = {
  name: "Narrow screen",
  globals: { viewport: { value: "mobile2", isRotated: false } },
};
