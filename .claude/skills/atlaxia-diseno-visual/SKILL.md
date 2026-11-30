---
name: atlaxia-diseno-visual
description: "Ciclo de diseño visual de la web corporativa de Atlaxia (secciones, figuras técnicas, navegación, contacto y sus componentes): brief, referencias con un propósito concreto, alternativas solo si hay duda real, construcción con los tokens y componentes existentes, capturas reales en varios anchos, evaluación por un crítico sin contexto, tres rondas de corrección y aceptación con npm run check. Úsala cuando pidan mejorar, pulir o auditar el aspecto visual, la composición, la jerarquía, el espaciado, la tipografía o la claridad de una pantalla (diseño visual, rediseño, maquetación, estética, referencias, capturas). No decide textos ni hechos de negocio, ni cambia la identidad."
---

# Atlaxia · Diseño visual

Un cambio visual se juzga viéndolo, no leyéndolo. Esta skill obliga a mirar la pantalla real en varios anchos, a que la mire también alguien sin contexto y a corregir lo que salga, con un presupuesto fijo. Rigen `AGENTS.md`, `CLAUDE.md` y las decisiones de `docs/DECISIONES.md`; si esta skill choca con ellos, mandan ellos.

## Para quién se diseña

La web vende a operadores de infraestructuras críticas, empezando por el agua: directores técnicos, de operaciones y de ciberseguridad. Son lectores expertos y escépticos. Han visto muchas promesas de «IA» y desconfían del efectismo. Lo que les convence es entender qué hace el sistema, ver que funciona sobre datos reales y saber dónde vive (junto a su SCADA, en sus equipos).

De ahí sale el criterio visual de toda la skill:

- **Confianza por evidencia, no por adorno.** Cada afirmación lleva su prueba visual (`AGENTS.md` §23): una interfaz, una gráfica, un plano. Si la prueba no existe, se marca con `PendingTag` o se quita la afirmación; nunca se simula.
- **Rigor visible.** Alineaciones exactas, una rejilla que se nota, etiquetas y unidades donde hay datos, colores con significado fijo. Un error de precisión en una web que vende precisión resta más que en cualquier otra.
- **Calma.** Nada de alarmismo: ni candados, ni capuchas, ni pantallas rojas parpadeando, ni código cayendo. El rojo significa desviación y nada más (§1). La seguridad se transmite con orden y control, no con miedo.
- **Sin efectismo.** La lista de `AGENTS.md` §12 (orbes, degradados sin función, 3D, stock, cristal) no es negociable. Si una frase o un visual podría estar en la web de cualquier startup de IA cambiando el logo, no sirve.
- **Coherencia con lo que se afirma.** La iconografía y las figuras siguen al copy confirmado en `docs/CONTENIDO.md`. Un visual que sugiera una categoría de producto que el copy no afirma (por ejemplo, un sistema de detección de intrusiones en red) es un defecto, aunque sea bonito.

## 0. Cuándo y con qué intensidad

| Encargo | Fases |
|---|---|
| Ajuste trivial (un margen, un token, un tamaño) | 4, 5 (un ancho basta si el cambio no depende del ancho) y 8 |
| Mejora o corrección de una sección, una figura o el contacto | Todas salvo la 3, que solo entra si hay duda real de composición |
| Auditoría visual sin cambios | 1, 2, 5 y 6; el informe sustituye a la 7 y la 8 |
| Rediseño pedido de forma expresa | Todas, y la 3 siempre |

## 1. Límites

- **Identidad:** se conservan los tokens de `src/styles/tokens.css` (dos niveles: `--palette-*` crudos y tokens semánticos, los únicos que leen los componentes), las tipografías Overused Grotesk y JetBrains Mono, las esquinas rectas con el chaflán de `src/styles/chamfer.module.css` en botones y controles, el logo y la superficie oscura `[data-surface="dark"]`. Cambiarlos exige que lo pidan Jorge, que lleva el frontend, o David.
- **Significado fijo del color** (`docs/DECISIONES.md`, «Significado fijo de colores en diagramas» e «Invariante de color»): observado en tinta, esperado y relación en cobalto, desviación en rojo. El relleno saturado con texto blanco significa criticidad ISA-18.2 y nada más; categorías, sectores y capacidades van en pizarra neutra y se distinguen por icono. El cobalto no es un color decorativo.
- **Sin dependencias nuevas** salvo necesidad técnica justificada y aprobada. Primero, lo que ya hay: CSS Modules con variables, `cx()`, las primitivas y layouts de `src/components/`, lucide-react, Lenis, Lottie e IntersectionObserver. Motion se añade solo cuando un componente lo necesite de verdad (`docs/DECISIONES.md`, Stack).
- **Textos y hechos del negocio:** los fija `docs/CONTENIDO.md` y los confirma el propietario. Un cambio visual no reescribe copy ni inventa datos, cifras, clientes, logos de terceros ni capturas; usa lo que hay y marca lo que falta.
- **Fuera de alcance de una revisión estética:** la lógica de contacto (`src/lib/mailto.ts`), la i18n (`src/i18n/`), la coreografía de las escenas (cues y longitudes) salvo que el encargo la pida, y cualquier despliegue. Si un defecto visual pide tocarlos, se anota y no se toca.
- **Contacto:** nunca se envía nada durante las pruebas. Los estados de error o de éxito se ven en Storybook o forzados en local sin commitear, y se anotan como **simulados**.

