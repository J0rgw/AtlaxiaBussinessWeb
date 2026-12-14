import { k } from "./core.mjs";

// Tema claro para el deck (fondo #f3f4f8, acento #2f6fd1). Todo bajo .iso.
const base = k.ISO_CSS.split("\n")
  .filter(
    (l) =>
      !/\.iso-plate|\.iso-legend|\.iso-key|\.iso-swatch|@media|\.iso-figure|@keyframes|\.iso-dots circle\[data-pulse\]/.test(
        l,
      ),
  )
  .join("\n");

export const CSS = `${base}
.iso,.iso[data-theme="light"]{
  --anatomy-paper:#f3f4f8;--anatomy-face:#ffffff;--anatomy-top:#fbfcfe;
  --anatomy-shade-0:#cdd1dd;--anatomy-shade-1:#d8dbe5;--anatomy-shade-2:#e2e5ed;--anatomy-shade-3:#ecEFf5;
  --anatomy-lit-top:#ffffff;--anatomy-lit-shade:#eceff5;
  --anatomy-hi:#2a2f3b;--anatomy-mid:#838ba0;--anatomy-lo:#aab1c3;--anatomy-faint:#d2d7e3;--anatomy-lit:#000;
  --anatomy-halo:#6f7893;--anatomy-halo-opacity:.30;--anatomy-dot:#3a3f4d;
  --anatomy-accent:#2f6fd1;--anatomy-accent-soft:#9dbbee;
  --anatomy-weight:.6px;
}
.iso .m-conc{--anatomy-paper:#ebeae7;--anatomy-top:#f3f2ef;--anatomy-shade-0:#c4c3bf;--anatomy-shade-1:#cfcecb;--anatomy-shade-2:#dad9d6;--anatomy-shade-3:#e4e3e0;--anatomy-hi:#3b3d44;--anatomy-mid:#8d8e94;--anatomy-lo:#b0b1b6;--anatomy-faint:#d3d3d4}
.iso .m-dark{--anatomy-paper:#e4e7ef;--anatomy-top:#f1f3f8;--anatomy-shade-0:#b4bacb;--anatomy-shade-1:#c0c6d6;--anatomy-shade-2:#cbd0de;--anatomy-shade-3:#d6dbe7}
.iso .anom{--anatomy-paper:#d4e3fa;--anatomy-face:#eaf2fd;--anatomy-top:#e4eefc;--anatomy-shade-0:#7da6e6;--anatomy-shade-1:#96b8ec;--anatomy-shade-2:#afcaf1;--anatomy-shade-3:#c6dbf6;--anatomy-hi:#173f86;--anatomy-mid:#2f6fd1;--anatomy-lo:#6c98de;--anatomy-faint:#a8c3ee;--anatomy-dot:#1f4f9e}
.iso .kn-halo{stroke:var(--anatomy-paper);stroke-width:3.4;opacity:.85}
.iso .kn{stroke:var(--anatomy-accent);stroke-width:1.15}
.iso .kn-node{fill:var(--anatomy-paper);stroke:var(--anatomy-accent);stroke-width:1.2}
.iso .kn-dot{fill:var(--anatomy-accent)}
.iso .ai-screen{fill:#dbe8fb;stroke:var(--anatomy-accent);stroke-width:.8}
.iso .ai-trace{fill:none;stroke:var(--anatomy-accent);stroke-width:1;stroke-linejoin:round;stroke-linecap:round}
.iso .ai-led{fill:var(--anatomy-accent)}
.iso .ai-glow{fill:var(--anatomy-accent);opacity:.16;filter:blur(7px)}
.iso .ed-lock{fill:var(--anatomy-paper)}
`;
