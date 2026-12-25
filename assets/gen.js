// Draws the profile SVGs and writes the 3 READMEs. Run: node assets/gen.js
const fs = require('fs');
const path = require('path');
const { avatar, icons } = require('./pixels.json');
const write = (f, s) => fs.writeFileSync(path.join(__dirname, f), s);

const INK = '#1b1c24', CREAM = '#faf6eb', CORAL = '#fc8868';
const AVATAR = { K: '#000', H: INK, S: CORAL, M: '#7c1d09', B: '#5a2b16', W: CREAM, U: '#2f74bd' };
const CAT = { O: '#e08a33', D: '#a8561b', K: INK, W: CREAM, P: '#f2a48f', N: '#d9594c', G: '#c3cf4f' };

const FONT = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01110', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '111 010 010 010 010 010 111', J: '00111 00010 00010 00010 00010 10010 01100',
  L: '10000 10000 10000 10000 10000 10000 11111', N: '10001 11001 10101 10101 10011 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110',
  T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', '#': '01010 01010 11111 01010 11111 01010 01010',
  '.': '0 0 0 0 0 0 1', ' ': '00 00 00 00 00 00 00',
};

// Merges each horizontal run of lit cells into one path segment.
function runs(rows, lit, x0 = 0, y0 = 0, s = 1) {
  let d = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!lit(row[x])) continue;
      let n = 1;
      while (x + n < row.length && lit(row[x + n])) n++;
      d += `M${x0 + x * s} ${y0 + y * s}h${n * s}v${s}h-${n * s}z`;
      x += n;
    }
  });
  return d;
}
const sprite = (rows, pal, x = 0, y = 0) =>
  Object.entries(pal).map(([k, c]) => [runs(rows, v => v === k, x, y), c])
    .filter(([d]) => d).map(([d, c]) => `<path fill="${c}" d="${d}"/>`).join('');
