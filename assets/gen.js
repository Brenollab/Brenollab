// Gera os SVGs animados do perfil e os 3 READMEs (pt, en, es). Rodar: node assets/gen.js
const fs = require('fs');
const path = require('path');
const out = (f, s) => fs.writeFileSync(path.join(__dirname, f), s);

const C = { bg: '#0a0a0a', line: '#1f1f1f', text: '#fafafa', muted: '#71717a', green: '#22c55e', claude: '#d97757' };
const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'JetBrains Mono', Consolas, Menlo, monospace";
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const UP = '@keyframes up{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}';

// ---------- textos por idioma ----------
const T = {
  pt: {
    name: 'Português', readme: 'README.md', streak: 'pt_BR',
    bio: ['Sou DevOps Developer, apaixonado por tecnologia', 'e por construir soluções eficientes.'],
    typing: ['devops developer', 'construindo SaaS & automações', 'skills pro claude code', 'web @ brewcode'],
    stack: 'TECNOLOGIAS',
    captacao: 'Skill do Claude Code que acha sites ruins e manda mensagem no WhatsApp com aprovação.',
    now: [['role', 'DevOps Developer'], ['building', 'SaaS & automações'], ['crew', 'BrewCode — sites e SEO'], ['based', 'Brasil · UTC-3']],
    made: 'feito com',
  },
  en: {
    name: 'English', readme: 'README.en.md', streak: 'en',
    bio: ['I am a DevOps Developer, passionate about technology', 'and building efficient solutions.'],
    typing: ['devops developer', 'building SaaS & automations', 'claude code skills', 'web @ brewcode'],
    stack: 'CORE TECHNOLOGIES',
    captacao: 'Claude Code skill that finds bad websites and sends WhatsApp messages with approval.',
    now: [['role', 'DevOps Developer'], ['building', 'SaaS & automations'], ['crew', 'BrewCode — websites & SEO'], ['based', 'Brazil · UTC-3']],
    made: 'made with',
  },
  es: {
    name: 'Español', readme: 'README.es.md', streak: 'es',
    bio: ['Soy DevOps Developer, apasionado por la tecnología', 'y por crear soluciones eficientes.'],
    typing: ['devops developer', 'creando SaaS & automatizaciones', 'skills para claude code', 'web @ brewcode'],
    stack: 'TECNOLOGÍAS',
    captacao: 'Skill de Claude Code que encuentra sitios web malos y envía mensajes por WhatsApp con aprobación.',
    now: [['role', 'DevOps Developer'], ['building', 'SaaS & automatizaciones'], ['crew', 'BrewCode — sitios y SEO'], ['based', 'Brasil · UTC-3']],
    made: 'hecho con',
  },
};

