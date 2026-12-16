// Builds the social preview cards for the Open Kitty repositories.
//
//   node assets/repositories/build.mjs            # every repository
//   node assets/repositories/build.mjs wayfinder  # one repository
//   python3 assets/repositories/compress.py       # then quantise the PNGs to well under 1 MB
//
// Run from the repository root. It needs Node 18+, the `playwright` package with Chromium,
// and network access to Google Fonts (Playfair Display, Merriweather, Inter).
//
// Each card is an illustrated scene in the family of the Open Kitty banners: the heritage
// kitty (drawn from the shield's own vector paths) at work on the repository's role, on the
// left; the shield, the name, the rule and the tagline on the right, as on the organisation
// card. Cards are 1280 × 640; essential content stays at least 60 px inside the edges.
// The script writes card.svg (the source, with the title size it settled on) and the PNG.

import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url));
const SHIELD_SRC = readFileSync(join(HERE, '..', 'shield', 'open-kitty-shield.svg'), 'utf8');
const SHIELD = SHIELD_SRC
  .replace(/<\?xml[^>]*\?>\s*/, '')
  .replace(/<title[^>]*>.*?<\/title>\s*/s, '')
  .replace(/<desc[^>]*>.*?<\/desc>\s*/s, '')
  .replace(/<svg [^>]*>/, '<svg x="876" y="44" width="118" height="130" viewBox="320 410 614 674" aria-hidden="true">');