const glyphs = word => [...word].map(c => FONT[c].split(' '));
const textWidth = (word, s) => glyphs(word).reduce((w, g) => w + (g[0].length + 1) * s, -s);
function text(word, x, y, s, fill) {
  let d = '';
  for (const g of glyphs(word)) { d += runs(g, v => v === '1', x, y, s); x += (g[0].length + 1) * s; }
  return `<path fill="${fill}" d="${d}"/>`;
}
const svg = (w, h, unit, style, body, rx = 2) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * unit}" height="${h * unit}" shape-rendering="crispEdges">
<style>${style}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<clipPath id="r"><rect width="${w}" height="${h}" rx="${rx}"/></clipPath><g clip-path="url(#r)">${body}</g></svg>\n`;

// ---------- cat: walks there and back, naps, wakes up with a hop ----------
function catScene() {
  const eyes = {
    grumpy: ['.ODDOOODDO.', '.OGKOOOKGO.'], // heavy eyelids
    shut: ['.OOOOOOOOO.', '.KKKOOOKKK.'],
    wide: ['.OGKOOOKGO.', '.OGKOOOKGO.'],
  };
  const head = mood => [
    'O.........O',
    'OO.......OO',
    'OPOODODOOPO',
    '.OPODODOPO.',
    '.OOOOOOOOO.',
    ...eyes[mood],
    '..WOONOOW..',
    '...WWWWW...'];
  const torso = [
    '...OOOOOOOOD',
    '..OODOODOOODO',
    '..OODOODOOODOW',
    '..OODOODOOODWWW',
    '..OOOOOOOOODWWWW',
    '..OOOWWWWOOOWWW'];
  // Whole-tail frames (middle, back, up): moving separate pieces looks like loose blocks.
  const tails = [
    ['.DD....', '.DD....', '.OOO...', '..OOO..', '...OOO.', '....OOO'],
    ['DD.....', 'DDO....', '.OOO...', '..OOO..', '...OOO.', '....OOO'],
    ['..DD...', '..DD...', '..OO...', '..OOO..', '...OOO.', '....OOO']];
  const napTail = ['..OOOOO', '..OOOOO'], napTip = ['DD', 'DD'];
  // Legs start one row under the torso, so no seam shows at fractional sizes.
  const legs = {
    stand: ['..OO.OO...OO.OO', '..OO.OO...OO.OO', '..WW.WW...WW.WW'],
    a: ['..OO..OO..OO.OO', '..OO..OO..OO.OO', '.WW....WW.WW...WW'],
    b: ['...OOOO....OOOO', '...OOOO....OOOO', '....WWW.....WWW'],
  };
  const loaf = [
    ['...OOOOOOOO', '..OODOODOOOD', '.OOODOODOOOD', '.OOODOODOOOD', '.OOOOOOOOOOD', '.OOOOOOOOOOODWWWW', '.OOOOOOOOOOWWWWWWW'],
    ['....OOOOOO', '..OOOOOOOOO', '..OODOODOOOD', '.OOODOODOOOD', '.OOODOODOOOD', '.OOOOOOOOOOD', '.OOOOOOOOOOODWWWW', '.OOOOOOOOOOWWWWWWW']];
  const draw = (rows, x, y) => sprite(rows, CAT, x, y);
  const swap = (a, b, cls = '') => `<g class="f0 ${cls}">${a}</g><g class="f1 ${cls}">${b}</g>`;
  const tail = tails.map((rows, i) => `<g class="t${i}">${draw(rows, -4, 0)}</g>`).join('');
  const resting = `${draw(napTail, -5, 10)}<g class="flick">${draw(napTip, -5, 10)}</g>`;
  const upright = (feet, mood) => tail + feet + draw(torso, 0, 4) + draw(head(mood), 11, 0);
  const steps = swap(draw(legs.a, 0, 9), draw(legs.b, 0, 9), 'fast'), still = draw(legs.stand, 0, 9);
  const flip = s => `<g transform="matrix(-1 0 0 1 22 0)">${s}</g>`;

  // Seconds at which each beat starts.
  const T = { turn: 10, back: 11, stop: 21, lie: 22, sleep: 23.2, wake: 31, hop: 31.5, land: 32.1, end: 33 };
  const DIST = 76;
  const pct = s => `${+(s / T.end * 100).toFixed(3)}%`;
  let style = '', body = '';
  const show = (svg, from, to) => {
    const id = `k${body.split('class="k').length}`;
    body += `<g class="${id}">${svg}</g>`;
    style += `.${id}{opacity:${from === T.turn ? 1 : 0};animation:${id} ${T.end}s steps(1) infinite}` +
      `@keyframes ${id}{0%{opacity:${from ? 0 : 1}}${from ? `${pct(from)}{opacity:1}` : ''}${to < T.end ? `${pct(to)},to{opacity:0}` : 'to{opacity:1}'}}\n`;
  };
  show(upright(steps, 'grumpy'), 0, T.turn);
  show(upright(still, 'grumpy'), T.turn, T.back);
  show(flip(upright(steps, 'grumpy')), T.back, T.stop);
  show(flip(upright(still, 'grumpy')), T.stop, T.lie);
  show(flip(resting + draw(loaf[0], 0, 5) + draw(head('grumpy'), 11, 2)), T.lie, T.sleep);
  show(flip(resting + swap(draw(loaf[0], 0, 5), draw(loaf[1], 0, 4), 'slow') + draw(head('shut'), 11, 3)), T.sleep, T.wake);
  show(flip(resting + draw(loaf[0], 0, 5) + draw(head('wide'), 11, 2)), T.wake, T.hop);
  show(flip(upright(still, 'wide')), T.hop, T.land);
  show(upright(still, 'grumpy'), T.land, T.end);

  const Z = ['####', '..#.', '.#..', '####'];
  let zzz = '';
  for (let i = 0; i < 6; i++) {
    const from = T.sleep + .6 + i * .95, to = from + 2.2;
    zzz += `<path class="z z${i}" fill="${CREAM}" d="${runs(Z, v => v === '#', i % 2 ? 0 : -4, -1)}"/>`;
    style += `.z${i}{animation:z${i} ${T.end}s infinite}@keyframes z${i}{0%,${pct(from)}{opacity:0;transform:none}` +
      `${pct(from + .01)}{opacity:1;transform:none;animation-timing-function:steps(14)}${pct(to)}{opacity:1;transform:translateY(-14px)}${pct(to + .01)},to{opacity:0;transform:translateY(-14px)}}\n`;
  }
  style = `
