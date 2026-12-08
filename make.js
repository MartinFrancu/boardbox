// Builds print/candy-garden.html and print/candy-garden.pdf.  Run: node make.js
const fs = require('fs');
const { chromium } = require('playwright');

// ---------- DATA ----------
const day = [
  ...rep(4, { t: 'Tulip bulb', i: '🌷', c: '#e88fb0', x: 'Plant on an empty bed.' }),
  ...rep(4, { t: 'Cucumber seed', i: '🥒', c: '#7cb860', x: 'Plant on an empty bed.' }),
  ...rep(4, { t: 'Carrot seed', i: '🥕', c: '#f0a040', x: 'Plant on an empty bed.' }),
  ...rep(3, { t: 'Candy seed', i: '🍬', c: '#b98be0', x: 'Plant on an empty bed. Magic! Beware the mole.' }),
  ...rep(10, { t: 'Harvest', i: '🧺', c: '#d8b36a', x: 'Move all produce from 1 blooming plant to the basket. Clear the bed.' }),
  ...rep(4, { t: 'Fence', i: '🪵', c: '#a0785a', x: 'Tuck under a bed. Rabbits can\'t get in. Stays.' }),
  ...rep(4, { t: 'Branch', i: '🌿', c: '#5a9a5a', x: 'On a plant with 1+ stem, at its top, toward a neighbour. +2 produce. Neighbour can\'t grow to this height.' }),
  ...rep(2, { t: 'Cat', i: '🐈', c: '#909090', x: 'Tuck under a bed. The mole won\'t dig there. Stays.' }),
];
const stems = [
  ...rep(14, { t: 'Thirsty', i: '💧', c: '#6aa8e0', x: 'Grows if watered. Else blooms.' }),
  ...rep(8, { t: 'Sun', i: '☀️', c: '#f2c83c', x: 'Grows.' }),
  ...rep(8, { t: 'Bloom', i: '🌸', c: '#e88fb0', x: 'Stops. Blooms.' }),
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
  { t: 'Neighbour', i: '🧑', w: 'any 2', v: [4, 3, 2, 1] },
  { t: 'Baker', i: '🧑‍🍳', w: '🍬🥕', v: [8, 6, 5, 3] },
  { t: 'Postman', i: '📮', w: '🥕', v: [3, 3, 2, 2] },
  { t: 'Hungry rabbit', i: '🐇', w: '🥕', v: [3, 2, 2, 1], a: 'Leaves hungry: do the Rabbit night card.' },
  { t: 'Goat', i: '🐐', w: 'any 2', v: [2, 2, 1, 1], a: 'Leaves hungry: eats all branches.' },
  { t: 'Hedgehog', i: '🦔', w: '🥒', v: [3, 3, 2, 1], a: 'Leaves hungry: lose 3 smiles.' },
  { t: 'Crow', i: '🐦‍⬛', w: '🍬', v: [4, 3, 2, 1], a: 'Leaves hungry: steals 2 tokens from the basket.' },
];
const night = [
  ...rep(2, { t: 'Rain', i: '🌧️', x: 'Water every bed.' }),
  ...rep(2, { t: 'Calm night', i: '🌙', x: 'Nothing happens. Sleep well.' }),
  { t: 'Drought', i: '🔥', x: 'Remove all water.' },
  ...rep(2, { t: 'Rabbit', i: '🐇', x: 'Every bed without Fence: remove top stem (or 1 produce if blooming).' }),
  ...rep(2, { t: 'Mole', i: '🐀', x: 'Every Candy plant without Cat loses its top stem. Candy seed with no stem is eaten! Fences don\'t help.' }),
  { t: 'Candy fairy', i: '🧚', x: 'Put 1 🍬 into the basket.' },
  { t: 'Busy market', i: '🎪', x: '1 extra villager arrives tonight.' },
  { t: 'Strong wind', i: '🌬️', x: 'Remove all branches.' },
  { t: 'Bees', i: '🐝', x: 'Every blooming plant gets +1 produce.' },
  { t: 'Snails', i: '🐌', x: 'Every growing plant on a dry bed loses its top stem.' },
];
function rep(n, o) { return Array.from({ length: n }, () => o); }

