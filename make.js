// Builds print/candy-garden.html and print/candy-garden.pdf.  Run: node make.js
const fs = require('fs');
const { chromium } = require('playwright');

// ---------- DATA ----------
const day = [
  ...rep(4, { t: 'Tulip bulb', i: '🌷', c: '#e88fb0', x: '➜ 🟫' }),
  ...rep(4, { t: 'Cucumber seed', i: '🥒', c: '#7cb860', x: '➜ 🟫' }),
  ...rep(4, { t: 'Carrot seed', i: '🥕', c: '#f0a040', x: '➜ 🟫' }),
  ...rep(3, { t: 'Candy seed', i: '🍬', c: '#b98be0', x: '➜ 🟫' }),
  ...rep(10, { t: 'Harvest', i: '🧺', c: '#d8b36a', x: '🌸 ➜ 🧺' }),
  ...rep(4, { t: 'Fence', i: '🪵', c: '#a0785a', x: '🚫🐇' }),
  ...rep(4, { t: 'Branch', i: '🌿', c: '#5a9a5a', x: '+2 🌸<br>⬅️ 🚫⬆️ ➡️' }),
  ...rep(2, { t: 'Cat', i: '🐈', c: '#909090', x: '🚫🐀' }),
];
const stems = [
  ...rep(14, { t: 'Thirsty', i: '💧', c: '#6aa8e0', x: '💧 ➜ ⬆️<br>🚫💧 ➜ 🌸' }),
  ...rep(8, { t: 'Sun', i: '☀️', c: '#f2c83c', x: '➜ ⬆️' }),
  ...rep(8, { t: 'Bloom', i: '🌸', c: '#e88fb0', x: '➜ 🌸' }),
];
// v = smiles in [Fresh, Waiting, Grumpy, Leaving]
const vill = [
  { t: 'Market lady', i: '👩‍🌾', w: '🥒🥒', v: [6, 5, 4, 2] },
  { t: 'Grandma', i: '👵', w: '🌷', v: [4, 3, 2, 1] },
  { t: 'Teacher', i: '👩‍🏫', w: '🌷🥕', v: [6, 5, 3, 2] },
  { t: 'Little Tom', i: '👦', w: '🍬', v: [6, 5, 4, 3] },
  { t: 'Little Ema', i: '👧', w: '🍬🍬', v: [10, 8, 6, 4] },
  { t: 'Chef', i: '👨‍🍳', w: '🥕🥕🥕', v: [7, 6, 5, 3] },
  { t: 'Pickle man', i: '🧔', w: '🥒🥒🥒', v: [8, 6, 5, 3] },
  { t: 'Bride', i: '👰', w: '🌷🌷🌷', v: [9, 7, 5, 3] },
  { t: 'Mayor', i: '🎩', w: '🌷🥕🥒', v: [10, 8, 6, 4] },
  { t: 'Neighbour', i: '🧑', w: '❓❓', v: [4, 3, 2, 1] },
  { t: 'Baker', i: '🧑‍🍳', w: '🍬🥕', v: [8, 6, 5, 3] },
  { t: 'Postman', i: '📮', w: '🥕', v: [3, 3, 2, 2] },
  { t: 'Hungry rabbit', i: '🐇', w: '🥕', v: [3, 2, 2, 1], a: '🐇🌙' },
  { t: 'Goat', i: '🐐', w: '❓❓', v: [2, 2, 1, 1], a: '❌🌿🌿🌿' },
  { t: 'Hedgehog', i: '🦔', w: '🥒', v: [3, 3, 2, 1], a: '−3 😊' },
  { t: 'Crow', i: '🐦‍⬛', w: '🍬', v: [4, 3, 2, 1], a: '🧺 −2' },
];
const night = [
  ...rep(2, { t: 'Rain', i: '🌧️', x: '🟫🟫🟫 +💧' }),
  ...rep(2, { t: 'Calm night', i: '🌙', x: '😴' }),
  { t: 'Drought', i: '🔥', x: '❌💧💧💧' },
  ...rep(2, { t: 'Rabbit', i: '🐇', x: '🚫🪵 ➜ −🌱 / −1🌸' }),
  ...rep(2, { t: 'Mole', i: '🐀', x: '🍬 🚫🐈 ➜ −🌱' }),
  { t: 'Candy fairy', i: '🧚', x: '+🍬 ➜ 🧺' },
  { t: 'Busy market', i: '🎪', x: '+1 🧑' },
  { t: 'Strong wind', i: '🌬️', x: '❌🌿🌿🌿' },
  { t: 'Bees', i: '🐝', x: '🌸 +1' },
  { t: 'Snails', i: '🐌', x: '🚫💧 ➜ −🌱' },
];
// Swap every emoji for an OpenMoji line-art SVG from icons/ (coloring-book look).
// To add new icons: OPENMOJI=<path to openmoji package> node make.js  (copies from its black/svg).
function lineArt(h) {
  const re = /\p{Extended_Pictographic}(?:\uFE0F|\u200D(?:\p{Extended_Pictographic}|\u2B1B)\uFE0F?)*/gu;
  const missing = new Set();
  const out = h.replace(re, m => {
    const full = [...m].map(c => c.codePointAt(0).toString(16).toUpperCase()).join('-');
    for (const name of [full, full.replace(/-FE0F/g, '')]) {
      const f = `icons/${name}.svg`;
      if (!fs.existsSync(f) && process.env.OPENMOJI) {
        const src = `${process.env.OPENMOJI}/black/svg/${name}.svg`;
        if (fs.existsSync(src)) { fs.mkdirSync('icons', { recursive: true }); fs.copyFileSync(src, f); }
      }
      if (fs.existsSync(f)) return `<img class="e" src="../${f}">`;
    }
    missing.add(m); return m;
  });
  if (missing.size) console.log('MISSING icons:', [...missing].join(' '));
  return out;
}
function rep(n, o) { return Array.from({ length: n }, () => o); }