.f0{animation:f0 .9s steps(1) infinite}.f1{opacity:0;animation:f1 .9s steps(1) infinite}.fast{animation-duration:.36s}.slow{animation-duration:2.4s}.z{opacity:0}
.t0{animation:t0 2.4s steps(1) infinite}.t1{opacity:0;animation:t1 2.4s steps(1) infinite}.t2{opacity:0;animation:t2 2.4s steps(1) infinite}
@keyframes t0{0%,50%{opacity:1}25%,75%,to{opacity:0}}@keyframes t1{0%,50%,to{opacity:0}25%{opacity:1}}@keyframes t2{0%,to{opacity:0}75%{opacity:1}}
.flick{animation:flick 2.4s steps(1) infinite}@keyframes flick{0%{transform:none}70%{transform:translateY(-1px)}78%{transform:none}86%{transform:translateY(-1px)}94%{transform:none}}
@keyframes f0{0%{opacity:1}50%,to{opacity:0}}@keyframes f1{0%{opacity:0}50%,to{opacity:1}}
.path{animation:path ${T.end}s infinite}
@keyframes path{0%{transform:none;animation-timing-function:steps(${DIST})}${pct(T.turn)},${pct(T.back)}{transform:translateX(${DIST}px);animation-timing-function:steps(${DIST})}${pct(T.stop)},to{transform:none}}
.hop{animation:hop ${T.end}s steps(1) infinite}
@keyframes hop{0%{transform:none}${pct(T.hop)}{transform:translateY(-2px)}${pct(T.hop + .1)}{transform:translateY(-5px)}${pct(T.hop + .4)}{transform:translateY(-3px)}${pct(T.hop + .5)}{transform:translateY(-1px)}${pct(T.land)},to{transform:none}}
` + style;
  return { style, body: `<g class="path"><g class="hop">${body}</g></g>${zzz}` };
}

// ---------- scene ----------
function scene() {
  const W = 150, H = 60, GROUND = 55;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  const blues = ['#101a38', '#172a56', '#1f4079', '#2a5c9e', '#4a86c4'];
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const sky = Array.from({ length: GROUND }, (_, y) => Array.from({ length: W }, (_, x) => {
    const v = (y / GROUND) ** 1.5 * (blues.length - 1);
    return Math.min(blues.length - 1, Math.floor(v + (bayer[(y % 4) * 4 + x % 4] + .5) / 16));
  }));
  let out = `<rect width="${W}" height="${H}" fill="${blues[0]}"/>`;
  blues.forEach((c, i) => { if (i) out += `<path fill="${c}" d="${runs(sky, v => v === i)}"/>`; });

  for (let i = 0; i < 34; i++) {
    const tw = i % 3 ? '' : ` class="tw" style="animation-delay:-${int(0, 40) / 10}s"`;
    const x = int(1, W - 2), y = int(1, 24);
    if (x > 49 && x < 140 && y > 5) continue;
    out += `<rect${tw} x="${x}" y="${y}" width="1" height="1" fill="${CREAM}" opacity="${i % 2 ? .45 : .9}"/>`;
  }

  let far = '', near = '', win = '';
  for (let x = 0; x < W;) { const w = int(6, 12), h = int(5, 12); far += `M${x} ${GROUND - h}h${w}v${h}h-${w}z`; x += w; }
  for (let x = 0; x < W;) {
    const w = int(4, 7) * 2 + 1, h = int(3, 8);
    near += `M${x} ${GROUND - h}h${w}v${h}h-${w}z`;
    for (let wy = GROUND - h + 1; wy < GROUND - 1; wy += 2) for (let wx = x + 1; wx < x + w - 1; wx += 2)
      if (rnd() < .5) win += `<rect${rnd() < .3 ? ` class="win" style="animation-delay:-${int(0, 90) / 10}s"` : ''} x="${wx}" y="${wy}" width="1" height="1"/>`;
    x += w + int(0, 3);
  }
  out += `<path fill="#1d3a6b" d="${far}"/><path fill="#111b38" d="${near}"/><g fill="#ffd98a">${win}</g>`;
  out += `<rect y="${GROUND}" width="${W}" height="5" fill="${INK}"/><rect y="${GROUND}" width="${W}" height="1" fill="#3a3c4a"/>`;

  out += text('BRENO', 52, 6, 3, CREAM) + text('DEV', 52, 29, 2, CORAL);

  const cat = catScene();
  out += `<g transform="translate(46 ${GROUND - 12})">${cat.body}</g>`;

  const ax = -4, ay = H - avatar.length;
  out += `<g>${sprite(avatar, AVATAR, ax, ay)}<g class="blink">` +
    `<path fill="${CORAL}" d="M${ax + 18} ${ay + 20}h8v6h-8zM${ax + 33} ${ay + 21}h6v5h-6z"/>` +
    `<path fill="${AVATAR.M}" d="M${ax + 18} ${ay + 23}h8v1h-8zM${ax + 33} ${ay + 24}h5v1h-5z"/></g></g>`;

  const style = `