// ---------- header ----------
function header(t) {
  let seed = 7; // pseudo-aleatório fixo: o grid sai igual a cada geração
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const W = 900, H = 260;
  const lines = t.typing;
  const slot = 4, total = slot * lines.length, cw = 10.8, tx = 76, ty = 224;
  const typing = lines.map((l, i) => {
    const n = l.length, full = n * cw;
    // digita até 40% do slot, segura, apaga até 85%
    const vals = [], keys = [];
    for (let k = 0; k <= n; k++) { vals.push(k * cw); keys.push((k / n) * 0.4 / lines.length); }
    for (let k = n - 1; k >= 0; k--) { vals.push(k * cw); keys.push((0.7 + ((n - k) / n) * 0.15) / lines.length); }
    vals.push(0); keys.push(1);
    const v = vals.map(x => x.toFixed(1)).join(';'), kt = keys.map(x => x.toFixed(4)).join(';');
    const anim = attr => `<animate attributeName="${attr}" values="${attr === 'x' ? vals.map(x => (tx + x).toFixed(1)).join(';') : v}" keyTimes="${kt}" calcMode="discrete" dur="${total}s" begin="${i * slot}s" repeatCount="indefinite"/>`;
    return `<clipPath id="c${i}"><rect x="${tx}" y="${ty - 18}" width="0" height="26">${anim('width')}</rect></clipPath>
    <text x="${tx}" y="${ty}" clip-path="url(#c${i})" textLength="${full}" lengthAdjust="spacing" class="mono">${esc(l)}</text>
    <rect x="${tx}" y="${ty - 16}" width="2" height="20" fill="${C.green}" opacity="0">${anim('x')}<set attributeName="opacity" to="1" begin="${i * slot}s"/></rect>`;
  }).join('\n');

  const levels = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];
  const cols = 14, rows = 7, s = 13, g = 4, gx = W - 44 - cols * (s + g) + g, gy = (H - rows * (s + g) + g) / 2;
  let cells = '';
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const lv = Math.min(4, Math.floor(rnd() ** 1.6 * 5));
    const twinkle = lv > 1 && rnd() < 0.25 ? ` tw" style="animation-delay:${(c + r) * 0.04}s,${(1.5 + rnd() * 4).toFixed(2)}s` : `" style="animation-delay:${(c + r) * 0.04}s`;
    cells += `<rect class="cell${twinkle}" x="${gx + c * (s + g)}" y="${gy + r * (s + g)}" width="${s}" height="${s}" rx="3" fill="${levels[lv]}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>
  .sans{font-family:${SANS}} .mono{font-family:${MONO};font-size:18px;fill:${C.text}}
  .up{opacity:0;animation:up .8s cubic-bezier(.2,.7,.2,1) forwards}
  ${UP}
  .cell{opacity:0;animation:fade .5s ease-out forwards}
  .tw{animation:fade .5s ease-out forwards,tw 3s ease-in-out infinite}
  @keyframes fade{to{opacity:1}}
  @keyframes tw{0%,100%{opacity:1}50%{opacity:.25}}
  .ring{transform-origin:73px 60px;animation:ping 2s ease-out infinite}
  @keyframes ping{from{transform:scale(1);opacity:.6}to{transform:scale(3);opacity:0}}
</style>
<defs>
  <linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="pill"><rect x="58" y="46" width="186" height="28" rx="14"/></clipPath>
</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${C.bg}" stroke="${C.line}"/>
<g class="up">
  <rect x="58" y="46" width="186" height="28" rx="14" fill="#111111" stroke="#27272a"/>
  <circle class="ring" cx="73" cy="60" r="3.5" fill="${C.green}"/>
  <circle cx="73" cy="60" r="3.5" fill="${C.green}"/>
  <text x="85" y="64.5" font-family="${MONO}" font-size="12" fill="#d4d4d8" textLength="146" lengthAdjust="spacing">brenollab<tspan fill="${C.green}">@</tspan>brewcode</text>
  <g clip-path="url(#pill)"><rect x="-60" y="46" width="60" height="28" fill="url(#sh)">
    <animate attributeName="x" values="-60;-60;250" keyTimes="0;.55;1" dur="4s" repeatCount="indefinite"/></rect></g>
</g>
<text x="56" y="130" class="sans up" style="animation-delay:.15s" font-size="54" font-weight="700" fill="${C.text}" letter-spacing="-1.5">Breno DEV</text>
${t.bio.map((l, i) => `<text x="58" y="${162 + i * 22}" class="sans up" style="animation-delay:${0.3 + i * 0.1}s" font-size="15" fill="#a1a1aa">${esc(l)}</text>`).join('\n')}
<text x="56" y="${ty}" class="mono" style="fill:${C.green}">$</text>
${typing}
${cells}
</svg>`;
}

