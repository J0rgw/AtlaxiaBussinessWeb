import type { ReactNode } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Copy, Download, Layers, SquarePen, Trash2, Upload } from 'lucide-react'
import { Collapse, Field, Stage, States, Toast, type Act } from '../../kit'
import './survey.css'

// Atlaxia Ontology: the plant configurator a technician fills in at the plant.
// A calque of the real app (Atlaxia/jsonFormatter): its header, the
// documentation panel with contextual help, the breadcrumb, the sensor cards
// with edit/duplicate/delete, "+ Agregar Sensor", the sensor configuration
// with its blue-ruled field groups, "Guardar y Volver", and Download.
//
// Beats, as the app behaves: Add sensor creates "Sensor 4" and opens its
// configuration (toast "Sensor creado"); the technician types the SCADA tag,
// the alias, the unit and the operating range (type and role come set to
// Continua and Sensor, the app's defaults); Save and back returns to the
// process with the new card in the list; Download saves the plant's JSON.
// The loop ends where it began: the new card leaves and the list is as it was.

type Screen = 'process' | 'sensor'
type S = {
  screen: Screen
  tag: string
  alias: string
  unit: string
  min: string
  max: string
  focus: 'tag' | 'alias' | 'unit' | 'min' | 'max' | 'none'
  added: boolean
  created: boolean
  downloaded: boolean
}

const initial: S = { screen: 'process', tag: '', alias: '', unit: '', min: '', max: '', focus: 'none', added: false, created: false, downloaded: false }

const COPY = {
  es: {
    app: 'Atlaxia Ontology',
    import: 'Importar',
    download: 'Descargar',
    docs: 'Documentación',
    checklist: 'Checklist',
    shortcuts: 'Atajos',
    keys: [['Ctrl+S', 'Descargar JSON'], ['Tab', 'Siguiente campo']],
    crumbs: ['Encuesta', 'Estación de bombeo', 'Bombeo'],
    newSensor: 'Sensor 4',
    sensors: 'Sensores',
    add: '+ Agregar Sensor',
    config: 'Configuración del Sensor',
    identification: 'Identificación',
    measure: 'Medición',
    range: 'Rango operativo',
    tag: 'Tag del sensor',
    alias: 'Alias del sensor',
    unit: 'Unidad de medida',
    kind: 'Tipo de variable',
    kindValue: 'Continua',
    role: 'Rol del instrumento',
    roleValue: 'Sensor',
    min: 'Valor mínimo',
    max: 'Valor máximo',
    back: 'Atrás',
    save: 'Guardar y Volver',
    created: 'Sensor creado',
    downloaded: 'Archivo JSON descargado',
    rows: [
      ['LIT101_PV', 'Nivel del depósito'],
      ['P101_STATUS', 'Bomba de impulsión'],
      ['FIT102_PV', 'Caudal de salida'],
    ],
    typed: { tag: 'PIT102_PV', alias: 'Presión de impulsión', unit: 'bar', min: '0', max: '10' },
    help: {
      process: {
        title: 'Datos del Proceso',
        items: [
          ['Nombre:', 'el que usan en planta'],
          ['Descripción:', 'función del proceso en una frase'],
          ['Sensores:', 'variables de esta etapa'],
        ],
        tip: 'Recorra los procesos siguiendo el flujo del agua.',
      },
      sensor: {
        title: 'Datos del Sensor',
        items: [
          ['Tag SCADA:', 'cópielo exacto de pantalla'],
          ['Unidad:', 'contexto del dato'],
          ['Rango operativo:', 'valores normales'],
        ],
        tip: 'Pregunte también por actuadores y consignas, no solo sensores.',
      },
    },
  },
  en: {
    app: 'Atlaxia Ontology',
    import: 'Import',
    download: 'Download',
    docs: 'Documentation',
    checklist: 'Checklist',
    shortcuts: 'Shortcuts',
    keys: [['Ctrl+S', 'Download JSON'], ['Tab', 'Next field']],
    crumbs: ['Survey', 'Pumping station', 'Pumping'],
    newSensor: 'Sensor 4',
    sensors: 'Sensors',
    add: '+ Add Sensor',
    config: 'Sensor configuration',
    identification: 'Identification',
    measure: 'Measurement',
    range: 'Operating range',
    tag: 'Sensor tag',
    alias: 'Sensor alias',
    unit: 'Unit',
    kind: 'Variable type',
    kindValue: 'Continuous',
    role: 'Instrument role',
    roleValue: 'Sensor',
    min: 'Minimum value',
    max: 'Maximum value',
    back: 'Back',
    save: 'Save and return',
    created: 'Sensor created',
    downloaded: 'JSON file downloaded',
    rows: [
      ['LIT101_PV', 'Tank level'],
      ['P101_STATUS', 'Discharge pump'],
      ['FIT102_PV', 'Outflow'],
    ],
    typed: { tag: 'PIT102_PV', alias: 'Discharge pressure', unit: 'bar', min: '0', max: '10' },
    help: {
      process: {
        title: 'Process data',
        items: [
          ['Name:', 'the one used at the plant'],
          ['Description:', 'what the process does, in one line'],
          ['Sensors:', 'variables of this stage'],
        ],
        tip: 'Walk the processes following the flow of water.',
      },
      sensor: {
        title: 'Sensor data',
        items: [
          ['SCADA tag:', 'copy it exactly from screen'],
          ['Unit:', 'context for the value'],
          ['Operating range:', 'normal values'],
        ],
        tip: 'Ask about actuators and setpoints too, not only sensors.',
      },
    },
  },
} as const

