// Gera os SVGs animados do perfil. Rodar: node assets/gen.js
const fs = require('fs');
const path = require('path');
const out = (f, s) => fs.writeFileSync(path.join(__dirname, f), s);

const C = { bg: '#0a0a0a', line: '#1f1f1f', text: '#fafafa', muted: '#71717a', green: '#22c55e' };
const SANS = "Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, 'JetBrains Mono', Consolas, Menlo, monospace";
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// pseudo-aleatório fixo: o SVG sai igual a cada geração
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- header ----------
function header() {
  const W = 900, H = 240;
  const lines = ['devops developer', 'building SaaS & automations', 'claude code skills', 'web @ brewcode'];
  const slot = 4, total = slot * lines.length, cw = 10.8, tx = 76, ty = 190;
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
  const cols = 17, rows = 7, s = 13, g = 4, gx = W - 40 - cols * (s + g) + g, gy = (H - rows * (s + g) + g) / 2;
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
  @keyframes up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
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
<text x="56" y="132" class="sans up" style="animation-delay:.15s" font-size="54" font-weight="700" fill="${C.text}" letter-spacing="-1.5">Breno DEV</text>
<text x="58" y="158" class="sans up" style="animation-delay:.3s" font-size="15" fill="${C.muted}">DevOps Developer — tecnologia e soluções eficientes</text>
<text x="56" y="${ty}" class="mono" fill="${C.green}" style="fill:${C.green}">$</text>
${typing}
${cells}
</svg>`;
}

// ---------- stack ----------
function stack() {
  // logos: simple-icons (CC0), em assets/icons
  const items = [
    ['JavaScript', 'javascript', '#f7df1e'], ['TypeScript', 'typescript', '#3178c6'], ['Node.js', 'nodedotjs', '#5fa04e'],
    ['React', 'react', '#61dafb'], ['Python', 'python', '#3776ab'], ['C#', 'csharp', '#a371f7'], ['Shell', 'gnubash', '#4eaa25'],
    ['Linux', 'linux', '#e5e5e5'], ['Git', 'git', '#f05032'], ['Supabase', 'supabase', '#3ecf8e'], ['Cloudflare', 'cloudflare', '#f38020'],
    ['Claude Code', 'claude', '#d97757'], ['Codex', 'openai', '#e5e5e5'],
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
  @keyframes up{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  .hi{stroke-opacity:0;animation:hi ${(items.length * step).toFixed(1)}s ease-in-out infinite}
  @keyframes hi{0%,100%{stroke-opacity:0}4%{stroke-opacity:.9}14%{stroke-opacity:0}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${C.bg}" stroke="${C.line}"/>
<text x="${pad}" y="38" font-size="11" letter-spacing="2" fill="${C.muted}">CORE TECHNOLOGIES</text>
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
  @keyframes up{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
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
function now() {
  const W = 440, H = 140;
  const rows = [['role', 'DevOps Developer'], ['building', 'SaaS & automações'], ['crew', 'BrewCode — sites e SEO'], ['based', 'Brasil · UTC-3']];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${MONO}">
<style>
  .r{opacity:0;animation:up .5s cubic-bezier(.2,.7,.2,1) forwards}
  @keyframes up{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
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

out('header.svg', header());
out('stack.svg', stack());
out('card-captacao.svg', card('captacao-Skill', 'Skill do Claude Code que acha sites ruins e manda mensagem no WhatsApp com aprovação.', 'JavaScript', '#f1e05a', 'skill'));
out('card-now.svg', now());
console.log('ok');
