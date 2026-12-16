// Builds the social preview cards for the Open Kitty repositories.
//
//   node assets/repositories/build.mjs            # writes card.svg and the PNG for every repository
//   node assets/repositories/build.mjs wayfinder  # one repository
//
// Run from the repository root. It needs Node 18+, the `playwright` package with Chromium,
// and network access to Google Fonts (Playfair Display, Merriweather, Inter).
// Each card is 1280 × 640; essential content stays at least 60 px inside the edges (GitHub crops up to 40).

import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url));
const SHIELD = readFileSync(join(HERE, '..', 'shield', 'open-kitty-shield.svg'), 'utf8')
  .replace(/<\?xml[^>]*\?>\s*/, '')
  .replace(/<title[^>]*>.*?<\/title>\s*/s, '')
  .replace(/<desc[^>]*>.*?<\/desc>\s*/s, '')
  .replace(/<svg [^>]*>/, '<svg x="92" y="66" width="52" height="57" viewBox="320 410 614 674" aria-hidden="true">');

const GOLD = '#E8B756';
const CREAM = '#F8F3E6';
const MUTED = '#CFC1DC';
const FONTS_CSS = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,500&family=Merriweather:wght@400&family=Inter:wght@500;600&display=block';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- shared drawing helpers ----------

function paw(cx, cy, r, fill = '#F5C542') {
  const t = r * 0.42;
  return `<g fill="${fill}">
    <ellipse cx="${cx}" cy="${cy + r * 0.35}" rx="${r * 0.62}" ry="${r * 0.5}"/>
    <ellipse cx="${cx - r * 0.78}" cy="${cy - r * 0.18}" rx="${t * 0.8}" ry="${t}"/>
    <ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.68}" rx="${t * 0.8}" ry="${t}"/>
    <ellipse cx="${cx + r * 0.3}" cy="${cy - r * 0.68}" rx="${t * 0.8}" ry="${t}"/>
    <ellipse cx="${cx + r * 0.78}" cy="${cy - r * 0.18}" rx="${t * 0.8}" ry="${t}"/>
  </g>`;
}

function pill(x, y, w, label, { filled = false, size = 15 } = {}) {
  const h = size + 17;
  return `<g>
    <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${filled ? 'url(#c-gold-fill)' : '#24102F'}" stroke="${GOLD}" stroke-width="1.6"/>
    <text x="${x}" y="${y + size * 0.36}" text-anchor="middle" font-family="Inter, 'DejaVu Sans', sans-serif" font-weight="600" font-size="${size}" fill="${filled ? '#2A1036' : CREAM}">${esc(label)}</text>
  </g>`;
}

// ---------- emblems: drawn around (0, 0), within about ±225 ----------

