# ATLAXIA v2: decisiones técnicas

Registro de decisiones tomadas durante el desarrollo. Complementa `AGENTS.md`, `CLAUDE.md` y `README.md` (que no se modifican).

Última actualización: 2026-10-08 (Visión: "Hacia dónde vamos").

---

## Cómo arrancar

```bash
cd v2
npm install
npm run dev              # http://localhost:3000  (ES en /, EN en /en/)
npm run storybook        # http://localhost:6006
npm run check            # typecheck + lint + tests + build
npm run build            # export estático en ./out
npx serve out            # previsualizar el build (sirve 404.html correctamente)
```

Node 22 (`.nvmrc`). Con Node 25 funciona, pero Vitest muestra un aviso inofensivo sobre `--localstorage-file`.

---

## Stack

| Pieza | Elección | Motivo |
|---|---|---|
| Framework | Next.js 16 (App Router), `output: "export"` | Misma dirección que el legacy (React + TS) y mismo modelo de despliegue estático |
| React / TS | React 19.3, TypeScript 5.9 estricto con `noUncheckedIndexedAccess` | |
| Estilos | CSS Modules + variables CSS | Decisión del propietario. Componentes autocontenidos y portables |
| Tipografía | Overused Grotesk (variable 400-600) + JetBrains Mono (variable 400-600), recortadas al latín y servidas desde `src/assets/fonts` | Decisión del propietario (2026-09-30): la fuente de Boiler Lab. Sustituye a Open Runde; IBM Plex Sans se evaluó y se descartó |
| Storybook | 10, `@storybook/nextjs-vite`, addons docs y a11y | |
| Tests | Vitest 4 + Testing Library + jsdom | |
| Lint / formato | ESLint 9 (config de Next 16, Storybook, Prettier) + Prettier 3 | El legacy no tenía lint funcional |
| Iconos | lucide-react | La misma librería que usa el producto (atlaxia-demo) |
| Animación | CSS + IntersectionObserver; Lenis 1.3 (MIT) para el scroll con inercia | Lenis es lo que usa Cerebrium. Motion se añadirá cuando un componente lo necesite de verdad |

---

## Estructura

```text
v2/
  app/
    (es)/layout.tsx, page.tsx      Home ES en "/", <html lang="es">
    (en)/layout.tsx, en/page.tsx   Home EN en "/en/", <html lang="en">
    global-not-found.tsx           404 único y bilingüe
    icon.png, apple-icon.png
  src/
    styles/        tokens.css, base.css, fonts.css, Foundations.stories.tsx
    i18n/          config, metadata, preferencia de idioma, opciones del selector
    content/       es/, en/, shared/ (datos no traducibles), types.ts
    components/    primitives/, layout/, navigation/  (candidatos a librería)
    shell/         RootDocument, SiteNav, SiteFooter, Brand, PendingTag  (específico de ATLAXIA)
    views/Home/    composición de la home
    sections/      (vacío: llegará sección a sección)
    lib/           cx, paths
    assets/        brand/svg (logo original), fonts/ (woff2 recortadas + licencias OFL)
  docs/            este archivo y CONTENIDO.md
```

`src/views/Home` sustituye al `src/pages/Home` de CLAUDE.md: una carpeta `pages/` colisiona con el Pages Router de Next.

Convención por componente: `Nombre/Nombre.tsx`, `Nombre.module.css`, `Nombre.stories.tsx`, `Nombre.test.tsx` si tiene lógica, `index.ts`.

---

## Idiomas (i18n)

- **Rutas:** `/` es español y `/en/` es inglés. Cada idioma tiene su propio layout raíz (route groups), así el HTML estático sale con el `lang` correcto, `canonical` y `hreflang` (`x-default` apunta a `/`).
- **Sin librería i18n.** Diccionarios en `src/content/es` y `src/content/en`. El tipo `Dictionary` se deriva del español; el inglés usa `satisfies Dictionary`, así que una clave que falte o sobre rompe el build.
- **Fallback:** `getDictionary()` y `resolveLocale()` devuelven español ante cualquier valor desconocido.
- **Ids de sección** independientes del idioma (`src/content/shared/sections.ts`): `vision`, `capabilities`, `building`, `about`, `contact`. `building` pasará a `products` cuando haya catálogo.
- **Selector:** enlaces normales (funcionan sin JS y se indexan). Con JS conserva el `#hash` y guarda la elección en `localStorage` (`atlaxia.locale`).
- **Preferencia:** un script inline en el `<head>` de la home ES redirige a `/en/` solo si el visitante eligió inglés antes. La primera visita y los buscadores siempre ven español. No se usa `Accept-Language`.
- **404:** `global-not-found.tsx` (flag experimental `globalNotFound`, necesario con varios layouts raíz). Muestra español y debajo inglés, con `lang` en cada bloque.
  - **Solo importa `@/styles/index.css`**, la misma hoja que los layouts, y sus estilos propios van en línea con tokens.
  - **Motivo (fallo de `next dev`):** con un CSS module propio, Turbopack generaba un chunk aparte. Los manifiestos de las páginas lo registraban pero nunca lo enlazaban, y al editar un CSS compartido la recarga en caliente fallaba con "No link element found for chunk".
  - **Resultado:** al compartir el chunk, el `<link>` siempre existe. No afecta al build estático.
- **Tests:** mismas claves en ES y EN, sin strings vacíos, sin rayas ni puntos medios, fallback a ES.

---

## Tokens

Dos niveles en `src/styles/tokens.css`:

1. `--palette-*`: valores crudos. Solo los lee `tokens.css`.
2. Tokens semánticos (`--color-*`, `--text-*`, `--space-*`, `--radius-*`, `--duration-*`...): los únicos que usan los componentes.

`[data-surface="dark"]` redefine todos los tokens semánticos de color para los paneles tipo sala de control. `Surface tone="dark"` lo aplica, y cualquier componente funciona dentro sin variantes propias.

Los valores base salen del `globals.css` vigente del legacy (papel frío `#f2f4f8` y cobalto `oklch(0.58 0.14 255)`, radios 4/6/8, plano con una sola sombra). El `DESIGN.md` legacy (crema + teal) está desactualizado.

### Ajustes de contraste respecto al legacy

| Caso | Legacy | v2 |
|---|---|---|
| Texto secundario pequeño | `mute2 #6B7178` (4,48:1, no llega a AA) | `--color-text-muted #5B6169` (5,68:1) |
| Botón primario | cobalto con texto blanco (4,31:1) | tinta `#0E1116` con texto papel. El cobalto queda para señal, relación, enlaces y foco |
| Texto en acento | cobalto base (3,91:1) | `--color-accent-text` (6,56:1). El cobalto base solo para trazos y texto grande |
| Rojo de desviación sobre papel | `#f85149` (3,04:1) | `oklch(0.55 0.19 27)` (4,85:1). En oscuro se mantiene `#f85149` |
| Borde de controles | sin token de 3:1 | `--color-border-strong #7A8089` (3,6:1) |

### Significado fijo de colores en diagramas

- Observado: tinta.
- Esperado, modelo y relación: cobalto.
- Desviación: rojo.

### Motion

Duraciones `150 / 300 / 600 ms` que pasan a `0ms` con `prefers-reduced-motion` o con `data-motion="reduce"` en `<html>` (toolbar "Motion" de Storybook).

---

## Conflictos con el legacy y cómo se resuelven

| Conflicto | Solución |
|---|---|
| El `tsconfig.json` raíz incluía `v2/**` | Añadido `"v2"` al `exclude` de la raíz (autorizado por el propietario, única modificación fuera de v2) |
| `package-lock.json` en la raíz hace que Next infiera el padre como raíz del proyecto | `turbopack.root` y `outputFileTracingRoot` fijados en `next.config.ts` |
| `postcss.config.js` raíz (Tailwind 3) se encontraría subiendo directorios | `v2/postcss.config.mjs` propio (solo autoprefixer) |
| Resolución silenciosa de dependencias desde `../node_modules` | Todas las dependencias declaradas en `v2/package.json` |
| Node 25 tapa el `localStorage` de jsdom | Almacenamiento en memoria en `src/test/setup.ts` |

---

## Componentes de esta fase

| Componente | Capa | ¿Candidato a librería? |
|---|---|---|
| Button | primitives | Sí |
| Container | primitives | Sí (sin story, es un wrapper trivial) |
| Section | primitives | Sí |
| SectionHeader | primitives | Sí |
| Surface | primitives | Sí |
| Tag | primitives | Sí. Tonos y geometría del producto; icono opcional |
| SegmentedControl | primitives | Sí. Radios nativos, controlado o no controlado |
| LanguageSwitcher | navigation | Sí (no depende del router de Next) |
| FloatingSectionNav + useActiveSection | navigation | Sí. Sin copy ni router; iconos opcionales por item |
| StableLabel | primitives | Sí. Ancho estable entre traducciones y grosores |
| SmoothAnchorScroll | navigation | Sí. Scroll suave y foco para todas las anclas de la página; saltos largos con corte y deslizamiento |
| PauseOffscreen | primitives | Sí. Marca `data-paused` fuera de pantalla para que el CSS pare sus bucles |
| SplitLayout | layout | Sí. Dos columnas con container queries |
| NodeGraph | data-display | Sí. Grafo SVG de señales: foco, relacionadas y contexto |
| ExplanationGraph | data-display | Sí. Grafo SVG dirigido para explicar una anomalía: señal marcada, relaciones que la explican, grupos (procesos), sensores y actuadores |
| ProcessFlowReveal | storytelling | Sí. ProcessFlow que se reproduce una vez al entrar en pantalla |
| StickyLayout | layout | Sí. Columna fijada mientras la otra hace scroll |
| SmoothScroll | navigation | Sí. Scroll con inercia (Lenis); se apaga con movimiento reducido |
| SignalChart | data-display | Sí. Señales en el tiempo, banda esperada y desviaciones |
| StickyIndexStory | storytelling | Sí. Índice fijo de razones con paneles (patrón WHY de Cerebrium) |
| LayerStack | storytelling | Sí. Sistema en capas con columna transversal (patrón de producto de Radiant) |
| RootDocument, SiteNav, SiteFooter, Brand, PendingTag | shell | No, específicos de ATLAXIA |

Dependencias de los componentes portables: solo `src/lib/cx.ts` y los tokens semánticos. Los iconos se pasan como `ReactNode`, así que no dependen de lucide.

---

## Fuentes

- **Overused Grotesk:** archivo variable del repositorio oficial (RandomMaerks/Overused-Grotesk, OFL), copiado en `scripts/fonts/source/`. Trae ejes de peso (300 a 900) e inclinación.
- **JetBrains Mono:** el paquete de Fontsource, que queda como `devDependency` porque solo es la fuente del script.
- `scripts/subset-fonts.py` fija los ejes (Grotesk: peso 400 a 600 y sin inclinación; Mono: peso 400 a 600), recorta al rango latino (español e inglés completos) y conserva las features `case` y `tnum`.

| Archivo | Antes | Ahora |
|---|---|---|
| Overused Grotesk (variable) | 90,5 KB | 22,8 KB |
| JetBrains Mono (variable) | 40,4 KB | 27,8 KB |
| **Total** | **~131 KB** | **50,6 KB** |

Al tener el eje de peso completo entre 400 y 600, el medium (500) ya es real: los tags y el selector usan los mismos grosores que el producto.

El legacy cargaba cuatro grosores de Open Runde (~630 KB) más Nunito, IBM Plex Sans y JetBrains Mono. Las licencias OFL van junto a los woff2.

Regenerar:

```bash
python3 -m venv .venv-fonts && .venv-fonts/bin/pip install fonttools brotli
.venv-fonts/bin/python scripts/subset-fonts.py
```

### Fuentes descartadas

- **IBM Plex Sans:** se comparó en Storybook y el propietario eligió Open Runde. El producto (atlaxia-demo) sí la usa; la web comparte con el producto geometría, colores e iconos, no la fuente.
- **Open Runde:** usada hasta el 2026-09-30. Se sustituye por Overused Grotesk al estudiar Boiler Lab.

---

## Logo

- Fuente de verdad: `src/assets/brand/svg/` (símbolo, wordmark y logo completo, con `currentColor`).
- `src/shell/Brand/Brand.tsx` los incrusta como SVG inline: heredan el color (claro, oscuro o acento) y no añaden peticiones. Son decorativos por defecto; el enlace que los contiene lleva el nombre accesible.
- Favicon: `app/icon.svg` (símbolo centrado, cambia a claro con `prefers-color-scheme: dark`) más `app/icon.png` y `app/apple-icon.png` como alternativa.
- Decisión del propietario: se usa este logo tal cual. Los trazados solo tienen segmentos rectos (parecen vectorizados desde bitmap). Comprobado: a 120 px apenas se nota; a 480 px las facetas se ven claramente en la curva de la gota y en las esquinas. Sirve para cabecera y favicon, no para usos grandes (hero, cartelería). 

---

## Tags y selectores (consistencia con el producto)

Fuente: `atlaxia-demo` (`src/lib/badges.ts`, `src/components/ui/Badge.tsx`, `src/index.css`, `src/components/anomaly-management/Segmented.tsx`).

### Invariante de color (del producto, se aplica también a la web)

- Relleno saturado con texto blanco significa **criticidad ISA-18.2** y nada más: `critical`, `high`, `medium`, `low` y `normal`.
- Todo lo demás (placeholders, categorías, sectores, capacidades...) es **pizarra neutra graduada** (`neutral`, `neutral-faint`, `neutral-strong`, `neutral-muted`) y se distingue **por icono, nunca por color**.
- `cobalt` solo para referencias (normas, documentos).
- Los tonos de proceso del producto (etapas SWaT) no se trasladan a la web.

### Tag

- Geometría del chip del producto: 25 px de alto, 10 px de padding, texto de 11 px, radio de 7 px (`--radius-product-chip`), icono de 13 px con trazo 2. Es la réplica del badge del producto, así que conserva su radio aunque la web vaya en esquinas rectas.
- El texto va en medium (500), como en el producto.
- Colores copiados tal cual (`--color-tag-*`, claro y oscuro). El producto los marca como "do not recalculate".
- Placeholder de la web: `PendingTag`, tono `neutral` con icono de reloj, igual que el estado "Pendiente" del producto.