const lang: keyof typeof COPY =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('lang') === 'en' ? 'en' : 'es'
const T = COPY[lang]

const REST = { wide: { x: 470, y: 300 }, compact: { x: 280, y: 300 } }

const poster: S = { ...initial, ...T.typed, added: true, downloaded: true }

async function script(a: Act<S>) {
  await a.wait(700)
  a.mark('add')
  await a.click('add')
  a.put({ screen: 'sensor', created: true })
  await a.wait(500)
  a.mark('tag')
  await a.click('tag')
  a.put({ focus: 'tag' })
  await a.type('tag', T.typed.tag, { interval: 60 })
  a.put({ created: false })
  await a.wait(200)
  await a.click('alias')
  a.put({ focus: 'alias' })
  await a.type('alias', T.typed.alias, { interval: 36 })
  await a.wait(200)
  a.mark('unit')
  await a.click('unit')
  a.put({ focus: 'unit' })
  await a.type('unit', T.typed.unit, { interval: 80 })
  await a.wait(200)
  a.mark('range')
  await a.click('min')
  a.put({ focus: 'min' })
  await a.type('min', T.typed.min, { interval: 80 })
  await a.click('max')
  a.put({ focus: 'max' })
  await a.type('max', T.typed.max, { interval: 80 })
  await a.wait(300)
  a.mark('save')
  await a.click('save')
  a.put({ focus: 'none', screen: 'process', added: true })
  await a.wait(900)
  a.mark('download')
  await a.click('download')
  a.put({ downloaded: true })
  await a.move('rest')
  a.mark('payoff')
  await a.wait(2600)
  // What the loop added leaves as one thing: the toast, then the new card
  a.put({ downloaded: false })
  await a.wait(120)
  a.put({ added: false })
  await a.wait(500)
  a.put({ tag: '', alias: '', unit: '', min: '', max: '' })
  await a.move('rest')
  await a.wait(500)
}

const req = <span className="sv-req">*</span>

function Label({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <>
      {children}
      {required ? req : null}
    </>
  )
}

function Header({ compact }: { compact: boolean }) {
  return (
    <header className="sv-header">
      <div className="sv-brand">
        <Layers className="sv-logo" size={20} strokeWidth={2} />
        <span>{T.app}</span>
      </div>
      <div className="sv-header-actions">
        {compact ? null : (
          <span className="sv-btn sv-btn-secondary">
            <Upload size={13} strokeWidth={2} />
            {T.import}
          </span>
        )}
        <span className="sv-btn sv-btn-primary" data-target="download" data-cursor="pointer">
          <Download size={13} strokeWidth={2} />
          {T.download}
        </span>
      </div>
    </header>
  )
}

function Help({ which }: { which: Screen }) {
  const h = T.help[which]
  return (
    <div className="sv-help">
      <div className="sv-help-title">{h.title}</div>
      <ul>
        {h.items.map(([b, t]) => (
          <li key={b}>
            <b>{b}</b> {t}
          </li>
        ))}
      </ul>
      <div className="sv-tip">{h.tip}</div>
    </div>
  )
}

function Docs({ s }: { s: S }) {
  return (
    <aside className="sv-docs">
      <div className="sv-docs-head">
        <span>{T.docs}</span>
        <ChevronLeft size={14} strokeWidth={2} />
      </div>
      <div className="sv-tabs">
        <span className="sv-tab" data-active>
          {T.docs}
        </span>
        <span className="sv-tab">{T.checklist}</span>
      </div>
      <States value={s.screen} align="start" className="sv-help-states" states={{ process: <Help which="process" />, sensor: <Help which="sensor" /> }} />
      <div className="sv-keys">
        <div className="sv-keys-title">{T.shortcuts}</div>
        {T.keys.map(([k, v]) => (
          <div key={k} className="sv-key">
            <kbd>{k}</kbd>
            <span>{v}</span>
          </div>
        ))}
      </div>
    </aside>
  )
}

function Crumbs({ s }: { s: S }) {
  // The sensor's crumb stays mounted and fades, so going in and back reads as one path
  const deep = s.screen === 'sensor'
  return (
    <nav className="sv-crumbs">
      {T.crumbs.map((c, i) => (
        <span key={c} className="sv-crumb" data-active={(!deep && i === T.crumbs.length - 1) || undefined}>
          {i > 0 ? <span className="sv-sep">/</span> : null}
          {c}
        </span>
      ))}
      <span className="sv-crumb sv-crumb-last" data-active data-shown={deep || undefined}>
        <span className="sv-sep">/</span>
        {T.newSensor}
      </span>
    </nav>
  )
}

