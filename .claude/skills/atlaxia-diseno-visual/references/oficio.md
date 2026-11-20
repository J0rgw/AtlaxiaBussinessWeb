# Oficio visual: el suelo mínimo

Lista de comprobación para las fases 4 (construir) y 6 (evaluar) de `atlaxia-diseno-visual`. Cada punto es una **señal** que se mira en las capturas o en el código; no es una puntuación. Si una señal choca con la identidad de la web o con una decisión vigente (`docs/DECISIONES.md`, `src/styles/tokens.css`), manda la identidad y la señal se anota como deliberada.

## 1. Lectura

- Contraste de 4,5:1 en texto normal y 3:1 en texto grande y en los componentes de interfaz; se mide, no se estima. Los tokens ya están ajustados (`docs/DECISIONES.md`, «Ajustes de contraste respecto al legacy»): `--color-text-muted` para texto secundario pequeño, `--color-accent-text` para texto en cobalto, `--color-border-strong` para bordes de controles. El cobalto base solo sirve para trazos y texto grande.
- En la superficie oscura (`[data-surface="dark"]`) se usan sus tokens redefinidos, no los de papel; un gris pensado para papel sobre noche se ve sucio o desaparece.
- Líneas de texto corrido de 65 a 75 caracteres; un párrafo que cruza la pantalla a 1440 px se acota.
- Las etiquetas en mono mayúscula (`--text-label`, 11 px) son el suelo: nada de texto por debajo de 11 px, que el script de QA marca como hallazgo.
- En las figuras técnicas, cada número lleva su unidad y cada eje o serie su etiqueta. Un lector técnico lee una gráfica sin etiquetas como una gráfica inventada.

## 2. Estados que toda interacción necesita

Reposo, hover, foco visible, pulsado, deshabilitado, cargando, error y vacío. En esta web importan sobre todo en los botones con chaflán, la navegación por secciones, el selector ES/EN, el selector de intención del contacto y los enlaces. El foco usa `--color-focus` y no puede quedar tapado por la navegación fija (defecto R4 de `docs/QA-RESPONSIVE.md`). Un control deshabilitado debe seguir leyéndose como control. Los estados de error y de éxito del contacto se ven simulados, nunca enviando.

## 3. Estructura: señales de plantilla

- Rejilla de tarjetas idénticas (icono, título y texto) repetida sin jerarquía ni evidencia.
- Tarjetas dentro de tarjetas.
- La plantilla de «cifra grande con etiqueta» como sustituto de un argumento, y peor aún si la cifra no está confirmada en `docs/CONTENIDO.md`.
- Logos de clientes, partners o premios sin confirmar que pueden mostrarse (`AGENTS.md` §23).
- Un modal que interrumpe sin que la tarea lo pida.
- Vacío dentro de un bloque en vez de entre bloques.

La web usa etiquetas mono en mayúscula y numeración de pasos (01 Monitorizar, 02 Entender…) como parte de su lenguaje técnico. En una mejora se respetan; en un rediseño se justifican o se quitan.

## 4. Superficie: señales de acabado barato

- Texto con degradado, degradados como sustituto de identidad y orbes o halos de luz.
- Cristal o desenfoque como decoración, sin una capa que lo justifique.
- Borde lateral de color de más de 1 px como acento de tarjeta.
- Sombras duras sin desenfoque o halos de color; la web es plana, con una sola sombra.
- Iconos hechos con emojis o glifos de texto, o de otra familia que no sea lucide-react.
- Imágenes de stock, fábricas genéricas, renders abstractos de IA y la iconografía de miedo de la ciberseguridad (candados, calaveras, capuchas, código cayendo).
- Colores fuera de su significado: rojo como acento decorativo, cobalto para categorías, rellenos saturados que no son criticidad.

## 5. Pulido de la interacción

- Pulsación: escala entre 0,95 y 0,98 en `:active`, con `--duration-fast` y ease-out.
- Hover solo en dispositivos que lo tienen: en CSS propio, dentro de `@media (hover: hover)`. Ninguna información se revela solo con hover (`AGENTS.md` §20).
- Menús y desplegables crecen desde su disparador (`transform-origin`); los modales, desde el centro.
- Un tooltip tarda solo la primera vez; los siguientes aparecen sin retardo.
- Objetivos táctiles: WCAG 2.2 AA pide 24 px y es lo que mide el script de QA; en táctil, los controles principales de la web ya van a 36 o 44 px (`docs/DECISIONES.md`, SegmentedControl y navegación) y lo nuevo no baja de ahí.

## Procedencia

Adaptada de la referencia homónima de la skill de diseño visual previa de David. Aquella era un resumen propio, sin copia literal, de dos fuentes leídas el 14 nov 2026: `skill/reference/craft-floor.md` de pbakaus/impeccable (Apache-2.0, de Paul Bakaus) y `skills/emil-design-eng/SKILL.md` de emilkowalski/skills (MIT). Las prohibiciones absolutas pasan a señales que ceden ante la identidad de la web, y se omiten las puntuaciones de 0 a 4 de Impeccable.