**Contraste: decisión del propietario (2026-09-29): se mantienen los colores exactos del producto**, por consistencia. Queda documentado el dato: en modo claro, cinco tonos no llegan a 4,5:1 con texto blanco de 11 px:

| Tono | Producto | Contraste | Ajuste mínimo con el mismo matiz |
|---|---|---|---|
| high | `#b56a1c` | 4,16 | `#ae6412` (4,53) |
| medium | `#a87a1a` | 3,84 | `#9b6e00` (4,54) |
| low | `#1f87b0` | 4,08 | `#107fa8` (4,54) |
| normal | `#707b91` | 4,26 | `#6c778d` (4,51) |
| neutral-faint | `#828ca0` | 3,38 | `#6d778a` (4,51), casi igual que `neutral-muted`: se pierde la gradación |

En modo oscuro todos cumplen. La web solo usa `neutral` (5,43:1) por ahora, así que no hay incumplimiento publicado. La story "Primitives/Tag, Product tones" enseña los que fallan.

### SegmentedControl

- Réplica del selector del producto: carril con fondo inset, padding de 4 px y separación de 2 px; opciones de 28 px (36 px en pantallas táctiles), texto de 12 px; esquinas rectas en la web desde el 2026-10-19 (el producto las redondea: 8 y 6 px); la opción activa va elevada (fondo raised, semibold, `--shadow-raise`).
- Diferencia con el producto: usa radios nativos en lugar de botones con `aria-pressed`. Así las flechas del teclado, el envío en formularios y la semántica vienen de la plataforma, y sirve para ContactRouter.
- Una copia invisible en semibold reserva el ancho, así no hay salto de maquetación al seleccionar.
- `LanguageSwitcher` compone sus clases con `composes:` (verificado en Next/Turbopack y en Storybook/Vite), así que los dos selectores no pueden divergir.

## Navegación (FloatingSectionNav)

Revisada tras el feedback del propietario (2026-09-29): sin menú hamburguesa, barra inferior también en móvil, selector de idioma coherente, más aire entre secciones y acciones, y tamaño estable al cambiar de idioma.

### Comportamiento

- **Una sola barra flotante inferior en todos los anchos.** Contiene:
  - el símbolo del logo (se oculta por debajo de 400 px);
  - el carril de secciones;
  - el selector ES / EN;
  - "Contacto" como botón primario.
- **Pantallas anchas (desde 60rem):** las secciones muestran su título. Hay más separación entre las secciones y las acciones.
- **Pantallas estrechas:** las secciones son iconos (Compass, Layers, Box, Milestone, Users) y "Contacto" es un icono de sobre. El nombre accesible sigue siendo el título. Los iconos evitan los de severidad del producto.
- **Equipo en la barra (2026-10-19, a petición del propietario):** sexta entrada, entre Quiénes somos y Contacto (`navSectionIds`). Equipo toma el icono de personas (Users) y Quiénes somos pasa a un poste indicador (Milestone): de dónde viene la empresa. Los números de capítulo de las portadas no cambian (Equipo va detrás de Quiénes somos y no tiene portada). Un test de la home comprueba que cada enlace de la barra lleva a una sección que existe.
- **Esquinas rectas (2026-10-19, a petición del propietario):** la web tiene estética de líneas rectas y los botones de la barra, del menú móvil y de las llamadas a la acción eran redondeados. Los tokens `--radius-sm/md/lg/chip` pasan a 0, y con ellos la barra, la pastilla activa, el selector de idioma, el menú inferior del móvil, los botones, las tarjetas, las etiquetas, la gráfica de Qué hacemos, las intenciones de Contacto y el enlace de salto. Se quedan como estaban: la réplica de la pantalla del producto en Visión y el chip de estado (`Tag`), que copian la interfaz real del producto y usan `--radius-product-*`; los círculos de nodos y marcadores; y los objetos dibujados en SVG (depósitos y válvulas). Un barrido de la página, a 1440 y 390 px, no encuentra ningún otro elemento redondeado (antes había 14 tipos).
- **El producto hoy, contado para quien opera la planta (2026-10-19, propuesta 3 elegida por el propietario):** al propietario el bloque le parecía técnico y poco comercial. Orden nuevo: el gancho y, a su lado, un ejemplo que lo prueba (una tabla real con señal, alarma y nivel de ATLAXIA, el nivel también en texto para lectores de pantalla; la etiqueta LT-101 sale de la misma constante que la gráfica de Qué hacemos); qué hace; tres razones para fiarse; el cierre con «Solicitar una prueba acotada» (correo con asunto, como el resto) y «Ver la demo»; y la ficha técnica en un `details` plegado. «Solo lee» queda reservado a Qué hacemos por la regla de texto; aquí la razón se titula «Solo lectura», el término del negocio. Se trata de usted, como el resto de Qué construimos.
- **Botones en chaflán y barra sin carril (2026-10-19, propuesta C elegida por el propietario):** al propietario los botones le parecían feos. Se revisaron las barras y botones de doce referencias (Matta, Radiant, Rig, Forgis, Axiom, Anveril, Prolibu, uAvionix, Boiler Lab, Armory, Vectr y Cerebrium) y se le enseñaron tres caminos interactivos: casillas (Matta), anotación en mono con nodos (Radiant, Axiom) y chaflán (Rig). Eligió el chaflán, que ya usaba «Solicitar demo».
  - **Forma compartida (`styles/chamfer.module.css`):** dos esquinas opuestas cortadas a 45 grados. La forma se dibuja en `::before`, detrás del texto, para que el elemento no quede recortado y conserve su anillo de foco. Variables: `--cut` (10 px; 8 en los botones pequeños, 14 en «Solicitar demo», 7 en las intenciones), `--chamfer-fill` y `--chamfer-line`. El contorno (`.outline`) no necesita conocer el color del fondo: una línea interior para los lados rectos y, en cada esquina cortada, la diagonal como una banda fina de un degradado de esquina a esquina.
  - **Quién la usa:** `Button` (relleno que pasa a azul al pasar el ratón; el secundario, contorno que pasa a tinta), «Solicitar demo», las intenciones de Contacto, la invitación de Visión (antes una píldora; el componente hoy no sale en la home) y Contacto en la barra, que en escritorio lleva una flecha y en móvil el sobre.
  - **Barra:** sin carril gris ni pastilla. Las secciones son texto; la activa lleva la línea azul que se desliza y, al pasar el ratón, asoma un tramo de esa línea. ES y EN, igual. Las variables de tamaño siguen siendo las de `SegmentedControl`, con los ceros con unidad (`0px`): entran en sumas de `calc()` y un cero sin unidad las invalida, que fue lo que dejó el botón de Contacto aplastado en la primera prueba. En portátiles (60 a 75rem) se estrecha el hueco entre secciones (`--nav-gap`) en vez del relleno.
  - **Menú del móvil:** iconos sin carril, la línea azul corta bajo el activo, una línea fina separa las secciones del idioma y Contacto, y el sobre va en chaflán.
