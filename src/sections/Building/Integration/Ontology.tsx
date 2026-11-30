import type { CSSProperties, ReactNode } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Copy,
  Download,
  Layers,
  SquarePen,
  Trash2,
  Upload,
} from "lucide-react";
import { CueElement } from "@/components/storytelling/ChoreographedScene";
import type { Dictionary } from "@/content";
import { cx } from "@/lib/cx";
import { fieldOrder, ontology, place, type Box, type Design, type FieldId } from "./geometry";
import styles from "./Ontology.module.css";

type OntologyContent = Dictionary["building"]["method"]["scene"]["ontology"];

const icon = { size: "1.4em", strokeWidth: 2, "aria-hidden": true } as const;

function Pressable({
  box,
  press,
  variant,
  children,
}: {
  box: Box;
  press?: string;
  variant: "primary" | "secondary";
  children: ReactNode;
}) {
  return (
    <div className={cx(styles.button, styles[variant])} style={place(box)}>
      <span className={styles.buttonLabel}>{children}</span>
      {press ? <CueElement name={press} className={styles.pressed} /> : null}
    </div>
  );
}

/** A field whose value is typed letter by letter, a caret after the last one. */
function TypedField({
  design,
  id,
  box,
  label,
  required,
  value,
}: {
  design: Design;
  id: FieldId;
  box: Box;
  label: string;
  required?: boolean;
  value: string;
}) {
  const p = `${design}-${id}`;
  return (
    <>
      <span className={styles.box} style={labelAt(box)}>
        <span className={styles.label}>
          {label}
          {required ? <span className={styles.required}>*</span> : null}
        </span>
      </span>
      <div className={styles.field} style={place(box)}>
        <CueElement name={`${design}-focus-${id}`} className={styles.focus} />
        <span className={styles.value}>
          <CueElement as="span" name={`${p}-caret-start`} className={styles.caret} />
          {Array.from(value).map((char, i) => (
            <span key={i}>
              <CueElement as="span" name={`${p}-char-${i}`}>
                {char}
              </CueElement>
              <CueElement as="span" name={`${p}-caret-${i}`} className={styles.caret} />
            </span>
          ))}
        </span>
      </div>
    </>
  );
}

function Select({
  box,
  label,
  value,
  required,
}: {
  box: Box;
  label: string;
  value: string;
  required?: boolean;
}) {
  return (
    <>
      <span className={styles.box} style={labelAt(box)}>
        <span className={styles.label}>
          {label}
          {required ? <span className={styles.required}>*</span> : null}
        </span>
      </span>
      <div className={cx(styles.field, styles.select)} style={place(box)}>
        <span className={styles.value}>{value}</span>
        <ChevronDown {...icon} />
      </div>
    </>
  );
}

/** The section's title, in its head band. */
const headAt = (section: Box): CSSProperties => ({
  left: `${(section.x + 12) / 10}em`,
  top: `${(section.y + 11) / 10}em`,
});

/** A field's label sits right above it. */
const labelAt = (box: Box): CSSProperties => ({
  left: `${box.x / 10}em`,
  top: `${(box.y - 18) / 10}em`,
});

function Card({ box, tag, alias, name }: { box: Box; tag: string; alias: string; name?: string }) {
  const body = (
    <>
      <div className={styles.cardText}>
        <span className={styles.cardTitle}>{tag}</span>
        <span className={styles.cardSub}>{alias}</span>
      </div>
      <div className={styles.cardActions}>
        <SquarePen {...icon} strokeWidth={1.8} />
        <Copy {...icon} strokeWidth={1.8} />
        <Trash2 {...icon} strokeWidth={1.8} />
      </div>
    </>
  );
  return name ? (
    <CueElement name={name} className={cx(styles.card, styles.fresh)} style={place(box)}>
      {body}
    </CueElement>
  ) : (
    <div className={styles.card} style={place(box)}>
      {body}
    </div>
  );
}

function Help({ content, which }: { content: OntologyContent; which: "process" | "sensor" }) {
  const help = content.help[which];
  return (
    <>
      <p className={styles.helpTitle}>{help.title}</p>
      <ul className={styles.helpList}>
        {help.items.map((item) => (
          <li key={item.term}>
            <b>{item.term}</b> {item.text}
          </li>
        ))}
      </ul>
      <p className={styles.tip}>{help.tip}</p>
    </>
  );
}

/**
 * Atlaxia Ontology, the plant configurator, drawn after the product
 * (Atlaxia/jsonFormatter): its header, the documentation panel with the help
 * for the current level, the breadcrumb, the sensor cards, the sensor
 * configuration with its blue-ruled groups, Save and return, and Download.
 * Two designs, wide and phone; the cues bring it to life.
 */
