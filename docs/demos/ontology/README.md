# Demo de Atlaxia Ontology

Fuente de los vídeos en bucle de la sección Integración (`public/media/ontology/`). Es una escena de [stageshow](https://benji.org/stageshow) que calca el configurador de planta del producto (`Atlaxia/jsonFormatter`): su cabecera, el panel de Documentación con ayuda contextual, el breadcrumb, las tarjetas de sensores, la configuración del sensor con sus grupos y el flujo real (Agregar Sensor, rellenar, Guardar y Volver, Descargar).

Los datos son de ejemplo: una estación de bombeo genérica, sin cliente ni planta reales. Tipo de variable y Rol aparecen como Continua y Sensor porque son los valores por defecto del producto (`createSensorTemplate`).

## Archivos

- `index.tsx`: la escena (guion, textos ES/EN y componentes). Importa el kit de stageshow desde `../../kit`.
- `survey.css`: el aspecto del configurador (sus tokens de `css/styles.css`).
- `record.mjs`: graba un bucle completo a 2x por CDP y lo codifica con ffmpeg (MP4 H.264 y póster WebP con el resultado).

## Regenerar

Con la skill stageshow instalada en `~/.claude/skills/stageshow` y ffmpeg en el PATH:

```powershell
Copy-Item -Recurse docs/demos/ontology ~/.claude/skills/stageshow/examples/atlaxia-survey
cd ~/.claude/skills/stageshow
node scripts/dev.mjs --port 5199 --strictPort
```

En otra terminal, primero el ensayo (debe terminar en `rehearsal passed` a 760 y a 390 de ancho) y después las cuatro grabaciones:

```powershell
node scripts/film.mjs "http://127.0.0.1:5199/?capture=atlaxia-survey" --out shots/sv.png --width 760 --gate
node examples/atlaxia-survey/record.mjs --lang es --layout wide --out <repo>/public/media/ontology
```

Repite `record.mjs` con `--lang en` y con `--layout compact`. El umbral del diseño compacto (`below: 740`) es más alto que el ancho de grabación del móvil (716), para que la escena elija el diseño compacto al grabarse a 2x.
