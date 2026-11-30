// Records one seamless loop of the Atlaxia Ontology demo as a 2x video.
// node examples/atlaxia-survey/record.mjs --lang es|en --layout wide|compact --out <dir>
// Needs the playground running (node scripts/dev.mjs --port 5199) and ffmpeg.
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { launch } from '../../scripts/browser.mjs'

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`)
  return i > 0 ? process.argv[i + 1] : d
}
const lang = arg('lang', 'es')
const layout = arg('layout', 'wide')
const out = resolve(arg('out', 'shots/video'))
const size = layout === 'wide' ? { width: 760, height: 590 } : { width: 358, height: 580 }
const scale = 2
const tmp = join(out, `.raw-${lang}-${layout}`)
rmSync(tmp, { recursive: true, force: true })
mkdirSync(tmp, { recursive: true })

const browser = await launch()
// The page is twice the design size and the stage grows to fill it (data-ss-fill), so text stays vector-sharp
const context = await browser.newContext({ viewport: { width: size.width * scale, height: size.height * scale } })
const page = await context.newPage()
const marks = []
await page.exposeFunction('__mark', (name) => marks.push({ name, t: Date.now() / 1000 }))
await page.addInitScript(() => {
  document.addEventListener('DOMContentLoaded', () => document.body.setAttribute('data-ss-fill', ''))
  new MutationObserver((list) => {
    for (const m of list) if (m.attributeName === 'data-mark') window.__mark(m.target.getAttribute('data-mark'))
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-mark'] })
})
// Frames come from the compositor through CDP, each with its wall-clock time
const cdp = await context.newCDPSession(page)
const frames = []
cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
  const file = join(tmp, `${String(frames.length).padStart(5, '0')}.png`)
  frames.push({ file, t: metadata.timestamp })
  writeFileSync(file, Buffer.from(data, 'base64'))
  await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
})
await page.goto(`http://127.0.0.1:5199/?capture=atlaxia-survey${lang === 'en' ? '&lang=en' : ''}`)
await page.waitForFunction(() => document.fonts.ready.then(() => true))
await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1, maxWidth: size.width * scale, maxHeight: size.height * scale })
// Three loops; keep the second whole, from one 'add' to the next
const adds = () => marks.filter((m) => m.name === 'add')
while (adds().length < 3) await page.waitForTimeout(200)
await page.waitForTimeout(800)
await cdp.send('Page.stopScreencast')
await browser.close()

const [, a, b] = adds()
const lead = 0.6 // the cursor's rest before it reaches Add sensor
const start = a.t - lead
const end = b.t - lead
// Hold each captured frame until the next one, from start to end, then resample to 30 fps
const slash = (p) => p.split(sep).join('/')
const kept = frames.filter((f, i) => f.t < end && (frames[i + 1]?.t ?? Infinity) > start)
const lines = kept.map((f, i) => {
  const from = Math.max(f.t, start)
  const to = Math.min(kept[i + 1]?.t ?? end, end)
  return `file '${slash(f.file)}'\nduration ${(to - from).toFixed(4)}`
})
lines.push(`file '${slash(kept.at(-1).file)}'`)
const list = join(tmp, 'list.txt')
writeFileSync(list, lines.join('\n'))
const base = join(out, `ontology-${layout}-${lang}`)
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' })
const input = ['-f', 'concat', '-safe', '0', '-i', list, '-t', (end - start).toFixed(3), '-vf', 'fps=30,format=yuv420p', '-an']
// mp4 (H.264) for every browser, webm (VP9) smaller where supported
ff([...input, '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-movflags', '+faststart', `${base}.mp4`])
ff([...input, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-row-mt', '1', `${base}.webm`])
// Poster: the payoff (the new sensor in the list, the JSON downloaded)
const payoff = marks.filter((m) => m.name === 'payoff')[1]
const still = frames.filter((f) => f.t <= payoff.t + 1.2).at(-1)
ff(['-i', still.file, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', `${base}.webp`])
rmSync(tmp, { recursive: true, force: true })
console.log(`${base}.{mp4,webm,webp}  loop ${(end - start).toFixed(2)}s, ${kept.length} frames`)