- **Portátiles (60 a 75rem):** el logo, cinco etiquetas y las acciones no cabían en la franja: ya se pisaban un poco a 960 y 1024 px con cuatro secciones, y con Equipo el solape llegaba a 1100 px. `SiteNav` estrecha las entradas por debajo de 75rem (`--seg-pad` 12 px) y, por debajo de 68,75rem, deja el logo en el símbolo (el enlace conserva su nombre). Medido de 960 a 1440 px en ES y EN: 41 px entre secciones y acciones, sin solapes.
- **Logo:** una fila estática arriba de la página (se va con el scroll) con el logo completo, porque en móvil ya no hay barra superior.
- **Sección activa:** una línea azul de 2 px bajo el nombre, que se desliza a la sección que se lee (hasta el 2026-10-19, una pastilla blanca sobre un carril gris).
  - Cuando ninguna sección está activa, **sale por el borde del carril en la dirección del lector**: a la derecha al pasar de la última (hacia Contacto y el pie), a la izquierda al volver al hero.
  - **Al hacer clic va directa a la sección pedida (2026-10-20, a petición del propietario):** la línea se movía «floja» y titubeaba entre la sección elegida y la anterior. Seguía al scroll mientras la página se deslizaba, así que se paraba en cada sección intermedia, o en la anterior a la pedida cuando un salto largo corta a un viewport de distancia. Ahora un enlace de la página a una sección de la barra (la propia barra o «#building» del hero) fija el destino hasta que el scroll llega. También lo suelta si el lector desplaza por su cuenta (rueda, arrastre táctil, teclas de scroll) o pasados 2 s. Además, la línea ya no anima `width`: su ancho va en un `scaleX`, así el deslizamiento es solo `transform` y lo mueve el compositor aunque las escenas pesadas ocupen el hilo principal. Medido en Chromium: sin cambios de dirección en ningún clic (antes, de Qué hacemos a Equipo, la línea iba hacia Quiénes somos, crecía y luego encogía).
  - Vuelve a entrar por el mismo lado.
  - El carril recorta la pastilla (`overflow: clip`). La lógica está en `thumb.ts`, que es una función pura con tests.
- **Coherencia con el producto:** el selector de secciones, el de idioma y SegmentedControl comparten las mismas clases (carril inset, pastilla blanca, 12 px). Fallaba el padding del selector de idioma: el reset `ul[role="list"]` de base.css era más específico; ahora usa `:where()`.
- **Tamaño estable entre idiomas:** `StableLabel` reserva el ancho de la etiqueta más larga de todos los idiomas y de su versión semibold. Es el mismo principio que los badges del producto. La barra mide lo mismo en ES y EN (comprobado: 779 px en escritorio, 281 px en móvil). Lo usan:
  - las secciones y "Contacto";
  - las opciones de SegmentedControl;
  - el selector de idioma;
  - `PendingTag`.

  El helper `otherLocaleValues` saca las traducciones de los diccionarios.

### Decisiones técnicas

- **Sección activa:** `useActiveSection` usa IntersectionObserver con una banda de lectura en torno al 40 % del viewport, sin listeners de scroll.
- **Centrado:** con `inset-inline: 0` y `margin: auto`, no con `left: 50%` y `translateX`, que limitaría el ancho a medio viewport.
- **Pie:** tiene margen inferior extra en todos los anchos para que la barra no lo tape.
- **Offset de anclas:** solo `scroll-margin-top` en Section.
- **`placement="top"`:** sigue disponible para probar la barra arriba.
- **Tamaño de la barra (2026-10-01, a petición del propietario: más grande en todo):**
  - Escritorio: pestañas de 38 px (44 px en táctil), texto de 14 px, 16 px de padding lateral, carriles con 5 px de padding (esquinas rectas desde el 2026-10-19), 12 px de padding en la barra (74 px de alto en total), logo de 28 px, iconos de 20 px y el botón de contacto a la altura del carril.
  - Por debajo de 60rem: elementos cuadrados que escalan con el ancho, `clamp(34px, 10.5vw, 44px)`, para que la barra siempre quepa (304 px a 320 de ancho). El logo se oculta por debajo de 480 px.
  - Cómo se hace: `SegmentedControl` expone sus medidas como variables (`--seg-height`, `--seg-pad`, `--seg-font`, `--seg-track-pad`...) con los valores del producto por defecto. La barra las redefine y escala de una vez sus pestañas, el selector de idioma y el botón. Fuera de la barra el selector sigue siendo idéntico al del producto.
- **Scroll con inercia (SmoothScroll, Lenis):** lo que el propietario echaba en falta era la inercia de Cerebrium, no solo el desplazamiento suave de las anclas.
  - Lenis 1.3 con `lerp: 0.1`, montado en RootDocument. Añade la clase `lenis` a `<html>` y su CSS desactiva `scroll-behavior` mientras está activo.
  - Bucle de frames propio en lugar de `autoRaf` (2026-10-17): solo pide frames mientras Lenis anima. Se despierta dentro del propio `lenis.scrollTo` (envuelto en la instancia), por donde pasan la rueda, las anclas y cualquier llamada desde código. Con `autoRaf` la página quieta dibujaba 60 frames por segundo.
  - No se monta con movimiento reducido y se destruye si el usuario lo activa con la página abierta.
  - La instancia se comparte en `src/lib/smoothScroll.ts` para que otros componentes la usen sin contexto de React.
- **Anclas (SmoothAnchorScroll):** un único listener delegado para los clics en anclas `#id`.
  - Con Lenis activo mide una vez el destino (posición de la sección menos su `scroll-margin-top` y el `scroll-padding-top` de la raíz, igual que un ancla nativa) y se lo pasa a `lenis.scrollTo` como número, con duración y la curva `--ease-in-out` del sitio (0,6 a 1,2 s según la distancia). Antes se pasaba la sección con el margen como offset, y Lenis 1.3 lo descontaba otra vez: aterrizaba 80 px antes (corregido el 2026-10-17).
  - Saltos de más de 2,5 pantallas: corte instantáneo hasta una pantalla antes del destino y deslizamiento final de 0,9 s con `--ease-out`. Animar 15 pantallas seguidas movía varias pantallas por frame a través de las escenas más pesadas (`planJump`, con test de que ningún paso supera un quinto de pantalla a 60 Hz).
  - Sin Lenis: `scrollIntoView({ behavior: "smooth" })`.
  - `pushState` conservando el estado de Next, para que atrás y adelante sigan funcionando.
  - El foco pasa a la sección sin un segundo salto. Las secciones enfocadas por código (`tabindex="-1"`) no muestran anillo.

### Límites conocidos

- Por debajo de 320 px de ancho los elementos se quedan en 34 px y la barra podría no caber.
- Si la última sección del carril fuese muy corta, podría no llegar a la banda de lectura.

### Verificación

- **Tests:** la lógica de la pastilla (salir y entrar por cada lado), el nombre accesible con iconos, que las traducciones reservadas no se lean y el seguimiento de sección.
- **Chrome real (Claude in Chrome), comprobado:**
  - la posición de la pastilla sobre la sección y aparcada a la derecha al final de la página;
  - el mismo ancho en ES y EN;
  - la barra móvil a 390 y 360 px sin desbordar.
- **Pendiente de ver en una pestaña visible:** la pestaña automatizada estaba oculta, así que Chrome no pinta fotogramas. El deslizamiento animado solo se ha comprobado por sus posiciones, no a la vista.

---

## Layouts (SplitLayout, StickyLayout)

Los dos usan **container queries**: pasan a columnas cuando su contenedor mide al menos 48rem, no según el viewport. Así funcionan igual a ancho completo, dentro de un panel o en otro proyecto.

### SplitLayout

- **Slots:** `start` (normalmente el texto) y `end` (el visual o la evidencia).
- **`ratio`:** `1:1`, `5:7`, `7:5`, `4:8` u `8:4`, siempre referida a start:end.
- **`align`:** start, center, end o stretch.
- **`order="end-first"`:** cambia el orden solo en columnas. El DOM y la lectura siguen siendo start y luego end, y la proporción acompaña al contenido (con 7:5 el texto conserva sus 7/12).
- **Casos previstos:** hero (texto y visual), visión, origen y secciones que alternan.
- **Verificado en Chrome:**
  - 5:7 da una relación exacta de 0,714;
  - con `end-first`, el visual pasa a la izquierda y el texto mantiene 7/12;
  - se apila en un contenedor de 384 px y va en columnas a 1.480 px.

### StickyLayout

- **Slots:** `sticky` (el panel que se queda a la vista) y `children` (el contenido largo que pasa por delante).
- **`stickySide`:** start o end. El orden del DOM sigue al visual.
- **`stickyAlign`:** `top` (fijado bajo el offset) o `center` (centrado en la altura visible).
- **`offset`:** cualquier longitud CSS.
- **Contenedores estrechos:** se apila y deja de fijarse.
- **Caso previsto:** la narrativa 01 a 05 de "Qué estamos construyendo" (base de StickyStory).
- **Verificado en Chrome:** el panel se mantiene a 32 px del borde con su centro en el centro exacto del viewport durante todo el recorrido, y se suelta al terminar el contenido.
- **Aviso:** `position: sticky` deja de funcionar si algún ancestro tiene `overflow: hidden` o `auto`.

### Aviso común

`container-type` aplica contención de layout: el contenedor pasa a ser el bloque contenedor de los hijos con `position: fixed`. No meter UI fija (como la barra de navegación) dentro de estos layouts.

---

## Storytelling (ProcessFlow, StickyStory)

- **ProcessFlow:** nodos numerados y conectores que se rellenan hasta `activeIndex`. Sin `activeIndex`, se muestra completo y estático. Pasa de vertical a horizontal con una container query a 44rem. Es solo CSS: lo mueve quien lo usa.
- **StickyStory:** pasos sobre StickyLayout con una línea de lectura a media pantalla (`useActiveSection` con `keepLast`, ahora en `src/lib/hooks`).
  - El panel fijo cambia de visual con un fundido y muestra un indicador "02 / 05".
  - En contenedores estrechos cada paso lleva su visual en línea.
  - El énfasis va por color, no por opacidad, para mantener AA.
- **Aviso:** los visuales se renderizan dos veces (panel e inline). Si un visual usa ids de SVG, hay que generarlos únicos.
- **Verificado en Chrome:**
  - ProcessFlow horizontal con `activeIndex=2`: dos conectores rellenos y el nodo actual en cobalto;
  - ProcessFlow vertical en un contenedor de 22rem;
  - StickyStory al llegar al paso 4: paso activo "Investigar", contador "04 / 05" y solo ese visual expuesto, con el panel fijado.
- **Pendiente:** ver el fundido y el relleno animado en una pestaña visible (la automatizada no pinta fotogramas) y aplicarlos en las secciones reales.

---

## Secciones (Hero, Visión, Qué estamos construyendo, Contacto)

Viven en `src/sections/`. Son específicas de ATLAXIA y reciben su parte del diccionario. La Home las compone y el resto de bloques siguen como placeholders.

- **Hero (v3, 2026-10-01):** el propietario pidió menos texto, el titular en un solo color, quitar el cajetín, centrar el dibujo y un acabado premium al estilo de Cerebrium y Matta.
  - **Marco (Matta):** la barra de marca y el hero forman una sola hoja enmarcada con líneas finas, a `--frame-inset` del borde y con cruces de registro en las esquinas. El logo va en una celda oscura sobre el marco. La hoja completa cabe en la primera pantalla de escritorio.
  - **Composición (Cerebrium):** titular grande en tres líneas, de un solo color y en peso medium, abajo a la izquierda; una frase y los dos botones abajo a la derecha, sobre la misma línea base. Sin eyebrow ni cajetín.
  - **Dibujo centrado:** el símbolo construido sobre sus circunferencias reales (la que pasa por los tres vértices y la inscrita, calculadas en `geometry.ts`), con los lados prolongados, ejes, un dial de instrumento con marcas cada 5 grados, rayado de sección y los vértices como nodos. Todo comparte el mismo centro, también la rejilla de cruces.
  - **Movimiento:** al cargar, la construcción se abre desde el centro y el símbolo se dibuja (reveal). Después, dos señales recorren el contorno y otra la circunferencia, como datos moviéndose por el sistema (story). Cada señal es una cabeza nítida con una cola tenue. Las señales van en su propia capa SVG; el bucle se pausa fuera de pantalla (`PauseOffscreen`) y desaparece con movimiento reducido.
  - **Dial que sigue al ratón (feedback, `HeroDial`):** con ratón, la zona de la rueda más cercana al puntero se oscurece (aro y marcas) y esa zona oscura sigue al puntero alrededor de la rueda con inercia; al alejarse, se apaga despacio. Nada cambia de tamaño ni de forma: el aro y las marcas son fijos. Versiones anteriores que agrandaban la rueda, la abombaban o alargaban las marcas se quitaron a petición del propietario. La intensidad depende de la distancia a la rueda: es máxima sobre el aro y nula a 280 unidades de él, así que en el centro del símbolo no actúa. Hay dos copias del mismo dial: una clara de base y otra oscura que solo se ve bajo una máscara radial colocada en el puntero; lo único que se mueve es esa máscara (rAF que se detiene en reposo). Sin listeners en pantallas táctiles ni con movimiento reducido.
  - **Por debajo de 60rem** el hero es una columna: el dibujo ocupa la altura que deja el texto, así la hoja llena exactamente una pantalla sin solaparse. En teléfonos el texto se compacta (titular de 34 px, entradilla a tamaño base y barra de marca de 56 px), y en pantallas de menos de 640 px de alto, aún más (titular de 30 px). Verificado con la altura visible real del navegador, barras incluidas: 390×664 (iPhone con Safari), 375×553 (iPhone SE), 360×700, 430×740 y 320×568. En todas, el hero cabe y el último botón queda por encima de la barra.
  - Los grosores de línea están en unidades del dibujo: unos 0,55 px por unidad en un portátil y 0,85 en una pantalla grande.
- **Visión (v2, patrón WHY de Cerebrium):** StickyIndexStory con un índice fijo de cuatro razones en tipografía grande y un panel por razón.
  - El índice no lleva punto delante de la etiqueta (2026-10-01).
  - Sin cabecera de sección (2026-10-01, a petición del propietario): se quitaron "01 Visión", el título y la entradilla. La sección abre directamente en el índice, como en Cerebrium, y su etiqueta "Visión" (antes "Por qué existimos") es el `h2` que nombra la región (`labelAs="h2"`).
- **Cabeceras sin numeración (2026-10-01, a petición del propietario):** las secciones ya no muestran el ordinal ("02", "03"...). `SectionHeader` conserva la prop `index` como opción del componente, pero la web no la usa. Los números de las capas del producto (04 a 01) y de los pasos se mantienen: son parte del contenido, no de la cabecera.
  - Contexto: cuatro señales sin contexto (SignalChart).
  - Relaciones: el grafo de señales que antes estaba en el hero (NodeGraph).
  - Comportamiento esperado: observado frente a esperado, con banda y desviación (SignalChart con leyenda).
  - De entender a actuar: la cadena Datos → Acción con ProcessFlowReveal.
  - Cierra con "Hacia dónde vamos". Los datos de las ilustraciones (`illustrations.ts`) son deterministas y genéricos: ninguna planta ni dataset real.
  - **Hacia dónde vamos (2026-10-08, opciones 1, 2 y 3 elegidas por el propietario; la 7 solo en su versión corta):**
    - La frase de objetivo se queda al tamaño que tenía: es el manifiesto corto. El manifiesto largo queda para una versión final antes del footer o para una frase destacada con un componente propio.
    - **Escala y hoja de ruta en una sola figura:** ScaleRings (señal, equipo, proceso, planta, sistemas) junto a un ProcessFlow vertical con Hoy, Siguiente y Objetivo. Cada etapa es un nivel de la escala (`stageLevel` en `Vision.tsx`) y comparten número: 01 en el anillo del proceso y en "Hoy". Lo cubierto va en continuo y cobalto; lo que falta, en discontinuo, como las líneas de construcción del hero y de Vectr.
    - **Sectores:** una ficha por sector (Vectr, industrias) con un esquema tipo P&ID en lugar de foto. Las burbujas de instrumento (LT, PT, FT, TT, ST, VT, JT) son las mismas señales que el grafo de "Relaciones", y la leyenda reutiliza sus nombres (`reasons.relations.nodes`). En agroalimentación, la banda esperada cambia en cada fase: repite visualmente la razón "Comportamiento esperado".
    - Encabezados: "Hacia dónde vamos" (h3), "Dónde empezamos" (h4) y cada sector (h5, dentro del `figcaption`).
    - Composición por container queries sobre el propio bloque: escala y hoja de ruta lado a lado desde 52rem; sectores apilados, en filas (dibujo y texto) desde 36rem y en tres columnas desde 56rem.
    - Movimiento (reveal y story): los anillos se abren hacia fuera y después aparecen relaciones y marcadores; en los esquemas, primero el equipo, luego los instrumentos y al final sus relaciones. Una sola vez, al entrar en pantalla. Con movimiento reducido o si ya estaban visibles al cargar, estado final.
    - Peso de la página exportada tras el cambio: 211 KB de HTML (47 KB con gzip).
  - El índice resalta la razón que cruza la línea de lectura (45 % a 55 % del viewport) y la mantiene entre paneles. Cada entrada enlaza a su panel. En móvil el índice va arriba y los paneles debajo.
- **Qué estamos construyendo (patrón de producto de Radiant):** sección oscura con LayerStack.
  - Cuatro capas de arriba abajo: interfaz de operación (04), observado frente a esperado (03), relaciones entre señales (02) y la planta junto al SCADA (01). Iconos de lucide, etiquetas monoespaciadas.
  - Desde 44rem, las piezas de cada capa comparten tres columnas para que los iconos se alineen como en un plano.
  - Columna transversal con el producto: SCADAXIA con la etiqueta "Nombre provisional", qué permite (01 a 05) y "Ver la demo" (demo.atlaxia.es, pestaña nueva).
  - Todo el copy sale del contenido legacy verificado y conceptual (ver política de evidencia en CONTENIDO.md).
- **Contacto (patrón book a demo de Rig):** sección oscura a sangre con una malla de alambre en perspectiva (SVG estático generado en `mesh.ts`, con máscara hacia el horizonte).
  - Título grande centrado, un CTA ancho con esquinas achaflanadas ("Solicitar demo" con icono de retorno) y las intenciones como enlaces de correo con asunto.
  - **Firma y sin pie (2026-10-20, a petición del propietario):** el pie de página se oculta por ahora (`Home` no pinta `SiteFooter`; el componente y sus textos siguen listos). Bajo el correo, el logotipo en letras (`AtlaxiaWordmark`, sin el símbolo) cierra la página como una firma: va de una línea del marco a la otra, como la franja superior (1412 px a 1440, 980 a 1000), y la página termina en él, con el mismo margen del marco debajo que encima de la franja (`--frame-inset`). Por debajo de 60rem deja sitio a la barra flotante inferior, como los escenarios fijados (6rem). La malla, más baja (`clamp(12rem, 30vw, 24rem)`), queda detrás de las letras y su horizonte por debajo del correo. Nombre accesible «ATLAXIA». Con el pie se van, de momento, el año y la marca de textos legales pendientes.
  - Sin formulario hasta tener los textos legales. El chaflán se pinta en `::before` para que el anillo de foco no se recorte.
- **Home:** compone las secciones en el orden de `navSectionIds`; las que faltan (Qué hacemos, Quiénes somos) siguen como placeholders.
- **Peso de la página:** 164 KB de HTML (41 KB con gzip), la mitad es el payload RSC de Next. Aceptable; si crece, las ilustraciones se pueden pasar a archivos SVG estáticos.
- **Stories:** "Sections" usa los diccionarios reales en ES y EN.

**Storyboard v3: el caso del agua (2026-10-08, pendiente de aprobar antes de animar):**

Las dos escenas Lottie también se rechazaron: un experto del sector no entendería qué hace ATLAXIA ni hacia dónde va, los textos eran pequeños y estaban en una esquina, y los sectores quedaban sueltos. Con el propietario se decidió el enfoque (ver CONTENIDO.md): no publicar hoja de ruta; contar un caso concreto en agua ("Dónde empezamos") y cerrar con una dirección en una frase y la invitación al piloto ("Hacia dónde vamos").

- **Storybook "Sections/Vision water case"**: cinco fotogramas estáticos del caso y uno de la dirección, en ES y EN. Se aprueban antes de animar.
- **El caso, en el lenguaje del operador:** estación de bombeo con P&ID (depósito, bomba B-101 con motor, retención, caudalímetro, impulsión a la red) y cinco instrumentos (LT-101, PT-102, FT-103, VT-104, JT-105). (1) El SCADA: cada señal contra un umbral, ninguna alarma. (2) La presión de impulsión empieza a bajar dentro del umbral. (3) Comparada con lo esperado para cada momento, ya está fuera. (4) Caudal, energía por m³ y vibración cambian con ella; el nivel no (descarta la aspiración). (5) Antes de la alarma el equipo programa la revisión; la proyección muestra dónde habría saltado el umbral.
- **Verosímil para un experto:** el desgaste de una bomba centrífuga baja la presión y el caudal y sube la energía específica y la vibración; el nivel estable descarta un problema de aspiración. Sin valores ni unidades: es una ilustración y así se rotula.
- **Solo lo que el producto ya hace:** observado frente a esperado, señales relacionadas y explicación de la desviación (contenido verificado). "Por qué" y "Qué hacer" aparecen como huecos en discontinuo en la tarjeta de "Hacia dónde vamos": la dirección sin prometer funciones.
- **Lenguaje visual del producto (ISA-101):** neutro cuando todo es normal, ámbar para la desviación, rojo solo para el umbral y la alarma del SCADA, y cobalto para lo que lee ATLAXIA. Etiquetas de estado con el `Tag` del producto. La bomba con voluta y álabes, como `PidPump` del demo.
- **Texto legible y en su sitio:** el mensaje de cada paso va grande bajo el titular (2 % del ancho del fotograma) y los nombres de instrumentos en HTML junto a cada burbuja, no dentro del SVG, para que no encojan con el dibujo. Los fotogramas se dimensionan en unidades de contenedor (`cqi`).
- **`mailto`** pasa a `src/lib/mailto.ts` y lo comparten Contacto y la invitación a la prueba acotada (asunto "ATLAXIA: Solicitar una prueba acotada"; antes, «Colaborar en el piloto»).
- **Pendiente tras aprobar:** la escena de scroll que pasa de un fotograma a otro (dibujar la tendencia, encender las relaciones), su versión móvil, sustituir el bloque `where` de la home y borrar lo rechazado (ScaleRings, Schematic, `sectorDrawings.tsx`, WhereScene, SectorsScene, sus animaciones y `vision.where` y `vision.scenes`).

**Escenas de scroll con Lottie (2026-10-08, segunda propuesta para "Hacia dónde vamos"):**

El propietario rechazó el primer bloque (anillos, hoja de ruta en lista y fichas con leyenda) por genérico, cargado de texto y sin relación entre el diagrama y lo que se cuenta. Pidió titulares protagonistas, parallax y animaciones Lottie activadas por scroll que cuenten la historia. Las dos escenas viven en Storybook ("Sections/Vision scenes") hasta que decida; la home sigue con el bloque anterior.

- **Escena A, "Hacia dónde vamos" (`WhereScene`):** un zoom hacia fuera al estilo de Potencias de diez sobre un mundo dibujado como plano. La cámara no se mueve del sensor: señal, equipo, proceso (Hoy), planta en discontinuo (Siguiente) y red de plantas (Objetivo). Fuera de la animación solo hay el titular y tres palabras, que aparecen en su momento del scroll; la última lleva la frase de objetivo. 4,5 pantallas de scroll.
- **Escena B, "Dónde empezamos" (`SectorsScene`):** el titular se queda y los tres sectores entran de lado (pista horizontal movida por el scroll vertical). El dibujo de cada sector entra primero y se anima mientras llega; el nombre le sigue algo más rápido (parallax). 4 pantallas.
- **Lottie generado por código, no a mano:** `scripts/lottie/` (`lib.mjs`, `scene-where.mjs`, `scene-sectors.mjs`, `build.mjs`). Colores de los tokens (cobalto calculado desde OKLCH), las mismas curvas de easing que la web y solo lo que pintan igual Skottie y lottie-web: capas de forma y nulas, grupos, trazados, discontinuos, trim paths y transformaciones. Sin texto ni expresiones. `node scripts/lottie/build.mjs` escribe `public/animations/*.json` y, si existe, una copia en el reproductor de `../atlaxia-lottie` (proyecto `atlaxia-vision`) para previsualizar fotograma a fotograma. El `scene-1` de `main-project` de ese reproductor no se ha tocado: usa un sensor de SWaT y no se puede publicar.
- **Grosor constante durante el zoom:** el zoom de la escena A es de unas 80 veces. Cada grosor y discontinuo se muestrea cada 6 fotogramas con la inversa de la escala de la cámara, que se interpola en escala logarítmica para que la velocidad del zoom se sienta constante. Cada nivel solo se compensa mientras se ve. Pesa 366 KB en bruto y 14 KB con gzip; los sectores, entre 16 y 25 KB.
- **Orden de pintado:** en Lottie el primer elemento de un grupo va delante. El builder recibe las listas de grupos de atrás hacia delante y las invierte (`backToFront`); el trazo va antes que el relleno.
- **`ScrollScene`** (`storytelling`): la escena mide su avance (0 a 1) con un solo listener de scroll por rAF y lo publica como `--scene-progress` (para CSS) y por suscripción (para JS), sin renderizar React en cada fotograma. Con movimiento reducido no se fija y queda en su estado final (`data-static`).
- **`ParallaxLayer`:** capa que interpola desplazamiento, escala y opacidad entre dos valores dentro de un tramo del avance. Solo CSS (`clamp()` y `calc()` sobre `--scene-progress`), así que funciona también en Firefox, que no tiene animaciones CSS ligadas al scroll.
- **`ScrubLottie`** (`data-display`): lottie-web 5.13 en versión ligera (renderer SVG, 51 KB con gzip), con import dinámico y el JSON cargados solo cuando se acerca a la pantalla. El fotograma sigue al scroll con un suavizado ligero. Quita la capa `background`, que el reproductor necesita, para que se vea la página. Es decorativo (`aria-hidden`); cada escena lleva una descripción en `visually-hidden`.
- **Dependencia nueva:** `lottie-web@5.13.0`, versión fija. No añade vulnerabilidades: las dos que da `npm audit --omit=dev` (`next`, `source-map-js`) ya estaban.
- **Bordes:** las animaciones se difuminan en los bordes de su caja (máscara lineal) para que las tuberías que salen del encuadre no se corten en seco.
- **Verificación:** en la pestaña automatizada el rAF no corre sin pintar; cada posición del scroll se comprobó forzando un fotograma con una captura antes de la buena. Revisadas en escritorio (1512 px), en móvil (390 px) y con movimiento reducido.
- **Ajustes del propietario (2026-10-08):** en A se quitan los números 01 a 03 sobre las palabras de etapa y el titular baja un escalón (`.titleWhere`, hasta 5,5rem). En B sobraba espacio entre un nombre corto ("Agua") y el dibujo siguiente: los paneles tenían el ancho de la pantalla y una columna fija para el nombre. Ahora cada panel ocupa su ancho real, dibujo y nombre centrados, con un hueco fijo entre paneles (10vw en escritorio), y **`ScrollTrack`** (`storytelling/ScrollScene`) mide los paneles y desplaza la pista para centrar cada uno en su momento: progreso (0,55 + i) / 2,55, igual que antes, así los tramos de las animaciones no cambian. Escribe `translate` directamente; con movimiento reducido no actúa.
- **Escena B sin textos que compitan (2026-10-08):** con el dibujo a la izquierda y el nombre a la derecha, la fila se leía "[dibujo] Agua [dibujo] Agroalimentación": cada nombre quedaba entre dos dibujos y el desplazamiento horizontal del nombre (14vw) lo acercaba al dibujo siguiente. Ahora cada sector es una columna (nombre sobre su dibujo, alineados a la izquierda), con un hueco entre sectores muy superior al de dentro (16vw en escritorio, tres medianiles en móvil). Solo el sector centrado va a opacidad completa; los vecinos se atenúan al 28 %. El nombre entra en vertical. Sin numeración, como en A. El titular y los nombres se separan entre 32 y 64 px (7svh). Las tres animaciones de sector pasan a un encuadre de 1000 x 800 con el contenido subido (capa nula "framing"), para que el dibujo empiece justo bajo su nombre. Medido recorriendo el scroll de 0 a 1 en 1512 x 734, 1100 x 600 (lienzo de Storybook) y 390 x 700: ningún texto se superpone a otro elemento y la distancia mínima es de 42 px. Arreglos encontrados al medir: un tramo de parallax de longitud cero dividía por cero en CSS y escalaba el panel a 0 (`ParallaxLayer` lo convierte en escalón), y en móvil el dibujo tomaba los 1000 px del SVG como ancho (columna `minmax(0, 1fr)`).
- **Nada antes de tiempo (2026-10-08):** el propietario vio el depósito y la bomba del agua mientras la escena aún entraba, antes de que el titular se fijara. Ahora el primer fotograma de las cuatro animaciones está vacío. En los sectores, los equipos se dibujan en los primeros 30 fotogramas y el resto de capas (tuberías, caudal, gráfica, sensores, relaciones) se retrasa con el inicio de capa de Lottie (`st`, nuevo en el builder), sin retocar sus claves. En A, la tubería se abre desde el centro y el sensor aparece en los primeros 26 fotogramas, y el caudal y las ondas empiezan después. En la página, el primer sector parte de opacidad 0 y aparece en el primer 6 % del recorrido, ya con la escena fijada. Comprobado en Storybook: al entrar, solo el titular.
- **En la home (2026-10-08, aprobado por el propietario):** Visión cierra con las dos escenas a ancho completo, fuera del `Container`: primero A ("Hacia dónde vamos") y después B ("Dónde empezamos"). Se retiró el bloque rechazado (`ScaleRings`, `Schematic`, `sectorDrawings.tsx`, `useRevealOnce` y el contenido `vision.where`). El storyboard del caso del agua (`waterCase/`, `vision.waterCase`, `vision.direction`) sigue solo en Storybook, sin usar en la home.
- **Responsive, comprobado en la home real:** 1512 x 734, 1280 x 720, 768 x 740 y 390 x 740, sin scroll horizontal en ninguno. El escenario deja sitio a la franja fija del logo en todos los tamaños (`--frame-inset` + `--frame-bar`) y, por debajo de 60rem, también a la barra de secciones, que pasa abajo (mismo corte que `FloatingSectionNav`). En tableta y móvil el dibujo de cada sector se ajusta al ancho y se alinea arriba a la izquierda con su nombre (`ScrubLottie align="start"`). Con movimiento reducido el escenario recorta con `overflow: clip`, así la rejilla de fondo no ensancha la página. Ningún ancestro tiene `overflow`, así que `sticky` funciona con Lenis.
- **Peso:** 190 KB de HTML exportado (43 KB con gzip), menos que antes. Las animaciones se cargan aparte y solo al acercarse a la pantalla.

**Componentes nuevos (2026-10-08):**

- **`useRevealOnce`** (`lib/hooks`): la lógica de entrada de ProcessFlowReveal convertida en hook. Devuelve `static`, `armed` o `play`, y cada componente lo vuelca en `data-reveal` para que la animación sea solo CSS. ProcessFlowReveal no se ha migrado: su reproducción paso a paso tiene estado propio.
- **ScaleRings** (`data-display`): niveles concéntricos alrededor de una señal, con `currentIndex` y marcadores numerados opcionales. Las señales de cada anillo son deterministas y se apartan de la etiqueta y del marcador. Solo se dibujan relaciones dentro de lo cubierto.
- **Schematic** (`data-display`): marco de un esquema tipo P&ID (`role="img"` con descripción y revelado) y sus piezas: `Equipment` (`line`, `detail`, `guide`, `fill`), `Instrument`, `SignalLink`, `Trace` y `Annotation`. El marco es cliente y las piezas no, para que los dibujos se rendericen en servidor.
- **ProcessFlow:** `meta` opcional por paso (etiqueta mono sobre el título, centrada con el nodo). Los tramos no alcanzados pasan a ser discontinuos en todas las instancias; en la cadena de Visión solo se ve mientras se reproduce.
- **Texto en SVG:** igual que en NodeGraph, crece con container queries en contenedores pequeños. En Schematic, las anotaciones crecen menos y sin tracking porque van entre guías ("Fase 1", "Phase 1").

**NodeGraph y texto:** dentro de un SVG el texto escala con el gráfico. Las etiquetas crecen con container queries en contenedores pequeños (ajustado para un viewBox de unos 640 unidades): 17, 21 y 26 unidades por debajo de 520, 380 y 300 px, unos 10 px en pantalla en un teléfono de 320.

**Escenas de Visión en isométrico "anatomy" (2026-10-13, en la home por decisión del propietario):**

Las cuatro animaciones Lottie de las escenas A y B se han rehecho con la skill `anatomy`: los mismos storyboards (mismos tramos de progreso, mismas cámaras, mismas palabras de etapa), dibujados como maquetas isométricas de objetos reales en lugar de esquemas P&ID. La home usa estas (`SCENE_DRAWING` en `Vision.tsx`); las Lottie, sus JSON y `scripts/lottie/` siguen intactos y vuelven con `"lottie"`.

- **Qué representa cada una:**
  - _Agua_: estación de bombeo sobre un banco. Depósito con indicador de nivel de flotador, bomba en línea, toma de presión y retención, cruz y cinco líneas a arquetas (dos con válvula de compuerta y caudalímetro). La red se tiende desde el depósito, el agua la recorre, el nivel baja; LT, PT y dos FT se relacionan.
  - _Agroalimentación_: tanque por lotes con camisa, abierto por un lado (se ve subir el líquido y girar la turbina), accionamiento arriba, línea de llenado (fluye solo mientras se llena) y vapor a la camisa con válvula de control (fluye solo en la fase 2). Al lado, un registrador cuya pantalla muestra el rango esperado por fase y la temperatura medida. ST, TT y LT; el TT llega al registrador.
  - _Metalurgia_: horno de recalentar y desbaste de dos cajas. La pieza (12 → 9 → 7 de espesor, mismo ancho) se estira al pasar cada mordida, con conservación de volumen; rodillos y cilindros giran con la velocidad del metal en su sitio. Temperatura en la bóveda, vibración en la caja 1 y energía en la caja 2.
  - _Hacia dónde vamos_: zoom de potencias de diez sobre un mundo único. Transmisor de presión en su carrete (su pantalla muestra la señal), el skid de proceso con seis señales relacionadas (Hoy), la planta con el skid en cobalto y su límite dibujado alrededor (Siguiente) y varias plantas en red sobre un banco, con señales que salen de la nuestra (Objetivo).
- **Cómo se construye:** `node scripts/anatomy/build.mjs [id] [--audit]`. El kit de la skill está copiado en `scripts/anatomy/kit` (sin formatear ni lintar). Cada figura registra la forma real de cada pieza: el orden de pintado sale de la geometría (`settle`) y `--audit` prueba que no hay tuberías atravesando nada, piezas flotando o hundidas, ni cruces mal ordenados. Las cuatro pasan el audit y la comprobación de finales de línea de la skill.
- **Salida:** `public/animations/anatomy/<id>.svg` (dibujo estático, datos de trazado en pasos relativos) y `<id>.json` (línea de tiempo). Con gzip: agua 53 KB, agroalimentación 41 KB, metalurgia 29 KB, zoom 103 KB (las Lottie eran de 2 a 13 KB). Se cargan fuera del scroll: ver «Rendimiento del scroll con las figuras anatomy».
- **Zoom por niveles:** el zoom es de unas 200 veces. Cada nivel (transmisor, skid, planta, red) se dibuja a su propia escala y la cámara escala cada grupo, así cada pieza conserva su precisión. Los niveles fuera de cuadro no se dibujan (`display: none`), y el skid detallado cede el sitio a una versión pequeña en cobalto al pasar a la planta.
- **Todo va con el scroll:** `ScrubFigure` (`data-display`) carga el SVG y la línea de tiempo y sigue el progreso de la escena con el mismo suavizado que `ScrubLottie`. También lo que se repite (ventilador, caudal, turbina, la señal en la pantalla, los trazos de las relaciones) avanza con el progreso: cada figura recorre `span` segundos de movimiento de 0 a 1 (8 en los sectores, 30 en el zoom). Si la página no se mueve, la figura tampoco: comprobado en la home con capturas repetidas idénticas. Movimiento reducido: estado final. `player.ts` no depende de React; el build lo inyecta en las vistas previas (`?play` recorre el progreso solo).
- **Colores:** los tonos del kit salen de los tokens semánticos (papel, bordes, texto) y el único acento es el cobalto, con el mismo significado que en las Lottie: lo que lee ATLAXIA (instrumentos, relaciones, caudal). Sin colores de estado: la pieza caliente de metalurgia va en neutro para no chocar con el ámbar de desviación.
- **Interruptor:** `WhereScene` y `SectorsScene` aceptan `drawing="lottie" | "anatomy"` (por defecto `lottie`); la home pasa `"anatomy"`. Storybook: "Sections/Vision scenes" (ambas versiones, ES, EN y móvil) y "Data display/ScrubFigure".
- **Vistas previas:** `scripts/anatomy/preview/<id>.html` (fuera de git) con la lámina de la skill y un deslizador de progreso, para `capture`, `drive` y `lines` de la skill.

**Rendimiento del scroll con las figuras anatomy (2026-10-13):**

Con scroll rápido por Visión la página daba tirones cuando aparecían las figuras. Se midió antes de tocar nada y después de cada cambio, en Chrome real (no headless) controlado por CDP: rueda a unos 5.000 px/s con Lenis activo, desde cuatro pantallas antes de la escena A hasta el final de la B. Escritorio 1440 × 900 a 2x con la CPU normal (M1 Pro, 120 Hz) y 4 veces más lenta; móvil 390 × 844 a 3x con gestos táctiles y CPU 4×. Long Animation Frames, intervalos entre rAF y una traza de rendimiento por pasada. Mediana de 3 pasadas, antes y después seguidas en la misma sesión (entre sesiones hay hasta un 10 % de deriva).

- **Causas confirmadas** (por traza y quitando una cosa cada vez):
  - _Restilado de figuras enteras en cada frame._ `--scene-progress` cambia en cada frame y se hereda, así que se restilaban los 1.600 a 3.600 elementos de cada figura (3.275 por cambio en la escena A). En la B, además, el `--t` de las ParallaxLayer que envuelven cada sector, también heredado y dependiente del progreso: 3.552 elementos por frame.
  - _Estilo y layout forzados a mitad de frame._ Cada escena leía `getBoundingClientRect` en su rAF después de que la figura escribiera en el suyo: 31 ms por frame a 4×.
  - _Máscaras SVG._ Cada relación se dibuja a través de una máscara (un trazo ancho de su propia línea) que se compone fuera de pantalla en cada repintado, y las relaciones repintan en cada frame porque sus trazos corren. Sin máscaras, el tiempo de GPU bajaba a la mitad.
  - _Carga en mitad de la escena._ Los sectores 2 y 3 están a los lados del carril horizontal y el IntersectionObserver (margen solo vertical) los cargaba en mitad de la escena B: frames de 104 a 127 ms a 4×.
  - _Cientos de puntos de textura con `opacity`._ Cada uno es su propio efecto de composición y la página volvía a repartir capas (layerize) en cada frame.
- **Descartado por medida:** el desenfoque del halo (−2 % de GPU una vez arregladas las máscaras), `vector-effect: non-scaling-stroke` (solo cuesta layout y el zoom lo necesita), el `mask-image` de borde de la escena A, el `mix-blend-mode` de los líquidos y la doble suavización con Lenis (el coste está en cada seek, no en el bucle).
- **Cambios:**
  1. `ScrubFigure.module.css`: `--scene-progress: initial` en el marco de la figura. Nada dentro lo lee.
  2. `ParallaxLayer`: su progreso pasa a `--parallax-t`, registrado con `@property` como no heredado; solo lo lee la propia capa. Mismos valores calculados (comprobado en la escena B).
  3. `ScrollScene`: un solo bucle para todas las escenas. En cada frame mide todas y después publica, y `SceneProgress.frame()` deja que quien suaviza (ScrubFigure) dé su paso en ese mismo frame, después de las lecturas. ScrubFigure ya no tiene rAF propio, y el player no hace nada si el progreso no cambia.
  4. `player.ts`: en una pista de dibujo cuyo trazo es el de una máscara, la línea enmascarada se oculta hasta que empieza a dibujarse y la máscara se retira al completarse.
  5. `ScrubFigure/loader.ts`: los archivos se piden cuando la página ha cargado y está ociosa (con Save-Data, solo al acercarse). Cada figura se parsea en un `<template>` (inerte) y entra en su propio intervalo ocioso, una cada vez y con un frame dibujado entre dos, ya posicionada: el seek va antes de insertarla, así lo que todavía no se ve nunca se estila. Una figura que se acerca a la pantalla pasa delante. A 4×, la del zoom cuesta una tarea de 38 ms y un primer frame de 51 ms poco después de cargar, con la página en el hero; no se ha troceado más.
  6. Puntos de textura con `fill-opacity` en lugar de `opacity`: los mismos píxeles (un punto no tiene trazo), sin un efecto por punto.
- **Resultado** (antes → después):

  Mediana de 3 pasadas, código final, antes y después seguidos. "Ocupado" es el tiempo del hilo principal durante el recorrido; los frames lentos superan 1,5 veces el intervalo de refresco (120 Hz).

  | | Escritorio, CPU normal | Escritorio, CPU 4× | Móvil, CPU 4× |
  | --- | --- | --- | --- |
  | Frames de más de 50 ms | 0 → 0 | 20 → 0 | 27 → 0 |
  | Long Animation Frames | 0 → 0 | 13 → 0 | 26 → 0 |
  | Tareas largas | 0 → 0 | 18 → 0 | 22 → 0 |
  | Frame más largo | 42 → 17 ms | 142 → 41 ms | 125 → 42 ms |
  | Frames lentos | 65 → 1 | | |
  | Tiempo perdido en frames lentos | 701 → 8 ms | 1.852 → 1.087 ms | 2.940 → 2.118 ms |
  | Hilo principal ocupado | 1.987 → 1.479 ms | 3.773 → 3.133 ms | 6.234 → 5.367 ms |
  | Script | 725 → 281 ms | 1.432 → 687 ms | 1.836 → 1.017 ms |
  | Recálculo de estilo | 735 → 181 ms | 1.120 → 425 ms | 1.426 → 588 ms |
  | GPU (hilo principal) | 1.541 → 1.100 ms | | |

  Paso a paso (escritorio; cada fila incluye las anteriores; entre filas hay deriva de sesión):

  | Paso | CPU 4×: frames de más de 50 ms | CPU 4×: ocupado | CPU normal: frames lentos | CPU normal: GPU |
  | --- | --- | --- | --- | --- |
  | Antes | 20 | 3.807 ms | 63 | 1.482 ms |
  | 1. Figura aislada de `--scene-progress` | 13 | 3.666 ms | 42 | 1.611 ms |
  | 2. Bucle único de escenas | 11 | 3.343 ms | 41 | 1.630 ms |
  | 3. `--parallax-t` no heredado | 4 | 3.302 ms | 39 | 1.643 ms |
  | 4. Máscaras solo mientras dibujan | 4 | 3.177 ms | 5 | 1.088 ms |
  | 5. Carga en tiempo ocioso | 0 | 3.291 ms | 1 | 1.099 ms |
  | 6. Puntos con `fill-opacity` | 0 | 3.105 ms | 1 | 1.128 ms |

  Empezando el scroll justo al cargar la página (CPU 4×), las cuatro figuras ya están dentro antes de llegar a la escena: 0 tareas largas (antes 18) y frame más largo de 34 ms (antes 124).

- **Comprobación visual:** capturas de las dos escenas en 15 puntos de progreso, antes y después. Solo diferencias de antialiasing: bordes de algunos trazos de la línea de límite de la planta y de los extremos de las relaciones, y redondeo en el skid mientras se desvanece (como máximo 73 de 255 en píxeles sueltos). Ninguna forma cambia.
- **Probado y descartado:** `contain: size layout style` en el marco de la figura (alrededor de un 3 % menos de hilo principal, pero desplaza la figura de la escena A una fracción de píxel) y una capa de composición propia para el SVG (más GPU, sin ganancia clara).
- **Límite actual:** a 4× los frames de las escenas siguen en unos 33 ms (sin figuras, unos 17 ms). Lo que queda es layerize, pintado y layout de miles de trazados que cambian con el scroll. Bajar más pide figuras con menos elementos (el builder y `--audit`), con riesgo de cambiar el dibujo.

**Fluidez de toda la home (2026-10-17):**

El propietario notaba transiciones que no iban del todo suaves. Se midió toda la home, no solo Visión, y de forma agnóstica al hardware: en lugar de milisegundos, que dependen del equipo, se cuenta el trabajo por frame (elementos restilados, objetos de layout, layouts forzados, superficie repintada con `LayerTree.layerPainted`, frames dibujados en reposo y desplazamiento por frame de los saltos). El scroll avanza un número fijo de píxeles por frame, así cualquier máquina dibuja los mismos frames. Escritorio 1440 × 900 y móvil 390 × 844 a 2×, con el puntero sobre la página como un visitante real.

- **Causas confirmadas:**
  - _Saltos del menú:_ `lenis.scrollTo` con lerp avanza el 10 % de lo que falta en cada frame. Desde el hero a «Qué hacemos» o «Contacto», de 5 a 9 frames movían más de una pantalla cada uno (hasta 7.120 px en uno). Además aterrizaban 80 px antes: el margen se descontaba dos veces.
  - _Rejilla de Visión:_ dos máscaras compuestas (`mask-composite: intersect`) en una capa que se mueve repintaban casi una pantalla por frame. Cualquiera de las dos máscaras sola no repinta.
  - _Página nunca en reposo:_ `autoRaf` de Lenis y los bucles de NodeGraph (`stroke-dashoffset` y el pulso, que además relanza el layout del SVG) corrían en toda la página aunque el grafo no se viera: 55 a 60 frames por segundo con la página quieta, en todas las secciones.
  - _Lecturas de layout:_ con un ratón sobre la página, HeroDial leía `getBoundingClientRect` en cada frame de scroll, en cualquier sección.
- **Cambios:** Lenis con bucle propio que duerme; saltos con duración, corte y deslizamiento y sin el margen doble; rejilla con una sola máscara (el degradado radial pasa al fondo; mismos píxeles, diferencia máxima 1/255); `PauseOffscreen` en NodeGraph y en el hero (sustituye a `HeroCanvas` y trae su propia regla CSS de pausa); HeroDial solo con el hero en pantalla (lee el `data-paused` de su `PauseOffscreen`); suavizado por tiempo y no por frame en ScrubFigure, ScrubLottie y HeroDial (`followShare` y `createFrameClock` en `lib/motion`, con el timestamp del frame de las escenas), igual a 60 o 120 Hz y sin atascarse si se pierde un frame.
- **Resultado** (main → rama, mismo build y mismo recorrido):

  | Por frame, recorriendo Visión | Escritorio | Móvil |
  | --- | --- | --- |
  | Superficie repintada | 1,98 → 0,91 pantallas | 1,84 → 0,78 |
  | Pasadas de layout | 1,95 → 0,85 | 1,76 → 0,61 |
  | Layouts forzados (toda la escena) | 491 → 66 | 251 → 1 |
  | Elementos restilados | 90 → 63 | 91 → 66 |

  En reposo, Visión, Qué construimos, Quiénes somos y Contacto pasan de 55 a 60 frames por segundo a 0. Siguen dibujando el hero y Qué hacemos mientras su animación está a la vista, que es lo previsto. En los saltos largos queda un único frame de más de una pantalla, el corte intencionado. El coste de carga de las figuras no cambia (tareas largas iguales a las de main).
- **Descartado, con medida:**
  - _Locomotive Scroll:_ la versión 5 es Lenis 1.3.17 por dentro (más antigua que la nuestra). La 4 y GSAP ScrollSmoother mueven la página con transforms y rompen `position: sticky`, del que dependen las escenas.
  - _Scroll nativo sin Lenis:_ con ratón en Safari o en macOS cada golpe de rueda salta 100 px de una vez. Es lo que pasa también con «reducir movimiento» activado, porque entonces la web no monta Lenis a propósito.
  - _Capas propias para lo que se mueve en las figuras:_ por elemento, 22 pantallas repintadas por frame; en dos capas por figura, 12 (el lienzo del zoom es enorme).
  - _Aplanar en el navegador las partes estáticas de las figuras:_ el 95 % de los trazados de cada figura nunca cambia por sí solo. Convertir cada tramo estático en una imagen SVG bajó los elementos de las figuras de sectores de 1.600 a 1.900 a 235 a 526, y los trazados por redibujar un 80 %, con los mismos píxeles. Pero medir cada tramo obliga a estilar y maquetar la figura entera al cargarla: tareas de 0,3 a 0,45 s por figura (hasta 2,4 s a 4×), que bloquean la rueda porque Lenis la escucha en el hilo principal. Queda como siguiente paso, hecho en el builder (ver Pendientes técnicos).
- **Límite que queda:** Visión sigue en unos 63 elementos restilados y 0,9 pantallas repintadas por frame, casi todo por las figuras: los bucles (caudal, ventiladores) son la mitad del restilado.

**Reestructuración de la home y posicionamiento (2026-10-17 y 18):**

Contenido y orden aprobados por el propietario (ver `CONTENIDO.md`). Lo técnico:

- **Bloque del equipo (`EdgeShowcase`, `sections/Edge`):** justo tras el hero, fuera del índice. La foto del equipo cruza un titular grande; sobre el equipo, el texto pasa a color papel con una copia del titular enmascarada por el alfa de la propia imagen (sin medir nada: la copia se maqueta a `100cqw`). Parallax solo con `animation-timeline: view()` y `translate`, sin script ni trabajo en reposo; sin soporte o con movimiento reducido, la composición final. Margen superior de 1,5 veces `--space-section` para separarlo del hero.
- **Entrada siempre por el hero (`lib/entryScroll.ts`):** script en línea en el `<head>`, antes de la redirección de idioma. `scrollRestoration = "manual"` y quita el `#fragmento` de la dirección antes de que el navegador salte a él. Excepción: cambiar de idioma mantiene la sección (navegación nueva desde otra página del sitio, por `document.referrer`); recargar o llegar de fuera, no. Vuelve a `"auto"` tras cargar, para que Atrás y Adelante entre secciones sigan funcionando, y a `"manual"` en `pagehide`: Chrome lee el modo que deja la página saliente, no el que pone el script de la siguiente. Comprobado en Chromium: enlace con `#vision`, recarga tras bajar, recarga con `#building`, cambio de idioma y Atrás.
- **Atrás tras un salto del índice:** `SmoothAnchorScroll` hace el `pushState` antes de mover la página. Antes lo hacía después del corte de los saltos largos y Atrás volvía una pantalla antes del destino, no al punto de partida.
- **Separador entre bloques (`Section.module.css`):** un pseudo-elemento por sección, sin marcado: línea fina entre los márgenes del marco y una cruz de registro en cada extremo. Donde cambia la superficie (claro u oscuro) solo quedan las cruces.
- **Escenas fijas con coreografía (`ChoreographedScene`, `lib/choreography`):** usadas por Qué hacemos y Qué construimos. Cues declarativas (opacidad y transform) que dan a la vez el movimiento y las versiones estáticas (`CueSnapshot`). Motor propio sin dependencias: un bucle para todas las escenas, solo lee `scrollY` y mide con ResizeObserver; el recorrido sale del alto del escenario fijo (100svh), no de `innerHeight`, así no se adelanta cuando la barra del navegador móvil se recoge. Al desmontarse deja pintado el último estado. Versión estática sin JavaScript, con movimiento reducido desde el primer pintado (CSS, sin esperar a la hidratación) y en pantallas de menos de 36rem de alto, donde el escenario de una pantalla cortaba el texto (Qué hacemos perdía hasta 345 px en un móvil apaisado).
- **Qué hacemos:** cinco pasos sobre una gráfica de un día de una estación de bombeo (`illustration.ts`, con tests que comprueban que los números sostienen el copy). Dos dibujos de la gráfica, ancho y estrecho, para que las etiquetas mantengan su tamaño.
- **Qué construimos:** un plano a dos tintas; las capas se superponen en dos pasos mientras sus textos se apilan a la izquierda (cada texto sale antes de que entre el siguiente; un test recorre la coreografía y lo comprueba). En Influencias el plano se tumba (`rotateX`) y el grafo flota encima sobre postes. Los nombres de los nodos son HTML plano colocado con la proyección de la cadena de transforms (`NodeLabels`, `DOMMatrix`): dentro de una capa 3D Chrome rasteriza el texto a unos 0,7 de la densidad de pantalla y salía borroso. `NodeLabels` encuentra el escenario y la lámina desde su propio nodo para que la sección siga siendo un Server Component.
- **Evidencias externas (`EvidenceList`):** afirmación más fuente enlazada; cierra Visión («Por qué el agua, por qué ahora»).
- **Portadas de capítulo (`SectionIntro`, 2026-10-18):** Qué hacemos y Qué construimos se abren con una escena de pantalla completa que se lee con el scroll, como las páginas de un portfolio: número de capítulo grande y tenue (relleno, no contorno: el contorno enseña los solapes internos del glifo), título que se enciende palabra a palabra con su parte clave en el acento, y la entradilla frase a frase en un mismo sitio (cada frase sale antes de que entre la siguiente). En Qué construimos, al lado, tres capas que se apilan y la cuarta, aprendida, que se eleva. Qué hacemos es solo portada (título grande y una línea, «Cinco pasos, de la primera medida al primer diagnóstico»): una primera versión con entradilla y un dibujo de bomba, caudal y nivel contaba lo mismo que los pasos, y el propietario prefirió dar el protagonismo a los pasos. Versión estática: cabecera con la entradilla entera y el dibujo terminado. El contenido vive en `intro` (frases y énfasis); un test comprueba que cada énfasis está en su texto. **Título en pantallas anchas y bajas (2026-10-19):** sin figura, el título de la portada se ajusta también al alto, con tope en 16svh. En Qué hacemos, en inglés, a 1440 × 577 y 1920 × 600, el título, a su tamaño de ancho, no dejaba sitio en el escenario fijo: el antetítulo («02 What we do») quedaba bajo la barra y la entradilla tocaba el borde inferior. Desde unos 780 px de alto el tope no actúa (124 px a 900, 128 a 1080). Medido en once tamaños, de 1024 a 2560 px de ancho y de 577 a 700 de alto, ES y EN: ninguna portada se corta.
- **«Por dentro» cierra la escena de los pasos:** sexto tramo, debajo de los cinco títulos, todos encendidos como resumen.
- **Quiénes somos en texto (2026-10-18, revisado el mismo día):** el propietario pidió más texto en lugar de portada con figura, como Forgis (ver `REFERENCIAS.md`, segunda ronda), y después que la entrada fuera como la de Qué hacemos. Portada (`SectionIntro`, «04», título que se enciende con «a la planta» en el acento y una sola línea); tres capítulos (Origen, TRUEDATA, ATLAXIA) junto a un índice numerado (`StickyIndexStory`, `variant="chapters"`); cada párrafo abre con la frase que lo resume, en gris, y los hechos de cada capítulo cierran en casillas como un cajetín. El índice espera fijo en la línea de lectura (`stickyAlign="center"`) y cada título de capítulo lleva su número en el acento (patrón de Vectr): antes iba pegado arriba con una columna vacía debajo. El equipo sale de los capítulos y pasa a su propia sección (ver «Equipo»). La frase que se encendía al cruzar la pantalla (`ScrollTextReveal` con `pin={false}`) sobraba con la portada: la variante sigue en el componente, con su story. Texto alineado a la izquierda: el justificado de Forgis deja huecos en móvil.
- **Portada probada y descartada en Visión y Quiénes somos (2026-10-18):** se probó `SectionIntro` con una figura de estaciones encendiéndose frase a frase. El propietario prefirió dejar Visión como estaba y contar Quiénes somos en texto. La figura no se incorporó.
- **Versión estática de las portadas:** usa los márgenes de página de un `Container`. Sin ellos, con «reducir movimiento» en móvil, el texto tocaba el borde izquierdo.
- **Qué hacemos, pasos que se apilan (2026-10-18):** a petición del propietario, cada paso llega en grande («01 Observa», con el número en el acento) y su texto justo debajo; al pasar al siguiente, el texto sale, se atenúan solo las palabras del título (opacidad 0,6: 4,8:1 sobre el papel; con 0,45 quedaban en 2,99:1); el número se queda en el acento a pleno contraste (atenuado bajaba a 2,86:1) y el siguiente llega en la fila de abajo (patrón de Vectr). Al cerrar, los cinco títulos encendidos y «Por dentro» debajo. Las filas están reservadas desde el principio; el texto de cada paso cuelga de su título sobre las filas que aún no se ven, así que nada salta. Una sola lista con `h3` reales: desaparece el índice duplicado oculto a los lectores de pantalla. Los tests recorren la escena: nunca dos textos a la vez, cada título visible desde que llega, «Por dentro» solo al final. En pantallas estrechas la gráfica ocupa todo el ancho y debajo van los cinco títulos y el texto más largo: la altura necesaria crece con el ancho (857 px a 390, 934 a 430, 1026 a 540, 982 a 768, 1106 a 959). Unas bandas medidas pasan a la versión estática por debajo de lo necesario; a 390 de ancho el corte está en 864 px (con 840, «Por dentro» quedaba bajo la barra inferior en inglés entre 841 y 855 px de alto; lo detectó QA). En 412 × 915, 768 × 1024 y 820 × 1180 la escena se fija sin cortes; la mayoría de móviles más bajos (390 × 844 incluido) ven la lista estática. La versión anterior ya cortaba 37 px en inglés a 390 × 664. **Móvil rehecho el 2026-10-20** (ver «Móvil y bloque del equipo»).
- **Línea de lectura dentro de un iframe (`useActiveSection`, 2026-10-18):** el observador usa el propio documento como raíz (`root: document`). Con la raíz implícita, una página mostrada en un iframe de otro origen (la vista previa en un artifact, un embed) ignora el `rootMargin`: la línea de lectura pasaba a ser toda la pantalla y el índice marcaba el capítulo anterior mientras asomara. Si el navegador no admite un documento como raíz, vuelve a la raíz implícita. Afecta también a la barra flotante y a `StickyStory`.
- **Equipo, sección propia (2026-10-18 y 19):** a petición del propietario, el equipo deja Quiénes somos y va en una sección aparte (`sections/Team`, `id="team"`), con la superficie `inset` para distinguirla del papel de Quiénes somos y del oscuro de Contacto. Cabecera («Equipo», «Equipo fundador» en display y la frase de entrada) y después `TeamGallery`: los tres fundadores en fila, con el nombre y el cargo dentro de la foto, sobre un degradado oscuro. En pantallas anchas una ficha está abierta (la primera al cargar): se ensancha y enseña «Perfil», «En ATLAXIA» y su LinkedIn mientras las otras se estrechan. Pasar el ratón o el foco la previsualiza, pulsar (o Enter) la fija y Escape cierra; el nombre es un botón con `aria-expanded`. Las fichas están siempre en el documento, así que un lector de pantalla las lee todas. En móvil no hay hover: las tres van apiladas con su ficha a la vista. Con reducir movimiento, el cambio es instantáneo. Sin JavaScript, las pantallas anchas se quedan en la maqueta de tablet (foto y ficha al lado, las tres a la vista): la fila exige `scripting: enabled`, porque sin scripts el nombre no es botón y en táctil las fichas cerradas no se podrían abrir. El degradado bajo el nombre es denso hasta su primera línea: con el primero, más suave, el nombre estrecho (20 px) bajaba a 3,4:1 sobre la camisa clara; ahora el peor píxel queda a 7,9:1 o más, abierta o estrecha, en cinco tamaños. Primera versión, descartada el 2026-10-19: un recorrido lateral fijado (una persona por tramo); el propietario prefirió ver a los tres juntos. Fotos: las mandó el propietario el 2026-10-19; se recortan a 4:5 y se sirven en AVIF y WebP a 480 × 600 y 960 × 1200 (`public/media/team/`, de 10 a 42 KB). La de David va en espejo, a petición suya, hecho al generar los archivos. Sin foto, la ficha dibuja las iniciales en el marco del plano (queda para futuros miembros). LinkedIn: enlaces del propietario; no se leen los perfiles (LinkedIn devuelve 999 a peticiones automáticas), así que la trayectoria ampliada sigue pendiente. Entra en la navegación el 2026-10-19, a petición del propietario. **Más compacta (2026-10-19):** el propietario la vio demasiado alta (1008 px a 1440 × 900, con 820 de pantalla útil). Ahora usa márgenes compactos; la cabecera pasa a dos columnas en pantallas anchas (`SectionHeader layout="split"`: título a la izquierda, entrada a su pie a la derecha); y la fila toma su alto de la pantalla además del ancho: `TeamGallery` admite `--gallery-row-height` y Equipo lo fija en `clamp(20rem, min(36vw, 100svh - var(--nav-offset) - 15rem), 36rem)`. Al pulsar «Equipo» se ve la sección entera, cabecera y fila, de 960 × 700 a 2560 × 1440 (800 px a 1440 × 900). En móvil y tablet el retrato es cuadrado en vez de 4:5 (unos 90 px menos por persona). Foto de David sustituida el 2026-10-19 por la que mandó el propietario, también en espejo. **Habilidades (2026-10-19, a petición del propietario):** dos filas más en la ficha, «Habilidades técnicas» y «Habilidades sociales», con las habilidades como etiquetas de línea fina, como las anotaciones de un plano. `TeamGallery` acepta como valor de una fila un texto o una lista; la lista se dibuja como `ul` de etiquetas bajo su `dt`. Para que la ficha, más larga, quepa junto a la foto: es más ancha (`clamp(17rem, 30vw - 1rem, 28rem)`), sus filas son más prietas, las etiquetas van a 12 px en la fila y la fila de fotos aprovecha más alto (tope de ancho de 36vw a 42vw). Si aun así no cabe (solo pasa a 960 × 700, 24 px), la ficha crece hacia abajo dentro del margen de la sección en vez de perder sus primeras líneas: la casilla recorta solo en horizontal (`overflow-x: clip`). Medido de 960 × 700 a 1920 × 1080, ES y EN: ninguna ficha se corta. El contenido salió de un borrador sacado solo del cargo y de los hechos ya aprobados; el propietario lo revisó y añadió «Ventas» a Jorge. **Cambio de persona más natural (2026-10-20, a petición del propietario):** al pasar de una persona a otra el movimiento «saltaba». Medido fotograma a fotograma: la foto que se abría se pasaba de su 4:5 y se ampliaba hasta 1,09 veces para volver a 0,96; el nombre cambiaba de tamaño con el ancho y pasaba de dos líneas a una a mitad de camino; el ancho apenas se movía los primeros 150 ms y luego corría (`flex-grow` no interpola en línea recta); y al cruzar el hueco entre dos fichas la fijada empezaba a reabrirse. Ahora un solo valor, `--team-open` (registrado con `@property`), es lo único que transiciona, y de él salen en cada fotograma los anchos, el retrato, el nombre y la ficha. Los anchos van en línea recta; el retrato pasa de su ancho estrecho a 4:5 sin pasarse, así la foto no cambia de escala y el marco solo descubre más; el nombre y su margen van en unidades del retrato (`cqi`) sin topes, así escala con él y conserva sus cortes de línea; el cargo se compone al ancho abierto (no se recompone) y aparece con la ficha, solo en la abierta; la ficha viaja pegada al borde derecho del retrato y aparece en la segunda mitad. El hueco entre fichas es un borde transparente de la ficha de la izquierda, así el puntero siempre está sobre alguna. Curva `cubic-bezier(0.32, 0.72, 0, 1)` en 540 ms: responde al instante y frena despacio. Medido a 960 × 700, 1280 × 600, 1440 × 900 y 1920 × 1080: ningún nombre cambia de número de líneas, ningún retrato se ensancha y vuelve, y la foto mantiene su escala (salvo a 1280 × 600, donde las estrechas son algo más anchas que 4:5 y la foto baja un 2 % de forma continua). El nombre estrecho queda en 17 px a 1440 y 13 px a 960. **Ficha de Jorge (2026-10-20, texto del propietario):** «En ATLAXIA» pasa a «Desarrolla la plataforma y gestiona el marketing, la estrategia comercial y las relaciones con clientes.» y las habilidades técnicas a «Desarrollo full-stack», «Diseño UI/UX» y «CRM y automatización»; en inglés, adaptado.
- **Bucle de mejora (`ProcessFlow`, prop `loop`):** línea de vuelta del último paso a uno anterior; no se dibuja si el paso de origen no existe o no queda antes del último.

**Móvil y bloque del equipo (2026-10-20, a petición del propietario):**

- **Qué hacemos en móvil, un paso cada vez:** por debajo de 48rem la gráfica sigue arriba y los pasos se turnan en un mismo hueco debajo: llega el paso con su número y su texto a todo el ancho, y al llegar el siguiente se va entero. Al final, «Por dentro» en el mismo sitio. Encima de los pasos, una barra en cinco tramos que se llena según se leen (`tick-*`). Las mismas cues que en escritorio: cada paso tiene un marco (`step-*`) que en móvil se lleva título y texto, y que en pantallas anchas no tiene caja propia (`display: contents`), así que allí no cambia nada. Para que la escena quepa en más móviles, el dibujo estrecho de la gráfica tiene el nivel más bajo (124 unidades en vez de 150, 326 → 300 de alto), la gráfica no pasa de 24rem de ancho (sus etiquetas siguen a 11 px) y el margen inferior se ajusta a la barra flotante. Alto necesario medido cada 8 px de ancho, ES y EN: hasta 736 px por debajo de 392 de ancho (los niveles bajo la gráfica ocupan dos líneas), 719 hasta 487 y 699 por encima; antes, 857 a 390. Cada franja pasa a la versión estática justo por debajo. Con la barra del navegador desplegada, un iPhone de 6,1" en Safari (unos 660 px útiles) sigue viendo la lista; los Android de 412 de ancho y los iPhone grandes, la animación.
- **Portada de Qué construimos en móvil, sin dibujo:** `SectionIntro` deja la figura fuera por debajo de 48rem, también en la versión estática; el título toma entonces el tamaño de una portada sin figura. Se probó también quitar el plano de la escena de las capas (sus etiquetas bajan a 6 a 8 px), pero el propietario pidió recuperar su animación el mismo día: la escena sigue como estaba.
- **Bloque del equipo centrado otra vez:** con el tope en svh de R6, en portátiles bajos (1536 × 730, 1280 × 720, 1366 × 768) el titular encogía pero su caja seguía igual de ancha, y las dos líneas se quedaban en los bordes con el equipo solo en medio. Ahora la caja se estrecha con el titular (como mucho 13 veces su tamaño, la proporción de 1440 × 900), así que la composición es la de antes, a escala, y sigue cabiendo en pantalla. En 1440 × 900, 1920 × 1080, 2560 × 1440 y en móvil no cambia nada (medido).
- **`next dev` y `AGENTS.md`:** el servidor de desarrollo de Next 16 añade un bloque propio al final de `AGENTS.md`. El propietario no quiere cambios en ese archivo: se restauró, y las medidas se hacen con `next build` sobre una copia. Para evitarlo en local hay que poner `agentRules: false` en `next.config` (decisión pendiente).

---

- **Qué hacemos, el grafo en el paso 5 (2026-11-30):** en «Señala dónde», cuando la marca «aquí» ya está en la gráfica, la gráfica deja paso a la misma estación de bombeo dibujada como grafo, que se queda hasta el final («Por dentro» habla de esa red de grafos). Sale de la vista «Grafo XAI» del producto (`Atlaxia/src/front/src/components/anomaly-management/xai/` y `docs/xai-graph/XAI-graph.md`): cada nodo es una señal, cada arista una relación aprendida dirigida, la señal principal va rellena con un anillo, sus relaciones en el acento y el resto atenuado, y las señales se agrupan por proceso. Se toman también dos principios del producto: el grafo aprendido no es la topología física y los sensores observan equipos (el depósito no es un nodo: es lo que mide LT-101). Lo que la web añade: cuadrados para los actuadores (bomba y válvula), al modo de un P&ID, y los procesos como cajas de plano en lugar de envolventes. Comparte caja con la gráfica (mismos dos dibujos, 720 × 388 y 340 × 300), así que en móvil no cambia ninguna altura medida; los niveles 4, 3 y 2 de debajo cuadran con el nodo, el proceso y la planta. Versión estática: la gráfica terminada y el grafo debajo, cada uno con su marco (`arrangement="stacked"`). Componente nuevo `ExplanationGraph` en vez de ampliar `NodeGraph`: aquel no tiene dirección, tipos de nodo ni grupos, y anima en bucle; este es un dibujo estático y el movimiento lo pone la escena.
- **Capas de Qué construimos, texto (2026-11-30, a petición del propietario):** Física sin «depósitos» (un depósito es un equipo) ni «procesos» (los cuenta Funcional); Red OT enlazada con Física («las señales de esos sensores viajan…»); Funcional más técnica, del modelo de información del producto (procesos como grafo dirigido de etapas, señales agrupadas por proceso, contraste con lo aprendido); Influencias contada como la coherencia de la planta. Sale «con cuánto retardo»: la adyacencia aprendida del producto es dirigida y ponderada, sin retardo.
- **Integración, escena guiada por el scroll (2026-11-30, a petición del propietario):** sustituye al vídeo en bucle con botón de pausa de la primera versión, que el propietario rechazó: tenía que funcionar con el scroll y contar todo el proceso. Ahora es una escena fija (`ChoreographedScene`, 9 alturas de pantalla, en `src/sections/Building/Integration/`): a la izquierda un raíl de cuatro tramos que se llena al leer y el paso en curso; a la derecha un dibujo por paso que releva al anterior. 1, Llegamos a la planta: calco de **Atlaxia Ontology**, el configurador de planta del producto (`Atlaxia/jsonFormatter`, nombre del propietario), con su cabecera, Documentación, breadcrumb, tarjetas, «+ Agregar Sensor», los grupos con borde azul, «Guardar y Volver» y Descargar; el cursor pulsa, el sensor PT-102 se escribe letra a letra con el scroll, se guarda y se descarga el JSON. 2, red OT: el JSON vuela al ordenador ATLAXIA, se abre el permiso del responsable de OT y fluyen los datos en un solo sentido. 3, entrenamiento: la señal de ese sensor, el tramo normal, lo esperado y la revisión con los operadores que deja un histórico etiquetado. 4, en marcha: seis semanas con su ventana de reentreno. Datos de ejemplo de una estación de bombeo genérica, sin el nombre antiguo del producto ni clientes. Todo en HTML y SVG dibujado en `em` (10 px de diseño = 1 em, tamaño de letra según el ancho del contenedor), así que escala sin imágenes; un diseño ancho (760 × 560) y uno compacto (360 × 440) elegidos por container query a 34rem. Con movimiento reducido, sin JS o en móviles de menos de 40rem de alto se ve la versión estática: cada paso con su dibujo terminado. Se retiran `LoopVideo`, los vídeos y `docs/demos/ontology/`.
- **Integración, sección propia; fuera «El producto hoy» (2026-11-30, a petición del propietario):** «Qué estamos construyendo» mezclaba tres cosas (la ontología, el producto hoy y la integración). Queda solo con el producto, la ontología en cuatro capas. Integración pasa a ser el capítulo 04 del menú (`integration`, icono `Plug` en móvil), con su portada de capítulo y la escena; Quiénes somos, Equipo y Contacto pasan a 05, 06 y 07. «El producto hoy» desaparece porque repetía otras secciones: la tabla LT-101 con niveles de 0 a 5 es el ejemplo de los pasos 4 y 5 de Qué hacemos; «Solo lectura» y «Aprende de su planta», lo que ya dice Qué hacemos; «Sus datos se quedan en la planta», el bloque del ordenador tras el hero. Se reparte así: las tres garantías van cada una al paso en que se cumplen (solo lectura al conectarse a la red OT, aprende de lo normal al ajustar el modelo, datos en la planta en marcha); la frase de medida, el CTA de prueba acotada, la demo y la ficha técnica cierran Integración, de modo que se pide la prueba cuando ya se ha contado cómo es. La ficha técnica pasa de una etiqueta mono a una fila desplegable de todo el ancho. Salen el titular «No todos los problemas empiezan con una alarma.», la analogía de la orquesta, el párrafo de qué hace y «¿Gestiona infraestructuras del agua? Hablemos.»; siguen en el historial si se quieren recuperar.
- **Integración: normativa, seguridad y CTA grande (2026-11-30, a petición del propietario):** sale la ficha técnica. Al pie del escenario de la escena, en escritorio, una franja fija durante las cuatro fases con los objetivos de cumplimiento (CRA, NIS2, IEC 62443, ENS, ISO/IEC 27001); en móvil no cabe junto a la barra inferior y se omite, porque el bloque siguiente lo cuenta entero. Tras la escena, «Seguridad desde el diseño»: tres principios sacados del producto (identidad propia por enlace, decisión 0064 del repo Atlaxia; un único punto de escucha; se retira sin parar nada, porque nunca actúa sobre el proceso, decisión 0050) y cada norma con lo que supone para la planta, según `Atlaxia/docs/compliance/2026-06-04_nis2-ens-cra-research.md`. Respeta los vetos del negocio (DEC-022 y DEC-142 V1), confirmado por el propietario: ni «Zero Trust» ni «cumple» ni «certificado»; las normas son objetivos y se dice que no hay ninguna certificación; un test lo comprueba. Cierra un CTA a sangre del tamaño de un capítulo: la pregunta de la medida en tamaño display, los botones de prueba acotada y demo, y detrás una foto cenital de una depuradora (Ivan Bandura, Licencia Unsplash, `public/media/integration/`), en gris, tintada con el acento por CSS y fundida con la página por máscaras; AVIF de 960 y 1920 px (46 y 170 KB) con WebP de respaldo. Es una excepción, pedida por el propietario, a la regla de evitar fotos de archivo: se eligió una vista que se lee como un plano. La foto se asienta (escala de 1,12 a 1) al entrar en pantalla con una animación ligada al scroll en CSS, solo donde existe `animation-timeline` y sin movimiento reducido.
- **Integración: qué pide cada norma, corregido (2026-11-30, a petición del propietario):** presentar NIS2 y ENS como «objetivos» era falso: no obligan a ATLAXIA. Según `Atlaxia/docs/compliance` (informe regulatorio del 27 oct 2026 y hoja de ruta), solo el CRA obliga a ATLAXIA, como fabricante; NIS2 obliga al explotador, que la traslada a sus proveedores por contrato; el ENS solo se exige si un cliente público lo pone en el pliego, y la categoría la fija él; IEC 62443 e ISO/IEC 27001 son voluntarias. Cada norma lleva ahora a quién obliga. La franja de la escena pasa a «Marco normativo» y la nota dice que ya hay una primera autoevaluación del producto frente al CRA, el ENS, ISO/IEC 27001 e IEC 62443 (CISO Assistant, 26 oct 2026, hecho de la hoja de ruta) y ninguna certificación. Se sigue la lista del informe de lo que no se afirma sin evidencia o asesor: ni «cumple» ni «alineado con» ni «ciberseguridad por diseño» (el rótulo pasa de «Seguridad desde el diseño» a «Seguridad y normativa»). Los principios se rehacen con lo verificado: la identidad por enlace (ADR-0064) sigue en propuesta y sale; desde DEC-108 el producto ya no escucha la red, así que sale «un único punto de escucha» y el dibujo del paso 2 pasa de «Escucha sin intervenir» a «Lee sin intervenir». Quedan: permisos que decide su responsable de OT, sin nube en operación (internet solo para instalar y asistencia remota, «60» §5) y se retira sin parar nada. Un test impide «zero trust», «cumple», «alinead», «certificado», «por diseño» y «escucha» en la sección.

## Pendientes técnicos

- **Tags en modo claro:** cinco tonos están por debajo de 4,5:1 por decisión de consistencia. Tenerlo en cuenta en las capturas o réplicas del producto (etiquetas cortas, nunca como único portador de información: el icono y el texto ya lo cubren).
- **Aplanado de figuras en el builder:** generar en `scripts/anatomy` cada tramo estático como SVG aparte (límites y estilos resueltos al construir) y dejar al navegador solo sustituir el grosor de las líneas a la escala de la figura. Ganancia medida en un prototipo: 80 % menos trazados por redibujar en la escena de sectores. La figura del zoom no se puede aplanar así (la cámara escala hasta 200 veces).
- **Destino de despliegue de v2:** el soporte de `NEXT_PUBLIC_BASE_PATH` está preparado. CI no se configura hasta decidirlo.
- **Revisión de código, limpieza pendiente (2026-10-18):** `ChoreographedScene` tiene un modo `pinned` y una prop `engine` (con nombres de motores Motion y GSAP) sin uso en la home; el relleno del escenario (`--stage-top`, `--stage-bottom`) está copiado en Qué hacemos y Qué construimos y podría vivir en el escenario; Qué construimos no usa `SectionHeader`; `LIFT` y `ORIGIN` del plano se repiten a mano en su CSS. Ninguno es un fallo hoy.
- **Escenas de Visión en pantallas bajas:** no se han medido con el criterio de las escenas coreografiadas (texto cortado por el escenario).

## La planta que se construye y se lee: Qué hacemos (2026-12-13 y 14, rama exp/narrativa-actos)

**En la home desde el 2026-12-14** (antes, prototipo de Storybook): es el cuerpo de «Qué hacemos» (`src/sections/Capabilities`, con el recorrido en `src/sections/Plant/`; historia `Sections/Plant journey`). La portada de la sección (título y beats) se mantiene; el recorrido sustituye a la escena de los cinco pasos con la gráfica del depósito, cuyo código y textos (`chart`, `CoherenceChart`, `PlantGraph`, `illustration`) se han retirado. El hero con el símbolo no cambia.

- **Una planta, dos cámaras.** El plano es la huella real de cada equipo (casco convexo de sus sólidos grabados, sin boquillas, escaleras ni respiraderos) y la línea central de cada tubería. Los fotogramas del giro son esas mismas líneas proyectadas por cámaras que van de la vista cenital (elevación 90°) a la cámara isométrica del pitch (50° de acimut, 30° de elevación): un movimiento de cámara muestreado, no una interpolación de formas. Un morph directo del logo a la planta se descartó: son dibujos de naturaleza distinta y por el camino salen formas sin sentido.
- **Un solo generador.** `scripts/anatomy/plant/` es la copia de la planta del pitch de INCYDE (AtlaxiaBussiness, `decks/proyecto/examples/incyde-acto/plant`); `scripts/anatomy/plant-rise.mjs` la convierte en figura de `ScrubFigure` (`public/animations/anatomy/plant-rise.svg` y `.json`). Si cambia la planta del pitch, hay que volver a copiarla.
- **Peso.** Unos 1,0 MB de SVG (unos 215 KB comprimido) y 60 KB de línea de tiempo. Pendiente de rebajar antes de llevarlo a la home (planta quieta como imagen y SVG solo para lo que se mueve).
- **Móvil.** El dibujo mide 1,8 pantallas y se desplaza con la historia: primero el plano, luego el montaje, de izquierda a derecha. Con movimiento reducido, la planta terminada.
- **Capas sobre la planta (2026-12-13).** Una sola figura (`plant-rise`) cuenta toda la historia sobre la misma planta; la planta se atenúa mientras se lee una capa. Cinco momentos, en este orden (los cuatro primeros son capas de la figura; el quinto es HTML sobre el escenario):
  - «Lee»: los seis instrumentos, sus cables hasta el armario (se descubren a lo largo de su recorrido, del instrumento al armario: el dato viaja) y el equipo local con su pantalla.
  - «Relaciona»: cinco cadenas de relaciones en cobalto flotando sobre la planta, con un nodo por instrumento.
  - «Aprende»: un pequeño gráfico junto a cada instrumento con la banda de lo esperado (cobalto) y la señal observada (tinta). Entran del último depósito hacia la bomba, para terminar donde ocurre Detecta; las relaciones pasan a segundo plano.
  - «Detecta»: presión y caudal de la bomba 2 salen de su banda (la traza se deforma y su tramo fuera de la banda se dibuja en rojo), se ilumina en rojo la relación que las une y se marca en rojo la huella de la bomba en el suelo. Los otros cuatro gráficos se atenúan. El rojo es `--color-signal-deviation`, solo para la desviación.
  Los gráficos y las trazas son sintéticos (forma ilustrativa, sin datos): no es una medida. Los textos de Lee, Relaciona y Aprende son los aprobados de Qué hacemos (pasos 01 a 03); la línea del problema, el texto de Detecta y las marcas «Hoy» / «En desarrollo» vienen del pitch y están pendientes de aprobar (`TODO(owner)` en la story).
  - «Salidas» (último quinto de la escena): la figura se atenúa, se encoge y sube (CSS, sobre el progreso de la escena) y debajo entran tres tarjetas: **Panel** (una señal junto a su banda de lo esperado, con su anomalía marcada; Hoy), **Avisos** (nivel de anomalía de 0 a 5 por sensor, proceso y planta; Hoy) y **Agente** (la pregunta de la persona y la respuesta de ATLAXIA; En desarrollo, marco discontinuo). El texto del paso es el paso 05 de Qué hacemos tal cual. Son ilustraciones con datos sintéticos y lo dicen en pantalla: la captura real del panel de la demo la aporta David (la demo pública nombra SWaT, que la política de evidencia no permite publicar). Los textos de las tarjetas vienen del pitch y la escala 0 a 5 de Qué hacemos: `TODO(owner)`.
- **Conflicto de ejemplo.** El paso 04 de Qué hacemos cuenta el caso del nivel del depósito (LT-101) y el pitch, el de la bomba 2 (presión sube, caudal baja). El prototipo usa el del pitch porque es el de su planta. Hay que elegir uno solo para web y pitch antes de llevarlo a la home.
- **Sincronía a mano.** La línea de tiempo de la figura se escribe en 0 a 1 (`T` en `plant-rise.mjs`) y se comprime a 0 a 0,8 de la escena (`K`); el resto es Salidas. Los rangos de cada paso están duplicados en la story y en el desplazamiento móvil de `PlantRise.module.css`, ya en unidades de escena: si se mueve la línea de tiempo, hay que moverlos. En móvil, las tarjetas de Salidas cubren el título del paso.
- **Decisión del propietario (2026-12-13):** seguir con capas sobre la planta SVG; Three.js, para una segunda fase y solo si la órbita libre resulta necesaria.
- **Pendiente de decisión del propietario (resuelto arriba):** AGENTS.md §18 descarta Three.js y 3D salvo autorización expresa; ver la evaluación en la conversación del 2026-12-13.

## Las capas de la ontología en three.js: Qué estamos construyendo (2026-12-13 y 14, rama exp/narrativa-actos)

Autorizado por el propietario el 2026-12-13 (AGENTS.md §18 pide autorización expresa para Three.js). **En la home desde el 2026-12-14**: es el cuerpo de «Qué estamos construyendo» (`src/sections/Building`, escena en `src/sections/Plant/PlantLayers*`; historia `Sections/Model layers (three.js)`), tras la portada con el apilado de láminas. Sustituye al esquema de la estación de bombeo con las cuatro láminas (`plan.tsx`, `NodeLabels`, sus claves `plan` y `sketch`).

- **Por qué.** La versión SVG de las láminas (en `plant-rise`) funciona pero se queda corta: un solo plano de cámara, láminas planas de poco contraste y apiladas en un espacio apretado. Con una cámara real las láminas se separan con perspectiva, el plano gira a la vez y las guías verticales muestran que lo de arriba es la misma planta.
- **Qué es.** La planta del pitch reconstruida con las formas que graba el kit de Anatomy para su auditoría (prismas, cuerpos de revolución, cajas, bolas y tubos), no con los trazos dibujados: `scripts/anatomy/plant-lite.mjs` escribe `public/models/plant-lite.json` (33 KB, 7 KB comprimido) y la página la monta con ExtrudeGeometry, LatheGeometry, BoxGeometry y TubeGeometry. Geometría fusionada por capa y material (pocas llamadas de dibujo) y aristas con EdgesGeometry: estética de plano técnico, no 3D de producto. Las tres láminas (Red OT, Funcional, Influencias) salen de `plant-layers-data.mjs`, la misma fuente que las láminas SVG.
- **Espejo.** El kit dibuja la planta vista "en espejo" (su espacio es zurdo respecto a su pantalla). Para que el 3D coincida con la figura SVG se espeja el mundo (`scale.x = -1`), no la proyección: así la iluminación y las caras siguen bien.
- **Cámara.** Perspectiva de 20°, que se encuadra proyectando la caja de la escena en cada fotograma (la planta sola y, al subir las láminas, la planta con todas ellas). En móvil mira a lo largo de la planta para que su longitud ocupe el alto.
- **Carga.** three.js se carga bajo demanda (`import()`), no entra en el primer paquete de la página. Medido con esbuild: unos 190 KB comprimidos de three.js más 10 KB del resto (Line2, utilidades), más el modelo. Parecido al SVG de la planta (unos 215 KB comprimidos): si el 3D sustituye a las láminas SVG hay que quitarlas de `plant-rise` para no pagar dos veces.
- **Accesibilidad y respaldo.** Texto alternativo siempre presente; con movimiento reducido, un solo fotograma con las capas separadas; sin WebGL o sin modelo, solo el texto (`data-failed`).
- **Reparto (2026-12-14).** La historia SVG (`plant-rise`) termina en Salidas y las cuatro capas de la ontología viven en la escena three.js, como sección siguiente («Qué estamos construyendo» tras «Qué hacemos», igual que en la web actual). Las láminas SVG siguen en el generador tras `WITH_SHEETS = false` (`plant-rise.mjs`): pesaban unos 8 KB, así que quitarlas no cambia el peso; lo que la página pagaría dos veces es la planta (unos 215 KB comprimidos en SVG y unos 200 KB de three.js). Los rangos de la escena SVG vuelven a ser de 14 pantallas.
- **Pendiente.** Decidir si una sola escena three.js sustituye también al montaje SVG de la planta (plano, Lee, Relaciona, Aprende, Detecta y Salidas): ahorraría el SVG de 1 MB, pero habría que rehacer en 3D los gráficos pequeños, las trazas y el morph de plano a planta; rendimiento en móvil real (se midió con renderizado por software); la órbita libre con el cursor no se ha añadido a propósito, para no competir con el scroll.

## Integración del recorrido en la home (2026-12-14, decisiones del propietario)

Respuestas del propietario: el recorrido sustituye a **ambos** bloques (Qué hacemos y el esquema de las cuatro capas); **se mantiene el hero** con el símbolo; el ejemplo de la detección es **la bomba 2** (presión sube, caudal baja), como el pitch, y no el nivel del depósito.

- **Qué cambia.** `Capabilities` = portada (`SectionIntro`) + `PlantRise` (plano, planta, Lee, Relaciona, Aprende, Detecta y las tarjetas de Salidas) + la frase «Por dentro». `Building` = portada con el apilado + `PlantLayers` (three.js). Los ids de navegación no cambian.
- **Textos.** Todo vive en el diccionario (`capabilities.journey`, `building.scene`, ES y EN). Los pasos 01 a 03 y 05 usan los textos aprobados de Qué hacemos. **Pendientes de aprobar (`TODO(owner)`):** la línea del problema («Una planta genera datos constantemente»), el texto del paso 04 con la bomba 2, las marcas «Hoy» / «En desarrollo» (Ve un sistema, en desarrollo; el agente, en desarrollo), las tarjetas de Salidas (panel, avisos, agente) y la etiqueta «Sala de control». Las gráficas del panel y de los instrumentos son sintéticas y la web lo dice.
- **Color del 3D.** La escena toma su paleta de la superficie donde está (`data-surface="dark"`): claro o oscuro, y lee el color de la página con un lienzo 2D para cualquier sintaxis CSS (oklch incluido).
- **Móvil.** Las tarjetas de Salidas se compactan (sin los subtítulos ni la pregunta del operador) para caber en una pantalla con las barras; con movimiento reducido salen completas.
- **Orden de la home** (decisión del 2026-12-13): Qué hacemos, Qué estamos construyendo, Integración, Quiénes somos, Visión, Equipo y Contacto. Contradice §4 de AGENTS.md, pendiente de actualizar si se fusiona.
- **Sin probar.** Rendimiento del 3D en un móvil real (las capturas usan renderizado por software), y la versión inglesa solo se ha comprobado sin errores de consola, no a ojo.

## Rendimiento medido (2026-12-14)

Banco de medidas: la web compilada (`out/`) servida en local, scroll automático de arriba abajo y el intervalo de cada fotograma etiquetado por sección. Motores: Chromium de Playwright (GL por software), Edge y Chrome (GPU) y Firefox 157; perfiles de escritorio 1440 px, doble densidad y móvil de 390 px con CPU normal y cuatro veces más lenta (solo Chromium). Un solo equipo (Windows 11, RTX 4060), perfiles emulados: indicativo, no un móvil real. Sin medir: WebKit/Safari/iOS, Android, macOS y Linux.

- **Variables CSS por fotograma.** Una variable CSS se hereda por defecto. Las de `PlantRise.module.css` (`--plant-s`, `--plant-x`, `--plant-a` a `--plant-e`) se recalculan en cada fotograma del scroll y se heredaban por los miles de trazos del SVG: el 90 % del tiempo del hilo principal (unos 260 ms por fotograma con la CPU lenta) era recálculo de estilos, no pintado. Registradas con `@property` sin herencia (como `--parallax-t` en `ParallaxLayer`), «Qué hacemos» pasa de 90-230 ms a 40-50 ms por fotograma con la CPU lenta. **Norma:** toda variable que cambie por fotograma dentro de una figura grande se registra con `inherits: false`.
- **Escena 3D bajo demanda.** three.js, el modelo y el contexto WebGL esperan a estar a una pantalla (`IntersectionObserver`) y el montaje se parte en tareas cortas: JS inicial de 371 a 170 KB, bloqueo en la carga (TBT) de 780 a unos 100 ms en Edge, y el fotograma más lento al llegar a la escena de 550-600 a 130 ms.
- **Descartado: partir el SVG en capas apiladas** (suelo, planta, marcas). No dio mejora medible una vez corregidos los estilos y en móviles de alta densidad empeoró en algunas ejecuciones (tres capas grandes compuestas). Cualquier ajuste de rendimiento se mide en esta matriz antes de aceptarlo.
- **Pendiente:** Firefox arrastra fotogramas lentos en el hero y en Visión (escenas ya existentes, más del 50 % en Visión), y el tramo de Visión en Edge/Chrome con CPU lenta (40-47 % de fotogramas lentos). WebKit no probado.