## 2. Cinco cosas distintas

No se mezclan en el informe ni se prueban unas con otras.

| Dimensión | Pregunta | Evidencia válida | Herramienta |
|---|---|---|---|
| Calidad visual | ¿Jerarquía, ritmo, alineación, contraste de pesos y coherencia con la identidad? | Capturas con defectos concretos señalados (dónde, qué, por qué) | Esta skill y el crítico sin contexto |
| Usabilidad | ¿Se entiende qué hacer y se hace sin esfuerzo? | Recorrido en el navegador integrado; objetivos táctiles medidos | Esta skill y `scripts/qa/responsive-audit.mjs` |
| Accesibilidad | ¿Cumple WCAG 2.2 AA? | Contraste medido, teclado, foco, idioma, ARIA, movimiento reducido | Addon a11y de Storybook, navegador integrado y `AGENTS.md` §20 |
| Funcionamiento | ¿Hace lo que debe sin errores? | Consola limpia, typecheck, lint, tests y build | `npm run check` |
| Rendimiento | ¿Carga y anima sin coste excesivo? | Medidas del navegador (peso de recursos, tiempos), no impresiones | Navegador integrado y `AGENTS.md` §19 |

**Sin números de gusto.** No se usan puntuaciones subjetivas («8/10») ni porcentajes de parecido con una referencia como prueba de nada. Lo que se mide (contraste, píxeles, kilobytes) se apunta como **medido**; lo demás es un juicio, se escribe como defecto concreto y se etiqueta **a ojo**.

## 3. Carpeta de la ronda

Todo lo temporal va a `.claude/state/diseno/<aaaa-mm-dd>-<tema>/` dentro del worktree (`.claude/` está ignorado por git, salvo esta skill):

- `BRIEF.md`: fase 1.
- `REFERENCIAS.md`: fase 2.
- `r01/`, `r02/`, `r03/`: capturas de cada ronda.
- `RONDAS.md`: una entrada por ronda con el foco, los cambios, los defectos abiertos y quién los vio (tú o el crítico).

Al aceptar, lo que importa pasa al PR o a `docs/` (fase 8); la carpeta se puede borrar.

## 4. Fases

### Fase 1 · Brief

Cinco puntos, una línea cada uno, en `BRIEF.md`:

- **Objetivo:** qué debe conseguir la pantalla.
- **Lector:** cuál de los tres perfiles (técnico, operaciones, ciberseguridad) y qué pregunta trae; si no está decidido, se dice.
- **Jerarquía:** qué se ve primero, segundo y tercero.
- **Restricciones:** §1 más las del encargo.
- **Criterios de aceptación** verificables («la desviación es el único elemento rojo de la figura a 390 px»; no «se ve más profesional»).

Antes, lee lo que ya se sabe: la sección de `AGENTS.md` que corresponda, `docs/DECISIONES.md` (la sección del componente), `docs/QA-RESPONSIVE.md` y `docs/REFERENCIAS.md`. Un defecto ya registrado se cita por su ID (R1, R2…), no se redescubre.

### Fase 2 · Referencias

Entre tres y cinco, cada una elegida por **una contribución concreta** («cómo presenta un sistema con una figura sticky que cambia por pasos»), no por gusto general. Empieza por las de `AGENTS.md` §13 y `docs/REFERENCIAS.md`, que ya dicen qué se rescata de cada una; añade otras solo si el encargo trae un patrón que no cubren.