// ---------- CARDS ----------
const cols = ['😀', '🙂', '😐', '😠'];
const dayCard = d => `<div class="card"><div class="hd">${d.t}</div>
  <div class="big">${d.i}</div><div class="tx">${d.x}</div><div class="water">💧</div></div>`;
const stemCard = s => `<div class="card half"><div class="bar"></div>
  <div class="sic">${s.i}</div><div class="stx"><b class="st">${s.t}</b><br>${s.x}</div></div>`;
const villCard = v => `<div class="card ${v.a ? 'animal' : ''}"><div class="hd">${v.t}</div>
  <div class="big">${v.i}</div><div class="want"><span>${v.w}</span></div>
  <table class="pay"><tr>${cols.map(c => `<td class="face">${c}</td>`).join('')}</tr><tr>${v.v.map(n => `<td><b>${n}</b>😊</td>`).join('')}</tr></table>
  ${v.a ? `<div class="tx">😠👋 ➜ ${v.a}</div>` : ''}</div>`;
const nightCard = n => `<div class="card night"><div class="hd">🌙 ${n.t}</div><div class="big">${n.i}</div>
  <div class="tx">${n.x}</div></div>`;
const bedCard = n => `<div class="card bed"><div class="hd">${n}</div>
  <div class="soil"></div><div class="tx">⬇️ 🪵 🐈</div></div>`;
const back = (label, color) => `<div class="card back" style="background:${color}"><div>${label}</div></div>`;

function pages(items, per, cls = 'grid') {
  let out = '';
  for (let i = 0; i < items.length; i += per) out += `<section class="page ${cls}">${items.slice(i, i + per).join('')}</section>`;
  return out;
}

// ---------- MATS ----------
const market = `<section class="page land market"><h1>🧑🧑🧑</h1><div class="mcols">
  ${['😀', '🙂', '😐', '😠'].map((c, i) => `<div class="mcol"><h2>${c}</h2>${i === 3 ? '<p class="bigp">🌙 ➜ 👋</p>' : ''}</div>`).join('<div class="arrow">➜</div>')}
  </div><p class="foot">🌙: 🧑 ➜ · 😠 ➜ 👋 · +2 🧑 ➜ 😀</p></section>`;
const track = Array.from({ length: 61 }, (_, i) => `<div class="sq ${i % 10 === 0 ? 'ten' : ''}">${i}</div>`).join('');
const board = `<section class="page land board"><h1>🍬🌷🥒🥕</h1>
  <div class="row"><div class="days"><h2>☀️</h2>${[1, 2, 3, 4, 5].map(d => `<div class="sq big2">${d}</div>`).join('')}</div>
  <div class="basket"><h2>🧺</h2></div>
  <div class="nightsum"><h2>🌙</h2><ol><li>🌙🃏</li><li>🌱🃏 ➜ ☀️⬆️ · 💧⬆️ / 🚫💧🌸 · 🌸<br>🌸 = 🌱×1 + 🌿×2</li><li>❌💧</li><li>🧑 ➜ · +2 🧑</li><li>🃏×5</li></ol></div></div>
  <h2>😊</h2><div class="track">${track}</div>
  <p class="foot">0 🌾 · 20 🙂 · 35 😀 · 50 🏆</p></section>`;

// ---------- TOKENS ----------
const tok = [...rep(18, '🌷'), ...rep(18, '🥒'), ...rep(18, '🥕'), ...rep(18, '🍬'), ...rep(12, '💧'), ...rep(12, '😊')];
const tokens = `<section class="page tokens">${tok.map(t => `<div class="tok">${t}</div>`).join('')}</section>`;