// ---------- CARDS ----------
const cols = ['Fresh', 'Waiting', 'Grumpy', 'Leaving'];
const dayCard = d => `<div class="card"><div class="hd" style="background:${d.c}">${d.t}</div>
  <div class="big">${d.i}</div><div class="tx">${d.x}</div><div class="water">or 💧 Water</div></div>`;
const stemCard = s => `<div class="card half" style="border-left:8mm solid ${s.c}">
  <div class="sic">${s.i}</div><div><b>${s.t}</b><br>${s.x}</div></div>`;
const villCard = v => `<div class="card ${v.a ? 'animal' : ''}"><div class="hd" style="background:${v.a ? '#c96' : '#8ab'}">${v.t}</div>
  <div class="big">${v.i}</div><div class="want">wants <span>${v.w}</span></div>
  <table class="pay"><tr>${cols.map(c => `<td>${c}</td>`).join('')}</tr><tr>${v.v.map(n => `<td><b>${n}</b>😊</td>`).join('')}</tr></table>
  ${v.a ? `<div class="tx small">⚠️ ${v.a}</div>` : ''}</div>`;
const nightCard = n => `<div class="card night"><div class="hd">Night</div><div class="big">${n.i}</div>
  <div class="tx"><b>${n.t}</b><br>${n.x}</div></div>`;
const bedCard = n => `<div class="card bed"><div class="hd" style="background:#7a5230">Bed ${n}</div>
  <div class="soil"></div><div class="tx small">Plant here.<br>Fence / Cat tuck under.</div></div>`;
const back = (label, color) => `<div class="card back" style="background:${color}"><div>${label}</div></div>`;

function pages(items, per, cls = 'grid') {
  let out = '';
  for (let i = 0; i < items.length; i += per) out += `<section class="page ${cls}">${items.slice(i, i + per).join('')}</section>`;
  return out;
}

// ---------- MATS ----------
const market = `<section class="page land market"><h1>Market</h1><div class="mcols">
  ${['😀 Fresh', '🙂 Waiting', '😐 Grumpy', '😠 Leaving'].map((c, i) => `<div class="mcol"><h2>${c}</h2>${i === 3 ? '<p>Goes away at night</p>' : ''}</div>`).join('<div class="arrow">➜</div>')}
  </div><p class="foot">Each night: everyone moves one column right ➜ Leaving ones go away ➜ 2 new villagers into Fresh.</p></section>`;
const track = Array.from({ length: 61 }, (_, i) => `<div class="sq ${i % 10 === 0 ? 'ten' : ''}">${i}</div>`).join('');
const board = `<section class="page land board"><h1>🍬 Candy Garden</h1>
  <div class="row"><div class="days"><h2>Day</h2>${[1, 2, 3, 4, 5].map(d => `<div class="sq big2">${d}</div>`).join('')}</div>
  <div class="basket"><h2>🧺 Basket</h2></div>
  <div class="nightsum"><h2>🌙 Night</h2><ol><li>Draw Night card</li><li>Grow: each growing plant draws a stem<br>☀️ grows · 💧 grows if watered · 🌸 blooms<br>Bloom = 1 produce per stem + 2 per branch</li><li>Remove water</li><li>Market moves, 2 new villagers</li><li>Deal 5 cards each</li></ol></div></div>
  <h2>😊 Smiles</h2><div class="track">${track}</div>
  <p class="foot">0-19 weedy patch · 20-34 nice garden · 35-49 village favourite · 50+ legendary Candy Garden</p></section>`;

// ---------- TOKENS ----------
const tok = [...rep(18, '🌷'), ...rep(18, '🥒'), ...rep(18, '🥕'), ...rep(18, '🍬'), ...rep(12, '💧'), ...rep(12, '😊')];
const tokens = `<section class="page tokens">${tok.map(t => `<div class="tok">${t}</div>`).join('')}</section>`;