export function OntologyWindow({ content, design }: { content: OntologyContent; design: Design }) {
  const g = ontology[design];
  const p = design;
  const typed = content.typed;
  const fieldLabel: Record<FieldId, { label: string; required?: boolean }> = {
    tag: { label: content.tag, required: true },
    alias: { label: content.alias },
    unit: { label: content.unit, required: true },
    min: { label: content.min },
    max: { label: content.max },
  };
  const groupTitles = [content.identification, content.measurement, content.range];

  return (
    <div className={cx(styles.window, styles[design])}>
      {/* Header */}
      <div className={styles.header} style={{ height: `${g.header / 10}em` }}>
        <span className={styles.brand}>
          <Layers {...icon} size="1.9em" className={styles.logo} />
          {content.app}
        </span>
      </div>
      {g.importButton ? (
        <Pressable box={g.importButton} variant="secondary">
          <Upload {...icon} />
          {content.import}
        </Pressable>
      ) : null}
      <Pressable box={g.download} variant="primary" press={`${p}-press-download`}>
        <Download {...icon} />
        {content.download}
      </Pressable>

      {/* Documentation panel, with the help of the level in view */}
      {g.docs ? (
        <aside className={styles.docs} style={place(g.docs)}>
          <div className={styles.docsHead}>
            <span>{content.docs}</span>
            <ChevronLeft {...icon} />
          </div>
          <div className={styles.tabs}>
            <span className={styles.tabActive}>{content.docs}</span>
            <span>{content.checklist}</span>
          </div>
          <div className={styles.help}>
            <CueElement name="wide-help-process" className={styles.helpLayer}>
              <Help content={content} which="process" />
            </CueElement>
            <CueElement name="wide-help-sensor" className={styles.helpLayer}>
              <Help content={content} which="sensor" />
            </CueElement>
          </div>
        </aside>
      ) : null}

      {/* Breadcrumb: the new sensor's crumb comes and goes with its form */}
      <nav className={styles.crumbs} style={place(g.crumbs)}>
        {content.crumbs.map((crumb, i) => (
          <span
            key={crumb}
            className={i === content.crumbs.length - 1 ? styles.crumbActive : undefined}
          >
            {i > 0 ? <span className={styles.sep}>/</span> : null}
            {crumb}
          </span>
        ))}
        <CueElement as="span" name={`${p}-crumb`} className={styles.crumbActive}>
          <span className={styles.sep}>/</span>
          {content.newSensor}
        </CueElement>
      </nav>

      {/* The section card, its head and its navigation */}
      <div className={styles.section} style={place(g.section)}>
        <div className={styles.sectionHead} style={{ height: `${g.sectionHead / 10}em` }} />
      </div>
      <div
        className={styles.rule}
        style={{
          left: `${g.section.x / 10}em`,
          width: `${g.section.w / 10}em`,
          top: `${g.navTop / 10}em`,
        }}
      />
      <Pressable box={g.back} variant="secondary">
        <ChevronLeft {...icon} />
        {content.back}
      </Pressable>
      <Pressable box={g.save} variant="primary" press={`${p}-press-save`}>
        {content.save}
        <ChevronRight {...icon} />
      </Pressable>

      {/* The process: its sensors and Add sensor */}
      <CueElement name={`${p}-list`} className={styles.screen}>
        <span className={styles.box} style={headAt(g.section)}>
          <span className={styles.headTitle}>{content.sensors}</span>
        </span>
        {content.rows.map((row, i) => (
          <Card key={row.tag} box={g.cards[i]!} tag={row.tag} alias={row.alias} />
        ))}
        <Card box={g.newCard} tag={typed.tag} alias={typed.alias} name={`${p}-new-card`} />
        <CueElement
          name={`${p}-add`}
          className={cx(styles.button, styles.secondary)}
          style={place(g.add)}
        >
          <span className={styles.buttonLabel}>{content.add}</span>
          <CueElement name={`${p}-press-add`} className={styles.pressed} />
        </CueElement>
      </CueElement>

      {/* The sensor's configuration */}
      <CueElement name={`${p}-sensor`} className={cx(styles.screen, styles.sensorScreen)}>
        <span className={styles.box} style={headAt(g.section)}>
          <span className={styles.headTitle}>{content.config}</span>
        </span>
        {g.groups.map((box, i) => (
          <div key={i} className={styles.group} style={place(box)}>
            <span className={styles.groupTitle}>{groupTitles[i]}</span>
          </div>
        ))}
        {fieldOrder.map((id) => (
          <TypedField
            key={id}
            design={design}
            id={id}
            box={g.fields[id]}
            value={typed[id]}
            {...fieldLabel[id]}
          />
        ))}
        <Select box={g.kind} label={content.kind} value={content.kindValue} required />
        {g.role ? <Select box={g.role} label={content.role} value={content.roleValue} /> : null}
      </CueElement>

      {/* Toasts, bottom right as in the app */}
      <CueElement name={`${p}-toast-created`} className={styles.toast} style={place(g.toast)}>
        <span className={styles.toastLabel}>
          <CircleCheck {...icon} className={styles.toastIcon} />
          {content.created}
        </span>
      </CueElement>
      <CueElement name={`${p}-toast-downloaded`} className={styles.toast} style={place(g.toast)}>
        <span className={styles.toastLabel}>
          <CircleCheck {...icon} className={styles.toastIcon} />
          {content.downloaded}
        </span>
      </CueElement>

      {/* The cursor: its box is the window, its tip at the top left */}
      <CueElement name={`${p}-cursor`} className={styles.cursor}>
        <svg viewBox="0 0 16 24" className={styles.arrow} aria-hidden="true">
          <path d="M1 1v18.5l4.6-4.4 2.9 6.9 3-1.3-2.9-6.7h6.3z" />
        </svg>
      </CueElement>
    </div>
  );
}