const INK = '#2A1610';
// The heritage kitty's head, in the shield's coordinates (centre about 627, 710).
const KITTY_HEAD = SHIELD_SRC.match(/<g id="heritage-kitty"[\s\S]*?\n  <\/g>/)[0]
  .replace(/ id="[^"]*"/g, '')
  .replace(/#170E10/g, INK);

const FONTS_CSS = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Merriweather:wght@400&family=Inter:wght@500;600&display=block';
const CREAM = '#FCF8ED';
const GOLD = '#F5C542';
const TEXT = '#F8F3E6';
const MUTED = '#D6C8E0';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rnd = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pawU = (px, py) => `<ellipse cx="${px}" cy="${py}" rx="54" ry="36" fill="${CREAM}" stroke="${INK}" stroke-width="11"/>
  <path d="M ${px - 14},${py - 8} v 20 M ${px + 14},${py - 8} v 20" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;

// ---------- the kitty ----------
// { x, y, s }: where the head's centre goes and its scale; paws: [[x, y]] in card coordinates;
// hold: SVG in the kitty's own (shield) coordinates, drawn over the body.
function kitty({ x, y, s, tail = 'left', paws = [], hold = '', desk: deskY = 640 }) {
  const toU = ([px, py]) => [(px - x) / s + 627, (py - y) / s + 710];
  const tailPath = tail === 'left'
    ? 'M 480,1130 C 350,1120 290,1010 350,920 C 384,872 440,884 432,932'
    : 'M 774,1130 C 904,1120 964,1010 904,920 C 870,872 814,884 822,932';
  const ears = `<path d="M 484,566 C 520,586 540,606 552,620 C 524,628 504,640 490,654 C 480,622 479,592 484,566 Z M 770,566 C 734,586 714,606 702,620 C 730,628 750,640 764,654 C 774,622 775,592 770,566 Z" fill="#F2B8C0"/>`;
  const T = `translate(${x} ${y}) scale(${s}) translate(-627 -710)`;
  return `<clipPath id="k-behind"><rect x="-10" y="-10" width="1300" height="${deskY + 10}"/></clipPath>
  <g clip-path="url(#k-behind)"><g transform="${T}">
    <path d="${tailPath}" fill="none" stroke="${INK}" stroke-width="66" stroke-linecap="round"/>
    <path d="${tailPath}" fill="none" stroke="${CREAM}" stroke-width="44" stroke-linecap="round"/>
    <path d="M 500,860 C 452,960 440,1080 452,1230 L 802,1230 C 814,1080 802,960 754,860 Z" fill="${CREAM}" stroke="${INK}" stroke-width="11.5" stroke-linejoin="round"/>
    <path d="M 560,1070 C 600,1090 654,1090 694,1070" fill="none" stroke="#E9DCC4" stroke-width="10" stroke-linecap="round"/>
    ${KITTY_HEAD}
    ${ears}
    <g stroke="${INK}" stroke-width="9" stroke-linejoin="round">
      <path d="M 627,925 L 538,878 Q 518,925 538,972 Z" fill="url(#k-bow)"/>
      <path d="M 627,925 L 716,878 Q 736,925 716,972 Z" fill="url(#k-bow)"/>
      <rect x="600" y="902" width="54" height="46" rx="14" fill="#E9A31B"/>
    </g>
    <path d="M 552,900 Q 548,925 556,950 M 702,900 Q 706,925 698,950" stroke="#FFF1A2" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
  </g></g>
  <g transform="${T}">
    ${hold}
    ${paws.map(toU).map(([px, py]) => pawU(px, py)).join('')}
  </g>`;
}

// ---------- props ----------
const glow = (cx, cy, r, op = 0.75) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#k-glow)" stroke="none" opacity="${op}"/>`;

function desk(y, { cloth = false } = {}) {
  let s = `<rect x="-10" y="${y}" width="1300" height="${660 - y}" fill="url(#k-wood)"/>
    <path d="M -10,${y} H 1290" stroke="#B9824A" stroke-width="4" opacity=".8"/>
    <path d="M -10,${y + 14} H 1290" stroke="#2A140B" stroke-width="3" opacity=".5"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M ${-10 + i * 160},${y + 34 + (i % 3) * 24} q 60,-8 120,0" stroke="#3A1E10" stroke-width="2" fill="none" opacity=".45"/>`;
  if (cloth) s += `<rect x="-10" y="${y - 4}" width="1300" height="${664 - y}" fill="url(#k-velvet)"/>
    <path d="M 120,${y + 10} C 130,${y + 70} 110,${y + 130} 120,660 M 300,${y + 10} C 312,${y + 80} 296,${y + 130} 306,660 M 480,${y + 10} C 490,${y + 70} 474,${y + 130} 486,660" stroke="#2A0C33" stroke-width="5" fill="none" opacity=".45"/>
    <path d="M -10,${y + 2} H 640" stroke="#E9A31B" stroke-width="5"/>`;
  return s;
}
function book(x, y, w, h, color) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${color}" stroke="${INK}" stroke-width="3"/>
    <rect x="${x + 6}" y="${y + h - 10}" width="${w - 12}" height="7" fill="#F1E2B8" stroke="${INK}" stroke-width="1.5"/>
    <path d="M ${x + 14},${y + 6} V ${y + h - 14} M ${x + w - 14},${y + 6} V ${y + h - 14}" stroke="${GOLD}" stroke-width="3"/></g>`;
}
function bookSpines(x, yBase, n, seed, maxH = 90) {
  const r = rnd(seed); const cols = ['#5A1F6E', '#7A2440', '#3E1A5C', '#6B3A1E', '#8C2D5A', '#4A2A6E'];
  let s = '', cx = x;
  for (let i = 0; i < n; i++) {
    const w = 18 + r() * 16, h = maxH * (0.7 + r() * 0.3), c = cols[Math.floor(r() * cols.length)];
    s += `<rect x="${cx.toFixed(1)}" y="${(yBase - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${c}" stroke="#1A0A14" stroke-width="2"/>
      <path d="M ${(cx + 3).toFixed(1)},${(yBase - h + 12).toFixed(1)} h ${(w - 6).toFixed(1)} M ${(cx + 3).toFixed(1)},${yBase - 14} h ${(w - 6).toFixed(1)}" stroke="${GOLD}" stroke-width="2.5" opacity=".85"/>`;
    cx += w + 2;
  }
  return s;
}
function lamp(x, y) { // desk lamp, base at (x, y)
  return `${glow(x + 92, y - 150, 190, 0.85)}
    <g stroke="${INK}" stroke-width="4" stroke-linejoin="round">
      <ellipse cx="${x}" cy="${y}" rx="46" ry="12" fill="url(#k-brass)"/>
      <path d="M ${x},${y - 6} L ${x + 26},${y - 120} L ${x + 92},${y - 176}" fill="none" stroke="#B87A18" stroke-width="12" stroke-linecap="round"/>
      <circle cx="${x + 26}" cy="${y - 120}" r="9" fill="url(#k-brass)"/>
      <path d="M ${x + 56},${y - 200} L ${x + 132},${y - 164} L ${x + 116},${y - 128} C ${x + 90},${y - 110} ${x + 56},${y - 126} ${x + 46},${y - 150} Z" fill="url(#k-brass)"/>
    </g>
    <ellipse cx="${x + 82}" cy="${y - 132}" rx="22" ry="10" fill="#FFF3C4" transform="rotate(28 ${x + 82} ${y - 132})"/>`;
}
function mug(x, y) {
  return `<g stroke="${INK}" stroke-width="4"><path d="M ${x + 48},${y - 44} c 22,0 22,30 0,30" fill="none" stroke-width="7"/>
    <path d="M ${x},${y - 60} h 52 v 52 q 0,10 -10,10 h -32 q -10,0 -10,-10 Z" fill="#F6EFE2"/></g>
    <g fill="#5A2E12"><ellipse cx="${x + 26}" cy="${y - 24}" rx="8" ry="6"/><circle cx="${x + 16}" cy="${y - 36}" r="3.4"/><circle cx="${x + 23}" cy="${y - 41}" r="3.4"/><circle cx="${x + 30}" cy="${y - 41}" r="3.4"/><circle cx="${x + 37}" cy="${y - 36}" r="3.4"/></g>`;
}
function ivy(x, y, dir = 1, n = 9, seed = 3) {
  const r = rnd(seed);
  let s = `<path d="M ${x},${y} C ${x + dir * 60},${y + 60} ${x + dir * 20},${y + 140} ${x + dir * 70},${y + 220}" stroke="#4A3A12" stroke-width="5" fill="none"/>`;
  for (let i = 0; i < n; i++) {
    const t = i / n, px = x + dir * (40 * Math.sin(t * 3) + 40 * t) + (r() - 0.5) * 30, py = y + t * 230;
    const rot = (r() - 0.5) * 80 + (dir > 0 ? 30 : -30);
    s += `<path d="M 0,0 C 14,-16 34,-8 30,10 C 26,26 8,28 0,0 Z" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${(0.95 + r() * 0.45).toFixed(2)})" fill="${r() > 0.5 ? '#C9C24A' : '#A4A133'}" stroke="#3A3010" stroke-width="2"/>`;
  }
  return s;
}
function stars(n, seed, box) {
  const r = rnd(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = box[0] + r() * (box[2] - box[0]), y = box[1] + r() * (box[3] - box[1]), k = r();
    s += k > 0.88
      ? `<path d="M ${x.toFixed(1)},${(y - 7).toFixed(1)} l 1.6,5.4 l 5.4,1.6 l -5.4,1.6 l -1.6,5.4 l -1.6,-5.4 l -5.4,-1.6 l 5.4,-1.6 Z" fill="#FFF3C4"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8 + k * 1.6).toFixed(1)}" fill="#F3E6FF" opacity="${(0.5 + k * 0.5).toFixed(2)}"/>`;
  }
  return s;
}
function paper(x, y, w, h, rot = 0, lines = 4) {
  let l = ''; for (let i = 0; i < lines; i++) l += `M ${x + 12},${y + 16 + i * ((h - 26) / Math.max(lines - 1, 1))} h ${w * (i === lines - 1 ? 0.45 : 0.7)} `;
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#F3E6C4" stroke="${INK}" stroke-width="3"/>
    <path d="${l}" stroke="#A98A5A" stroke-width="3" stroke-linecap="round"/></g>`;
}
function robot(x, y, icon) { // wheels touch y
  const icons = {
    gear: `<circle r="11" fill="none" stroke="${INK}" stroke-width="5"/><path d="M 0,-19 V -13 M 0,13 V 19 M -19,0 H -13 M 13,0 H 19 M -13,-13 l 4,4 M 13,13 l -4,-4 M 13,-13 l -4,4 M -13,13 l 4,-4" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    code: `<path d="M -8,-10 L -18,0 L -8,10 M 8,-10 L 18,0 L 8,10 M 4,-14 L -4,14" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    check: `<path d="M -14,0 L -4,10 L 16,-12" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  };
  return `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-width="4" stroke-linejoin="round">
    ${glow(0, -96, 34, 0.9)}
    <path d="M 0,-74 V -90"/><circle cx="0" cy="-96" r="8" fill="#FFE27A"/>
    <rect x="-46" y="-76" width="92" height="56" rx="12" fill="url(#k-brass)"/>
    <rect x="-34" y="-66" width="68" height="30" rx="10" fill="#2A1A2E"/>
    <circle cx="-15" cy="-51" r="8" fill="#FFD84A" stroke="none"/><circle cx="15" cy="-51" r="8" fill="#FFD84A" stroke="none"/>
    <rect x="-50" y="-24" width="100" height="10" rx="4" fill="#8A5410"/>
    <circle cx="-30" cy="-6" r="13" fill="#3A2416"/><circle cx="30" cy="-6" r="13" fill="#3A2416"/>
    <circle cx="-30" cy="-6" r="4" fill="url(#k-brass)"/><circle cx="30" cy="-6" r="4" fill="url(#k-brass)"/>
    <g transform="translate(36 -40) rotate(-8)"><rect x="-6" y="-30" width="76" height="58" rx="5" fill="#F3E6C4"/><g transform="translate(32 -1)">${icons[icon]}</g></g>
  </g>`;
}
function armillary(x, y) {
  return `${glow(x, y - 110, 100, 0.55)}<g fill="none" stroke="#B87A18">
    <ellipse cx="${x}" cy="${y}" rx="40" ry="11" fill="url(#k-brass)" stroke="${INK}" stroke-width="3"/>
    <path d="M ${x},${y - 8} V ${y - 46}" stroke-width="10"/>
    <circle cx="${x}" cy="${y - 112}" r="64" stroke-width="9"/>
    <ellipse cx="${x}" cy="${y - 112}" rx="64" ry="22" stroke-width="7" stroke="#E9A31B" transform="rotate(-24 ${x} ${y - 112})"/>
    <ellipse cx="${x}" cy="${y - 112}" rx="26" ry="64" stroke-width="6" stroke="#F5C542" transform="rotate(18 ${x} ${y - 112})"/>
    <circle cx="${x}" cy="${y - 112}" r="18" fill="url(#k-brass)" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

// ---------- the six scenes (left part of the card; the right part is shaded for the text) ----------

const SCENES = {
  wayfinder() {
    const ridge = (base, amp, col, seed) => { const q = rnd(seed); let d = `M -10,${base}`; for (let x = 0; x <= 1300; x += 70) d += ` L ${x},${(base - amp * (0.4 + q() * 0.6)).toFixed(1)}`; return `<path d="${d} L 1300,640 L -10,640 Z" fill="${col}"/>`; };
    return `
    <rect width="1280" height="640" fill="url(#k-dusk)"/>
    ${glow(560, 380, 360, 0.9)}
    ${stars(40, 4, [0, 0, 1280, 200])}
    <g opacity=".5" fill="#F4C9D6"><ellipse cx="300" cy="150" rx="120" ry="14"/><ellipse cx="760" cy="110" rx="160" ry="12"/><ellipse cx="560" cy="210" rx="90" ry="10"/></g>
    ${ridge(360, 120, '#6E4A8E', 5)}${ridge(400, 90, '#563874', 7)}${ridge(440, 70, '#3F2758', 9)}
    <path d="M 470,455 C 520,452 560,458 600,454" stroke="#D8B6E0" stroke-width="5" opacity=".6" fill="none"/>
    <path d="M -10,470 C 200,440 420,470 700,450 L 700,640 L -10,640 Z" fill="#2C1A3E"/>
    ${desk(500, { cloth: true })}
    ${ivy(60, -10, 1, 10, 21)}${ivy(170, -20, 1, 8, 5)}
    ${glow(92, 380, 120, 0.9)}
    <g stroke="${INK}" stroke-width="4" stroke-linejoin="round">
      <path d="M 70,300 h 44 l -6,-18 h -32 Z" fill="url(#k-brass)"/>
      <rect x="66" y="318" width="52" height="96" rx="8" fill="#FFE9A8"/>
      <path d="M 92,318 v 96" stroke="#B87A18" stroke-width="6"/>
      <rect x="60" y="300" width="64" height="20" rx="6" fill="url(#k-brass)"/>
      <rect x="58" y="412" width="68" height="20" rx="6" fill="url(#k-brass)"/>
      <path d="M 78,282 q 14,-30 28,0" fill="none" stroke="#B87A18" stroke-width="6"/>
    </g>
    <g transform="rotate(-4 400 560)"><path d="M 250,530 L 560,520 L 572,612 L 236,618 Z" fill="#F1E2B8" stroke="${INK}" stroke-width="4"/>
      <path d="M 280,590 C 330,560 360,600 410,570 S 490,560 530,545" fill="none" stroke="#B0402E" stroke-width="4" stroke-dasharray="9 8"/>
      <path d="M 522,536 l 14,14 m 0,-14 l -14,14" stroke="#B0402E" stroke-width="5" stroke-linecap="round"/>
      <path d="M 300,545 q 20,-10 40,0 M 450,600 q 20,-8 40,0" stroke="#A98A5A" stroke-width="3" fill="none"/></g>
    ${kitty({ x: 330, y: 250, s: 0.5, desk: 500, paws: [[296, 530]],
      hold: `<g transform="translate(850 1120)"><circle r="120" fill="url(#k-brass)" stroke="${INK}" stroke-width="12"/><circle r="92" fill="#F7EBD0" stroke="${INK}" stroke-width="6"/>
        <path d="M 0,-80 L 18,0 L 0,80 L -18,0 Z" fill="#7A2440" stroke="${INK}" stroke-width="5"/><path d="M 0,-80 L 18,0 L -18,0 Z" fill="#D9503A"/>
        <circle r="12" fill="url(#k-brass)" stroke="${INK}" stroke-width="5"/><circle cy="-134" r="16" fill="url(#k-brass)" stroke="${INK}" stroke-width="8"/></g>
        ${pawU(760, 1180)}` })}`;
  },

  'spec-kitty'() {
    let arches = '';
    for (const [x0, x1] of [[-60, 280], [300, 640], [660, 1000], [1020, 1360]])
      arches += `<path d="M ${x0},420 V 160 Q ${(x0 + x1) / 2},-40 ${x1},160 V 420" fill="none" stroke="#B87A18" stroke-width="22"/>
        <path d="M ${x0},420 V 160 Q ${(x0 + x1) / 2},-40 ${x1},160 V 420" fill="none" stroke="#FFE9A0" stroke-width="4" opacity=".5"/>
        ${[0.25, 0.5, 0.75].map((t) => `<circle cx="${x0}" cy="${160 + t * 260}" r="4" fill="#FFE9A8"/><circle cx="${x1}" cy="${160 + t * 260}" r="4" fill="#FFE9A8"/>`).join('')}`;
    return `
    <rect width="1280" height="640" fill="url(#k-night)"/>
    ${stars(140, 7, [0, 0, 1280, 400])}
    <path d="M 760,420 C 860,330 1080,310 1290,360 V 420 Z" fill="#4A2D6E" opacity=".8"/>
    ${arches}
    <rect x="-10" y="380" width="1300" height="40" fill="#3A1E2A" stroke="#B87A18" stroke-width="6"/>
    <path d="M 170,330 C 170,280 430,270 440,330 L 446,452 L 164,452 Z" fill="#6E2232" stroke="${INK}" stroke-width="5"/>
    <path d="M 210,322 v 120 M 270,314 v 128 M 340,314 v 128 M 400,322 v 120 M 180,380 h 255" stroke="#4A1420" stroke-width="4"/>
    <g fill="#E9A31B">${[210, 270, 340, 400].map((x) => `<circle cx="${x}" cy="380" r="4"/>`).join('')}</g>
    ${desk(450)}
    <rect x="160" y="462" width="520" height="160" rx="6" fill="#4B1E66" stroke="${INK}" stroke-width="3"/>
    <path d="M 180,470 V 615 M 240,470 V 615 M 300,470 V 615 M 360,470 V 615 M 420,470 V 615 M 480,470 V 615 M 540,470 V 615 M 600,470 V 615 M 165,500 H 675 M 165,540 H 675 M 165,580 H 675" stroke="#8C5AB0" stroke-width="1.5" opacity=".6"/>
    ${armillary(92, 470)}
    ${book(10, 472, 140, 40, '#5A1F6E')}${book(20, 512, 130, 40, '#7A2440')}
    ${paper(250, 520, 120, 70, -6, 4)}${paper(380, 528, 110, 66, 4, 4)}
    ${kitty({ x: 300, y: 240, s: 0.5, desk: 452, paws: [[236, 478], [366, 482]] })}
    ${robot(505, 472, 'gear')}${robot(596, 596, 'code')}`;
  },

  'spec-kitty-charter'() {
    let shelves = '';
    for (const y of [120, 250, 380]) shelves += `${bookSpines(-6, y, 26, y, 100)}<rect x="-10" y="${y}" width="680" height="14" fill="#5A3420" stroke="${INK}" stroke-width="3"/>`;
    return `
    <rect width="1280" height="640" fill="url(#k-room)"/>
    <rect x="-10" y="-10" width="690" height="460" fill="#2B1424"/>
    ${shelves}
    ${lamp(540, 452)}
    ${desk(452, { cloth: true })}
    <g transform="rotate(-3 330 555)">
      <path d="M 170,500 H 470 V 610 H 170 Z" fill="#E6D3A4" stroke="${INK}" stroke-width="4" transform="translate(28 -26)"/>
      <path d="M 170,500 H 470 V 610 H 170 Z" fill="#EEDDB2" stroke="${INK}" stroke-width="4" transform="translate(14 -13)"/>
      <path d="M 170,500 H 470 V 610 H 170 Z" fill="#F6E9C6" stroke="${INK}" stroke-width="4"/>
      <rect x="160" y="494" width="320" height="18" rx="9" fill="#D9C08A" stroke="${INK}" stroke-width="4"/>
      <rect x="160" y="598" width="320" height="18" rx="9" fill="#D9C08A" stroke="${INK}" stroke-width="4"/>
      <path d="M 200,532 h 150 M 200,554 h 200 M 200,576 h 120" stroke="#A98A5A" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g transform="translate(410 566)">
      <path d="M -16,20 L -30,60 L -14,52 L -6,66 L 4,24 Z M 16,20 L 30,60 L 14,52 L 6,66 L -4,24 Z" fill="#9C2030" stroke="${INK}" stroke-width="3"/>
      <circle r="40" fill="url(#k-wax)" stroke="${INK}" stroke-width="4"/><circle r="30" fill="none" stroke="#7A1420" stroke-width="3"/>
      <g fill="#7A1420"><ellipse cy="6" rx="12" ry="9"/><circle cx="-13" cy="-6" r="5"/><circle cx="-5" cy="-14" r="5"/><circle cx="5" cy="-14" r="5"/><circle cx="13" cy="-6" r="5"/></g>
    </g>
    <g stroke="${INK}" stroke-width="4"><path d="M 600,560 h 50 l -6,50 h -38 Z" fill="#2A1A2E"/><ellipse cx="625" cy="560" rx="25" ry="7" fill="#120A12"/></g>
    <path d="M 628,556 C 640,470 690,420 720,380 C 700,440 680,500 634,556 Z" fill="#F6EFE2" stroke="${INK}" stroke-width="3"/>
    ${kitty({ x: 300, y: 240, s: 0.5, desk: 452, paws: [[232, 486]],
      hold: `<g transform="translate(860 1170)"><rect x="-38" y="-170" width="76" height="120" rx="14" fill="#5A3420" stroke="${INK}" stroke-width="10"/><circle cy="-186" r="34" fill="url(#k-brass)" stroke="${INK}" stroke-width="10"/><rect x="-62" y="-60" width="124" height="44" rx="10" fill="url(#k-brass)" stroke="${INK}" stroke-width="10"/></g>
        ${pawU(860, 1050)}` })}`;
  },

  'open-packs'() {
    const crate = (x, y, w, h, c, label) => `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round">
      <path d="M ${x},${y} h ${w} l 18,-16 h ${-w} Z" fill="${c}"/><path d="M ${x + w},${y} l 18,-16 v ${h} l -18,16 Z" fill="#1E0A22"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>
      <path d="M ${x + w / 2},${y} v ${h}" stroke="#E9A31B" stroke-width="8"/>
      ${label ? `<g transform="translate(${x + w / 2 - 46} ${y + h / 2 - 15})"><rect width="92" height="30" rx="4" fill="#F3E6C4"/><text x="46" y="21" text-anchor="middle" stroke="none" font-family="Inter, sans-serif" font-weight="600" font-size="14.5" fill="${INK}">${label}</text></g>` : ''}
    </g>`;
    let shelf = '';
    for (const [y, items] of [[150, [['#5A1F6E', 'writing'], ['#7A2440', ''], ['#3E1A5C', 'testing'], ['#6B3A1E', '']]], [300, [['#4A2A6E', ''], ['#8C2D5A', 'python'], ['#5A1F6E', ''], ['#7A2440', 'qa']]]]) {
      items.forEach(([c, l], i) => { shelf += crate(20 + i * 160, y - 96, 120, 96, c, l); });
      shelf += `<rect x="-10" y="${y}" width="700" height="14" fill="#5A3420" stroke="${INK}" stroke-width="3"/>`;
    }
    return `
    <rect width="1280" height="640" fill="url(#k-room)"/>
    <rect x="-10" y="-10" width="700" height="440" fill="#2B1424"/>
    ${glow(360, 120, 300, 0.45)}
    ${shelf}
    ${desk(440)}
    ${crate(440, 500, 150, 100, '#5A1F6E', 'foundation')}
    ${mug(60, 600)}
    ${kitty({ x: 270, y: 236, s: 0.5, desk: 440, paws: [[204, 470]],
      hold: `<g transform="translate(880 1110) rotate(-6)"><path d="M -110,-90 h 220 l 30,-26 h -220 Z" fill="#9C3A6E" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <path d="M 110,-90 l 30,-26 v 170 l -30,26 Z" fill="#3A1446" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <rect x="-110" y="-90" width="220" height="170" rx="8" fill="#7A2D5E" stroke="${INK}" stroke-width="10"/>
        <path d="M 0,-90 v 170 M -110,-5 h 220" stroke="#E9A31B" stroke-width="16"/>
        <path d="M 0,-100 c -50,-50 -90,-10 -40,0 Z M 0,-100 c 50,-50 90,-10 40,0 Z" fill="url(#k-bow)" stroke="${INK}" stroke-width="8"/></g>
        ${pawU(764, 1130)}${pawU(996, 1110)}` })}`;
  },

  'spec-kitty-events'() {
    let ticks = '';
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; ticks += `<path d="M ${(520 + 86 * Math.sin(a)).toFixed(1)},${(170 - 86 * Math.cos(a)).toFixed(1)} L ${(520 + 100 * Math.sin(a)).toFixed(1)},${(170 - 100 * Math.cos(a)).toFixed(1)}" stroke="${INK}" stroke-width="${i % 3 ? 3 : 6}"/>`; }
    return `
    <rect width="1280" height="640" fill="url(#k-room)"/>
    <rect x="-10" y="-10" width="700" height="460" fill="#2A1530"/>
    <rect x="40" y="60" width="250" height="300" fill="#241038"/>
    <g clip-path="url(#k-win)">${stars(40, 9, [40, 60, 290, 360])}<circle cx="220" cy="130" r="34" fill="#FFF3C4" opacity=".95"/><circle cx="236" cy="120" r="30" fill="#241038"/></g>
    <rect x="40" y="60" width="250" height="300" fill="none" stroke="#B87A18" stroke-width="14"/>
    <path d="M 165,60 v 300 M 40,210 h 250" stroke="#B87A18" stroke-width="8"/>
    <g stroke="${INK}" stroke-width="5"><circle cx="520" cy="170" r="118" fill="url(#k-brass)"/><circle cx="520" cy="170" r="104" fill="#F7EBD0"/></g>
    ${ticks}
    <path d="M 520,170 L 520,96 M 520,170 L 570,196" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="520" cy="170" r="9" fill="${INK}"/>
    <path d="M 520,288 v 70" stroke="#B87A18" stroke-width="8"/><circle cx="520" cy="372" r="22" fill="url(#k-brass)" stroke="${INK}" stroke-width="4"/>
    ${desk(452)}
    ${glow(640, 470, 110, 0.85)}
    <g stroke="${INK}" stroke-width="3"><rect x="622" y="470" width="34" height="80" rx="4" fill="#F6EFE2"/><ellipse cx="639" cy="550" rx="34" ry="9" fill="url(#k-brass)"/></g>
    <path d="M 639,470 c -12,-18 0,-34 0,-44 c 10,14 14,28 0,44 Z" fill="#FFD84A" stroke="#E9A31B" stroke-width="2"/>
    <g transform="rotate(-2 400 560)">
      <path d="M 160,506 C 240,490 330,496 400,516 C 470,496 560,490 640,506 L 640,620 C 560,604 470,610 400,630 C 330,610 240,604 160,620 Z" fill="#6B2A1E" stroke="${INK}" stroke-width="4"/>
      <path d="M 172,500 C 250,486 330,492 400,510 L 400,616 C 330,598 250,594 172,606 Z" fill="#F3E6C4" stroke="${INK}" stroke-width="3"/>
      <path d="M 400,510 C 470,492 550,486 628,500 L 628,606 C 550,594 470,598 400,616 Z" fill="#F8EED4" stroke="${INK}" stroke-width="3"/>
      ${[0, 1, 2, 3].map((i) => `<text x="190" y="${533 + i * 22}" font-family="Inter, sans-serif" font-weight="600" font-size="14" fill="#7A2440">${i + 1}</text><path d="M 210,${528 + i * 22} h ${150 - i * 14}" stroke="#A98A5A" stroke-width="3" stroke-linecap="round"/>`).join('')}
      ${[0, 1, 2].map((i) => `<text x="418" y="${533 + i * 22}" font-family="Inter, sans-serif" font-weight="600" font-size="14" fill="#7A2440">${i + 5}</text><path d="M 438,${528 + i * 22} h ${140 - i * 30}" stroke="#A98A5A" stroke-width="3" stroke-linecap="round"/>`).join('')}
    </g>
    ${book(20, 470, 120, 38, '#3E1A5C')}${book(28, 508, 112, 40, '#7A2440')}
    ${kitty({ x: 300, y: 236, s: 0.5, desk: 452, paws: [[236, 490]],
      hold: `<path d="M 770,1180 C 810,1000 910,880 1000,800 C 970,900 910,1040 800,1190 Z" fill="#F6EFE2" stroke="${INK}" stroke-width="8"/><path d="M 910,900 L 830,1120" stroke="${INK}" stroke-width="5"/>
        ${pawU(790, 1170)}` })}`;
  },

  'doc-kitty'() {
    const sheet = (x, y, rot, label) => `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="-56" y="-36" width="112" height="72" rx="4" fill="#FBF5E8" stroke="${INK}" stroke-width="3.5"/>
      <path d="M -40,-18 h 50 M -40,-6 h 76" stroke="#A98A5A" stroke-width="3" stroke-linecap="round"/>
      <text y="24" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="16" fill="#5A1F6E">${label}</text></g>`;
    return `
    <rect width="1280" height="640" fill="url(#k-room)"/>
    <rect x="-10" y="-10" width="700" height="460" fill="#2B1424"/>
    <path d="M 300,420 V 150 Q 300,40 420,40 Q 540,40 540,150 V 420 Z" fill="url(#k-dusk)"/>
    ${stars(16, 13, [310, 60, 530, 200])}
    <path d="M 420,40 V 420 M 300,230 H 540" stroke="#3A1E2A" stroke-width="8"/>
    <path d="M 300,420 V 150 Q 300,40 420,40 Q 540,40 540,150 V 420" fill="none" stroke="#B87A18" stroke-width="12"/>
    ${ivy(270, -10, -1, 10, 31)}${ivy(570, -10, 1, 8, 17)}
    ${bookSpines(0, 250, 9, 77, 90)}<rect x="-10" y="250" width="250" height="12" fill="#5A3420" stroke="${INK}" stroke-width="3"/>
    ${desk(452)}
    ${book(18, 470, 150, 40, '#5A1F6E')}${book(28, 510, 140, 44, '#7A2440')}${mug(60, 470)}
    <path d="M 400,440 C 440,330 500,240 520,176 M 410,446 C 480,360 560,300 610,282 M 414,452 C 500,420 550,400 584,384" stroke="${GOLD}" stroke-width="2.5" stroke-dasharray="4 8" fill="none" opacity=".85"/>
    ${sheet(520, 140, -10, 'llms.txt')}${sheet(620, 250, 8, 'rss.xml')}${sheet(598, 372, -5, 'sitemap')}
    ${kitty({ x: 260, y: 236, s: 0.5, desk: 452,
      hold: `<g transform="translate(627 1150)"><path d="M 0,-40 C -90,-90 -230,-90 -300,-50 L -300,120 C -230,80 -90,80 0,130 C 90,80 230,80 300,120 L 300,-50 C 230,-90 90,-90 0,-40 Z" fill="#5A1F6E" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M 0,-40 C -84,-74 -210,-74 -276,-40 L -276,96 C -210,66 -84,66 0,110 Z" fill="#F1E7D2" stroke="${INK}" stroke-width="6"/>
        <path d="M 0,-40 C 84,-74 210,-74 276,-40 L 276,96 C 210,66 84,66 0,110 Z" fill="#FBF5E8" stroke="${INK}" stroke-width="6"/>
        <path d="M -240,-20 C -170,-44 -90,-44 -30,-14 M -240,14 C -170,-10 -90,-10 -30,20 M -240,48 C -170,24 -90,24 -30,54 M 30,-14 C 90,-44 170,-44 240,-20 M 30,20 C 90,-10 170,-10 240,14" stroke="#8C6BA0" stroke-width="7" fill="none" stroke-linecap="round"/></g>
        ${pawU(380, 1180)}${pawU(874, 1180)}` })}`;
  },
};

// ---------- the six repositories ----------

export const CARDS = [
  { slug: 'wayfinder', name: 'Wayfinder', tagline: ['A compass for', 'architectural evolution.'], motto: 'DIRECTION, NOT CONTROL',
    scene: 'The kitty at a dusk overlook above a river valley, holding a brass compass over a map with a dotted route; a lantern and ivy.' },
  { slug: 'spec-kitty', name: 'Spec Kitty', tagline: ['Spec-driven development', 'for AI coding agents.'], motto: 'SPEC · PLAN · TASKS · REVIEW · MERGE',
    scene: 'The kitty at a desk in a brass observatory, with an armillary sphere, specs on a blueprint mat and two little robots carrying work cards.' },
  { slug: 'spec-kitty-charter', name: 'Charter', tagline: ['Governance for the', 'context you state.'], motto: 'FOR ACTORS, HUMAN OR AGENT',
    scene: 'The kitty in a library pressing a stamp onto a stack of three charter scrolls (built-in, org and project), beside a red wax seal, a quill and a desk lamp.' },
  { slug: 'open-packs', name: 'Open Packs', tagline: ['Open, free', 'Charter Packs.'], motto: 'REUSABLE WAYS OF WORKING',
    scene: 'The kitty in a storeroom offering a pack tied with a gold bow, in front of shelves of labelled pack crates.' },
  { slug: 'spec-kitty-events', name: 'Events', tagline: ['The record of', 'what happened.'], motto: 'CONTRACTS · EVIDENCE · REPLAY',
    scene: 'The kitty writing numbered entries in a ledger with a quill by candlelight, under a brass wall clock and a moonlit window.' },
  { slug: 'doc-kitty', name: 'Doc Kitty', tagline: ['Human-first,', 'agent-supported docs.'], motto: 'ONE CONVENTION · MANY READERS',
    scene: 'The kitty reading an open book by an arched window with ivy, while pages labelled llms.txt, rss.xml and sitemap fly out.' },
];

function cardSvg(c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640" viewBox="0 0 1280 640" role="img" aria-labelledby="t d">
<title id="t">${esc(c.name)} — Open Kitty</title>
<desc id="d">Social preview card for open-kitty/${c.slug}. ${esc(c.scene)} On the right, the Open Kitty shield above the name ${esc(c.name)} and the line “${esc(c.tagline.join(' '))}”.</desc>
<defs>
  <linearGradient id="k-dusk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2A1240"/><stop offset=".42" stop-color="#6A2F73"/><stop offset=".62" stop-color="#C9707A"/><stop offset=".74" stop-color="#F2B36E"/></linearGradient>
  <linearGradient id="k-night" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#140A28"/><stop offset=".6" stop-color="#2E1A50"/><stop offset="1" stop-color="#3A2060"/></linearGradient>
  <linearGradient id="k-room" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#3A1A3A"/><stop offset="1" stop-color="#1E0D28"/></linearGradient>
  <linearGradient id="k-wood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7A4626"/><stop offset="1" stop-color="#3A1E10"/></linearGradient>
  <linearGradient id="k-velvet" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6E2A86"/><stop offset="1" stop-color="#3A1048"/></linearGradient>
  <linearGradient id="k-brass" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".45" stop-color="#E9A31B"/><stop offset="1" stop-color="#8A5410"/></linearGradient>
  <linearGradient id="k-bow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#E9A31B"/></linearGradient>
  <radialGradient id="k-wax" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#E04A50"/><stop offset="1" stop-color="#8A1824"/></radialGradient>
  <radialGradient id="k-glow"><stop offset="0" stop-color="#FFD98A" stop-opacity=".75"/><stop offset=".45" stop-color="#F5A742" stop-opacity=".25"/><stop offset="1" stop-color="#F5A742" stop-opacity="0"/></radialGradient>
  <linearGradient id="k-shade" x1="0" x2="1" y1="0" y2="0"><stop offset=".46" stop-color="#1A0B24" stop-opacity="0"/><stop offset=".6" stop-color="#1A0B24" stop-opacity=".86"/><stop offset="1" stop-color="#160920" stop-opacity=".96"/></linearGradient>
  <linearGradient id="k-title" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFF1B3"/><stop offset="1" stop-color="#F5C542"/></linearGradient>
  <clipPath id="k-win"><rect x="40" y="60" width="250" height="300"/></clipPath>
</defs>
<g id="scene">${SCENES[c.slug]()}</g>
<rect width="1280" height="640" fill="url(#k-shade)"/>
${SHIELD}
<g text-anchor="middle">
  <text id="title" x="935" y="268" font-family="'Playfair Display', Georgia, serif" font-weight="700" font-size="80" letter-spacing="2" fill="url(#k-title)">${esc(c.name.toUpperCase())}</text>
  <path d="M 760,300 H 913 M 957,300 H 1110" stroke="#E8B756" stroke-opacity=".75" stroke-width="1.5"/>
  <path d="M 935,294 L 941,300 L 935,306 L 929,300 Z" fill="${GOLD}"/>
  <text font-family="Merriweather, Georgia, serif" font-size="31" fill="${TEXT}">
    <tspan x="935" y="354">${esc(c.tagline[0])}</tspan><tspan x="935" y="396">${esc(c.tagline[1])}</tspan>
  </text>
  <text x="935" y="462" font-family="'Playfair Display', Georgia, serif" font-weight="700" font-size="17" letter-spacing="1.6" fill="${GOLD}">${esc(c.motto)}</text>
  <text x="935" y="548" font-family="Inter, 'DejaVu Sans', sans-serif" font-weight="500" font-size="18" fill="${MUTED}">github.com/open-kitty/${c.slug}</text>
</g>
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
    await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="${FONTS_CSS}">
      <style>html,body{margin:0;background:#160920}svg{display:block}</style></head><body>${cardSvg(c)}</body></html>`, { waitUntil: 'networkidle' });
    const missing = await page.evaluate(async () => {
      await Promise.all(['700 80px "Playfair Display"', '400 31px Merriweather', '500 18px Inter', '600 15px Inter'].map((f) => document.fonts.load(f)));
      await document.fonts.ready;
      // Fit the title within the text column (at most 440 px wide).
      const t = document.getElementById('title');
      const w = t.getComputedTextLength();
      if (w > 440) t.setAttribute('font-size', (80 * 440 / w).toFixed(1));
      return ['Playfair Display', 'Merriweather', 'Inter'].filter((f) => !document.fonts.check(`16px "${f}"`));
    });
    if (missing.length) throw new Error(`fonts did not load: ${missing.join(', ')}`);
    const svg = await page.evaluate(() => document.querySelector('svg').outerHTML);
    writeFileSync(join(dir, 'card.svg'), `${svg}\n`);
    const out = join(dir, `${c.slug}-social-preview.png`);
    await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1280, height: 640 } });
    console.log(`${out}  ${(statSync(out).size / 1024).toFixed(0)} KiB`);
  }
  await browser.close();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