- **Fuentes:** si la sesión tiene MCP de referencias de diseño (por ejemplo Inspo o Awwwards; búscalos con ToolSearch), úsalos con consultas del tipo de producto y del patrón en inglés («industrial monitoring software», «critical infrastructure», «technical diagram scroll story»). Si no están, dilo en una línea y usa el navegador integrado sobre sitios públicos. El método no depende de ellos.
- **Buen territorio:** software industrial, instrumentación, aviónica, energía, documentación técnica y herramientas de ingeniería. **Mal territorio:** landings genéricas de IA o de ciberseguridad de consumo; sirven, como mucho, de contraejemplo.
- **Qué se les envía:** consultas genéricas de tipo y patrón. Nunca datos de clientes o pilotos, hechos del negocio que no sean públicos ni contenido del repositorio.
- **Qué se extrae:** principios (proporción, ritmo, cómo guía la vista, cómo resuelve el estado X), escritos en `REFERENCIAS.md` de la ronda con el enlace, la contribución y el principio. No se copian maquetas, textos, imágenes ni código.

### Fase 3 · Exploración

Solo si hay incertidumbre real sobre la composición (dos jerarquías defendibles, un patrón nuevo). Entonces, dos o tres alternativas que difieran en algo que se pueda nombrar («figura a la izquierda y pasos a la derecha» frente a «figura fija con pasos superpuestos»), no en matices. Se construyen como historias de Storybook (`npm run storybook`) o detrás de una prop temporal en local; se capturan con la fase 5, y eligen Jorge o David viendo las capturas lado a lado. Las que pierden no se commitean.

### Fase 4 · Construcción

Con los tokens, los componentes y las convenciones del repositorio: CSS Modules y variables CSS, solo tokens semánticos en los componentes, `cx()` para componer clases, contenido en `src/content/` y no en el JSX, y el orden de CDD de `AGENTS.md` §14. Un valor en duro que repite un token se sustituye por el token. Todo componente reutilizable contempla móvil, tablet y escritorio desde el principio (`AGENTS.md` §21) y la versión sin JavaScript (`scripting: none`). Tocar un componente reutilizable implica actualizar su test y, si cambia de comportamiento, su story.

Antes de dar forma, lee `references/oficio.md` (lectura, estados, señales de plantilla y de acabado, pulido de la interacción). Si el cambio crea o toca una animación, decide con `references/movimiento.md`, en su orden: frecuencia y propósito antes que curva y duración.

### Fase 5 · Inspección

Dos vías, y las dos cuentan:

1. **Capturas en archivo, reproducibles**, para el crítico y para comparar rondas, con `scripts/qa/responsive-audit.mjs` sobre el export estático (el método está en `docs/QA-RESPONSIVE.md` §1 y §5):

   ```bash
   npm run build && npx serve out -l 4173
   npm i --no-save playwright-core
   SHOTS=1 REDUCED=1 ONLY=390x844,768x1024,1440x900 PATHS=/ OUT=.claude/state/diseno/<carpeta>/r01/ node scripts/qa/responsive-audit.mjs
   ```

   El script, además de capturar, informa de desbordes, texto recortado, texto por debajo de 11 px, objetivos táctiles por debajo de 24 px y errores de consola o de red: esos hallazgos son **medidos**. **Para el crítico, las capturas se hacen con `REDUCED=1`:** sin él, las escenas ligadas al desplazamiento salen a medias y parecen cortes o vacíos que no existen. El movimiento real se revisa en el navegador integrado. No corras `next build` con `next dev` activo en el mismo worktree: comparten `.next` y rompe el CSS.
2. **Navegador integrado**, para lo que una captura fija no enseña: hover, foco con teclado, el selector ES/EN, la navegación por secciones, el desplazamiento con inercia y las escenas. Antes, `tabs_context`: con el panel oculto el desplazamiento y las secciones diferidas no avanzan, y entonces se dice.

Anchos mínimos: 390x844, 768x1024 y 1440x900. Añade 844x390 si hay escenas fijadas al desplazamiento (es donde se rompen) y 320x568 si el cambio aprieta el ancho. Comprueba también `/en/`: los textos ingleses son más largos. Estados: los que toque el encargo (paso de una escena, menú abierto, campo con foco, superficie oscura).

### Fase 6 · Evaluación