const css = `
@page { size: A4; margin: 0 }
@page land { size: A4 landscape; margin: 0 }
* { box-sizing: border-box }
body { margin: 0; font-family: 'DejaVu Sans', sans-serif }
img.e { height: 1.15em; vertical-align: -0.25em }
.page { width: 210mm; height: 297mm; padding: 10mm; page-break-after: always; overflow: hidden }
.land { page: land; width: 297mm; height: 210mm }
.grid { display: grid; grid-template-columns: repeat(3, 63mm); grid-auto-rows: 88mm; justify-content: center; align-content: start; gap: 0 }
.halfs { display: grid; grid-template-columns: repeat(3, 63mm); grid-auto-rows: 44mm; justify-content: center; align-content: start }
.card { border: .3mm dashed #888; position: relative; overflow: hidden; text-align: center; font-size: 10pt }
.hd { font-weight: bold; font-size: 13pt; padding: 1mm; min-height: 9mm; margin: 2mm 2mm 0; border: .4mm solid #000; border-radius: 2mm }
.big { font-size: 72pt; margin: 2mm 0 0 }
.tx { padding: 0 4mm; line-height: 1.4; font-size: 18pt }
.stx { font-size: 16pt; line-height: 1.4 } .st { font-size: 11pt }
.face { font-size: 11pt } .bigp { font-size: 24pt }
.small { font-size: 8.5pt }
.water { position: absolute; bottom: 2mm; left: 0; right: 0; font-size: 14pt; border-top: .3mm dotted #000; padding-top: 1.5mm; margin: 0 5mm }
.half { display: flex; align-items: center; gap: 3mm; text-align: left; padding: 2mm; font-size: 11pt }
.sic { font-size: 40pt }
.bar { width: 7mm; align-self: stretch; border: .4mm solid #000; border-radius: 2mm }
.want { font-size: 11pt; margin-bottom: 2mm } .want span { font-size: 20pt }
.pay { width: 92%; margin: 0 auto 2mm; border-collapse: collapse; font-size: 7pt }
.pay td { border: .3mm solid #000; padding: .5mm } .pay b { font-size: 11pt }
.bed .soil { height: 45mm; margin: 4mm; border: .4mm solid #000; background: repeating-linear-gradient(0deg,#fff,#fff 5.6mm,#000 5.6mm,#000 6mm); border-radius: 3mm }
.back { display: flex; align-items: center; justify-content: center; color: #fff; font-size: 18pt; font-weight: bold }
h1 { margin: 0 0 3mm; font-size: 26pt } h2 { margin: 0 0 2mm; font-size: 22pt }
.mcols { display: flex; height: 160mm; align-items: stretch }
.mcol { flex: 1; border: .6mm solid #000; border-radius: 4mm; padding: 3mm; text-align: center }
.mcol:last-child { border-style: dashed; border-width: 1mm }
.arrow { align-self: center; font-size: 18pt; padding: 0 1mm }
.foot { font-size: 18pt; margin-top: 3mm }
.board .row { display: flex; gap: 5mm; height: 95mm; margin-bottom: 5mm }
.days { width: 30mm } .basket { flex: 1; border: .8mm solid #000; border-radius: 6mm; padding: 3mm }
.nightsum { width: 105mm; font-size: 15pt; border: .5mm solid #000; border-radius: 3mm; padding: 3mm } .nightsum ol { padding-left: 5mm; margin: 0 } .nightsum li { margin-bottom: 1.5mm }
.track { display: grid; grid-template-columns: repeat(21, 12.5mm); gap: 0 }
.sq { height: 12.5mm; border: .3mm solid #000; display: flex; align-items: center; justify-content: center; font-size: 9pt }
.sq.ten { border-width: .9mm; font-weight: bold } .big2 { width: 16mm; height: 16mm; font-size: 14pt; margin-bottom: 1mm }
.tokens { display: grid; grid-template-columns: repeat(10, 18mm); grid-auto-rows: 18mm; justify-content: center; align-content: start }
.tok { border: .3mm dashed #888; display: flex; align-items: center; justify-content: center; font-size: 22pt }
`;

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Candy Garden - print</title><style>${css}</style></head><body>
${board}${market}
${pages(day.map(dayCard), 9)}
${pages(vill.map(villCard), 9)}
${pages(night.map(nightCard), 9)}
${pages([1, 2, 3, 4, 5, 6].map(bedCard), 9)}
${pages(stems.map(stemCard), 18, 'halfs')}
${tokens}
</body></html>`;

fs.mkdirSync('print', { recursive: true });
fs.writeFileSync('print/candy-garden.html', lineArt(html));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + __dirname + '/print/candy-garden.html');
  await p.pdf({ path: 'print/candy-garden.pdf', preferCSSPageSize: true, printBackground: true });
  await b.close();
  console.log('ok', day.length, 'day', stems.length, 'stems', vill.length, 'villagers', night.length, 'night');
})();