function emblemWayfinder() {
  const ticks = [];
  for (let a = 0; a < 360; a += 5) {
    const major = a % 45 === 0;
    const r1 = major ? 158 : 170, r2 = major ? 192 : 180;
    const rad = (a * Math.PI) / 180;
    ticks.push(`M ${(r1 * Math.sin(rad)).toFixed(1)},${(-r1 * Math.cos(rad)).toFixed(1)} L ${(r2 * Math.sin(rad)).toFixed(1)},${(-r2 * Math.cos(rad)).toFixed(1)}`);
  }
  const point = (angle, len, w) => {
    const rad = (angle * Math.PI) / 180;
    const tip = [len * Math.sin(rad), -len * Math.cos(rad)];
    const l = [w * Math.sin(rad - Math.PI / 2), -w * Math.cos(rad - Math.PI / 2)];
    const r = [w * Math.sin(rad + Math.PI / 2), -w * Math.cos(rad + Math.PI / 2)];
    const p = (q) => q.map((v) => v.toFixed(1)).join(',');
    return `<path d="M 0,0 L ${p(l)} L ${p(tip)} Z" fill="#FFE7A0"/><path d="M 0,0 L ${p(r)} L ${p(tip)} Z" fill="#C98A1E"/>`;
  };
  const star = [45, 135, 225, 315].map((a) => point(a, 118, 20)).join('') + [0, 90, 180, 270].map((a) => point(a, 212, 26)).join('');
  const nodes = [[-205, -150], [-232, 40], [188, -185], [236, 70], [150, 205], [-150, 200]];
  const routes = nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#F5C542"/>`).join('');
  return `
  <g opacity=".55" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-dasharray="3 7">
    <path d="M -205,-150 Q -120,-240 0,-232 T 188,-185"/>
    <path d="M 236,70 Q 230,170 150,205"/>
    <path d="M -232,40 Q -225,160 -150,200"/>
  </g>
  ${routes}
  <path d="M -150,-118 L -132,-196 L -86,-160 Z M 150,-118 L 132,-196 L 86,-160 Z" fill="#2B1240" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>
  <circle r="196" fill="#1E0D2A" stroke="${GOLD}" stroke-width="3.5"/>
  <circle r="164" fill="none" stroke="${GOLD}" stroke-width="1.4" opacity=".8"/>
  <circle r="120" fill="none" stroke="${GOLD}" stroke-width="1" opacity=".45" stroke-dasharray="2 6"/>
  <path d="${ticks.join(' ')}" stroke="${GOLD}" stroke-width="1.6" opacity=".9"/>
  <g filter="url(#c-glow)">${star}</g>
  <circle r="40" fill="#2A1036" stroke="#F5C542" stroke-width="3"/>
  ${paw(0, 2, 20)}
  <text y="-224" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-weight="700" font-size="22" fill="#F5C542">N</text>`;
}

