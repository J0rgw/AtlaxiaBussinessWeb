import type { Dictionary } from "../types";

/** English copy, edited by hand. Must mirror the Spanish shape exactly. */
export const en = {
  meta: {
    title: "ATLAXIA | Industrial intelligence for critical infrastructure",
    description:
      "Industrial intelligence for critical water infrastructure. It detects anomalies in water plants and points to where they are. The data never leaves the plant.",
  },

  a11y: {
    skipToContent: "Skip to content",
    languageSwitcher: "Language",
    homeLink: "ATLAXIA, go to home",
  },

  nav: {
    vision: "Vision",
    capabilities: "What we do",
    building: "What we are building",
    integration: "Integration",
    about: "Who we are",
    team: "Team",
    contact: "Contact",
  },

  navigation: {
    label: "Main navigation",
  },

  hero: {
    title: {
      lines: ["Technology to", "understand complex", "industrial systems"],
    },
    lead: "Software to see what is happening in a plant, understand why and decide in time.",
    primaryCta: "Talk to the team",
    secondaryCta: "See what we build",
  },

  // TODO(owner): approve the English headline and lede.
  edge: {
    lines: ["All the software", "runs on a computer", "installed at the plant."],
    split: 2,
    lede: "The data does not leave the plant. Each plant has its own model, trained on its own data, and it does not depend on the cloud to run.",
    alt: "ATLAXIA computer: a black mini PC with a finned heat sink and the ATLAXIA symbol on the lid.",
  },

  vision: {
    evidence: {
      title: "Why water, why now",
      sourceLabel: "Source",
      items: {
        perte: {
          figure: "60%",
          statement:
            "of Spain's population is already within the scope of the plan that digitises the water cycle (PERTE).",
          source: "iAgua, 13 May 2026",
          href: "https://www.iagua.es/noticias/redaccion-iagua/perte-digitaliza-agua-6-cada-10-espanoles",
        },
        nis2: {
          figure: "NIS2",
          statement:
            "The European directive classes drinking water and waste water as sectors of high criticality.",
          source: "Directive (EU) 2022/2555, Annex I",
          href: "https://eur-lex.europa.eu/eli/dir/2022/2555/oj",
        },
        isac: {
          figure: "ES-ISAC Aguas",
          statement: "The water sector already shares cybersecurity information with INCIBE.",
          source: "INCIBE, 11 Jun 2026",
          href: "https://www.incibe.es/empresas/blog/quinta-comision-de-seguimiento-del-es-isac-aguas",
        },
      },
    },
    waterCase: {
      title: "Where we start",
      place: "Water pumping station",
      illustration: "Illustration",
      steps: {
        scada: "This is how the SCADA sees it: every signal against a fixed threshold. No alarms.",
        drift: "Discharge pressure starts to fall. Still within the threshold: no alarm.",
        expected:
          "ATLAXIA compares it with what is expected at each moment. It is already outside.",
        related:
          "It is not alone: flow, energy per m³ and pump vibration change together. The tank level does not.",
        decision:
          "Before any alarm goes off, the team knows where to look and schedules a pump inspection.",
      },
      signals: {
        level: "Tank level",
        pressure: "Discharge pressure",
        flow: "Flow",
        vibration: "Pump vibration",
        energy: "Energy per m³",
      },
      status: {
        normal: "Normal",
        deviation: "Anomaly",
        stable: "Stable",
        up: "Rising",
        down: "Falling",
      },
      chart: {
        measured: "Measured",
        expected: "Expected",
        threshold: "SCADA threshold",
        detection: "Outside what is expected",
        projection: "The alarm would go off here",
        review: "Inspection scheduled",
        time: "Time",
      },
      equipment: {
        tank: "Tank",
        pump: "Pump B-101",
        network: "To the network",
      },
      scadaTitle: "SCADA view",
      relatedTitle: "Related signals",
    },
    direction: {
      title: "Where we are going",
      statement: "Every alert should come with its why and with what can be done.",
      invitation: "We are looking for water plants to build it with, starting with a scoped trial.",
      cta: "Request a scoped trial",
      card: {
        title: "Anomaly in pump B-101",
        where: "Where",
        whereValue: "Pump B-101, discharge",
        related: "Related signals",
        why: "Why",
        what: "What to do",
      },
    },
    // Scroll scenes for "Where we are going" (A) and "Where we start" (B), shown in Storybook.
    scenes: {
      where: {
        title: "Where we are going",
        stagesLabel: "From signal to infrastructure",
        description:
          "Animation: the camera pulls back from a sensor on a pipe. The process appears with its related signals; then the whole plant in dashed lines and, finally, several facilities of the water cycle.",
        stages: {
          today: { word: "Today", detail: "Processes and signals of one plant" },
          next: { word: "In progress", detail: "The whole plant, in four layers" },
          goal: {
            word: "Direction",
            detail:
              "Whole water infrastructure, from intake to wastewater treatment: treatment plants, networks and wastewater plants.",
          },
        },
      },
      sectors: {
        title: "We start with water",
        items: {
          water: {
            name: "Water",
            note: "Where we start",
            description:
              "Animation: a water network is drawn from the tank, water runs through it and the level, pressure and flow sensors relate to each other.",
          },
          food: {
            name: "Agrifood",
            note: "Possible expansion",
            description:
              "Animation of a possible expansion sector: a batch tank fills and is stirred; next to it, the expected temperature range changes with each phase and the measured signal follows it.",
          },
          metal: {
            name: "Metallurgy",
            note: "Possible expansion",
            description:
              "Animation of a possible expansion sector: a slab leaves the furnace and thins as it passes through two rolling stands; the temperature, vibration and energy sensors relate to each other.",
          },
        },
      },
    },
  },

  capabilities: {
    eyebrow: "What we do",
    title: "We check that the plant still works as a whole",
    intro: {
      emphasis: "as a whole",
      beats: [
        {
          text: "Five steps, from the first reading to the first diagnosis.",
          emphasis: "Five steps",
        },
      ],
    },
    stepsLabel: "What ATLAXIA does, step by step",
    steps: {
      observe: {
        title: "Observes",
        body: "The state of the plant: sensor measurements and actuator states.",
        note: "It only reads: it never touches the control system.",
      },
      system: {
        title: "Sees a system",
        body: "Signals do not change on their own. When the pump starts, the outflow rises and the tank level drops. A signal makes sense next to the others.",
      },
      normal: {
        title: "Learns what is normal",
        body: "It learns how the signals move together from normal operating data of the plant itself, with no examples of faults. At every moment it checks whether what it sees fits what is expected.",
      },
      mismatch: {
        title: "Detects the mismatch",
        body: "The pump and the flow keep their rhythm, but the level no longer drops as it should. Everything is still within limits and looks normal at a glance. ATLAXIA flags it as an anomaly; a fixed threshold would wait for the level to cross it.",
      },
      where: {
        title: "Points to where",
        body: "A first diagnosis when something moves away from normal: which signal and which process, with an anomaly level from 0 to 5 per sensor, per process and for the plant. It also alerts when a signal crosses the operator's limits.",
        note: "The decision is still yours.",
      },
    },
    chart: {
      label: "Illustration",
      description:
        "Illustration: the level of a tank over one day, with the pump state and the outflow below it. Each time the pump starts, the outflow rises and the level drops. The model estimates the expected level and its range. Late in the day the pump and the outflow carry on as usual, but the level stops dropping: it moves away from what is expected without reaching the operator limit. ATLAXIA flags it as an anomaly and points to the tank level, in the pumping process.",
      signals: {
        level: "tank level",
        pump: "pump, on / off",
        outflow: "outflow",
      },
      notes: {
        coherence: "the pump starts, the flow rises and the level drops",
        coherenceShort: "pump on: the level drops",
        limit: "operator limit",
        anomaly: "anomaly",
        usual: "pump and flow, as usual",
        here: "here",
      },
      levelsLabel: "Anomaly level, from 0 to 5",
      levels: { sensor: "level", process: "Pumping", plant: "Plant" },
      graph: {
        description:
          "Illustration: the same pumping station as a graph. Each node is a signal (sensors, the pump and the inlet valve), grouped by process, and each arrow is a relation between signals that the model has learned. The tank level is flagged as an anomaly, in the pumping process. The relations that explain it come from the pump and the outflow, which carry on as usual: with them like that, the level should be dropping. A learned relation is a lead, not a proven cause.",
        processes: { filling: "Filling" },
        signals: {
          level: "tank level",
          pump: "pump",
          outflow: "outflow",
          inflow: "inflow",
          valve: "inlet valve",
          pressure: "discharge pressure",
        },
        legend: { learned: "learned relation", explains: "explains it" },
      },
    },
    inside: {
      label: "Under the hood",
      body: "A graph neural network treats each signal as a node and learns which signals influence each other. A model you can understand matters as much as one that gets it right: every alert is explained in terms of your plant's equipment, processes and signals.",
    },
  },

  // Four layers of the plant model, laid like tracing sheets over one plan (P&ID of a pumping station).
  building: {
    eyebrow: "What we are building",
    title: "A model of the plant in four layers",
    // TODO(owner): approve.
    intro: {
      emphasis: "four layers",
      beats: [
        {
          text: "Technically, a multi-layer ontology: what is in the plant and how each part relates to the rest, written so that the model and people understand it the same way.",
          emphasis: "multi-layer ontology",
        },
        {
          text: "Three layers describe the plant; the model learns the fourth.",
          emphasis: "the model learns the fourth",
        },
      ],
    },
    sketch: "Sketch",
    layers: {
      physical: {
        name: "Physical",
        body: "What is in the plant: each piece of equipment, the sensors that measure it and the signal from each one.",
      },
      network: {
        name: "OT network",
        body: "The signals from those sensors travel over the plant's network to the controllers and the SCADA. That network can be listened to without interfering with it.",
      },
      functional: {
        name: "Functional",
        body: "The process as a directed graph: each treatment stage is a node and each flow an edge to the stage it feeds. On that structure the signals are grouped by process, and the relations the model learns are checked against what engineering already knows.",
      },
      influence: {
        name: "Influences",
        body: "The one the model learns on top of the other three: how the plant behaves when it works well. It finds which signals move together, which one influences which and how strongly, and from that it knows what is coherent at each moment. A learned relation is a lead, not a proven cause.",
      },
    },
    plan: {
      title: "Pumping station",
      zones: { intake: "Intake", pumping: "Pumping", distribution: "Distribution" },
      devices: { scada: "SCADA", historian: "Historian" },
      description:
        "Sketch of a pumping station: tank, pump and the line to the network. Four sheets are laid over it. Physical: intake, pumping and distribution, with six instruments linked to the point they measure. OT network: PLCs, an RTU, the SCADA, the historian and ATLAXIA, which receives its data. Functional: the path of the water, from the inlet to the tank, the pump, the flowmeter and the valve, out to the network. Influences: the plan tilts back and, above it, a second sheet with one node per instrument and the relations between them, thicker the stronger they are.",
    },
  },

  // TODO(owner): approve.
  integration: {
    eyebrow: "Integration",
    title: "How ATLAXIA comes into a plant",
    intro: {
      emphasis: "into a plant",
      beats: [
        {
          text: "First it connects to what you already have; then it learns from it, with the people who run the plant.",
        },
      ],
    },
    loop: "Improves every week",
    scene: {
      label:
        "Illustration of the method: the plant inventory in Atlaxia Ontology, the connection to its OT network, tuning the model with the operators and the weekly retraining.",
      ontology: {
        app: "Atlaxia Ontology",
        import: "Import",
        download: "Download",
        docs: "Documentation",
        checklist: "Checklist",
        crumbs: ["Survey", "Pumping station", "Pumping"],
        newSensor: "Sensor 4",
        sensors: "Sensors",
        add: "+ Add Sensor",
        config: "Sensor configuration",
        identification: "Identification",
        measurement: "Measurement",
        range: "Operating range",
        tag: "Sensor tag",
        alias: "Sensor alias",
        unit: "Unit",
        kind: "Variable type",
        kindValue: "Continuous",
        role: "Instrument role",
        roleValue: "Sensor",
        min: "Minimum value",
        max: "Maximum value",
        back: "Back",
        save: "Save and return",
        created: "Sensor created",
        downloaded: "JSON file downloaded",
        rows: [
          { tag: "LT-101", alias: "Tank level" },
          { tag: "P-101", alias: "Discharge pump" },
          { tag: "FT-102", alias: "Outflow" },
        ],
        typed: { tag: "PT-102", alias: "Discharge pressure", unit: "bar", min: "0", max: "10" },
        help: {
          process: {
            title: "Process data",
            items: [
              { term: "Name:", text: "the one used at the plant" },
              { term: "Description:", text: "what the process does, in one line" },
              { term: "Sensors:", text: "variables of this stage" },
            ],
            tip: "Walk the processes following the flow of water.",
          },
          sensor: {
            title: "Sensor data",
            items: [
              { term: "SCADA tag:", text: "copy it exactly from screen" },
              { term: "Unit:", text: "context for the value" },
              { term: "Operating range:", text: "normal values" },
            ],
            tip: "Ask about actuators and setpoints too, not only sensors.",
          },
        },
      },
      network: {
        file: "plant_survey.json",
        field: "Sensors and actuators",
        controllers: "Controllers",
        network: "OT network",
        scada: "SCADA",
        computer: "ATLAXIA computer",
        inPlant: "At the plant",
        permission: "Permissions from your OT manager",
        listen: "Reads without intervening",
      },
      training: {
        signal: "PT-102, discharge pressure",
        normal: "Stretch of normal operation",
        observed: "Observed",
        expected: "Expected",
        review: "Reviewed with the operators",
        normalLabel: "Normal",
        anomalyLabel: "Anomaly",
        history: "Labelled history",
        historyNote: "We measure its accuracy with it",
      },
      weekly: {
        week: "Week",
        window: "Scheduled window",
        retrain: "Retrained on recent operation",
        reviewed: "Reviewed with the operators",
      },
    },
    steps: {
      arrive: {
        label: "We come to the plant",
        description:
          "We start from its inventory: processes, signals, the role of each one as sensor or actuator, and its type.",
      },
      connect: {
        guarantee: {
          title: "Read-only",
          text: "It never acts on the control system and replaces none of your supervision systems.",
        },
        label: "We connect to its OT network",
        description: "With the permissions your OT manager agrees to.",
      },
      adapt: {
        guarantee: {
          title: "Learns from your plant",
          text: "It is trained on your plant's normal operating history. It needs no examples of failures.",
        },
        label: "We tune the model with the operators",
        description:
          "We train it on a stretch of normal operation and refine it with them. This stage leaves a labelled history of your plant, which we use to measure how often the model is right.",
      },
      run: {
        guarantee: {
          title: "Your data stays at the plant",
          text: "It runs on a computer installed there. One system per plant, no cloud in operation.",
        },
        label: "Up and running",
        description:
          "Every week, in a scheduled window, the model is retrained on recent operation, reviewed with the operators.",
      },
    },
    cta: {
      title: "How much time does it save at your plant?",
      body: "We measure it there, with metrics agreed before we start.",
      trial: "Request a scoped trial",
      demo: "See the demo",
    },
    security: {
      strip: "Regulatory framework",
      eyebrow: "Security and regulation",
      title: "How it enters your OT network",
      principles: [
        {
          title: "With the permissions you decide",
          text: "Nothing connects to your network unless your OT manager agrees to it: you decide which data is read and from where.",
        },
        {
          title: "No cloud in operation",
          text: "It runs on a computer inside the plant. The internet is only used to install it and for remote support.",
        },
        {
          title: "It can be removed without stopping anything",
          text: "If something goes wrong, it is disconnected and the plant keeps running as before: control never depended on ATLAXIA.",
        },
      ],
      standardsLabel: "What each standard asks",
      standards: [
        {
          name: "CRA",
          scope: "Binds us",
          text: "As a manufacturer: secure development, vulnerability handling and CE marking before December 2027.",
        },
        {
          name: "NIS2",
          scope: "Binds your organisation",
          text: "If your organisation is within NIS2, it must review its suppliers, including how they develop their software. We give you what you need.",
        },
        {
          name: "ENS",
          scope: "If your organisation is public",
          text: "Spain's National Security Framework is required in the tender, and you set the category.",
        },
        {
          name: "IEC 62443",
          scope: "Voluntary",
          text: "The security reference for industrial systems, for developing the product and its components.",
        },
        {
          name: "ISO/IEC 27001",
          scope: "Voluntary",
          text: "It certifies how an organisation manages security. We will take it on when a client asks for it.",
        },
      ],
      note: "We have already carried out a first self-assessment of the product against the CRA, the ENS, ISO/IEC 27001 and IEC 62443. We do not hold any certification yet.",
    },
  },

  about: {
    eyebrow: "Who we are",
    // TODO(owner): approve.
    title: "From research to the plant",
    intro: {
      emphasis: "to the plant",
      beats: [
        {
          text: "A team formed in UCAM research projects and a technology already tested in real water facilities.",
          emphasis: "already tested in real water facilities",
        },
      ],
    },
    // Facts added on 2026-10-18 and approved on 2026-10-19 (see the Spanish note).
    chaptersLabel: "Chapters",
    chapters: {
      origin: {
        label: "Origin",
        title: "A team that comes from research",
        paragraphs: [
          {
            lead: "We started at the university.",
            text: "The ATLAXIA team formed at UCAM, collaborating on a range of research projects. Those projects are the technical foundation of the company.",
          },
          {
            lead: "A UCAM spin-off.",
            text: "ATLAXIA is a project built on a university spin-off. Research is the starting point; the plant is where it has to work.",
          },
        ],
        record: ["UCAM", "University spin-off"],
      },
      truedata: {
        label: "TRUEDATA",
        title: "Tested in water before becoming a company",
        paragraphs: [
          {
            lead: "The technology comes from TRUEDATA.",
            text: "Its name stands for secure and reliable traceability of water infrastructure data. It is a project in INCIBE's pre-commercial public procurement program, the way public administrations commission the development of solutions that do not yet exist on the market.",
          },
          {
            lead: "It was tested in three real facilities.",
            text: "A drinking water treatment plant, a wastewater treatment plant and an industrial plant with process water, with their own data and operating conditions. One of them had no Internet or remote access: everything had to run on site, without touching what was installed.",
          },
        ],
        record: ["INCIBE", "Pre-commercial public procurement", "Three water facilities"],
      },
      company: {
        label: "ATLAXIA",
        title: "From project to product",
        paragraphs: [
          {
            lead: "From protecting data to understanding the plant.",
            text: "TRUEDATA was born to protect the data, with the cybersecurity of the control network at its core. While building the platform we saw a wider reach: the model of equipment, connections and processes could explain the whole plant, not just its network.",
          },
          {
            lead: "ATLAXIA is its commercialisation stage.",
            text: "What worked in TRUEDATA becomes a product: it runs on a computer at each plant, learns from the plant's own data and works alongside the systems already there. The data never leaves the plant.",
          },
          {
            lead: "We build it with the people who run the plants.",
            text: "Every integration is tuned with the plant's operators. We are looking for water plants to build it with, starting with a scoped trial.",
          },
        ],
        record: ["Current stage", "Commercialisation", "Scoped trials open to water plants"],
      },
    },
  },

  // TODO(owner): approve the English.
  team: {
    eyebrow: "Team",
    title: "Founding team",
    lead: {
      lead: "Research, artificial intelligence and product.",
      text: "Three profiles that cover the whole path: from the idea to the model, and from the model to the plant.",
    },
    fields: {
      profile: "Profile",
      atlaxia: "At ATLAXIA",
      technical: "Technical skills",
      social: "People skills",
      linkedin: "{name} on LinkedIn",
    },
    members: {
      ceo: {
        name: "Juan Miguel Navarro Ruiz",
        role: "CEO",
        profile: "Full Professor of Telecommunications.",
        atlaxia: "Drove the spin-off and brought it to life. Keeps close academic ties with UCAM.",
        skills: {
          technical: ["Telecommunications", "Research", "Technology transfer"],
          social: ["Sales", "Leadership", "Investor pitching"],
        },
      },
      cto: {
        name: "David Palazón Palau",
        role: "CTO and AI development",
        profile: "PhD candidate in Telecommunications at UCAM.",
        atlaxia: "Designs the system architecture and researches its technical core.",
        skills: {
          technical: ["Artificial intelligence", "Systems architecture", "Applied research"],
          social: ["Technical communication"],
        },
      },
      cmo: {
        name: "Jorge Arcas Verdejo",
        role: "CMO and full-stack development",
        profile: "Computer Engineering student.",
        atlaxia:
          "Builds the platform and looks after marketing, sales strategy and business contacts.",
        skills: {
          technical: ["Full-stack development", "UI/UX design", "CRM and automation"],
          social: ["Marketing", "Sales", "Outreach"],
        },
      },
    },
  },

  contact: {
    title: "Let's talk",
    lead: "Whether you run a plant, do research, work with industry or want to see the product running.",
    primaryCta: "Request a scoped trial",
    intentsLabel: "Or write to us about",
    intents: {
      collaboration: "Collaboration",
      research: "Research or university",
      partnership: "Partnerships",
      investment: "Investment",
      other: "Other enquiry",
    },
    emailLabel: "Email",
  },

  scaffold: {
    pending: "Pending",
    sectionNote: "Section still to be built.",
  },

  footer: {
    legalNotice: "Legal notice",
    privacy: "Privacy",
    legalPending: "Legal details still to be completed.",
    tagline: "Industrial intelligence for critical infrastructure.",
  },

  notFound: {
    title: "Page not found",
    body: "This address does not exist or has moved.",
    backHome: "Back to home",
  },
} satisfies Dictionary;