.tw{animation:tw 4s steps(2) infinite}@keyframes tw{50%{opacity:.15}}
.win{animation:win 9s steps(1) infinite}@keyframes win{0%{opacity:1}55%{opacity:0}}
.blink{opacity:0;animation:blink 5.2s steps(1) infinite}@keyframes blink{0%{opacity:0}94%{opacity:1}97%{opacity:0}}
${cat.style}`;
  return svg(W, H, 6, style, out);
}

// ---------- stack as a game inventory ----------
const STACK = [
  ['go', 'Go'], ['rust', 'Rust'], ['typescript', 'TypeScript'], ['javascript', 'JavaScript'],
  ['nodedotjs', 'Node.js'], ['python', 'Python'], ['openai', 'Codex'], ['supabase', 'Supabase'],
  ['cloudflare', 'Cloudflare'], ['linux', 'Linux'], ['git', 'Git'], ['threedotjs', 'Three.js'],
  ['blender', 'Blender'], ['roblox', 'Roblox'], ['claude', 'Claude Code'], ['shell', 'Shell'],
];
function stack() {
  const COLS = 8, SLOT = 17, PAD = 3, TOP = 14, STRIP = 13, SEC = 1.6;
  const W = PAD * 2 + COLS * (SLOT + 1) - 1, H = TOP + 2 * (SLOT + 1) - 1 + PAD, total = STACK.length * SEC;
  const at = i => [PAD + (i % COLS) * (SLOT + 1), TOP + Math.floor(i / COLS) * (SLOT + 1)];
  let out = `<rect width="${W}" height="${H}" fill="${INK}"/>`, labels = '';
  STACK.forEach(([icon, name], i) => {
    const [x, y] = at(i);
    out += `<rect x="${x}" y="${y}" width="${SLOT}" height="${SLOT}" fill="#0e0f14"/>` +
      `<path fill="#3a3c4a" d="M${x} ${y + SLOT - 1}h${SLOT}v1h-${SLOT}zM${x + SLOT - 1} ${y}h1v${SLOT}h-1z"/>` +
      sprite(icons[icon].rows, icons[icon].colors, x + 1, y + 1);
    const label = name.toUpperCase();
    labels += text(label, Math.round((W - textWidth(label, 1)) / 2), 3 + i * STRIP, 1, CREAM);
  });
  const frame = `M-1 -1h${SLOT + 2}v${SLOT + 2}h-${SLOT + 2}zM1 1v${SLOT - 2}h${SLOT - 2}v-${SLOT - 2}z`;
  out += `<g class="cursor"><path fill="${CREAM}" fill-rule="evenodd" d="${frame}"/></g>` +
    `<clipPath id="l"><rect width="${W}" height="${STRIP - 1}"/></clipPath><g clip-path="url(#l)"><g class="labels">${labels}</g></g>`;

  const pct = i => +(i / STACK.length * 100).toFixed(3);
  const style = `
