import type { NavSectionId } from "../shared/sections";

/**
 * Spanish is the source language. Its shape defines the Dictionary type,
 * so every other locale must provide exactly the same keys.
 */
export const es = {
  meta: {
    title: "ATLAXIA | Inteligencia industrial para infraestructuras críticas",
    description:
      "Inteligencia industrial para infraestructuras críticas del agua. Detecta anomalías en plantas de agua y señala dónde están. Los datos no salen de la planta.",
  },

  a11y: {
    skipToContent: "Saltar al contenido",
    languageSwitcher: "Idioma",
    homeLink: "ATLAXIA, ir al inicio",
  },

  nav: {
    vision: "Visión",
    capabilities: "Qué hacemos",
    building: "Qué estamos construyendo",
    integration: "Integración",
    about: "Quiénes somos",
    team: "Equipo",
    contact: "Contacto",
  } satisfies Record<NavSectionId, string>,

  navigation: {
    label: "Navegación principal",
  },

  hero: {
    // Owner, 2026-12-13 (pitch line): category as eyebrow, the claim, and the sector in the lead.
    eyebrow: "Inteligencia industrial",
    // Lines of the headline, in order; the last one carries the accent.
    title: {
      lines: ["La inteligencia que", "conecta toda", "tu planta."],
      emphasis: "tu planta.",
    },
    lead: "Software de inteligencia artificial para detectar anomalías y comprender el funcionamiento de las plantas de agua.",
    primaryCta: "Hablar con el equipo",
    secondaryCta: "Ver qué construimos",
  },

  // Block right after the hero: the unit at the center of the headline.
  edge: {
    lines: ["Todo el software", "funciona en un ordenador", "instalado en la planta."],
    // Lines above the unit; the rest go below it.
    split: 2,
    // TODO(owner): approve the lede.
    lede: "Los datos no salen de la planta. Cada planta tiene su propio modelo, entrenado con sus datos, y no depende de la nube para funcionar.",
    alt: "Ordenador de ATLAXIA: un miniPC negro con disipador de aletas y el símbolo de ATLAXIA en la tapa.",
  },

  vision: {
    // Why now: facts from outside ATLAXIA, each with its source (checked on 2026-10-17).
    evidence: {
      title: "Por qué el agua, por qué ahora",
      sourceLabel: "Fuente",
      items: {
        perte: {
          figure: "60 %",
          statement:
            "de la población ya está dentro del alcance del PERTE que digitaliza el ciclo del agua.",
          source: "iAgua, 13 may 2026",
          href: "https://www.iagua.es/noticias/redaccion-iagua/perte-digitaliza-agua-6-cada-10-espanoles",
        },
        nis2: {
          figure: "NIS2",
          statement:
            "La directiva europea clasifica el agua potable y las aguas residuales como sectores de alta criticidad.",
          source: "Directiva (UE) 2022/2555, anexo I",
          href: "https://eur-lex.europa.eu/eli/dir/2022/2555/oj",
        },
        isac: {
          figure: "ES-ISAC Aguas",
          statement: "El sector ya comparte información de ciberseguridad con INCIBE.",
          source: "INCIBE, 11 jun 2026",
          href: "https://www.incibe.es/empresas/blog/quinta-comision-de-seguimiento-del-es-isac-aguas",
        },
      },
    },
    // Water case ("Dónde empezamos") and direction ("Hacia dónde vamos"), storyboard v3.
    // Not on the home today: only Storybook renders them.
    waterCase: {
      title: "Dónde empezamos",
      place: "Estación de bombeo de agua",
      illustration: "Ilustración",
      steps: {
        scada: "Así la ve el SCADA: cada señal contra un umbral fijo. Ninguna alarma.",
        drift: "La presión de impulsión empieza a bajar. Sigue dentro del umbral: ninguna alarma.",
        expected: "ATLAXIA la compara con lo esperado para cada momento. Ya está fuera.",
        related:
          "No está sola: caudal, energía por m³ y vibración de la bomba cambian a la vez. El nivel del depósito, no.",
        decision:
          "Antes de que salte ninguna alarma, el equipo sabe dónde mirar y programa la revisión de la bomba.",
      },
      signals: {
        level: "Nivel del depósito",
        pressure: "Presión de impulsión",
        flow: "Caudal",
        vibration: "Vibración de la bomba",
        energy: "Energía por m³",
      },
      status: {
        normal: "Normal",
        deviation: "Anomalía",
        stable: "Estable",
        up: "Sube",
        down: "Baja",
      },
      chart: {
        measured: "Medido",
        expected: "Esperado",
        threshold: "Umbral del SCADA",
        detection: "Fuera de lo esperado",
        projection: "Aquí saltaría la alarma",
        review: "Revisión programada",
        time: "Tiempo",
      },
      equipment: {
        tank: "Depósito",
        pump: "Bomba B-101",
        network: "A la red",
      },
      scadaTitle: "Vista del SCADA",
      relatedTitle: "Señales relacionadas",
    },
    direction: {
      title: "Hacia dónde vamos",
      statement: "Que cada aviso llegue con su porqué y con lo que se puede hacer.",
      invitation:
        "Buscamos plantas de agua con las que construirlo, empezando por una prueba acotada.",
      cta: "Solicitar una prueba acotada",
      card: {
        title: "Anomalía en la bomba B-101",
        where: "Dónde",
        whereValue: "Bomba B-101, impulsión",
        related: "Señales relacionadas",
        why: "Por qué",
        what: "Qué hacer",
      },
    },
    // Scroll scenes for "Hacia dónde vamos" (A) and where it starts and could grow (B).
    scenes: {
      where: {
        title: "Hacia dónde vamos",
        stagesLabel: "De la señal a la infraestructura",
        description:
          "Animación: la cámara se aleja de un sensor en una tubería. Aparece el proceso, con sus señales relacionadas; después, la planta completa en trazo discontinuo y, al final, varias instalaciones del ciclo del agua.",
        stages: {
          today: { word: "Hoy", detail: "Procesos y señales de una planta" },
          next: { word: "En construcción", detail: "La planta completa, en cuatro capas" },
          goal: {
            word: "Dirección",
            detail:
              "Infraestructuras del agua completas, de la captación a la depuración: ETAP, redes y EDAR.",
          },
        },
      },
      sectors: {
        title: "Empezamos por el agua",
        // The other sectors are a direction, not a presence: one line, no drawing.
        expansion: "Agroalimentación y metalurgia, como posible expansión.",
        items: {
          water: {
            name: "Agua",
            note: "Donde empezamos",
            description:
              "Animación: una red de agua se dibuja desde el depósito, el agua la recorre y los sensores de nivel, presión y caudal se relacionan.",
          },
        },
      },
    },
  },

  capabilities: {
    eyebrow: "Qué hacemos",
    title: "Vigilamos que la planta funcione como un todo",
    // Chapter cover: the title lights up word by word; one line states the problem and another
    // hands over to the five steps, which tell the story (no lead here, so nothing is told twice).
    intro: {
      emphasis: "como un todo",
      beats: [
        // The problem first (review of 2026-12-13). TODO(owner): approve this beat.
        {
          text: "Un SCADA vigila cada señal contra un umbral fijo. Muchos problemas empiezan dentro de los umbrales, en cómo cambian varias señales a la vez.",
          emphasis: "dentro de los umbrales",
        },
        {
          text: "Cinco pasos, de la primera medida al primer diagnóstico.",
          emphasis: "Cinco pasos",
        },
      ],
    },
    stepsLabel: "Qué hace ATLAXIA, paso a paso",
    steps: {
      observe: {
        title: "Observa",
        body: "El estado de la planta: medidas de sensores y estados de actuadores.",
        note: "Solo lee: nunca toca el control.",
      },
      system: {
        title: "Ve un sistema",
        body: "Las señales no cambian solas. Cuando la bomba arranca, sube el caudal de salida y baja el nivel del depósito. Una señal se entiende junto a las demás.",
      },
      normal: {
        title: "Aprende lo normal",
        body: "Aprende cómo se mueven juntas las señales con datos de funcionamiento normal de la propia planta, sin ejemplos de fallos. En cada instante comprueba si lo que ve encaja con lo esperado.",
      },
      mismatch: {
        title: "Detecta el desajuste",
        // The case of the pitch (pump 2), since 2026-12-14. TODO(owner): approve.
        body: "La presión de la bomba 2 sube y el caudal de la misma línea baja. Cada medida sigue dentro de sus límites y, por separado, parece normal. ATLAXIA las marca juntas como anomalía; un umbral fijo esperaría a que una de las dos lo cruzara.",
      },
      where: {
        title: "Señala dónde",
        body: "Un primer diagnóstico cuando algo se aparta de lo normal: qué señal y qué proceso, con un nivel de anomalía de 0 a 5 por sensor, por proceso y para la planta. También avisa cuando una señal cruza los límites del operador.",
        note: "La decisión sigue siendo suya.",
      },
    },
    // The plant journey (2026-12-14): the cover above, then one plant that the scroll builds and reads.
    // Texts from the INCYDE pitch. TODO(owner): approve them.
    journey: {
      problem: {
        title: "Una planta genera datos constantemente.",
        text: "Comprenderlos todos es otra historia.",
      },
      status: { today: "Hoy", developing: "En desarrollo" },
      description:
        "Animación: el plano de una planta de agua potable, con la huella de cada equipo, sus tuberías y sus instrumentos, se inclina hasta la vista isométrica y sus equipos se levantan sobre su huella. Después, los instrumentos se encienden y sus cables llevan las señales hasta el equipo de la planta; unas líneas relacionan las señales entre sí; junto a cada instrumento aparece lo esperado para su señal; y la presión y el caudal de la bomba 2 se salen de lo esperado, con la bomba marcada en rojo. Al final, lo que entrega ATLAXIA: panel, avisos y agente.",
      outputs: {
        label: "Lo que entrega ATLAXIA",
        illustration: "Ilustración con datos sintéticos, no una captura del producto.",
        panel: {
          title: "Panel",
          text: "Cada señal, junto a lo esperado para ella.",
          chartDescription:
            "Ilustración: una señal a lo largo del tiempo dentro de su banda de lo esperado; al final se sale de ella y queda marcada como anomalía.",
          legend: { observed: "Medido", expected: "Esperado" },
        },
        alerts: {
          title: "Avisos",
          text: "Qué señal, qué proceso y cuánto se aparta.",
          levelsLabel: "Nivel de anomalía, de 0 a 5",
          rows: [
            { label: "Presión, bomba 2", level: 4 },
            { label: "Bombeo", level: 3 },
            { label: "Planta", level: 2 },
          ],
        },
        agent: {
          title: "Agente",
          text: "Preguntar a la planta como a un compañero.",
          turns: [
            {
              who: "operator",
              name: "Operador",
              text: "¿Qué está ocurriendo en la línea de entrada?",
            },
            {
              who: "atlaxia",
              name: "ATLAXIA",
              text: "La presión de la bomba 2 ha aumentado mientras el caudal de esa misma línea ha disminuido. La causa todavía debe comprobarse.",
            },
          ],
        },
      },
    },
    inside: {
      label: "Por dentro",
      body: "Una red neuronal de grafos trata cada señal como un nodo y aprende qué señales se influyen entre sí. Que el modelo se entienda importa tanto como que acierte: cada aviso se explica con los equipos, procesos y señales de su planta.",
    },
  },

  // Four layers of the plant model, laid like tracing sheets over one plan (P&ID of a pumping station).
  building: {
    eyebrow: "Qué estamos construyendo",
    title: "Un modelo de la planta en cuatro capas",
    // TODO(owner): approve. Chapter cover; names the model as the multi-layer ontology, in plain words.
    intro: {
      emphasis: "cuatro capas",
      beats: [
        {
          text: "Técnicamente, una ontología multicapa: qué hay en la planta y cómo se relaciona cada parte con las demás, escrita para que la entiendan igual el modelo y las personas.",
          emphasis: "ontología multicapa",
        },
        {
          text: "Tres capas describen la planta; la cuarta la aprende el modelo.",
          emphasis: "la cuarta la aprende el modelo",
        },
      ],
    },
    layers: {
      physical: {
        name: "Física",
        body: "Lo que hay en la planta: cada equipo, los sensores que lo miden y la señal de cada uno.",
      },
      network: {
        name: "Red OT",
        body: "Las señales de esos sensores viajan por la red de la planta hasta los controladores y el SCADA. Esa red se puede escuchar sin intervenir en ella.",
      },
      functional: {
        name: "Funcional",
        body: "El proceso como un grafo dirigido: cada etapa del tratamiento es un nodo y cada flujo, una arista hacia la etapa que alimenta. Sobre esa estructura las señales se agrupan por proceso, y las relaciones que aprende el modelo se contrastan con lo que ya sabe la ingeniería.",
      },
      influence: {
        name: "Influencias",
        body: "La que aprende el modelo sobre las otras tres: cómo se comporta la planta cuando funciona bien. Encuentra qué señales se mueven juntas, cuál influye en cuál y con qué fuerza, y con eso sabe qué es coherente en cada momento. Una relación aprendida es una pista, no una causa probada.",
      },
    },
    // The 3D scene (PlantLayers3D): what it draws, in words, and the name of the zone it writes itself.
    scene: {
      description:
        "Animación en 3D: la planta de agua potable y, sobre ella, tres láminas que se separan una tras otra. Red OT: los instrumentos cableados a los controladores y la red; PLC/RTU y ATLAXIA, que están en la planta, y SCADA y el historizador, en la sala de control. Funcional: el recorrido del agua de la entrada a la salida como un grafo dirigido. Influencias: las relaciones que ha aprendido el modelo entre los instrumentos, más gruesas cuanto más fuertes.",
      controlRoom: "Sala de control",
    },
  },

  // How ATLAXIA comes into a plant. The method has no name of its own; no dates or durations.
  // TODO(owner): approve.
  integration: {
    eyebrow: "Integración",
    title: "Cómo llega ATLAXIA a una planta",
    intro: {
      emphasis: "a una planta",
      beats: [
        {
          text: "Primero se conecta a lo que ya tiene; después aprende de ello, con quienes operan la planta.",
        },
      ],
    },
    // Review of 2026-12-14: says what is done (a scheduled retraining), not that it gets better.
    loop: "Se reentrena cada semana",
    // The scroll scene: the configurator (Atlaxia Ontology, the owner's name for
    // Atlaxia/jsonFormatter, 2026-11-30), the OT network, the tuning and the weeks.
    scene: {
      label:
        "Ilustración del método: el inventario de la planta en Atlaxia Ontology, la conexión a su red OT, el ajuste del modelo con los operadores y el reentreno semanal.",
      ontology: {
        app: "Atlaxia Ontology",
        import: "Importar",
        download: "Descargar",
        docs: "Documentación",
        checklist: "Checklist",
        crumbs: ["Encuesta", "Estación de bombeo", "Bombeo"],
        newSensor: "Sensor 4",
        sensors: "Sensores",
        add: "+ Agregar Sensor",
        config: "Configuración del Sensor",
        identification: "Identificación",
        measurement: "Medición",
        range: "Rango operativo",
        tag: "Tag del sensor",
        alias: "Alias del sensor",
        unit: "Unidad de medida",
        kind: "Tipo de variable",
        kindValue: "Continua",
        role: "Rol del instrumento",
        roleValue: "Sensor",
        min: "Valor mínimo",
        max: "Valor máximo",
        back: "Atrás",
        save: "Guardar y Volver",
        created: "Sensor creado",
        downloaded: "Archivo JSON descargado",
        rows: [
          { tag: "LT-101", alias: "Nivel del depósito" },
          { tag: "P-101", alias: "Bomba de impulsión" },
          { tag: "FT-102", alias: "Caudal de salida" },
        ],
        typed: { tag: "PT-102", alias: "Presión de impulsión", unit: "bar", min: "0", max: "10" },
        help: {
          process: {
            title: "Datos del Proceso",
            items: [
              { term: "Nombre:", text: "el que usan en planta" },
              { term: "Descripción:", text: "función del proceso en una frase" },
              { term: "Sensores:", text: "variables de esta etapa" },
            ],
            tip: "Recorra los procesos siguiendo el flujo del agua.",
          },
          sensor: {
            title: "Datos del Sensor",
            items: [
              { term: "Tag SCADA:", text: "cópielo exacto de pantalla" },
              { term: "Unidad:", text: "contexto del dato" },
              { term: "Rango operativo:", text: "valores normales" },
            ],
            tip: "Pregunte también por actuadores y consignas, no solo sensores.",
          },
        },
      },
      network: {
        file: "plant_survey.json",
        field: "Sensores y actuadores",
        controllers: "Controladores",
        network: "Red OT",
        scada: "SCADA",
        computer: "Ordenador ATLAXIA",
        inPlant: "En la planta",
        permission: "Permisos de su responsable de OT",
        listen: "Lee sin intervenir",
      },
      training: {
        signal: "PT-102, presión de impulsión",
        normal: "Tramo de funcionamiento normal",
        observed: "Lo observado",
        expected: "Lo esperado",
        review: "Revisado con los operadores",
        normalLabel: "Normal",
        anomalyLabel: "Anomalía",
        history: "Histórico etiquetado",
        historyNote: "Con él medimos cuánto acierta",
      },
      weekly: {
        week: "Semana",
        window: "Ventana programada",
        retrain: "Reentreno con el funcionamiento reciente",
        reviewed: "Revisado con los operadores",
      },
    },
    steps: {
      arrive: {
        label: "Llegamos a la planta",
        description:
          "Partimos de su inventario: procesos, señales, el papel de cada una como sensor o actuador, y su tipo.",
      },
      connect: {
        guarantee: {
          title: "Solo lectura",
          text: "No interviene en el control ni sustituye sus sistemas de supervisión.",
        },
        label: "Nos conectamos a su red OT",
        description: "Con los permisos que acuerda su responsable de OT.",
      },
      adapt: {
        guarantee: {
          title: "Aprende de su planta",
          text: "Se entrena con su histórico de funcionamiento normal. No necesita ejemplos de fallos.",
        },
        label: "Ajustamos el modelo con los operadores",
        description:
          "Lo entrenamos con un tramo de funcionamiento normal y lo pulimos con ellos. De esta fase sale un histórico etiquetado de su planta, con el que medimos cuánto acierta.",
      },
      run: {
        guarantee: {
          title: "Sus datos se quedan en la planta",
          text: "Funciona en un ordenador instalado allí. Un sistema por planta, sin nube en operación.",
        },
        label: "En marcha",
        description:
          "Cada semana, en una ventana programada, el modelo se reentrena con el funcionamiento reciente, revisado con los operadores.",
      },
    },
    // The way in, after the four steps: the brief's answer to "how much time does it save?"
    // is a measurement, not a figure. The photo is decorative (Unsplash, Ivan Bandura).
    cta: {
      title: "¿Cuánto tiempo ahorra en su planta?",
      body: "Lo medimos allí, con métricas pactadas antes de empezar.",
      trial: "Solicitar una prueba acotada",
      demo: "Ver la demo",
    },
    // How it connects and what each standard asks of ATLAXIA (owner, 2026-11-30). Source:
    // Atlaxia/docs/compliance (informe regulatorio, 27 oct 2026, and hoja de ruta). Only the
    // CRA binds ATLAXIA; NIS2 binds the operator, ENS only a public client's tender, and
    // IEC 62443 and ISO/IEC 27001 are voluntary. Keeps the vetoes (DEC-022, DEC-142 V1) and the
    // report's list: no "cumple", "alineado", "certificado", "ciberseguridad por diseño" or
    // "Zero Trust". Since DEC-108 the product no longer listens to the network, so no "escucha".
    // TODO(owner): approve.
    security: {
      strip: "Marco normativo",
      eyebrow: "Seguridad y normativa",
      title: "Cómo entra en su red OT",
      principles: [
        {
          title: "Con los permisos que usted decide",
          text: "Nada se conecta a su red sin que lo acuerde su responsable de OT: usted decide qué datos se leen y desde dónde.",
        },
        {
          title: "Sin nube en operación",
          text: "Funciona en un ordenador dentro de la planta. Internet solo se usa para instalarlo y para la asistencia remota.",
        },
        {
          title: "Se retira sin parar nada",
          text: "Si algo no va bien, se desconecta y la planta sigue funcionando igual: el control nunca ha dependido de ATLAXIA.",
        },
      ],
      standardsLabel: "Qué pide cada norma",
      // What the closed box offers and the open one offers back (review of 2026-12-13). TODO(owner): approve.
      standardsToggle: { closed: "Ver detalle", open: "Ocultar detalle" },
      standards: [
        {
          name: "CRA",
          scope: "Nos obliga",
          text: "Como fabricante: desarrollo seguro, gestión de vulnerabilidades y marcado CE antes de diciembre de 2027.",
        },
        {
          name: "NIS2",
          scope: "Obliga a su entidad",
          text: "Si su entidad está dentro de NIS2, debe revisar a sus proveedores, también cómo desarrollan su software. Le damos lo que necesite.",
        },
        {
          name: "ENS",
          scope: "Si su entidad es pública",
          text: "Se exige en el pliego, y la categoría la fija usted.",
        },
        {
          name: "IEC 62443",
          scope: "Voluntaria",
          text: "La referencia de seguridad en sistemas industriales, para el desarrollo del producto y sus componentes.",
        },
        {
          name: "ISO/IEC 27001",
          scope: "Voluntaria",
          text: "Certifica cómo gestiona la seguridad una organización. La abordaremos cuando la pida un cliente.",
        },
      ],
      note: "Ya hemos hecho una primera autoevaluación del producto frente al CRA, el ENS, ISO/IEC 27001 e IEC 62443. Todavía no tenemos ninguna certificación.",
    },
  },

  about: {
    eyebrow: "Quiénes somos",
    // Chapter cover, as in "Qué hacemos": the title, then one line. Approved on 2026-10-19.
    title: "De la investigación a la planta",
    intro: {
      emphasis: "a la planta",
      beats: [
        {
          text: "Un equipo formado en proyectos de investigación de la UCAM y una tecnología ya probada en instalaciones reales de agua.",
          emphasis: "ya probada en instalaciones reales de agua",
        },
      ],
    },
    // Three chapters (Forgis pattern); each paragraph opens with the sentence that sums it up.
    // Facts added on 2026-10-18 and approved on 2026-10-19 (name of TRUEDATA, three facilities,
    // the plant without Internet, from protecting data to understanding the plant). Source:
    // the owner's business repo, vigente/10_Origen_y_equipo.md.
    // Three milestones before the chapters (review of 2026-12-13), from facts already approved:
    // the chapters' records and Integración (metrics agreed before starting).
    timeline: {
      label: "Trayectoria",
      currentLabel: "Ahora",
      items: {
        truedata: {
          label: "Origen",
          title: "TRUEDATA",
          text: "Compra pública precomercial de INCIBE. Probado en tres instalaciones de agua.",
        },
        atlaxia: {
          label: "Fase actual",
          title: "ATLAXIA",
          text: "Comercialización: un ordenador en cada planta, y los datos no salen de ella.",
        },
        next: {
          label: "Siguiente",
          title: "Pruebas acotadas",
          text: "Con plantas de agua y con métricas pactadas antes de empezar.",
        },
      },
    },
    chaptersLabel: "Capítulos",
    chapters: {
      origin: {
        label: "Origen",
        title: "Un equipo que viene de la investigación",
        paragraphs: [
          {
            lead: "Nacimos en la universidad.",
            text: "El equipo de ATLAXIA se formó en la UCAM, colaborando en diversos proyectos de investigación. De esos proyectos sale la base técnica de la empresa.",
          },
          {
            lead: "Una spin-off de la UCAM.",
            text: "ATLAXIA es un proyecto basado en una spin-off de la universidad. La investigación es el punto de partida; la planta, el sitio donde tiene que funcionar.",
          },
        ],
        record: ["UCAM", "Spin-off universitaria"],
      },
      truedata: {
        label: "TRUEDATA",
        title: "Probado en el agua antes de ser empresa",
        paragraphs: [
          {
            lead: "La tecnología nace de TRUEDATA.",
            text: "«Trazabilidad segura y fiable de datos de infraestructuras hidrológicas»: un proyecto de la compra pública precomercial de INCIBE, la fórmula con la que la Administración contrata el desarrollo de soluciones que todavía no existen en el mercado.",
          },
          {
            lead: "Se probó en tres instalaciones reales.",
            text: "Una potabilizadora, una depuradora y una planta industrial con agua de proceso, con sus datos y sus condiciones de operación. Una de ellas no tenía Internet ni acceso remoto: todo tenía que funcionar en local, sin tocar lo instalado.",
          },
        ],
        record: ["INCIBE", "Compra pública precomercial", "Tres instalaciones de agua"],
      },
      company: {
        label: "ATLAXIA",
        title: "Del proyecto al producto",
        paragraphs: [
          {
            lead: "De proteger el dato a entender la planta.",
            text: "TRUEDATA nació para proteger el dato, con la ciberseguridad de la red de control como eje. Al construir la plataforma vimos un alcance mayor: el modelo de equipos, conexiones y procesos permitía entender la planta entera, no solo su red.",
          },
          {
            lead: "ATLAXIA es su fase de comercialización.",
            text: "Lo que funcionó en TRUEDATA se convierte en un producto: se instala en un ordenador en cada planta, aprende de sus propios datos y trabaja junto a los sistemas que ya tiene. Los datos no salen de la planta.",
          },
          {
            lead: "Lo construimos con quien opera las plantas.",
            text: "Cada integración se ajusta con sus operadores. Buscamos plantas de agua con las que construirlo, empezando por una prueba acotada.",
          },
        ],
        record: ["Fase actual", "Comercialización", "Pruebas acotadas abiertas a plantas de agua"],
      },
    },
  },

  // Own section after Quiénes somos: the three founders side by side; one opens to its sheet.
  // Perfil and En ATLAXIA approved on 2026-10-19. Source: owner's business repo,
  // vigente/10_Origen_y_equipo.md, and the owner's corrections.
  team: {
    eyebrow: "Equipo",
    title: "Equipo fundador",
    lead: {
      lead: "Investigación, inteligencia artificial y producto.",
      text: "Tres perfiles que cubren el camino entero: de la idea al modelo y del modelo a la planta.",
    },
    fields: {
      profile: "Perfil",
      atlaxia: "En ATLAXIA",
      // {name} is replaced with the person's full name
      linkedin: "LinkedIn de {name}",
    },
    members: {
      ceo: {
        name: "Juan Miguel Navarro Ruiz",
        role: "CEO",
        profile: "Catedrático de Telecomunicación.",
        atlaxia:
          "Impulsó la spin-off y le dio vida. Mantiene su vinculación académica con la UCAM.",
      },
      cto: {
        name: "David Palazón Palau",
        role: "CTO y desarrollo de IA",
        profile: "Doctorando en Telecomunicación en la UCAM.",
        atlaxia: "Diseña la arquitectura del sistema e investiga en su base técnica.",
      },
      cmo: {
        name: "Jorge Arcas Verdejo",
        role: "CMO y desarrollo full-stack",
        profile: "Estudiante de Ingeniería Informática.",
        atlaxia:
          "Desarrolla la plataforma y lleva el marketing, la estrategia comercial y los contactos.",
      },
    },
  },

  contact: {
    title: "Hablemos",
    lead: "Tanto si opera una planta como si investiga, colabora con la industria o quiere ver el producto en marcha.",
    primaryCta: "Solicitar una prueba acotada",
    intentsLabel: "O escríbanos sobre",
    intents: {
      collaboration: "Colaboración",
      research: "Investigación o universidad",
      partnership: "Alianzas",
      investment: "Inversión",
      other: "Otra consulta",
    },
    emailLabel: "Correo",
  },

  // Temporary copy for the base scaffold. Removed as real sections land.
  scaffold: {
    pending: "Pendiente",
    sectionNote: "Sección pendiente de construir.",
  },

  footer: {
    legalNotice: "Aviso legal",
    privacy: "Privacidad",
    legalPending: "Datos legales pendientes de completar.",
    tagline: "Inteligencia industrial para infraestructuras críticas.",
  },

  notFound: {
    title: "Página no encontrada",
    body: "La dirección no existe o ha cambiado.",
    backHome: "Volver al inicio",
  },
};