function Card({ tag, alias, fresh }: { tag: string; alias: string; fresh?: boolean }) {
  return (
    <div className="sv-card" data-fresh={fresh || undefined}>
      <div className="sv-card-text">
        <div className="sv-card-title">{tag}</div>
        <div className="sv-card-sub">{alias}</div>
      </div>
      <div className="sv-card-actions">
        <SquarePen size={14} strokeWidth={1.8} />
        <Copy size={14} strokeWidth={1.8} />
        <Trash2 size={14} strokeWidth={1.8} />
      </div>
    </div>
  )
}

function ProcessScreen({ s }: { s: S }) {
  return (
    <div className="sv-screen" data-on={s.screen === 'process' || undefined}>
      <section className="sv-section">
        <div className="sv-section-head"><span>{T.sensors}</span></div>
        <div className="sv-section-body sv-cards">
          {T.rows.map(([tag, alias]) => (
            <Card key={tag} tag={tag} alias={alias} />
          ))}
          <Collapse open={s.added} reveal="drop">
            <Card tag={T.typed.tag} alias={T.typed.alias} fresh />
          </Collapse>
          <span className="sv-btn sv-btn-secondary sv-add" data-target="add" data-cursor="pointer">
            {T.add}
          </span>
        </div>
        <Nav save={false} />
      </section>
    </div>
  )
}

function Select({ value }: { value: string }) {
  return (
    <div className="sv-select">
      <span>{value}</span>
      <ChevronDown size={14} strokeWidth={2} />
    </div>
  )
}

function SensorScreen({ s, compact }: { s: S; compact: boolean }) {
  const f = (k: 'tag' | 'alias' | 'unit' | 'min' | 'max') => ({ value: s[k], focused: s.focus === k, box: { 'data-target': k, 'data-cursor': 'ibeam' } })
  return (
    <div className="sv-screen" data-on={s.screen === 'sensor' || undefined}>
      <section className="sv-section">
        <div className="sv-section-head"><span>{T.config}</span></div>
        <div className="sv-section-body sv-groups">
          <div className="sv-group">
            <div className="sv-group-title">{T.identification}</div>
            <div className="sv-row" data-stack={compact || undefined}>
              <Field label={<Label required>{T.tag}</Label>} {...f('tag')} />
              <Field label={<Label>{T.alias}</Label>} {...f('alias')} />
            </div>
          </div>
          <div className="sv-group">
            <div className="sv-group-title">{T.measure}</div>
            <div className="sv-row" data-three={compact ? undefined : true}>
              <Field label={<Label required>{T.unit}</Label>} {...f('unit')} />
              <div className="sv-select-field">
                <span className="ss-field__label">
                  <Label required>{T.kind}</Label>
                </span>
                <Select value={T.kindValue} />
              </div>
              {compact ? null : (
                <div className="sv-select-field">
                  <span className="ss-field__label">{T.role}</span>
                  <Select value={T.roleValue} />
                </div>
              )}
            </div>
          </div>
          <div className="sv-group">
            <div className="sv-group-title">{T.range}</div>
            <div className="sv-row">
              <Field label={<Label>{T.min}</Label>} {...f('min')} />
              <Field label={<Label>{T.max}</Label>} {...f('max')} />
            </div>
          </div>
        </div>
        <Nav save />
      </section>
    </div>
  )
}

function Nav({ save }: { save: boolean }) {
  return (
    <div className="sv-nav">
      <span className="sv-btn sv-btn-secondary">
        <ChevronLeft size={13} strokeWidth={2} />
        {T.back}
      </span>
      <span className="sv-btn sv-btn-primary" data-target={save ? 'save' : undefined} data-cursor="pointer">
        {T.save}
        <ChevronRight size={13} strokeWidth={2} />
      </span>
    </div>
  )
}

export default function AtlaxiaSurvey() {
  return (
    <Stage
      width={760}
      height={590}
      compact={{ below: 740, width: 358, height: 580 }}
      initial={initial}
      poster={poster}
      script={script}
      play="loop"
      fidelity="realistic"
      cursor={{ at: REST }}
      className="sv"
    >
      {(s, _rect, layout) => {
        const compact = layout === 'compact'
        return (
          <>
            <div className="ss-window sv-app">
              <Header compact={compact} />
              <div className="sv-main">
                {compact ? null : <Docs s={s} />}
                <main className="sv-form-area">
                  <Crumbs s={s} />
                  <div className="sv-screens">
                    <ProcessScreen s={s} />
                    <SensorScreen s={s} compact={compact} />
                  </div>
                </main>
              </div>
            </div>
            <Toast show={s.created} className="sv-toast" icon={<CircleCheck size={15} strokeWidth={2} />}>
              {T.created}
            </Toast>
            <Toast show={s.downloaded} className="sv-toast" icon={<CircleCheck size={15} strokeWidth={2} />}>
              {T.downloaded}
            </Toast>
            <span data-target="rest" className="sv-rest" style={{ left: REST[layout].x, top: REST[layout].y }} />
          </>
        )
      }}
    </Stage>
  )
}