1. **Tu lectura:** contrasta las capturas con los criterios del brief, con los principios de las referencias, con «Para quién se diseña» y con las señales de `references/oficio.md`; si hay movimiento, revísalo con `references/movimiento.md` §3. Cada defecto, con **dónde** (captura, ancho y elemento), **qué** se ve, **por qué** falla (criterio o principio) y **prioridad** (Alta: rompe un criterio de aceptación, la jerarquía o el significado del color; Media: resta claridad o credibilidad; Baja: pulido).
2. **Crítico sin contexto**, en las rondas 1 y última. Lanza un subagente nuevo con la herramienta Agent (`general-purpose`, modelo `sonnet`). Pásale solo:
   - las rutas de **20 capturas como mucho**, en una lista en un archivo de la carpeta de la ronda: las de 390 px que cubren lo que cambia, sus equivalentes a 1440 px y los estados que toque. Cada imagen cuesta contexto; más de veinte encarece sin mejorar el juicio;
   - el `BRIEF.md` y los principios de `REFERENCIAS.md`;
   - el encargo: «Eres un crítico de diseño visual que no ha visto cómo se hizo esto. La web se dirige a directores técnicos, de operaciones y de ciberseguridad de infraestructuras críticas, que desconfían del efectismo. Lee las imágenes con Read. Devuelve como mucho diez defectos concretos ordenados por prioridad, cada uno con captura, ancho, elemento, qué se ve y qué criterio incumple, y lo que funciona en tres líneas. Señala también lo que restaría credibilidad ante ese lector. Sin puntuaciones ni porcentajes. No edites ni crees archivos: solo lees».

   No le digas quién lo construyó, qué se cambió ni qué opinas tú. Su informe es una **hipótesis**: contrasta cada defecto con la captura antes de aceptarlo y apunta en `RONDAS.md` los que descartas y por qué. Una medida suya a ojo (píxeles, tamaños) cede ante una medida del DOM: mide con `javascript_tool` antes de aceptarla.
3. Une las dos listas y quita los duplicados. Lo que es de copy o de hechos del negocio se anota para el propietario, no entra en la lista de esta skill.

### Fase 7 · Iteración

Cada ronda corrige **los tres defectos de mayor prioridad**, vuelve a capturar (`r02/`, `r03/`) y comprueba que esos tres se resolvieron sin abrir otros. Presupuesto inicial: **tres rondas**. Se para antes si no quedan defectos de prioridad Alta; si se agotan las tres con defectos Altos abiertos, se para igual y se informa: ampliar el presupuesto lo decide quien hizo el encargo. Cada ronda deja su entrada en `RONDAS.md`.

### Fase 8 · Aceptación

1. `npm run check` en verde (typecheck, lint, tests y build).
2. Si el cambio toca color, foco, teclado, movimiento o el contacto: addon a11y de Storybook sobre las stories afectadas, recorrido con Tab en el navegador integrado y contraste medido de lo nuevo (4,5:1 texto, 3:1 texto grande y componentes).
3. `responsive-audit.mjs` sin `ONLY` si el cambio afecta a la maquetación: desborde 0 en todos los viewports y ningún hallazgo alto nuevo (criterio de `docs/QA-RESPONSIVE.md` §5).
4. El resultado va al PR: los criterios del brief uno a uno (cumplido, no cumplido o no verificable), los defectos abiertos, las capturas mostradas y las limitaciones (estados simulados, panel oculto, anchos no revisados). Si se tomó una decisión de diseño duradera, se anota en `docs/DECISIONES.md`. Las capturas no se versionan.

## 5. Lo que esta skill no hace

- No autoriza commits a `main`, merge, push ni despliegues: el repositorio y el frontend son de Jorge, y la integración necesita su conformidad.
- No decide un rediseño ni cambia la identidad: lo piden Jorge o David.
- No escribe ni corrige copy de negocio: lo fija `docs/CONTENIDO.md`.
- No sustituye la verificación ni la revisión de accesibilidad: las llama.
- No instala skills, hooks ni MCP de terceros en el repositorio.

## Procedencia

Adaptada de la skill de diseño visual previa de David, escrita para otro proyecto. Se conservan el método (brief, referencias con propósito, rondas con presupuesto, crítico sin contexto, separar lo medido de lo juzgado) y se sustituyen marca, sector, herramientas y criterios por los de esta web.

Aquella skill tomaba ideas, sin copiar texto, de dos skills MIT leídas el 14 nov 2026, y esta las hereda:

- **Leonxlnx/taste-skill** 2.5.1, MIT: comprobar cada vista en varios anchos, una puerta de hasta tres rondas y veredictos por regla sin puntuación. No se adopta el reparto aleatorio de paleta, fuentes y héroe (Atlaxia tiene identidad propia), su hook, sus scripts ni su lista de estilo.
- **Leonxlnx/cook**, MIT: un brief con criterios antes de construir, el registro de rondas, críticos sin contexto que solo reciben imágenes y criterios, y separar lo medido de lo juzgado a ojo. No se adoptan las puntuaciones de 0 a 100, el mínimo de horas, el commit por ronda ni el renderizador propio.

Las dos referencias llevan su propia procedencia.