.cursor{transform:translate(${at(0).map(v => v + 'px')});animation:cursor ${total}s steps(1) infinite}
@keyframes cursor{${STACK.map((_, i) => `${pct(i)}%{transform:translate(${at(i).map(v => v + 'px')})}`).join('')}}
.labels{animation:labels ${total}s steps(${STACK.length}) infinite}@keyframes labels{to{transform:translateY(-${STACK.length * STRIP}px)}}
`;
  return svg(W, H, 6, style, out);
}

// ---------- flag (the emoji shows as plain "BR" on Windows) ----------
const FLAG = [
  'GGGGGGGGGGGGGGG',
  'GGGGGGGYGGGGGGG',
  'GGGGGYYYYYGGGGG',
  'GGGYYYBBBYYYGGG',
  'GGYYYWWBBBYYYGG',
  'GYYYYBBWWBYYYYG',
  'GGYYYBBBBWYYYGG',
  'GGGYYYBBBYYYGGG',
  'GGGGGYYYYYGGGGG',
  'GGGGGGGYGGGGGGG',
  'GGGGGGGGGGGGGGG'];
const flag = () => svg(15, 11, 6, '', sprite(FLAG, { G: '#1f9d4d', Y: '#ffd43b', B: '#1f4f9e', W: CREAM }), 0);

// ---------- READMEs ----------
const REPO = 'https://github.com/Brenollab/Brenollab/blob/main/';
const LANGS = [
  { name: 'English', file: 'README.md', href: 'https://github.com/Brenollab',
    bio: 'I am a DevOps Developer, passionate about technology and building efficient solutions.',
    now: 'SaaS and automations. Websites and SEO at BrewCode.', country: 'Brazil',
    alt: 'Breno DEV in pixel art, with a city at night in the background and an orange cat walking by', tools: 'Technologies' },
  { name: 'Português', file: 'README.pt.md', href: REPO + 'README.pt.md',
    bio: 'Sou DevOps Developer, apaixonado por tecnologia e por construir soluções eficientes.',
    now: 'SaaS e automações. Sites e SEO na BrewCode.', country: 'Brasil',
    alt: 'Breno DEV em pixel art, com uma cidade à noite ao fundo e uma gata laranja andando', tools: 'Tecnologias' },
  { name: 'Español', file: 'README.es.md', href: REPO + 'README.es.md',
    bio: 'Soy DevOps Developer, apasionado por la tecnología y por crear soluciones eficientes.',
    now: 'SaaS y automatizaciones. Sitios web y SEO en BrewCode.', country: 'Brasil',
    alt: 'Breno DEV en pixel art, con una ciudad de noche al fondo y una gata naranja caminando', tools: 'Tecnologías' },
];
const readme = l => `<!-- Generated by assets/gen.js: edit there, not here -->
<div align="center">

<img src="assets/night.svg" width="100%" alt="${l.alt}" />

### ${l.bio}

${l.now}

<p><img src="assets/stack.svg" width="100%" alt="${l.tools}: ${STACK.map(s => s[1]).join(', ')}" /></p>

<img src="assets/flag-br.svg" height="33" align="absmiddle" alt="" />&nbsp; ${l.country}

${LANGS.map(o => (o === l ? `**${o.name}**` : `[${o.name}](${o.href})`)).join(' · ')}

</div>
`;

write('night.svg', scene());
write('stack.svg', stack());
write('flag-br.svg', flag());
for (const l of LANGS) write('../' + l.file, readme(l));
