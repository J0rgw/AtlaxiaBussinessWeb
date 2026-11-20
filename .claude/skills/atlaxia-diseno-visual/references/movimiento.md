# Movimiento: decidir en orden

Para la fase 4 de `atlaxia-diseno-visual` cuando el cambio crea o toca una animación, y para la fase 6 al revisarla. Las decisiones van en este orden: si una falla, no se pasa a la siguiente.

## 1. Orden de decisiones

1. **Frecuencia.** Lo que se usa muchas veces seguidas o se dispara con el teclado no se anima. En esta web casi todo se ve una vez por visita; la navegación por secciones y el selector de idioma, varias.
2. **Propósito.** Debe caber en una de las categorías de `AGENTS.md` §18: reveal, transition, focus, feedback o story. Si no cabe, no se anima. En una web que vende comprensión de sistemas, la animación buena explica (cómo una señal se separa de lo esperado, cómo se relacionan dos sensores); la que solo decora resta credibilidad. El texto que alguien está leyendo no se mueve por estilo.
3. **Herramienta, la más barata que sirva.** CSS para hover, foco, estados y entradas sencillas; IntersectionObserver para revelar al entrar en pantalla; la coreografía existente (`src/lib/choreography`, `ChoreographedScene`, `ScrollScene`) para lo ligado al desplazamiento; Lottie para ilustraciones cerradas; Lenis ya gobierna el desplazamiento con inercia. Motion entra solo cuando un componente lo necesite de verdad, con la decisión anotada en `docs/DECISIONES.md`. Nada de Three.js ni WebGL sin autorización expresa. No se añade una librería para una animación.
4. **Propiedades.** Solo `transform` y `opacity` (y los atributos de trazo de un SVG cuando la figura lo pide). Nada de `width`, `height`, `margin`, `padding`, `top` o `left`. Nunca `scale(0)`: se entra desde 0,9 a 0,97 con opacidad 0.
5. **Curva.** Ease-out para entrar y salir; ease-in-out para lo que se mueve dentro de la pantalla; ease para hover y color; lineal para lo constante (una señal que avanza). Nunca ease-in en la interfaz. Curvas de referencia: `cubic-bezier(0.23, 1, 0.32, 1)` para entradas y `cubic-bezier(0.77, 0, 0.175, 1)` para movimientos en pantalla.
6. **Duración.** Con los tokens: `--duration-fast` (150 ms) para pulsación, hover y estados; `--duration-base` (300 ms) para desplegables y transiciones de interfaz; `--duration-slow` (600 ms) solo para revelados y escenas narrativas. Un valor en milisegundos escrito a mano no se pone a cero con movimiento reducido: usa el token.
7. **Muelle en vez de duración** solo con arrastre o gestos interrumpibles, con rebote bajo (0,1 a 0,3) o ninguno. Un rebote marcado no encaja con el tono sobrio de la web.
8. **Interrupción y salida.** Lo que puede interrumpirse va con transiciones, no con keyframes; la salida vuelve por donde entró y es más rápida que la entrada.
9. **Movimiento reducido.** `prefers-reduced-motion` y `data-motion="reduce"` ponen las duraciones a 0 ms; eso **reduce** el movimiento, no quita el contenido. Si una animación arranca el contenido en `opacity: 0`, el camino sin animación y la versión sin JavaScript (`scripting: none`) tienen que dejarlo visible. Las escenas narrativas no pueden bloquear el acceso al contenido (`AGENTS.md` §20). Se prueba con `REDUCED=1` del script de QA y con la barra «Motion» de Storybook.
10. **Escalonado.** De 30 a 80 ms entre elementos de un grupo; nunca todo a la vez ni la misma entrada en cada sección: un solo momento con intención por pantalla.

## 2. Lo que no se entrega

`transition: all`, `scale(0)`, ease-in, duraciones escritas a mano en vez de tokens, más de 300 ms en interfaz sin motivo narrativo, animar propiedades de layout, keyframes en lo que se interrumpe, menús que crecen desde el centro, parpadeos o pulsos de alarma como decoración, y contenido que solo aparece si la animación corre.

## 3. Cómo se informa una revisión de movimiento

Una tabla **Antes · Después · Por qué**, una fila por animación, con su categoría (reveal, transition, focus, feedback o story) y un veredicto por regla: **bloquea** si incumple el §2 o el punto 9, **pasa** si no. Sin puntuaciones.

## Procedencia

Adaptada de la referencia homónima de la skill de diseño visual previa de David. Aquella era un resumen propio, sin copia literal, de `skills/animate/SKILL.md`, `skills/review-animations/SKILL.md` y `skills/emil-design-eng/SKILL.md` de emilkowalski/skills (MIT), leídos el 14 nov 2026, y del principio de un solo momento con intención de `skill/reference/craft-floor.md` de pbakaus/impeccable (Apache-2.0). Se adapta a las herramientas y tokens de esta web y a las categorías de `AGENTS.md` §18.