function emblemSpecKitty() {
  const lanes = ['planned', 'in progress', 'for review', 'approved', 'done'];
  const counts = [3, 2, 1, 1, 3];
  const x0 = -225, lw = 90, top = -118;
  let s = `<rect x="${x0 - 8}" y="${top - 44}" width="${lw * 5 + 16}" height="292" rx="14" fill="#1E0D2A" stroke="${GOLD}" stroke-width="2.5"/>`;
  lanes.forEach((name, i) => {
    const cx = x0 + lw * i + lw / 2;
    s += `<text x="${cx}" y="${top - 16}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="10.5" letter-spacing=".6" fill="${MUTED}">${name.toUpperCase()}</text>`;
    if (i > 0) s += `<path d="M ${x0 + lw * i},${top - 4} V ${top + 232}" stroke="${GOLD}" stroke-opacity=".35" stroke-width="1"/>`;
    for (let k = 0; k < counts[i]; k++) {
      const y = top + 8 + k * 56;
      const active = i === 1 || i === 2;
      s += `<rect x="${cx - 34}" y="${y}" width="68" height="44" rx="7" fill="${active ? 'url(#c-gold-fill)' : '#2E1540'}" stroke="${GOLD}" stroke-width="1.4"/>`;
      s += `<path d="M ${cx - 24},${y + 15} h 36 M ${cx - 24},${y + 27} h 22" stroke="${active ? '#3A1848' : GOLD}" stroke-opacity="${active ? 1 : 0.6}" stroke-width="3" stroke-linecap="round"/>`;
      if (i === 4) s += `<path d="M ${cx + 12},${y + 26} l 6,6 l 10,-14" fill="none" stroke="#F5C542" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  });
  // worktrees: parallel branches off main that merge back
  const gy = 196;
  s += `<g fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round">
    <path d="M -214,${gy} H 214"/>
    <path d="M -160,${gy} C -130,${gy} -130,${gy - 34} -100,${gy - 34} H 10 C 40,${gy - 34} 40,${gy} 70,${gy}" stroke="#F5C542"/>
    <path d="M -100,${gy} C -70,${gy} -70,${gy + 30} -40,${gy + 30} H 100 C 130,${gy + 30} 130,${gy} 160,${gy}" stroke-opacity=".75"/>
  </g>`;
  for (const [x, y] of [[-160, gy], [-100, gy], [-60, gy - 34], [-20, gy + 30], [70, gy], [40, gy + 30], [160, gy], [214, gy]])
    s += `<circle cx="${x}" cy="${y}" r="7" fill="#1E0D2A" stroke="#F5C542" stroke-width="3"/>`;
  s += `<text x="0" y="-205" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="17" letter-spacing="0.5" fill="#F5C542">spec → plan → tasks → next → review → merge</text>`;
  return s;
}

function emblemCharter() {
  const layer = (cy, label, fill) => `
    <path d="M 0,${cy - 46} L 150,${cy} L 0,${cy + 46} L -150,${cy} Z" fill="${fill}" stroke="${GOLD}" stroke-width="2.2" stroke-linejoin="round"/>
    <text x="164" y="${cy + 6}" font-family="Inter, sans-serif" font-weight="600" font-size="15" letter-spacing="2" fill="${CREAM}">${label}</text>`;
  const scallops = [];
  const n = 28, R = 84, r = 76;
  for (let i = 0; i <= n * 2; i++) {
    const a = (i * Math.PI) / n;
    const rr = i % 2 === 0 ? R : r;
    scallops.push(`${(rr * Math.cos(a)).toFixed(1)},${(rr * Math.sin(a)).toFixed(1)}`);
  }
  return `
  <defs><path id="c-seal-ring" d="M -56,0 A 56,56 0 1 1 56,0 A 56,56 0 1 1 -56,0"/></defs>
  ${layer(-80, 'PROJECT', 'rgba(90,30,110,.92)')}
  ${layer(-128, 'ORG', 'rgba(70,24,92,.92)')}
  ${layer(-176, 'BUILT-IN', 'rgba(52,18,72,.92)')}
  <g fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="4 6" opacity=".85">
    <path d="M -150,-80 C -150,-10 -60,0 -30,50"/><path d="M 150,-80 C 150,-10 60,0 30,50"/><path d="M 0,-34 V 40"/>
  </g>
  <g transform="translate(0 128)">
    <path d="M ${scallops.join(' L ')} Z" fill="url(#c-gold-fill)" stroke="#8A5410" stroke-width="2" filter="url(#c-glow)"/>
    <circle r="66" fill="none" stroke="#8A5410" stroke-width="2"/>
    <text font-family="Inter, sans-serif" font-weight="600" font-size="11" letter-spacing="2.4" fill="#4A2510"><textPath href="#c-seal-ring" startOffset="2%">ACTIVE CHARTER · ACTIVE CHARTER ·</textPath></text>
    ${paw(0, 4, 24, '#5A2E12')}
  </g>
  <text x="0" y="246" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="500" font-size="22" fill="${CREAM}">guidance for each mission step</text>`;
}

function emblemOpenPacks() {
  const s = 62, k = 0.866;
  const cube = (i, j, z, top = false) => {
    const x = (i - j) * s * k, y = (i + j) * s * 0.5 - z * s - 40;
    const P = (a, b) => `${(x + a).toFixed(1)},${(y + b).toFixed(1)}`;
    return `<g stroke="${GOLD}" stroke-width="2" stroke-linejoin="round">
      <path d="M ${P(0, 0)} L ${P(s * k, s / 2)} L ${P(0, s)} L ${P(-s * k, s / 2)} Z" fill="#5B2470"/>
      <path d="M ${P(-s * k, s / 2)} L ${P(0, s)} L ${P(0, 2 * s)} L ${P(-s * k, 1.5 * s)} Z" fill="#3A1550"/>
      <path d="M ${P(0, s)} L ${P(s * k, s / 2)} L ${P(s * k, 1.5 * s)} L ${P(0, 2 * s)} Z" fill="#2A0F3A"/>
      <path d="M ${P(-s * k * 0.5, s * 0.25)} L ${P(s * k * 0.5, s * 0.75)}" stroke="#F5C542" stroke-width="3" opacity=".85"/>
      ${top ? paw(x, y + s / 2, 15) : ''}
    </g>`;
  };
  const order = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [0, 0, 2]]
    .sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  const cubes = order.map(([i, j, z]) => cube(i, j, z, z === 2)).join('');
  const tag = (x, y, tx, ty, label, anchor) => `
    <path d="M ${x},${y} L ${tx},${ty}" stroke="${GOLD}" stroke-width="1.3" stroke-dasharray="3 4" opacity=".8"/>
    <circle cx="${x}" cy="${y}" r="3.5" fill="#F5C542"/>
    <text x="${tx + (anchor === 'end' ? -8 : 8)}" y="${ty + 5}" text-anchor="${anchor}" font-family="Inter, sans-serif" font-weight="600" font-size="15" fill="${CREAM}">${label}</text>`;
  return `
  <g filter="url(#c-glow-soft)">${cubes}</g>
  ${tag(-40, -170, -150, -200, 'foundation', 'end')}
  ${tag(-75, -40, -150, -95, 'writing', 'end')}
  ${tag(-75, 60, -150, 25, 'testing', 'end')}
  ${tag(40, -170, 150, -200, 'architecture', 'start')}
  ${tag(75, -40, 150, -95, 'python', 'start')}
  ${tag(75, 60, 150, 25, 'qa', 'start')}
  <text x="0" y="232" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="17" letter-spacing="1.5" fill="#F5C542">BUILT-IN → ORG → PROJECT</text>`;
}

function emblemEvents() {
  let s = `<path d="M -232,-150 H 232" stroke="${GOLD}" stroke-width="2" opacity=".7"/>
    <path d="M 222,-158 L 236,-150 L 222,-142" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
  const xs = [-180, -90, 0, 90, 180];
  xs.forEach((x, i) => {
    s += `<g transform="translate(${x} -150)">
      <rect x="-32" y="-22" width="64" height="44" rx="5" fill="${i === 4 ? 'url(#c-gold-fill)' : '#2E1540'}" stroke="${GOLD}" stroke-width="2"/>
      <path d="M -32,-22 L 0,4 L 32,-22" fill="none" stroke="${i === 4 ? '#5A2E12' : GOLD}" stroke-width="2"/>
      <circle cx="26" cy="-24" r="13" fill="#1E0D2A" stroke="#F5C542" stroke-width="2"/>
      <text x="26" y="-19.5" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="13" fill="#F5C542">${[1, 2, 4, 7, 9][i]}</text>
    </g>`;
  });
  s += `<g fill="none" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="4 6" opacity=".85">
    <path d="M -180,-124 C -180,-70 -60,-80 -20,-36"/><path d="M -90,-124 C -90,-90 -40,-80 -10,-36"/><path d="M 0,-124 V -36"/>
    <path d="M 90,-124 C 90,-90 40,-80 10,-36"/><path d="M 180,-124 C 180,-70 60,-80 20,-36"/></g>
    <path d="M -9,-40 L 0,-26 L 9,-40" fill="#F5C542"/>
    <text x="-138" y="-40" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="500" font-size="20" fill="${CREAM}">reduce</text>`;
  const rows = [['mission', 'active'], ['WP01', 'done'], ['WP02', 'for_review'], ['WP03', 'in_progress']];
  s += `<rect x="-170" y="-14" width="340" height="212" rx="12" fill="#1E0D2A" stroke="${GOLD}" stroke-width="2.5"/>
    <text x="-146" y="20" font-family="Inter, sans-serif" font-weight="600" font-size="13" letter-spacing="2.5" fill="${MUTED}">STATE SNAPSHOT</text>`;
  rows.forEach(([k, v], i) => {
    const y = 58 + i * 38;
    s += `<path d="M -146,${y - 22} H 146" stroke="${GOLD}" stroke-opacity=".3"/>
      <text x="-146" y="${y}" font-family="Inter, sans-serif" font-weight="500" font-size="17" fill="${CREAM}">${k}</text>
      <text x="146" y="${y}" text-anchor="end" font-family="Inter, sans-serif" font-weight="600" font-size="17" fill="#F5C542">${v}</text>`;
  });
  return s;
}

function emblemDocKitty() {
  const lines = [];
  for (let i = 0; i < 6; i++) {
    const y = -6 + i * 20;
    lines.push(`M -168,${y + 8} C -120,${y - 6} -60,${y - 6} -22,${y + 10}`, `M 22,${y + 10} C 60,${y - 6} 120,${y - 6} 168,${y + 8}`);
  }
  const outs = [[-168, -104, 'sitemap.xml'], [-70, -186, 'rss.xml'], [70, -186, 'llms.txt'], [168, -104, 'agent API']];
  let s = `<g fill="none" stroke="${GOLD}" stroke-width="1.5" stroke-dasharray="4 6" opacity=".85">`;
  for (const [x, y] of outs) s += `<path d="M ${x * 0.35},-36 Q ${x * 0.6},${(y - 36) / 2} ${x},${y + 18}"/>`;
  s += `</g>`;
  s += outs.map(([x, y, l]) => pill(x, y, 122, l, { filled: l === 'llms.txt' })).join('');
  s += `
  <g filter="url(#c-glow-soft)">
    <path d="M 0,-24 C -60,-54 -150,-54 -200,-30 L -200,150 C -150,128 -60,128 0,156 C 60,128 150,128 200,150 L 200,-30 C 150,-54 60,-54 0,-24 Z" fill="#2A1036" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 0,-24 C -54,-44 -140,-44 -186,-22 L -186,136 C -140,116 -54,116 0,142 Z" fill="#F1E7D2"/>
    <path d="M 0,-24 C 54,-44 140,-44 186,-22 L 186,136 C 140,116 54,116 0,142 Z" fill="#FBF5E8"/>
    <path d="${lines.join(' ')}" fill="none" stroke="#8C6BA0" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
    <path d="M 0,-24 V 142" stroke="#C9A86A" stroke-width="2"/>
  </g>
  <path d="M 70,128 V 212 L 88,196 L 106,212 V 124" fill="url(#c-gold-fill)" stroke="#8A5410" stroke-width="1.5"/>
  <text x="-196" y="214" font-family="Inter, sans-serif" font-weight="600" font-size="15" letter-spacing="1" fill="${MUTED}">docs/ · README.md as index</text>`;
  return s;
}

// ---------- background textures, one per repository ----------

const textures = {
  wayfinder: `<pattern id="c-tex" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40,0 H 0 V 40" fill="none" stroke="#B98AD0" stroke-opacity=".07"/></pattern>`,
  'spec-kitty': `<pattern id="c-tex" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.2" fill="#B98AD0" fill-opacity=".14"/></pattern>`,
  'spec-kitty-charter': `<pattern id="c-tex" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-36)"><path d="M 0,0 V 6" stroke="#E4A5E8" stroke-opacity=".06" stroke-width="1"/></pattern>`,
  'open-packs': `<pattern id="c-tex" width="44" height="25.4" patternUnits="userSpaceOnUse"><path d="M 0,0 L 22,12.7 L 44,0 M 22,12.7 V 25.4" fill="none" stroke="#B98AD0" stroke-opacity=".07"/></pattern>`,
  'spec-kitty-events': `<pattern id="c-tex" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 0,31.5 H 32" stroke="#B98AD0" stroke-opacity=".08"/><path d="M 0.5,0 V 32" stroke="#B98AD0" stroke-opacity=".03"/></pattern>`,
  'doc-kitty': `<pattern id="c-tex" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M 0,29.5 H 30" stroke="#B98AD0" stroke-opacity=".08"/></pattern>`,
};

// ---------- the six repositories ----------

export const CARDS = [
  {
    slug: 'wayfinder', name: 'Wayfinder', emblem: emblemWayfinder,
    tagline: 'A compass for architectural evolution.',
    lines: ['Intended architecture, guarantees and', 'design decisions for the ecosystem.', 'Direction, not central control.'],
    chips: ['ARCHITECTURE', 'OCDD', 'DECISIONS'],
    alt: 'Compass rose with cat ears and a paw at its centre, dotted routes to waypoints.',
  },
  {
    slug: 'spec-kitty', name: 'Spec Kitty', emblem: emblemSpecKitty,
    tagline: 'Spec-driven development for AI agents.',
    lines: ['Specs, plans and work packages kept', 'in Git; agents work in parallel in', 'isolated worktrees, through review.'],
    chips: ['CLI', 'MISSIONS', 'WORKTREES'],
    alt: 'Mission board with five lanes from planned to done, above git branches that fork and merge back.',
  },
  {
    slug: 'spec-kitty-charter', name: 'Charter', emblem: emblemCharter,
    tagline: 'Governance, resolved in context.',
    lines: ['Resolves Charter Packs and a project’s', 'active charter into the guidance agents', 'act on. Contract-first, OpenAPI service.'],
    chips: ['GOVERNANCE', 'OPENAPI', 'JAVA'],
    alt: 'Built-in, org and project layers converging into a gold wax seal marked Active Charter.',
  },
  {
    slug: 'open-packs', name: 'Open Packs', emblem: emblemOpenPacks,
    tagline: 'Open, free Charter Packs.',
    lines: ['Directives, tactics, styleguides and', 'agent profiles: reusable ways of working,', 'authored, validated and published.'],
    chips: ['KNOWLEDGE', 'PACKS', 'REUSABLE'],
    alt: 'Stacked isometric pack crates labelled foundation, writing, testing, architecture, python and qa.',
  },
  {
    slug: 'spec-kitty-events', name: 'Events', emblem: emblemEvents,
    tagline: 'The record of what happened.',
    lines: ['Event envelope, payload schemas and', 'deterministic reducers for Spec Kitty', 'missions, plus conformance fixtures.'],
    chips: ['CONTRACTS', 'EVIDENCE', 'PYTHON'],
    alt: 'A stream of numbered event envelopes reduced into a state snapshot table.',
  },
  {
    slug: 'doc-kitty', name: 'Doc Kitty', emblem: emblemDocKitty,
    tagline: 'Human-first, agent-supported docs.',
    lines: ['An Astro + Starlight toolkit: one docs', 'convention, published as a site, RSS,', 'sitemap and llms.txt with an agent API.'],
    chips: ['DOCS', 'ASTRO', 'LLMS.TXT'],
    alt: 'An open book sending out sitemap.xml, rss.xml, llms.txt and agent API outputs.',
  },
];

export function cardSvg(c) {
  const chipW = (t) => 30 + t.length * 11.2;
  let cx = 92;
  const chips = c.chips.map((t) => {
    const w = chipW(t);
    const out = `<rect x="${cx}" y="528" width="${w}" height="34" rx="17" fill="none" stroke="${GOLD}" stroke-opacity=".8" stroke-width="1.4"/>
      <text x="${cx + w / 2}" y="550" text-anchor="middle" font-family="Inter, 'DejaVu Sans', sans-serif" font-weight="600" font-size="14" letter-spacing="2" fill="#F5C542">${t}</text>`;
    cx += w + 12;
    return out;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640" viewBox="0 0 1280 640" role="img" aria-labelledby="t d">
<title id="t">${esc(c.name)} — Open Kitty</title>
<desc id="d">Social preview card for open-kitty/${c.slug}. ${esc(c.tagline)} ${esc(c.alt)} The Open Kitty shield sits above the name.</desc>
<defs>
  <radialGradient id="c-bg" cx=".74" cy=".5" r=".7"><stop offset="0" stop-color="#4A1763"/><stop offset=".55" stop-color="#2A1038"/><stop offset="1" stop-color="#150A1F"/></radialGradient>
  <radialGradient id="c-left" cx=".05" cy=".1" r=".6"><stop offset="0" stop-color="#5A1A6E" stop-opacity=".55"/><stop offset="1" stop-color="#5A1A6E" stop-opacity="0"/></radialGradient>
  <linearGradient id="c-title" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFF1B3"/><stop offset="1" stop-color="#F5C542"/></linearGradient>
  <linearGradient id="c-gold-fill" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#FFE78A"/><stop offset=".55" stop-color="#F5C542"/><stop offset="1" stop-color="#C98A1E"/></linearGradient>
  <filter id="c-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0.35  0 1 0 0 0.2  0 0 1 0 0  0 0 0 .7 0" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="c-glow-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0.96  0 0 0 0 0.75  0 0 0 0 0.26  0 0 0 .28 0" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  ${textures[c.slug]}
</defs>
<rect width="1280" height="640" fill="url(#c-bg)"/>
<rect width="1280" height="640" fill="url(#c-left)"/>
<rect width="1280" height="640" fill="url(#c-tex)"/>
<g fill="none" stroke="${GOLD}" stroke-linecap="round">
  <rect x="22" y="22" width="1236" height="596" rx="6" stroke-opacity=".35" stroke-width="1.2"/>
  <path d="M 22,70 V 22 H 70 M 1210,22 H 1258 V 70 M 1258,570 V 618 H 1210 M 70,618 H 22 V 570" stroke-width="3" stroke-opacity=".9"/>
</g>
${SHIELD}
<text x="160" y="90" font-family="Inter, 'DejaVu Sans', sans-serif" font-weight="600" font-size="17" letter-spacing="4.5" fill="#F5C542">OPEN KITTY</text>
<text x="160" y="116" font-family="Inter, 'DejaVu Sans', sans-serif" font-weight="500" font-size="17" fill="${MUTED}">github.com/open-kitty/${c.slug}</text>
<text x="88" y="250" font-family="'Playfair Display', Georgia, serif" font-weight="700" font-size="100" letter-spacing="1" fill="url(#c-title)">${esc(c.name)}</text>
<path d="M 92,290 H 330 M 358,290 H 596" stroke="${GOLD}" stroke-opacity=".75" stroke-width="1.5"/>
<path d="M 344,284 L 350,290 L 344,296 L 338,290 Z" fill="#F5C542"/>
<text x="92" y="346" font-family="'Playfair Display', Georgia, serif" font-style="italic" font-weight="500" font-size="34" fill="${CREAM}">${esc(c.tagline)}</text>
<text font-family="Merriweather, Georgia, serif" font-size="21" fill="${MUTED}">
${c.lines.map((l, i) => `  <tspan x="92" y="${398 + i * 34}">${esc(l)}</tspan>`).join('\n')}
</text>
${chips}
<g transform="translate(966 330)">${c.emblem()}</g>
</svg>
`;
}

async function main() {
  const only = process.argv.slice(2);
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
  for (const c of CARDS.filter((c) => !only.length || only.includes(c.slug))) {
    const dir = join(HERE, c.slug);
    mkdirSync(dir, { recursive: true });
    const svg = cardSvg(c);
    writeFileSync(join(dir, 'card.svg'), svg);
    await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="${FONTS_CSS}">
      <style>html,body{margin:0;background:#150A1F}svg{display:block}</style></head><body>${svg}</body></html>`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await Promise.all(['700 100px "Playfair Display"', 'italic 500 34px "Playfair Display"', '400 21px Merriweather', '600 17px Inter', '500 17px Inter'].map((f) => document.fonts.load(f)));
      await document.fonts.ready;
    });
    const missing = await page.evaluate(() => ['Playfair Display', 'Merriweather', 'Inter'].filter((f) => !document.fonts.check(`16px "${f}"`)));
    if (missing.length) throw new Error(`fonts did not load: ${missing.join(', ')}`);
    const out = join(dir, `${c.slug}-social-preview.png`);
    await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1280, height: 640 } });
    console.log(`${out}  ${(statSync(out).size / 1024).toFixed(0)} KiB`);
  }
  await browser.close();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