const css = `
@page { size: A4; margin: 0 }
@page land { size: A4 landscape; margin: 0 }
* { box-sizing: border-box }
body { margin: 0; font-family: 'DejaVu Sans', sans-serif, 'Noto Color Emoji' }
.page { width: 210mm; height: 297mm; padding: 10mm; page-break-after: always; overflow: hidden }
.land { page: land; width: 297mm; height: 210mm }
.grid { display: grid; grid-template-columns: repeat(3, 63mm); grid-auto-rows: 88mm; justify-content: center; align-content: start; gap: 0 }
.halfs { display: grid; grid-template-columns: repeat(3, 63mm); grid-auto-rows: 44mm; justify-content: center; align-content: start }
.card { border: .3mm dashed #999; position: relative; overflow: hidden; text-align: center; font-size: 10pt }
.hd { color: #fff; font-weight: bold; font-size: 13pt; padding: 2mm; text-shadow: 0 0 2px #0006 }
.big { font-size: 44pt; margin: 4mm 0 2mm }
.tx { padding: 0 4mm; line-height: 1.25 }
.small { font-size: 8.5pt }
.water { position: absolute; bottom: 2mm; left: 0; right: 0; font-size: 9pt; color: #3a7bc8; border-top: .3mm dotted #3a7bc8; padding-top: 1.5mm; margin: 0 5mm }
.half { display: flex; align-items: center; gap: 3mm; text-align: left; padding: 2mm; font-size: 11pt }
.sic { font-size: 30pt }
.want { font-size: 11pt; margin-bottom: 2mm } .want span { font-size: 20pt }
.pay { width: 92%; margin: 0 auto 2mm; border-collapse: collapse; font-size: 7pt }
.pay td { border: .3mm solid #ccc; padding: .5mm } .pay b { font-size: 11pt }
.animal { background: #fff6ea }
.night { background: #1f2a4a; color: #fff } .night .hd { background: #000 }
.bed .soil { height: 45mm; margin: 4mm; background: repeating-linear-gradient(0deg,#8b5a2b,#8b5a2b 3mm,#6b4423 3mm,#6b4423 6mm); border-radius: 3mm }
.back { display: flex; align-items: center; justify-content: center; color: #fff; font-size: 18pt; font-weight: bold }
h1 { margin: 0 0 3mm; font-size: 22pt } h2 { margin: 0 0 2mm; font-size: 14pt }
.mcols { display: flex; height: 160mm; align-items: stretch }
.mcol { flex: 1; border: .6mm solid #8ab; border-radius: 4mm; padding: 3mm; text-align: center; background: #f4f8fa }
.mcol:last-child { background: #fbeaea; border-color: #c66 }
.arrow { align-self: center; font-size: 18pt; padding: 0 1mm }
.foot { font-size: 11pt; margin-top: 3mm }
.board .row { display: flex; gap: 5mm; height: 95mm; margin-bottom: 5mm }
.days { width: 30mm } .basket { flex: 1; border: .8mm solid #d8b36a; border-radius: 6mm; padding: 3mm; background: #fdf6e3 }
.nightsum { width: 105mm; font-size: 10pt; border: .5mm solid #1f2a4a; border-radius: 3mm; padding: 3mm } .nightsum ol { padding-left: 5mm; margin: 0 } .nightsum li { margin-bottom: 1.5mm }
.track { display: grid; grid-template-columns: repeat(21, 12.5mm); gap: 0 }
.sq { height: 12.5mm; border: .3mm solid #999; display: flex; align-items: center; justify-content: center; font-size: 9pt }
.sq.ten { background: #ffe9a8; font-weight: bold } .big2 { width: 16mm; height: 16mm; font-size: 14pt; margin-bottom: 1mm }
.tokens { display: grid; grid-template-columns: repeat(10, 18mm); grid-auto-rows: 18mm; justify-content: center; align-content: start }
.tok { border: .3mm dashed #999; display: flex; align-items: center; justify-content: center; font-size: 22pt }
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
fs.writeFileSync('print/candy-garden.html', html);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + __dirname + '/print/candy-garden.html');
  await p.pdf({ path: 'print/candy-garden.pdf', preferCSSPageSize: true, printBackground: true });
  await b.close();
  console.log('ok', day.length, 'day', stems.length, 'stems', vill.length, 'villagers', night.length, 'night');
})();