// ---------- stack ----------
function stack(t) {
  // logos: simple-icons (CC0), em assets/icons
  const items = [
    ['JavaScript', 'javascript', '#f7df1e'], ['TypeScript', 'typescript', '#3178c6'], ['Node.js', 'nodedotjs', '#5fa04e'],
    ['React', 'react', '#61dafb'], ['Python', 'python', '#3776ab'], ['C#', 'csharp', '#a371f7'], ['Shell', 'gnubash', '#4eaa25'],
    ['Linux', 'linux', '#e5e5e5'], ['Git', 'git', '#f05032'], ['Supabase', 'supabase', '#3ecf8e'], ['Cloudflare', 'cloudflare', '#f38020'],
    ['Claude Code', 'claude', C.claude], ['Codex', 'openai', '#e5e5e5'],
  ];
  const icon = slug => fs.readFileSync(path.join(__dirname, 'icons', slug + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
  const W = 900, pad = 28, cols = 7, gap = 10, h = 92, top = 56;
  const w = (W - pad * 2 - gap * (cols - 1)) / cols, step = 0.5;
  let tiles = '';
  items.forEach(([name, slug, col], i) => {
    const r = Math.floor(i / cols), inRow = Math.min(cols, items.length - r * cols);
    const x = (W - inRow * w - (inRow - 1) * gap) / 2 + (i % cols) * (w + gap), y = top + r * (h + gap);
    tiles += `<g class="tile" style="animation-delay:${0.1 + i * 0.05}s">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#111111" stroke="#27272a"/>
  <rect class="hi" style="animation-delay:${(1 + i * step).toFixed(2)}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="${col}"/>
  <svg x="${x + w / 2 - 15}" y="${y + 18}" width="30" height="30" viewBox="0 0 24 24"><path fill="${col}" d="${icon(slug)}"/></svg>
  <text x="${x + w / 2}" y="${y + 72}" text-anchor="middle" font-size="12" fill="#a1a1aa">${esc(name)}</text></g>`;
  });
  const rows = Math.ceil(items.length / cols), H = top + rows * h + (rows - 1) * gap + 26;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${SANS}">
<style>
  .tile{opacity:0;animation:up .6s cubic-bezier(.2,.7,.2,1) forwards}
  ${UP}
  .hi{stroke-opacity:0;animation:hi ${(items.length * step).toFixed(1)}s ease-in-out infinite}
  @keyframes hi{0%,100%{stroke-opacity:0}4%{stroke-opacity:.9}14%{stroke-opacity:0}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${C.bg}" stroke="${C.line}"/>
<text x="${pad}" y="38" font-size="11" letter-spacing="2" fill="${C.muted}">${t.stack}</text>
${tiles}
</svg>`;
}

// ---------- card de projeto ----------
function card(name, desc, lang, langColor, tag) {
  const W = 440, H = 140;
  const words = desc.split(' '), ls = [''];
  words.forEach(w => { (ls[ls.length - 1] + ' ' + w).trim().length > 52 ? ls.push(w) : ls[ls.length - 1] = (ls[ls.length - 1] + ' ' + w).trim(); });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${SANS}">
<style>
  .in{opacity:0;animation:up .7s cubic-bezier(.2,.7,.2,1) .1s forwards}
  ${UP}
  .glow{animation:glow 4s ease-in-out infinite}
  @keyframes glow{0%,100%{stroke-opacity:.15}50%{stroke-opacity:.6}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
<rect class="glow" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${C.green}" stroke-opacity=".15"/>
<g class="in">
  <path d="M24 30h7l2 2.5h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H24a1.5 1.5 0 0 1-1.5-1.5V31.5A1.5 1.5 0 0 1 24 30z" fill="none" stroke="${C.muted}" stroke-width="1.4"/>
  <text x="52" y="43" font-size="16" font-weight="600" fill="${C.green}">${esc(name)}</text>
  <text x="${W - 22}" y="42" text-anchor="end" font-size="11" fill="${C.muted}">${esc(tag)}</text>
  ${ls.map((l, i) => `<text x="24" y="${74 + i * 20}" font-size="13.5" fill="#a1a1aa">${esc(l)}</text>`).join('\n  ')}
  <circle cx="29" cy="${H - 25}" r="4.5" fill="${langColor}"/>
  <text x="40" y="${H - 20.5}" font-size="12" fill="${C.muted}">${esc(lang)}</text>
</g>
</svg>`;
}

// ---------- card de info (~/now) ----------
function now(t) {
  const W = 440, H = 140, rows = t.now;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${MONO}">
<style>
  .r{opacity:0;animation:in .5s cubic-bezier(.2,.7,.2,1) forwards}
  @keyframes in{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
  .cur{animation:blink 1s steps(1) infinite}
  @keyframes blink{50%{opacity:0}}
  .glow{animation:glow 4s ease-in-out infinite}
  @keyframes glow{0%,100%{stroke-opacity:.15}50%{stroke-opacity:.6}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
<rect class="glow" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${C.green}" stroke-opacity=".15"/>
<text x="24" y="34" font-size="13" fill="${C.green}">~/now</text>
<text x="${W - 22}" y="34" text-anchor="end" font-family="${SANS}" font-size="11" fill="${C.muted}">info</text>
${rows.map(([k, v], i) => `<g class="r" style="animation-delay:${0.2 + i * 0.15}s"><text x="24" y="${60 + i * 20}" font-size="12.5" fill="${C.muted}">${k}</text><text x="112" y="${60 + i * 20}" font-size="12.5" fill="#d4d4d8">${esc(v)}</text></g>`).join('\n')}
<rect class="cur" x="24" y="${60 + rows.length * 20 - 12}" width="7" height="14" fill="${C.green}"/>
</svg>`;
}

// ---------- bandeira (seletor de idioma) ----------
const FLAGS = {
  pt: `<rect width="22" height="15" fill="#009c3b"/><path d="M11 1.8 20.2 7.5 11 13.2 1.8 7.5z" fill="#ffdf00"/><circle cx="11" cy="7.5" r="3.4" fill="#002776"/>`,
  en: `<rect width="22" height="15" fill="#fff"/>${[0, 2, 4, 6, 8, 10, 12].map(k => `<rect y="${(k * 15 / 13).toFixed(2)}" width="22" height="${(15 / 13).toFixed(2)}" fill="#b22234"/>`).join('')}<rect width="9.5" height="8.1" fill="#3c3b6e"/>${[[2, 2], [5, 2], [8, 2], [3.5, 4], [6.5, 4], [2, 6], [5, 6], [8, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".6" fill="#fff"/>`).join('')}`,
  es: `<rect width="22" height="15" fill="#aa151b"/><rect y="3.75" width="22" height="7.5" fill="#f1bf00"/>`,
};
function flag(l, on) {
  // seletor seco: bandeira + sigla; ativo ganha traço verde embaixo, inativo fica apagado
  const W = 64, H = 30, code = l === 'pt' ? 'PT' : l.toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${MONO}">
<style>.bar{transform-origin:${W / 2}px 0;animation:bar .6s cubic-bezier(.2,.7,.2,1) .2s both}@keyframes bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}</style>
<defs><clipPath id="f"><rect width="22" height="15" rx="3"/></clipPath></defs>
<g opacity="${on ? 1 : 0.4}">
  <g transform="translate(10 8.25) scale(.9)" clip-path="url(#f)">${FLAGS[l]}</g>
  <text x="36" y="18.5" font-size="12" font-weight="600" letter-spacing="1" fill="${on ? C.text : C.muted}">${code}</text>
</g>
${on ? `<rect class="bar" x="10" y="${H - 3}" width="${W - 20}" height="2" rx="1" fill="${C.green}"/>` : ''}
</svg>`;
}

// ---------- rodapé com o mascote do Claude Code andando ----------
function footer(t) {
  const W = 900, H = 152, p = 6, ground = 106;
  // pixel art do mascote: corpo 9x6, olhos, bracinhos e 4 pernas (desenhado olhando pra direita)
  const px = (c, r, fill = C.claude, h = p) => `<rect x="${c * p}" y="${r * p}" width="${p}" height="${h}" fill="${fill}"/>`;
  let body = '';
  for (let r = 0; r < 6; r++) for (let c = 1; c <= 9; c++) body += px(c, r);
  // olhos meio pixel pra frente: ele olha pra onde anda
  const eyes = [3, 7].map(c => `<rect x="${c * p + p / 2}" y="${p}" width="${p}" height="${2 * p}" fill="#000"/>`).join('');
  // perna começa dentro do corpo pra não abrir buraco quando o corpo sobe
  const leg = c => `<rect x="${c * p}" y="${5 * p}" width="${p}" height="${2 * p}" fill="${C.claude}"/>`;
  const bh = 7 * p, bw = 11 * p, x0 = 40, x1 = W - 40 - bw, cyc = 0.44, dur = 22;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${SANS}">
<style>
  .move{animation:move ${dur}s linear infinite}
  @keyframes move{0%,100%{transform:translate(${x0}px,${ground - bh}px)}50%{transform:translate(${x1}px,${ground - bh}px)}}
  .face{transform-origin:${bw / 2}px 0;animation:face ${dur}s steps(1) infinite}
  @keyframes face{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}}
  .bob{animation:bob ${cyc / 2}s steps(1) infinite}
  @keyframes bob{50%{transform:translateY(-3px)}}
  .la,.lb{animation:stride ${cyc}s steps(1) infinite} .lb{animation-delay:-${cyc / 2}s}
  @keyframes stride{0%{transform:translate(-2px,0)}25%{transform:translate(0,-4px)}50%{transform:translate(3px,0)}75%{transform:translate(1px,0)}}
  .aa,.ab{animation:arm ${cyc}s steps(1) infinite} .ab{animation-delay:-${cyc / 2}s}
  @keyframes arm{50%{transform:translateY(-3px)}}
  .eye{transform-box:fill-box;transform-origin:center;animation:blink 4.5s infinite}
  @keyframes blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.15)}}
  .dust{opacity:0;animation:dust ${cyc}s ease-out infinite}
  @keyframes dust{0%{opacity:.7;transform:translate(0,0)}100%{opacity:0;transform:translate(-12px,-7px)}}
  .sp{animation:sp 2.4s ease-in-out infinite}
  @keyframes sp{0%,100%{opacity:0;transform:translateY(0)}50%{opacity:1;transform:translateY(-6px)}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${C.bg}" stroke="${C.line}"/>
<text x="${W / 2}" y="40" text-anchor="middle" font-size="13" fill="${C.muted}">${t.made} <tspan fill="${C.claude}">Claude Code</tspan></text>
<line x1="28" y1="${ground + 0.5}" x2="${W - 28}" y2="${ground + 0.5}" stroke="#27272a" stroke-dasharray="2 6"/>
<text x="${W / 2}" y="${ground + 30}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${C.muted}"><tspan fill="${C.green}">↗</tspan> brewcode.pages.dev</text>
<g class="move"><g class="face" shape-rendering="crispEdges">
  <rect class="dust" x="${p}" y="${bh - 4}" width="4" height="4" fill="#3f3f46"/>
  <rect class="dust" style="animation-delay:-${cyc / 2}s" x="${p}" y="${bh - 4}" width="3" height="3" fill="#3f3f46"/>
  <g class="la">${leg(2)}${leg(6)}</g><g class="lb">${leg(4)}${leg(8)}</g>
  <g class="bob">
    <g class="aa">${px(0, 2, C.claude, 2 * p)}</g><g class="ab">${px(10, 2, C.claude, 2 * p)}</g>
    ${body}
    <g class="eye">${eyes}</g>
    <text class="sp" x="${bw + 2}" y="-2" font-size="12" fill="${C.claude}">✦</text>
  </g>
</g></g>
</svg>`;
}

// ---------- README ----------
const PROFILE = 'https://github.com/Brenollab';
const BLOB = 'https://github.com/Brenollab/Brenollab/blob/main/';
function readme(l) {
  const t = T[l];
  const flags = Object.keys(T).map(k => `<a href="${k === 'pt' ? PROFILE : BLOB + T[k].readme}"><img src="assets/flag-${k}${k === l ? '-on' : ''}.svg" height="30" alt="${T[k].name}" /></a>`).join('\n');
  const streak = `https://streak-stats.demolab.com?user=Brenollab&locale=${t.streak}&background=0a0a0a&border=1f1f1f&stroke=1f1f1f&ring=22c55e&fire=22c55e&currStreakNum=fafafa&sideNums=fafafa&currStreakLabel=22c55e&sideLabels=a1a1aa&dates=71717a&border_radius=14&date_format=j%20M%5B%20Y%5D`;
  const snake = 'https://raw.githubusercontent.com/Brenollab/Brenollab/output/github-snake';
  return `<!-- gerado por assets/gen.js: edite lá, não aqui -->
<div align="center">

${flags}

<img src="assets/header-${l}.svg" width="100%" alt="Breno DEV — ${esc(t.bio.join(' '))}" />

<img src="assets/stack-${l}.svg" width="100%" alt="JavaScript, TypeScript, Node.js, React, Python, C#, Shell, Linux, Git, Supabase, Cloudflare, Claude Code, Codex" />

<a href="https://github.com/Brenollab/captacao-Skill"><img src="assets/card-captacao-${l}.svg" width="49%" alt="captacao-Skill" /></a>
<img src="assets/card-now-${l}.svg" width="49%" alt="${t.now.map(([k, v]) => `${k}: ${esc(v)}`).join(' · ')}" />

<img src="${streak}" alt="streak" />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${snake}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="${snake}.svg" />
  <img alt="snake" src="${snake}-dark.svg" width="100%" />
</picture>

<a href="https://brewcode.pages.dev/"><img src="assets/footer-${l}.svg" width="100%" alt="${t.made} Claude Code · brewcode.pages.dev" /></a>

</div>
`;
}

for (const l of Object.keys(T)) {
  out(`header-${l}.svg`, header(T[l]));
  out(`stack-${l}.svg`, stack(T[l]));
  out(`card-captacao-${l}.svg`, card('captacao-Skill', T[l].captacao, 'JavaScript', '#f1e05a', 'skill'));
  out(`card-now-${l}.svg`, now(T[l]));
  out(`footer-${l}.svg`, footer(T[l]));
  out(`flag-${l}.svg`, flag(l, false));
  out(`flag-${l}-on.svg`, flag(l, true));
  fs.writeFileSync(path.join(__dirname, '..', T[l].readme), readme(l));
}
console.log('ok');
