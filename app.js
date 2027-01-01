/* Tomatinho — lista de compras por seção. Dados ficam só neste aparelho (localStorage). */
'use strict';
const $ = id => document.getElementById(id);
const KEY = 'tomatinho-v3';
const APP_VERSION = '8.5';
const ONB = 8; // versão das boas-vindas: quem ainda não viu esta versão vê de novo
const moneyMask = cents => 'R$ ' + (cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
document.addEventListener('input', e => { const t = e.target; if (!t.matches || !t.matches('input[data-money]')) return; const d = t.value.replace(/\D/g, '').slice(0, 9); t.value = d ? moneyMask(parseInt(d, 10)) : '' });
const okMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
function enteredByLogin(email, name) { if (name && !D.settings.name) D.settings.name = String(name).trim().split(' ')[0]; if (isOnb()) { if (name) saveLocal(); return } if (email) D.settings.email = email; saveLocal(); setAv(); if (cur === 'oi') { window.OI_LOGGED = true; if (oiIndex >= OI.length) go('como') } else if (cur !== 'como') go('como') } // depois do login, ainda passa por 1.07 (Como você faz a lista)
const isPremium = () => true; // nesta versão tudo é liberado de graça
const PTAG = '<span class="ptag">★ Premium</span>';
const PAYWHY = { foto: ['Tire uma foto da sua lista', 'Eu leio o papel ou o caderno e monto a lista por seção para você.'], comparar: ['Compare antes de levar', 'Escaneie dois produtos e eu mostro qual vale mais a pena.'], geral: ['Tomatinho Premium', 'Tudo o que o Tomatinho faz, sem limites.'] };
function paywall(why = 'geral') {
  const [t, p] = PAYWHY[why] || PAYWHY.geral; let plan = 'ano';
  const ok = x => `<div style="display:flex;gap:10px;align-items:center;font-weight:800;font-size:15px"><span style="width:24px;height:24px;border-radius:50%;background:var(--grn);color:var(--grni);display:flex;align-items:center;justify-content:center;font-size:13px;flex:none">✓</span>${x}</div>`;
  const draw = () => {
    openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/lista.png" alt="" style="width:72px;height:72px;flex:none"><div><div style="display:flex;gap:6px;align-items:center">${PTAG}<span class="soon">Em breve</span></div><div class="h1" style="font-size:22px;margin-top:6px">${t}</div></div></div>
      <div class="help" style="margin-top:-4px">${p}</div>
      <div class="card" style="padding:16px 18px;display:flex;flex-direction:column;gap:10px">${ok('Foto da lista vira lista')}${ok('Comparador de produtos')}${ok('Listas ilimitadas e compartilhadas')}${ok('Insights completos dos seus gastos')}</div>
      <div style="display:flex;gap:10px">
        <button class="card pl ${plan === 'ano' ? 'on' : ''}" data-p="ano" style="flex:1;padding:14px;text-align:left;position:relative"><span class="tag" style="position:absolute;top:-10px;right:10px;background:var(--grn);color:var(--grni)">Economize 50%</span><div style="font-weight:800;font-size:13px;color:var(--mut)">Anual</div><div style="font-weight:900;font-size:20px">R$ 59,90</div><div style="font-weight:700;font-size:12px;color:var(--mut)">R$ 4,99 por mês</div></button>
        <button class="card pl ${plan === 'mes' ? 'on' : ''}" data-p="mes" style="flex:1;padding:14px;text-align:left"><div style="font-weight:800;font-size:13px;color:var(--mut)">Mensal</div><div style="font-weight:900;font-size:20px">R$ 9,90</div><div style="font-weight:700;font-size:12px;color:var(--mut)">por mês</div></button>
      </div>
      <button class="btn3 red" id="pw-go">Experimentar grátis</button>
      <div class="help" style="font-size:12px;text-align:center;margin-top:-6px">Liberado de graça enquanto o app está em teste.</div>
      <button class="btn3 ghost" id="pw-x">Agora não</button>`);
    document.querySelectorAll('.pl').forEach(b => b.onclick = () => { plan = b.dataset.p; SFX.plink(); document.querySelectorAll('.pl').forEach(x => x.classList.toggle('on', x === b)) });
    $('pw-go').onclick = () => { D.premium = true; save(); closeSheet(); SFX.fanfare(); burst($('app'), 18); toast('Premium liberado! Aproveite a foto da lista e o comparador.', 3800); rerender(); if (cur === 'cmp1') renderCmp1(); if (cur === 'perfil') renderPerfil() };
    $('pw-x').onclick = closeSheet;
  };
  SFX.whoosh(); draw();
}
const isOnb = () => D && D.onboarded && D.onb === ONB;
const money = v => 'R$ ' + (Math.round(v * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const monthKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
const DAY = 864e5;

/* ===== SOM (sintetizado, original) ===== */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC }
function tone(f, d, { type = 'sine', vol = .18, at = 0, to = null } = {}) {
  if (!D.settings.sound) return; const a = ac(); if (!a) return; const t = a.currentTime + at;
  const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
}
function noise(d, { vol = .12, at = 0, hp = 800 } = {}) {
  if (!D.settings.sound) return; const a = ac(); if (!a) return; const t = a.currentTime + at;
  const b = a.createBuffer(1, Math.floor(a.sampleRate * d), a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(t)
}
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const SFX = {
  tap() { tone(420, .05, { type: 'triangle', vol: .07 }) },
  pop(n = 0) { tone(700, .07, { to: 320, vol: .2 }); tone(PENTA[Math.min(n, 7)], .18, { type: 'triangle', vol: .12, at: .04 }) },
  drop() { tone(900, .12, { to: 1400, vol: .08 }); tone(220, .08, { to: 120, vol: .15, at: .12 }) },
  tuck() { tone(330, .12, { to: 180, vol: .14 }) },
  plink() { tone(988, .12, { type: 'triangle', vol: .1 }); tone(1319, .1, { vol: .05, at: .03 }) },
  ripen() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, { type: 'triangle', vol: .14, at: i * .09 })); tone(1568, .4, { vol: .05, at: .36 }) },
  stamp() { tone(140, .16, { to: 70, vol: .3 }); noise(.04, { vol: .06, hp: 3000 }) },
  tick() { tone(1500, .025, { type: 'square', vol: .025 }) },
  fanfare() { [[523, 0], [659, .1], [784, .2], [1047, .32]].forEach(([f, t]) => tone(f, .28, { type: 'triangle', vol: .14, at: t })); [523, 659, 784].forEach(f => tone(f, .9, { vol: .06, at: .46 })) },
  whoosh() { noise(.22, { vol: .05, hp: 1500 }); tone(260, .18, { to: 520, vol: .04 }) },
  warn() { tone(660, .14, { type: 'triangle', vol: .12 }); tone(520, .2, { type: 'triangle', vol: .12, at: .15 }) },
  over() { tone(392, .18, { type: 'sawtooth', vol: .05 }); tone(311, .3, { type: 'sawtooth', vol: .05, at: .17 }) },
  add() { tone(784, .08, { type: 'triangle', vol: .12 }); tone(1175, .16, { type: 'triangle', vol: .12, at: .07 }) },
  crumple() { noise(.25, { vol: .14, hp: 600 }); tone(300, .25, { to: 90, vol: .1 }) },
  undo() { tone(400, .08, { to: 800, vol: .12 }); tone(900, .12, { type: 'triangle', vol: .1, at: .07 }) },
  drum() { for (let i = 0; i < 8; i++) tone(150 + i * 10, .06, { vol: .08, at: i * .07 }) },
  vs() { tone(300, .1, { type: 'square', vol: .05 }); tone(450, .1, { type: 'square', vol: .05, at: .12 }) }
};
function buzz(p) { if (!D.settings.vibrate) return; try { navigator.vibrate && navigator.vibrate(p) } catch (e) { } }
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ===== DADOS ===== */
const AISLES = ['Hortifrúti', 'Padaria', 'Laticínios', 'Carnes', 'Mercearia', 'Congelados', 'Bebidas', 'Limpeza', 'Higiene', 'Outros'];
const GUESS = [
  ['Hortifrúti', 'tomato lettuce onion garlic potato carrot apple orange lemon avocado grape strawberry lechuga cebolla ajo papa zanahoria platano manzana naranja palta aguacate fresa tomate alface cebola alho batata cenoura banana maca laranja limao abacate mamao manga uva morango brocolis couve repolho pepino abobrinha pimentao cheiro verde salsinha cebolinha mandioca beterraba chuchu fruta verdura legume alho-poro alho poro'],
  ['Padaria', 'bread toast bagel pan tostada pao bisnaguinha bolo torrada broa rosca croissant'],
  ['Laticínios', 'milk cheese yogurt butter cream leche queso yogur mantequilla manteca crema leite queijo iogurte manteiga requeijao creme de leite nata margarina coalhada ricota mussarela muçarela'],
  ['Carnes', 'chicken beef pork fish sausage ham egg eggs pollo cerdo pescado jamon huevo huevos carne frango peixe linguica salsicha bacon presunto peito file bife costela picanha moida patinho alcatra ovo ovos'],
  ['Congelados', 'frozen ice cream helado congelado sorvete lasanha pizza hamburguer nuggets polpa'],
  ['Bebidas', 'water soda juice beer wine coffee tea gaseosa jugo cerveza vino agua refrigerante suco cerveja vinho cafe cha energetico'],
  ['Limpeza', 'detergent soap bleach sponge jabon lavandina esponja detergente sabao amaciante desinfetante agua sanitaria esponja limpa aluminio multiuso alcool saco de lixo saco lixo vassoura pano'],
  ['Higiene', 'toilet paper toothpaste deodorant pasta dental desodorante papel higienico shampoo condicionador sabonete pasta de dente escova desodorante absorvente fio dental algodao'],
  ['Mercearia', 'rice beans flour sugar salt oil sauce cereal oats frijoles porotos fideos harina azucar aceite salsa arroz feijao macarrao farinha acucar sal oleo azeite molho extrato atum sardinha biscoito bolacha cereal aveia granola tempero fermento milho ervilha leite condensado chocolate achocolatado cafe em po saco de legumes']
];
function guessAisle(name) {
  const n = ' ' + norm(name) + ' ';
  let best = null, len = 0;
  for (const [a, words] of GUESS) for (const w of words.split(' ').concat(words.match(/\w+ de \w+|\w+ \w+/g) || [])) {
    if (w.length > 2 && n.includes(' ' + w) && w.length > len) { best = a; len = w.length }
  }
  return best || 'Outros';
}
function parseQuick(text) {
  const m = text.trim().match(/^(\d+)\s*(x\s*)?(.+)$/i);
  return m ? { qty: +m[1], name: m[3].trim() } : { qty: 1, name: text.trim() };
}
const blank = () => ({
  v: 3, active: null, lists: [], history: [], lastBought: {}, coins: 0, cmpMonth: {},
  reminders: { snooze: {} }, settings: { name: '', sound: true, vibrate: true }, onboarded: false
});
let D;
function load() {
  try { D = JSON.parse(localStorage.getItem(KEY)) } catch (e) { D = null }
  if (!D || D.v !== 3) D = blank();
  D.settings = Object.assign({ name: '', sound: true, vibrate: true }, D.settings);
}
function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch (e) { toast('Não consegui salvar neste aparelho.') } }
let saveT; function save() { clearTimeout(saveT); saveT = setTimeout(() => { saveLocal(); if (window.cloudSync) window.cloudSync() }, 120) }
function newList(name) { const l = { id: uid(), name, goal: 0, items: [], created: Date.now() }; D.lists.push(l); return l }
const L = () => D.lists.find(l => l.id === D.active) || D.lists[0] || null;
const LL = () => L() || { id: null, name: '', goal: 0, items: [] };
function ensureList() { if (!L()) { const l = newList('Compras do mês'); D.active = l.id; save() } return L() }
const aislesOf = l => AISLES.filter(a => l.items.some(i => i.aisle === a && !i.later));
const itemsOf = (l, a) => l.items.filter(i => i.aisle === a && !i.later);
const spentOf = l => l.items.filter(i => i.on).reduce((s, i) => s + (+i.price || 0), 0);
const plannedOf = l => l.items.filter(i => !i.later).reduce((s, i) => s + (+i.price || 0), 0);
function aisleState(l, a) { const it = itemsOf(l, a); const d = it.filter(i => i.on).length; return d === it.length ? 'ripe' : null }
function states(l) {
  const as = aislesOf(l); let cur = false;
  return as.map(a => { const r = aisleState(l, a); if (r) return [a, 'ripe']; if (!cur) { cur = true; return [a, 'cur'] } return [a, 'green'] });
}
function streak() {
  const months = {}; D.history.forEach(h => { const k = h.month; months[k] = months[k] || { ok: true }; if (!(h.goal > 0)) months[k].nogoal = true; else if (h.total > h.goal) months[k].ok = false });
  let n = 0; const d = new Date(); d.setDate(1);
  const cur = monthKey(d);
  if (!months[cur]) d.setMonth(d.getMonth() - 1);
  for (; ;) { const k = monthKey(d); if (months[k] && months[k].ok && !months[k].nogoal) { n++; d.setMonth(d.getMonth() - 1) } else break }
  return n;
}
const MINI = `<svg viewBox="0 0 60 60" width="26" height="26"><ellipse cx="30" cy="34" rx="24" ry="21" fill="#E0453A" stroke="#B3261E" stroke-width="3"/><ellipse cx="21" cy="27" rx="6" ry="4" fill="#fff" opacity=".4"/><path d="M30 14l4-6 1 7 7-2-4 6 7 2-8 2 1 6-6-4-6 4 1-6-8-2 7-2-4-6 7 2z" fill="#58B26F" stroke="#3E7B4F" stroke-width="2"/><circle cx="23" cy="36" r="2.2" fill="#3B2A20"/><circle cx="37" cy="36" r="2.2" fill="#3B2A20"/><path d="M26 42q4 3 8 0" fill="none" stroke="#3B2A20" stroke-width="2" stroke-linecap="round"/></svg>`;
const CHK = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function restart(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls) }

/* ===== SONS NOVOS: lápis, borracha e abertura ===== */
SFX.pencil = (len = 8) => {
  if (!D.settings.sound) return; const a = ac(); if (!a) return; const t = a.currentTime, d = .22 + Math.min(len, 18) * .012;
  const b = a.createBuffer(1, Math.floor(a.sampleRate * d), a.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) { const p = i / ch.length, grain = Math.random() < .5 ? 1 : .35, env = Math.sin(Math.PI * Math.min(1, p * 1.15)) * (.75 + .25 * Math.sin(p * 90)); ch[i] = (Math.random() * 2 - 1) * env * grain }
  const s = a.createBufferSource(); s.buffer = b; const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(2600, t); bp.frequency.linearRampToValueAtTime(3400, t + d); bp.Q.value = 1.4;
  const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; const g = a.createGain(); g.gain.value = .5; s.connect(bp).connect(hp).connect(g).connect(a.destination); s.start(t);
  const o = a.createOscillator(), og = a.createGain(); o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(90, t + .05); og.gain.setValueAtTime(.12, t); og.gain.exponentialRampToValueAtTime(.001, t + .06); o.connect(og).connect(a.destination); o.start(t); o.stop(t + .07);
};
SFX.eraser = () => {
  if (!D.settings.sound) return; const a = ac(); if (!a) return; const t = a.currentTime, d = .32;
  const b = a.createBuffer(1, Math.floor(a.sampleRate * d), a.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < ch.length; i++) { const p = i / ch.length; ch[i] = (Math.random() * 2 - 1) * Math.abs(Math.sin(p * Math.PI * 3)) * (1 - p * .4) }
  const s = a.createBufferSource(); s.buffer = b; const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .8; const g = a.createGain(); g.gain.value = .45; s.connect(bp).connect(g).connect(a.destination); s.start(t);
};
SFX.hello = () => { // som fofo de entrada: "blup" + "pi-pi!" + brilhinho
  tone(280, .14, { vol: .16, to: 820 });
  tone(1319, .22, { vol: .13, at: .16 }); tone(659, .2, { type: 'triangle', vol: .04, at: .16 });
  tone(1760, .3, { vol: .13, at: .29 }); tone(880, .26, { type: 'triangle', vol: .04, at: .29 });
  tone(2637, .25, { vol: .035, at: .46 }); tone(3136, .3, { vol: .03, at: .53 });
};

/* ===== ÍCONES DE CORREDOR ===== */
const P = {
  leaf: 'M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7', bread: 'M5 11a4 4 0 0 1 2-7.5h10A4 4 0 0 1 19 11v8H5zM9 11v4M15 11v4',
  drop: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z', meat: 'M14 4.5a5.5 5.5 0 0 1 5.5 7.8L13 18.8a4.2 4.2 0 1 1-6-6l3.2-3.1A5.5 5.5 0 0 1 14 4.5zM6.5 17.5l-2 2',
  jar: 'M8 3h8v3H8zM7 6h10a1 1 0 0 1 1 1v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1zM6 11h12', snow: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9',
  cup: 'M6 4h12l-1.5 16h-9zM6.5 9h11', spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z',
  bottle: 'M10 3h4v3h-4zM9 6h6l1 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9zM8 12h8', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  cart: 'M3 4h2.5l2.2 10.5h10.6L20.5 7H6.6M9 19.5h.01M17 19.5h.01', tag: 'M3 12V4h8l9 9-8 8zM7.5 7.5h.01', scale: 'M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0zM19 8l-2.5 6a3 3 0 0 0 5 0z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01', clip: 'M9 4h6v3H9zM7 5.5H6a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1h-1M8 12h8M8 16h5',
  camera: 'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', pen: 'M4 20l4-1 11-11-3-3L5 16zM14 7l3 3',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  users: 'M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5M17 12a2.4 2.4 0 1 0 0-4.8M16.5 14.2c2.3.2 4 1.6 4.5 4.3', star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z'
};
const AIS = { 'Hortifrúti': ['grn', 'leaf'], 'Padaria': ['yel', 'bread'], 'Laticínios': ['blu', 'drop'], 'Carnes': ['pch', 'meat'], 'Mercearia': ['yel', 'jar'], 'Congelados': ['blu', 'snow'], 'Bebidas': ['lil', 'cup'], 'Limpeza': ['blu', 'spark'], 'Higiene': ['lil', 'bottle'], 'Outros': ['pch', 'box'] };
const svgI = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const ico = (c, k) => `<div class="ico ${c}">${svgI(k)}</div>`;
const aisleIco = a => ico(...(AIS[a] || AIS.Outros));
const CHEV = '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARM = `<svg class="arm" viewBox="0 0 480 480" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round"><g stroke="#2E2019" fill="#2E2019"><path d="M392 318 L398 372" stroke-width="31" fill="none"/><circle cx="399" cy="382" r="17" stroke-width="5"/><path d="M387 390 l-6 10 M397 396 l-1 12 M408 392 l5 10 M413 376 l10 -4" stroke-width="13" fill="none"/></g><g stroke="#D84C33" fill="#D84C33"><path d="M392 318 L398 372" stroke-width="21" fill="none"/><circle cx="399" cy="382" r="14.5" stroke-width="0"/><path d="M387 390 l-6 10 M397 396 l-1 12 M408 392 l5 10 M413 376 l10 -4" stroke-width="5" fill="none"/></g><path d="M396 330 L400 368" stroke="#E86A4E" stroke-width="5" fill="none" opacity=".7"/></g></svg>`;
const RIG = (id = '') => `<div class="rig" ${id ? `id="${id}"` : ''} role="img" aria-label="Tomatinho dando tchau">${ARM}<img class="body" src="img/oi-corpo.png" alt=""></div>`;
const plural = (n, a, b) => n === 1 ? a : b;
const MONL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MONS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/* ===== RISCO FEITO À MÃO ===== */
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
function rng(seed) { let s = (seed >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }
function strikePath(w, r) {
  const n = Math.max(4, Math.round(w / 18)), y0 = 9 + r() * 2, slope = -(1 + r() * 2) / w, pts = [];
  for (let i = 0; i <= n; i++) { const x = i / n * w; pts.push([x, y0 + slope * x + (r() * 2.4 - 1.2)]) }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i]; d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2 + (r() * 2 - 1)).toFixed(1)}` }
  const e = pts[pts.length - 1]; d += ` T${e[0].toFixed(1)} ${e[1].toFixed(1)}`; if (r() < .6) d += ' q6 -2 2 -6 q-8 2 -14 7'; return d;
}
function drawStrike(nm, anim, seed) {
  nm.querySelectorAll('.strike').forEach(s => s.remove());
  const w = nm.offsetWidth + 8; if (w < 10) return;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
  svg.setAttribute('class', 'strike'); svg.setAttribute('width', w + 16); svg.setAttribute('height', 18); svg.setAttribute('viewBox', `0 0 ${w + 16} 18`); svg.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', strikePath(w, anim ? Math.random : rng(seed))); svg.appendChild(p); nm.appendChild(svg);
  if (anim && !reduced()) { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 240 + w * 2.2, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' }) }
}
function eraseStrike(nm) { const s = nm.querySelector('.strike'); if (!s) return; s.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(2px)' }], { duration: 260, fill: 'forwards' }).onfinish = () => s.remove() }

/* ===== NAVEGAÇÃO ===== */
let curAisle = null, cur = 'inicio', prevTab = 'inicio';
const SCR = ['inicio', 'lista', 'listas', 'membros', 'casa', 'guardei', 'insights', 'perfil', 'busca', 'oi', 'como', 'cmp1', 'cmp2', 'cmp3', 'fim'];
const TABOF = { inicio: 'inicio', lista: 'listas', listas: 'listas', cmp1: 'listas', membros: 'listas', casa: 'casa', perfil: 'perfil' };
function go(s, arg) {
  if (s === 'pe' || s === 'cor') s = 'lista';
  SCR.forEach(k => $('s-' + k).classList.toggle('off', k !== s)); cur = s;
  const t = TABOF[s]; $('tabs').classList.toggle('hide', !t);
  if (t) { prevTab = s; document.querySelectorAll('.tabs button').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current') }) }
  ({ inicio: renderInicio, lista: () => renderLista(arg), listas: renderListas, membros: renderMembros, casa: renderCasa, guardei: () => renderGuardei(arg), insights: renderInsights, perfil: renderPerfil, busca: openSearch, oi: renderOi, como: renderComo, cmp1: renderCmp1, cmp2: renderCmp2, cmp3: runCmp3, fim: () => finale(arg) })[s]();
}
function rerender() { const f = { inicio: renderInicio, lista: () => renderLista(), listas: renderListas, membros: renderMembros, casa: renderCasa, insights: renderInsights }[cur]; if (f) f() }
function setAv() { const n = (D.settings.name || '').trim(); document.querySelectorAll('.avbtn').forEach(b => { b.textContent = n ? n[0].toUpperCase() : 'T' }) }
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { SFX.tap(); buzz(5); const t = b.dataset.tab; if (t === 'cmp1') startCompare(null); else go(t) });
document.querySelectorAll('.avbtn').forEach(b => b.onclick = () => { SFX.whoosh(); go('perfil') });

/* ===== INÍCIO ===== */
function renderInicio() {
  fabNew('s-inicio');
  if (!L()) return renderInicioVazio();
  const l = L(), act = l.items.filter(i => !i.later), n = act.length, d = act.filter(i => i.on).length, hr = new Date().getHours(), nm = D.settings.name;
  $('i-list').innerHTML = `${svgI('cart').replace('<svg', '<svg width="20" height="20" style="fill:none;stroke:var(--red);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none"')}<span style="overflow:hidden;text-overflow:ellipsis">${esc(l.name)}</span>`;
  $('i-pts').innerHTML = `${MINI.replace('width="26" height="26"', 'width="20" height="20"')} ${D.coins}`;
  const greet = (hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite') + (nm ? ', ' + esc(nm) : '');
  const sub = !n ? 'Sua lista está vazia. O que vamos comprar?' : d === n ? 'Tudo no carrinho. É só fechar a compra.' : d ? `Você já pegou ${d} de ${n} itens.` : 'Sua lista está pronta para o mercado.';
  let h = `<div class="i-hi">${greet}</div><div class="help">${sub}</div>
  <div class="hero yel" style="margin-top:18px"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">
    <div style="font-weight:800;font-size:13px;opacity:.75">Próxima compra</div>
    <div style="font-weight:900;font-size:28px">${n} ${plural(n, 'item', 'itens')}</div>
    <div style="font-weight:700;font-size:15px">${n ? `${d} já ${plural(d, 'está', 'estão')} no carrinho` : 'Comece pelo que está faltando'}</div>
    <div class="meter" style="margin:6px 0 10px"><i style="width:${n ? d / n * 100 : 0}%"></i></div>
    <button class="btn3" id="i-go" style="width:auto;align-self:flex-start;padding:0 22px">${n ? 'Ir às compras' : 'Adicionar itens'}</button></div>${RIG('i-rig')}</div>`;
  const sp = spentOf(l);
  h += hasGoal(l)
    ? `<div class="card list" style="margin-top:14px"><button class="row" id="i-goal">${ico('pch', 'target')}<div class="tx"><div class="t1">Meta: ${money(l.goal)}</div><div class="t2">${sp > l.goal ? `Passou ${money(sp - l.goal)}` : `Faltam ${money(l.goal - sp)}`} · ${money(sp)} no carrinho</div><div class="meter ${sp > l.goal ? 'over' : sp >= l.goal * .8 ? 'warn' : ''}" style="margin-top:8px"><i style="width:${Math.min(100, sp / l.goal * 100)}%"></i></div></div>${CHEV}</button></div>`
    : `<div class="card list" style="margin-top:14px"><button class="row" id="i-goal">${ico('pch', 'target')}<div class="tx"><div class="t1">Defina uma meta</div><div class="t2">Eu aviso quando chegar a 80% do valor.</div></div>${CHEV}</button></div>`;
  h += `<div id="remindslot"></div>`;
  const mk = monthKey(), now = new Date(), left = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
  const prices = Math.min(5, l.items.filter(i => +i.price > 0).length), cmps = Math.min(1, (D.cmpMonth || {})[mk] || 0), inGoal = D.history.some(x => x.month === mk && x.goal > 0 && x.total <= x.goal) ? 1 : 0;
  const M = [['pch', 'tag', 'Anote 5 preços', prices, 5, 10, 'var(--pchi)'], ['blu', 'scale', 'Compare 1 produto', cmps, 1, 20, 'var(--blui)'], ['grn', 'target', 'Feche dentro da meta', inGoal, 1, 20, 'var(--grni)']];
  h += `<div class="sech">Missões do mês <small>${left ? `termina em ${left} ${plural(left, 'dia', 'dias')}` : 'termina hoje'}</small></div><div class="card list">${M.map(([c, k, t, v, of, rw, col]) => `<div class="row mission">${ico(c, k)}<div class="tx"><div class="t1">${t}</div><div class="bar2"><i style="width:${v / of * 100}%;background:${col}"></i></div></div><div class="rw">+${rw}<small>${v}/${of}</small></div></div>`).join('')}</div>`;
  $('i-body').innerHTML = h;
  $('i-go').onclick = () => { SFX.whoosh(); go('lista'); if (!n) setTimeout(() => $('qa').focus(), 350) };
  $('i-goal').onclick = goalSheet;
  $('i-rig').onclick = () => { restart($('i-rig'), 'wave'); SFX.hello(); buzz(8) };
  delete $('remindslot').dataset.k; renderReminder();
}
$('i-list').onclick = () => { SFX.whoosh(); go('listas') };
function renderInicioVazio() {
  const nm = D.settings.name, hr = new Date().getHours();
  $('i-list').innerHTML = `${svgI('cart').replace('<svg', '<svg width="20" height="20" style="fill:none;stroke:var(--red);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none"')}<span>Minhas listas</span>`;
  $('i-pts').innerHTML = `${MINI.replace('width="26" height="26"', 'width="20" height="20"')} ${D.coins}`;
  $('i-body').innerHTML = `<div class="i-hi">${(hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite') + (nm ? ', ' + esc(nm) : '')}</div><div class="help">Vamos começar pela sua primeira lista?</div>
    <div class="hero yel" style="margin-top:18px"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px"><div style="font-weight:900;font-size:24px">Sua primeira lista</div><div style="font-weight:700;font-size:15px">Do jeito que você já faz: copiando, fotografando ou escrevendo.</div><button class="btn3" id="i-new" style="width:auto;align-self:flex-start;padding:0 22px;margin-top:6px">Criar lista</button></div>${RIG('i-rig')}</div>`;
  $('i-new').onclick = createListSheet;
  $('i-rig').onclick = () => { restart($('i-rig'), 'wave'); SFX.hello(); buzz(8) };
}

/* ===== LISTA POR CORREDOR ===== */
const OPEN = {};
function goalLine(l) { const sp = spentOf(l), pl = plannedOf(l); if (!hasGoal(l)) return `${money(sp)} no carrinho` + (pl ? ` · lista toda ${money(pl)}` : ''); return sp > l.goal ? `${money(sp)} de ${money(l.goal)} · passou ${money(sp - l.goal)}` : `${money(sp)} de ${money(l.goal)} · faltam ${money(l.goal - sp)}` }
function updListaHead() {
  const l = L(), act = l.items.filter(i => !i.later), n = act.length, d = act.filter(i => i.on).length, sp = spentOf(l), m = $('l-meter'); if (!m) return;
  $('l-cnt').textContent = `${d} de ${n}`; $('l-goaltx').textContent = goalLine(l);
  m.classList.toggle('warn', hasGoal(l) && sp >= l.goal * .8 && sp <= l.goal); m.classList.toggle('over', hasGoal(l) && sp > l.goal);
  m.querySelector('i').style.width = (hasGoal(l) ? Math.min(100, sp / l.goal * 100) : n ? d / n * 100 : 0) + '%';
  const anyOn = act.some(i => i.on), all = n && d === n;
  $('finishrow').innerHTML = anyOn ? `<button class="btn3 ${all ? 'green' : 'white'}" id="finish">${all ? 'Fechar compra' : 'Fechar compra agora'}</button>` : '';
  if (anyOn) $('finish').onclick = closePurchase;
}
function aisleSub(l, a) { const it = itemsOf(l, a), d = it.filter(i => i.on).length; return d === it.length ? 'Tudo no carrinho' : `${d} de ${it.length} no carrinho` }
function renderLista(focusId) {
  if (!L()) { go('listas'); return }
  const l = L(); $('l-name').textContent = l.name; renderPeople();
  const act = l.items.filter(i => !i.later), n = act.length, as = aislesOf(l); OPEN[l.id] = OPEN[l.id] || {};
  const op = OPEN[l.id], firstOpen = as.find(a => !itemsOf(l, a).every(i => i.on));
  if (focusId) { const t = l.items.find(i => i.id === focusId); if (t) op[t.aisle] = true }
  else if (curAisle) { op[curAisle] = true; curAisle = null }
  let h = `<div class="card sum"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><div class="lbl">No carrinho</div><div class="big" id="l-cnt"></div></div><button class="chip" id="l-goal">${hasGoal(l) ? 'Meta ' + money(l.goal) : 'Definir meta'}</button></div><div class="meter" id="l-meter"><i></i></div><div class="help" style="font-size:14px" id="l-goaltx"></div></div><div id="laterslot"></div>`;
  if (!n) h += `<div class="empty"><img src="img/m/dormindo.png" alt=""><div class="h1">Sua lista está vazia</div><div class="help">Digite um item aqui embaixo. Eu coloco na seção certa.</div></div>`;
  h += as.map(a => {
    const it = itemsOf(l, a), done = it.every(i => i.on), open = op[a] !== undefined ? op[a] : a === firstOpen;
    return `<section class="card aisle ${open ? 'open' : ''} ${done ? 'done' : ''}" data-a="${esc(a)}"><header role="button" tabindex="0" aria-expanded="${open}">${aisleIco(a)}<div class="tx" style="flex:1;min-width:0"><div class="t1">${esc(a)}</div><div class="t2">${aisleSub(l, a)}</div></div>${CHEV}</header>
      <div class="body">${it.map(t => `<div class="it ${t.on ? 'on' : ''}" data-id="${t.id}"><button class="chk" role="checkbox" aria-checked="${t.on}" aria-label="Marcar ${esc(t.name)}"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle class="ring" cx="14" cy="14" r="12"/><path class="tick" d="M7.5 14.5l4.2 4.3 9-9.5"/></svg></button><div class="tx"><span class="nm">${esc(t.name)}</span><span class="q">${itemLine(t)}</span></div><button class="more" aria-label="Opções de ${esc(t.name)}">···</button></div>`).join('')}
      <button class="addin" data-add="${esc(a)}"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Adicionar em ${esc(a)}</button></div></section>`;
  }).join('');
  $('l-body').innerHTML = h; updListaHead(); renderLater();
  $('l-goal').onclick = goalSheet;
  $('l-body').querySelectorAll('.aisle>header').forEach(hd => { const sec = hd.parentElement, a = sec.dataset.a; const tg = () => { const o = !sec.classList.contains('open'); sec.classList.toggle('open', o); hd.setAttribute('aria-expanded', o); op[a] = o; SFX.tick(); buzz(4) }; hd.onclick = tg; hd.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg() } } });
  $('l-body').querySelectorAll('.it').forEach(el => {
    const id = el.dataset.id, tg = () => toggleItem(id, el);
    if (el.classList.contains('on')) requestAnimationFrame(() => drawStrike(el.querySelector('.nm'), false, hash(id)));
    el.querySelector('.chk').onclick = tg;
    longPress(el, () => itemMenu(id));
    el.querySelector('.tx').onclick = () => { if (el._lp) { el._lp = false; return } tg() };
    el.querySelector('.more').onclick = e => { e.stopPropagation(); itemMenu(id) };
  });
  $('l-body').querySelectorAll('[data-add]').forEach(b => b.onclick = () => { curAisle = b.dataset.add; editSheet(null) });
  if (focusId) setTimeout(() => { const el = document.querySelector(`.it[data-id="${focusId}"]`); if (el) { el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); restart(el, 'shake') } }, 120);
}
let combo = 0;
function toggleItem(id, el) {
  const l = L(), t = l.items.find(i => i.id === id); if (!t) return; t.on = !t.on; save();
  const nm = el.querySelector('.nm'); el.classList.toggle('on', t.on); el.querySelector('.chk').setAttribute('aria-checked', t.on);
  if (t.on) { combo++; D.coins++; drawStrike(nm, true); SFX.pencil(t.name.length); buzz(12); checkGoal() }
  else { combo = 0; eraseStrike(nm); SFX.eraser(); buzz(5) }
  const sec = el.closest('.aisle'); if (sec) { sec.querySelector('header .t2').textContent = aisleSub(l, t.aisle); sec.classList.toggle('done', itemsOf(l, t.aisle).every(i => i.on)) }
  updListaHead();
  if (t.on && itemsOf(l, t.aisle).every(x => x.on)) setTimeout(() => aisleDone(t.aisle), 700);
}
function aisleDone(a) {
  const l = L(); if (!itemsOf(l, a).every(x => x.on)) return;
  const sec = [...document.querySelectorAll('.aisle')].find(s => s.dataset.a === a);
  SFX.ripen(); buzz([20, 40, 20]); if (sec) burst(sec.querySelector('.ico'), 18);
  D.coins += 10; save(); combo = 0;
  const as = aislesOf(l), allDone = as.every(x => itemsOf(l, x).every(i => i.on));
  setTimeout(() => {
    if (cur !== 'lista') return; const op = OPEN[l.id] = OPEN[l.id] || {}; op[a] = false;
    const nx = as.find(x => !itemsOf(l, x).every(i => i.on)); if (nx) op[nx] = true;
    renderLista();
    if (allDone) { SFX.fanfare(); toast('Tudo no carrinho! Hora de fechar a compra.') } else toast(`${esc(a)} completo · +10 tomatinhos`);
  }, 900);
}
$('l-back').onclick = () => { SFX.whoosh(); go('listas') };

/* ===== MINHAS LISTAS ===== */
function renderListas() {
  const mk = monthKey(), hs = D.history.filter(h => h.month === mk), spent = hs.reduce((a, h) => a + h.total, 0), cols = ['yel', 'pch', 'grn', 'blu', 'lil'];
  let h = `<div class="help" style="margin:-4px 2px 16px">${hs.length ? `Em ${MONL[new Date().getMonth()]} você gastou ${money(spent)} em ${hs.length} ${plural(hs.length, 'compra', 'compras')}.` : 'Toque numa lista para abrir. Segure para ver mais opções.'}</div><div class="card list">`;
  if (!D.lists.length) { fabNew('s-listas'); $('lbody').innerHTML = `<div class="empty"><img src="img/m/pesquisando.png" alt=""><div class="h1">Nenhuma lista ainda</div><div class="help">Crie a primeira do jeito que você já faz.</div></div><button class="btn3" id="newlistbtn">Criar lista</button>`; $('newlistbtn').onclick = createListSheet; return }
  h += D.lists.map((l, i) => {
    const act = l.items.filter(x => !x.later), n = act.length, d = act.filter(x => x.on).length, fa = aislesOf(l)[0];
    return `<div class="row" data-l="${l.id}" role="button" tabindex="0">${fa ? ico(cols[i % 5], (AIS[fa] || AIS.Outros)[1]) : ico(cols[i % 5], 'cart')}<div class="tx"><div class="t1">${esc(l.name)}</div><div class="t2">${n ? `${n} ${plural(n, 'item', 'itens')} · ${d} no carrinho` : 'Lista vazia'}${l.cloud ? ' · compartilhada' : ''}</div></div>${l.id === D.active ? '<span class="chip on" style="height:30px;font-size:13px;padding:0 12px;box-shadow:none">Em uso</span>' : ''}<button class="more" data-lm="${l.id}" aria-label="Opções de ${esc(l.name)}" style="width:36px;height:36px;border:none;background:none;color:#B9AA9C;font-weight:900;font-size:18px">···</button></div>`;
  }).join('') + `</div><div class="card list" style="margin-top:16px"><button class="row" id="ls-cmp">${ico('blu', 'scale')}<div class="tx"><div class="t1">Comparar produtos</div><div class="t2">Fotografe dois e eu digo qual levar</div></div>${CHEV}</button></div>`;
  $('lbody').innerHTML = h; fabNew('s-listas'); $('ls-cmp').onclick = () => { SFX.tap(); startCompare(null) };
  $('lbody').querySelectorAll('[data-l]').forEach(c => { c.onclick = e => { if (e.target.closest('[data-lm]') || c._lp) { c._lp = false; return } D.active = c.dataset.l; save(); curAisle = null; SFX.plink(); go('lista') }; longPress(c, () => listMenu(c.dataset.l)) });
  $('lbody').querySelectorAll('[data-lm]').forEach(b => b.onclick = e => { e.stopPropagation(); listMenu(b.dataset.lm) });
  if ($('newlistbtn')) $('newlistbtn').onclick = createListSheet;
}
// botão flutuante: bola com +; ao pressionar e segurar, mostra o rótulo
function fabNew(screen) {
  let b = $(screen + '-fab'); if (!b) { b = document.createElement('button'); b.id = screen + '-fab'; b.className = 'fabn'; b.setAttribute('aria-label', I18N.t('Nova lista')); b.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>${I18N.t('Nova lista')}</span>`; $(screen).appendChild(b);
    let t = null; const open = () => { t = setTimeout(() => { b.classList.add('open'); buzz(8) }, 280) }; const close = () => { clearTimeout(t); setTimeout(() => b.classList.remove('open'), 350) };
    b.addEventListener('pointerdown', open); b.addEventListener('pointerup', close); b.addEventListener('pointerleave', close); b.addEventListener('pointercancel', close);
    b.onclick = () => { SFX.tap(); createListSheet() } }
  b.hidden = !D.lists.length;
}
function createListSheet() {
  openSheet(`<div class="grab"></div><div class="h1" style="font-size:24px">Nova lista</div>
    <div><div class="flab">Nome da lista</div><input class="field" id="cl-name" placeholder="Ex.: Churrasco de sábado" autocomplete="off"></div>
    <div style="display:flex;gap:12px;align-items:center;margin-top:4px"><img src="img/m/pesquisando.png" alt="" style="width:56px;height:56px;flex:none"><div style="font-weight:900;font-size:18px;line-height:1.25">Como você costuma fazer sua lista?</div></div>
    <div class="card list">
      <button class="row" data-how="paste">${ico('yel', 'clip')}<div class="tx"><div class="t1">Copio de outro lugar</div><div class="t2">Cole do WhatsApp, das notas ou de onde for</div></div>${CHEV}</button>
      <button class="row" data-how="photo">${ico('pch', 'camera')}<div class="tx"><div class="t1">Anoto no papel</div><div class="t2">Tire uma foto e eu leio para você</div></div></button>
      <button class="row" data-how="zero">${ico('grn', 'pen')}<div class="tx"><div class="t1">Escrevo aqui mesmo</div><div class="t2">Adicione item por item</div></div>${CHEV}</button>
    </div>`);
  const mk = () => { const n = $('cl-name').value.trim() || I18N.t('Nova lista'); const l = newList(n); D.active = l.id; save(); return l };
  document.querySelectorAll('[data-how]').forEach(b => b.onclick = () => {
    const how = b.dataset.how;
    if (how === 'photo') { if (!isPremium()) { paywall('foto'); return } photoFlow($('cl-name').value); return }
    if (how === 'zero') { const l = mk(); closeSheet(); SFX.add(); go('lista'); toast(`Lista “${esc(l.name)}” criada.`); setTimeout(() => $('qa').focus(), 400); return }
    const name = $('cl-name').value; pasteSheet(name);
  });
}
/* ===== FOTO DA LISTA (Gemini via Supabase) ===== */
function shrinkImage(file, max = 1400) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .82)) };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')) }; im.src = url;
  });
}
async function callIA(dataUrl, mode) {
  const cfg = window.TOMATINHO_CONFIG || {}, tk = await window.Cloud.iaToken(); if (!tk) return { _status: 401 };
  const r = await fetch(cfg.supabaseUrl + '/functions/v1/ler-lista', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseKey, Authorization: 'Bearer ' + tk }, body: JSON.stringify({ image: dataUrl, mime: 'image/jpeg', mode }) });
  const out = await r.json().catch(() => ({})); out._status = r.status; return out;
}
function iaReady() {
  const cfg = window.TOMATINHO_CONFIG || {};
  if (!cfg.supabaseUrl || !window.Cloud) { toast('Sem internet agora. Conecte-se e tente de novo.'); return false }
  return true;
}
function photoFlow(name) {
  const cfg = window.TOMATINHO_CONFIG || {};
  if (!cfg.supabaseUrl || !window.Cloud) { toast('Sem internet agora. Conecte-se e tente de novo.'); return }
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/pesquisando.png" alt="" style="width:64px;height:64px;flex:none"><div class="h1" style="font-size:22px">Fotografe sua lista</div></div>
    <div class="help">Enquadre só o papel, com boa luz e a letra bem visível.</div>
    <label class="btn3" for="ph-in" style="cursor:pointer">${svgI('camera').replace('<svg', '<svg width="22" height="22" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"')} Tirar foto</label>
    <input type="file" id="ph-in" accept="image/*" capture="environment" class="sr">
    <label class="btn3 white" for="ph-gal" style="cursor:pointer">Escolher da galeria</label>
    <input type="file" id="ph-gal" accept="image/*" class="sr">
    <div class="help" style="font-size:12px;text-align:center">A foto é enviada ao Google Gemini só para ler os itens.</div>`);
  const go2 = async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    openSheet(`<div class="grab"></div><div class="scanwait" style="padding:18px 4px"><img src="img/m/pesquisando.png" class="wob" alt=""><div><div style="font-weight:900;font-size:18px;color:var(--ink)">Lendo sua lista…</div><div style="font-size:14px">Leva só alguns segundos.</div></div></div>`);
    try {
      const data = await shrinkImage(f), out = await callIA(data, 'lista'), r = { status: out._status, ok: out._status === 200 };
      if (r.status === 401) { if (!window.Cloud.signedIn()) { closeSheet(); window.Cloud.login(); return } photoErr('Não consegui conectar agora. Confira a internet e tente de novo.'); return }
      if (r.status === 429) { photoErr(`Você já usou as ${out.limite || ''} leituras de foto deste mês.`); return }
      if (!r.ok) { photoErr(out.error === 'ocupado' ? 'A leitura está muito procurada agora. Tente de novo em 1 minuto.' : 'Não consegui ler agora. Tente de novo em instantes.'); return }
      if (!out.legivel || !out.items.length) { photoErr('Não consegui ler essa foto. Tente mais de perto, com boa luz e só o papel.'); return }
      reviewPhoto(name, out.items, out.restam);
    } catch (x) { photoErr('Não consegui enviar a foto. Confira a internet e tente de novo.') }
  };
  $('ph-in').onchange = go2; $('ph-gal').onchange = go2;
}
function photoErr(msg) {
  SFX.tuck(); openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/pensando.png" alt="" style="width:64px;height:64px;flex:none"><div class="bub">${esc(msg)}</div></div><button class="btn3" id="pe-again">Tentar de novo</button><button class="btn3 ghost" id="pe-x">Fechar</button>`);
  $('pe-again').onclick = () => photoFlow(''); $('pe-x').onclick = closeSheet;
}
function reviewPhoto(name, items, restam) {
  const sel = items.map(() => true);
  const draw = () => {
    const k = sel.filter(Boolean).length;
    openSheet(`<div class="grab"></div><div class="h1" style="font-size:22px">Encontrei ${items.length} ${plural(items.length, 'item', 'itens')}</div>
      <div class="help" style="margin-top:-6px">Desmarque o que eu li errado. Dá para editar depois.</div>
      <div class="card list" style="max-height:46vh;overflow:auto">${items.map((t, i) => `<button class="row" data-r="${i}" role="checkbox" aria-checked="${sel[i]}"><span class="box ${sel[i] ? 'on' : ''}">${sel[i] ? '<svg width="14" height="14" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</span><div class="tx"><div class="t1">${esc(t.name)}</div><div class="t2">${t.qty !== 1 || t.unit ? esc(String(t.qty).replace('.', ',') + (t.unit ? ' ' + t.unit : '')) : guessAisle(t.name)}</div></div></button>`).join('')}</div>
      <button class="btn3" id="rv-go" ${k ? '' : 'disabled'}>Criar lista com ${k} ${plural(k, 'item', 'itens')}</button>
      ${restam != null ? `<div class="help" style="font-size:12px;text-align:center">Restam ${restam} ${plural(restam, 'leitura', 'leituras')} de foto este mês.</div>` : ''}`);
    document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { sel[+b.dataset.r] = !sel[+b.dataset.r]; SFX.tick(); draw() });
    $('rv-go').onclick = () => {
      const l = newList((name || '').trim() || I18N.t('Nova lista')); D.active = l.id;
      items.forEach((t, i) => { if (sel[i]) { addItem(t.name, Math.max(1, Math.round(t.qty)) ) ; const it = L().items[L().items.length - 1]; if (it && t.unit) it.unit = t.unit; if (it && t.qty % 1) it.qty = t.qty } });
      save(); closeSheet(); SFX.fanfare(); go('lista'); toast(`${k} ${plural(k, 'item organizado', 'itens organizados')} por seção.`);
    };
  };
  SFX.fanfare(); draw();
}
function parsePaste(txt) {
  return txt.split(/\n|;|,(?![^(]*\))/).map(s => s.replace(/^\s*([-*•·▪◦–]|\[\s?[xX ]?\s?\]|\d+[.)]\s)\s*/, '').trim()).filter(s => s && s.length < 60);
}
function pasteSheet(name) {
  openSheet(`<div class="grab"></div><div class="h1" style="font-size:24px">Colar uma lista</div>
    <div class="help" style="margin-top:-6px">Um item por linha ou separado por vírgula. Eu separo por seção.</div>
    <textarea class="field" id="ps-t" placeholder="2 leite&#10;arroz&#10;pão de forma&#10;detergente"></textarea>
    ${navigator.clipboard && navigator.clipboard.readText ? '<button class="btn3 white" id="ps-clip">Colar do que copiei</button>' : ''}
    <button class="btn3" id="ps-go" disabled>Criar lista</button>`);
  const upd = () => { const k = parsePaste($('ps-t').value).length; $('ps-go').disabled = !k; $('ps-go').textContent = k ? `Criar lista com ${k} ${plural(k, 'item', 'itens')}` : I18N.t('Criar lista') };
  $('ps-t').oninput = upd; setTimeout(() => $('ps-t').focus(), 350);
  const c = $('ps-clip'); if (c) c.onclick = async () => { try { $('ps-t').value = await navigator.clipboard.readText(); upd() } catch (e) { toast('Não consegui ler o que você copiou. Cole no campo acima.') } };
  $('ps-go').onclick = () => {
    const lines = parsePaste($('ps-t').value); if (!lines.length) return;
    const l = newList((name || '').trim() || I18N.t('Nova lista')); D.active = l.id;
    lines.forEach(s => { const { qty, name } = parseQuick(s); addItem(name, qty) });
    save(); closeSheet(); SFX.fanfare(); go('lista'); toast(`${lines.length} ${plural(lines.length, 'item organizado', 'itens organizados')} por seção.`);
  };
}

/* ===== MEMBROS ===== */
function ago(t) {
  if (!t) return ''; const m = Math.round((Date.now() - t) / 60000);
  if (m < 2) return 'agora'; if (m < 60) return `há ${m} min`; const h = Math.round(m / 60); if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24); return d === 1 ? 'ontem' : d < 30 ? `há ${d} dias` : 'há mais de um mês';
}
function renderMembros() {
  const l = LL(), p = peopleOf(l), me = D.settings.name || I18N.t('Você');
  let h = `<div class="hero blue"><div style="flex:1;min-width:0"><div class="h1" style="font-size:22px">Compre junto, em tempo real</div><div style="font-weight:700;font-size:14px;line-height:1.45;margin-top:6px;opacity:.8">Quem está na lista vê na hora o que você marcou.</div></div><img src="img/m/cesta.png" alt="" style="width:96px;height:96px;flex:none;margin:-10px -6px -14px 0"></div>`;
  if (!l.id) { $('mbody').innerHTML = h + `<div class="help" style="margin:18px 4px">Crie uma lista para convidar alguém.</div><button class="btn3" id="mb-new">Criar lista</button>`; $('mb-new').onclick = createListSheet; return }
  const info = l.cloud && window.Cloud && window.Cloud.peopleInfo ? window.Cloud.peopleInfo(l) : null;
  const owner = l.cloud && window.Cloud && window.Cloud.amOwner ? window.Cloud.amOwner(l) : !l.cloud;
  const av = (n, i) => `<div class="av" style="background:${AVC[i % AVC.length]}">${esc((n || '?').trim()[0] || '?').toUpperCase()}</div>`;
  let rows = [], i = 0;
  if (info && info.length) {
    info.sort((x, y) => (y.you - x.you) || (y.owner - x.owner) || (x.at - y.at)).forEach(m => {
      const sub = m.you ? (m.owner ? 'Você · criou a lista' : 'Você') : m.owner ? 'Criou a lista' : `Na lista${m.at ? ' · entrou ' + ago(m.at) : ''}`;
      rows.push(`<div class="row">${av(m.you ? me : m.name, i++)}<div class="tx"><div class="t1">${esc(m.you ? me : m.name)}</div><div class="t2"${m.you ? '' : ' style="color:var(--okd)"'}>${esc(sub)}</div></div>${owner && !m.you ? `<button class="more" data-rm="${esc(m.id)}" data-nm="${esc(m.name)}" aria-label="Opções de ${esc(m.name)}">•••</button>` : ''}</div>`);
    });
  } else {
    (p.length ? p : [me]).forEach(n => rows.push(`<div class="row">${av(n, i++)}<div class="tx"><div class="t1">${esc(n)}</div><div class="t2">${!p.length ? 'Só você por enquanto' : l.cloud ? 'Na lista' : ''}</div></div></div>`));
  }
  (l.invites || []).forEach((v, k) => rows.push(`<div class="row"><div class="av" style="background:#B9AA9C">${esc((v.name || '?').trim()[0] || '?').toUpperCase()}</div><div class="tx"><div class="t1">${esc(v.name)}</div><div class="t2">Convite enviado ${ago(v.at)}</div></div><button class="chip" data-re="${k}" style="height:34px;font-size:14px;padding:0 14px;color:var(--red)">Reenviar</button><button class="more" data-cx="${k}" aria-label="Cancelar convite de ${esc(v.name)}">•••</button></div>`));
  h += `<div class="sech">Na lista “${esc(l.name)}”</div><div class="card list">${rows.join('')}</div>`;
  h += `<button class="btn3" id="mb-inv" style="margin-top:16px">Convidar pessoa</button>`;
  const feed = l.items.filter(i => i.on && i.by).slice(-8).reverse();
  h += `<div class="sech">Agora há pouco</div>` + (feed.length ? `<div class="card list">${feed.map(t => `<div class="row">${aisleIco(t.aisle)}<div class="tx"><div class="t1">${esc(t.by)} pegou ${esc(t.name.toLowerCase())}</div><div class="t2">${esc(t.aisle)}</div></div></div>`).join('')}</div>` : `<div class="help" style="margin:0 4px">Quando alguém marcar um item, aparece aqui.</div>`);
  $('mbody').innerHTML = h; $('mb-inv').onclick = invite;
  document.querySelectorAll('[data-re]').forEach(b => b.onclick = () => { const v = l.invites[+b.dataset.re]; SFX.tap(); if (window.Cloud && window.Cloud.inviteAgain && l.cloud) window.Cloud.inviteAgain(v.name); else invite() });
  document.querySelectorAll('[data-cx]').forEach(b => b.onclick = () => { const k = +b.dataset.cx, v = l.invites[k]; openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">Convite de ${esc(v.name)}</div><div class="card" style="overflow:hidden"><button class="row" id="cx-re">Reenviar convite</button><button class="row" id="cx-del" style="color:#B3261E">Cancelar convite</button></div><button class="btn3 ghost" id="cx-x">Fechar</button>`); $('cx-x').onclick = closeSheet; $('cx-re').onclick = () => { closeSheet(); window.Cloud && window.Cloud.inviteAgain ? window.Cloud.inviteAgain(v.name) : invite() }; $('cx-del').onclick = () => { l.invites.splice(k, 1); save(); closeSheet(); renderMembros(); toast('Convite cancelado.') } });
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const id = b.dataset.rm, nm = b.dataset.nm; openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">${esc(nm)}</div><div style="font-weight:700;color:var(--mut);font-size:14px">Pode ver e editar tudo na lista “${esc(l.name)}”.</div><div class="card" style="overflow:hidden"><button class="row" id="rm-go" style="color:#B3261E">Tirar ${esc(nm)} da lista</button></div><button class="btn3 ghost" id="rm-x">Fechar</button>`); $('rm-x').onclick = closeSheet; $('rm-go').onclick = async () => { if (await window.Cloud.removeMember(l, id)) { closeSheet(); renderMembros(); toast(`${esc(nm)} saiu da lista.`) } } });
}

/* ===== INSIGHTS ===== */
function renderInsights() {
  const months = {}; D.history.forEach(x => { const m = months[x.month] = months[x.month] || { t: 0, g: 0, n: 0 }; m.t += x.total; m.n++; if (x.goal > 0) m.g = x.goal });
  const now = new Date(), keys = []; for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); keys.push(monthKey(d)) }
  const mk = keys[5], cm = months[mk] || { t: 0, n: 0, g: 0 }, pm = months[keys[4]];
  let h = '';
  if (!D.history.length) h += `<div class="empty"><img src="img/m/pensando.png" alt=""><div class="h1">Seus números aparecem aqui</div><div class="help">Feche sua primeira compra e eu mostro quanto você gastou, mês a mês, e o que mais compra.</div></div>`;
  else {
    const diff = pm ? cm.t - pm.t : 0;
    h += `<div class="hero pch"><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13px;opacity:.75">${MONL[now.getMonth()][0].toUpperCase() + MONL[now.getMonth()].slice(1)}</div><div style="font-weight:900;font-size:26px;margin-top:4px">Você gastou ${money(cm.t)}</div><div style="font-weight:700;font-size:14px;margin-top:6px;opacity:.85">${cm.n} ${plural(cm.n, 'compra', 'compras')}${pm && cm.t ? ` · ${money(Math.abs(diff))} ${diff > 0 ? 'acima' : 'abaixo'} do mês passado` : ''}</div></div><img src="img/tomatinho.png" alt="" style="width:92px;height:92px;flex:none;margin:-10px -6px -14px 0"></div>`;
    const goal = Math.max(0, ...keys.map(k => (months[k] || {}).g || 0)), mx = Math.max(1, goal, ...keys.map(k => (months[k] || {}).t || 0)) * 1.08;
    h += `<div class="sech">Últimos 6 meses</div><div class="card" style="padding:18px 18px 14px"><div class="chart">${goal ? `<div class="goal" style="bottom:${goal / mx * 120 + 22}px"><span>Meta ${money(goal)}</span></div>` : ''}${keys.map(k => { const m = months[k] || { t: 0, g: 0 }; return `<div class="${k === mk ? 'cur' : m.g && m.t <= m.g ? 'ok' : ''}"><i style="height:${Math.max(4, m.t / mx * 120)}px" title="${money(m.t)}"></i>${MONS[+k.slice(5) - 1]}</div>` }).join('')}</div></div>`;
  }
  const top = Object.values(D.lastBought).sort((a, b) => (b.count || 1) - (a.count || 1) || b.t - a.t).slice(0, 6);
  if (top.length) h += `<div class="sech">O que você mais compra</div><div class="card list">${top.map(x => `<div class="row">${aisleIco(x.aisle)}<div class="tx"><div class="t1">${esc(x.name)}</div><div class="t2">${x.count || 1} ${plural(x.count || 1, 'vez', 'vezes')}${x.price ? ' · último ' + money(x.price) : ''}</div></div>${(x.count || 1) >= 3 ? '<span class="trend">Sempre</span>' : ''}</div>`).join('')}</div>`;
  $('inbody').innerHTML = h;
}

/* ===== PERFIL E AJUSTES ===== */
// ===== CAFÉ PARA O DEV (compra única pela Google Play, não libera nada) =====
const CUP = `<path d="M19.5 4.875C17.0625 8.125 21.9375 9.75 19.5 13M26 3.25C23.5625 6.5 28.4375 8.125 26 11.375M32.5 4.875C30.0625 8.125 34.9375 9.75 32.5 13" stroke-width="2.4375" stroke-linecap="round" stroke="#C9B8A8"/> <path d="M39 24.375H42.25C43.9739 24.375 45.6272 25.0598 46.8462 26.2788C48.0652 27.4978 48.75 29.1511 48.75 30.875C48.75 32.5989 48.0652 34.2522 46.8462 35.4712C45.6272 36.6902 43.9739 37.375 42.25 37.375H38.1875" stroke-width="3.25" stroke-linecap="round" stroke="#2E2320"/> <path d="M9.75 17.875H40.625L37.375 42.25C37.176 43.8295 36.4043 45.2811 35.2062 46.3294C34.0081 47.3778 32.467 47.95 30.875 47.9375H19.5C17.908 47.95 16.3669 47.3778 15.1688 46.3294C13.9707 45.2811 13.199 43.8295 13 42.25L9.75 17.875Z" fill="white" stroke-width="3.25" stroke-linejoin="round" stroke="#2E2320"/> <path d="M12.1875 24.375H38.1875L37.375 30.875H13L12.1875 24.375Z" fill="#8C5A3C"/> <circle cx="21.125" cy="35.75" r="1.625" fill="#2E2320"/><circle cx="29.25" cy="35.75" r="1.625" fill="#2E2320"/> <path d="M22.75 39.8125C24.375 41.4375 26 41.4375 27.625 39.8125" stroke-width="1.95" stroke-linecap="round" stroke="#2E2320"/> <ellipse cx="17.875" cy="39" rx="2.11" ry="1.3" fill="#F4A79A"/><ellipse cx="32.5" cy="39" rx="2.11" ry="1.3" fill="#F4A79A"/>`;
const CAFES = [['cafe_pequeno', 'Pequeno', 'R$ 4,90', 40], ['cafe_medio', 'Médio', 'R$ 9,90', 52], ['cafe_grande', 'Grande', 'R$ 19,90', 64]];
const iap = () => { try { return window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins.NativePurchases } catch (e) { return null } };
async function coffeeSheet() {
  let pick = 1; const price = CAFES.map(c => c[2]); const P = iap();
  const draw = () => {
    openSheet(`<div class="grab"></div><div class="h" style="font-size:22px;text-align:center">${I18N.t('Pague um café')}</div><div class="help" style="text-align:center;margin-top:-6px">${I18N.t('Seu café ajuda a manter o app grátis e sem anúncios.')}</div>
      <div style="display:flex;gap:8px;margin-top:10px">${CAFES.map((c, i) => `<button class="cupc${i === pick ? ' on' : ''}" data-cup="${i}" aria-pressed="${i === pick}">${i === pick ? `<span class="selo">${I18N.t('Favorito')}</span>` : ''}<span style="height:64px;display:flex;align-items:flex-end"><svg width="${c[3]}" height="${c[3]}" viewBox="0 0 52 52" fill="none" aria-hidden="true">${CUP}</svg></span><b>${I18N.t(c[1])}</b><small>${esc(price[i])}</small></button>`).join('')}</div>
      <button class="btn3 red" id="cf-go">${I18N.t('Pagar um café')} ${I18N.t(CAFES[pick][1]).toLowerCase()}</button>
      <div class="help" style="font-size:12px;text-align:center">${I18N.t('Pagamento único pela Google Play. Não libera nada extra: é só um obrigado.')}</div>
      <button class="btn3 ghost" id="cf-x">${I18N.t('Agora não')}</button>`);
    document.querySelectorAll('[data-cup]').forEach(b => b.onclick = () => { pick = +b.dataset.cup; SFX.tap(); draw() });
    $('cf-x').onclick = closeSheet; $('cf-go').onclick = pay;
  };
  const pay = async () => {
    if (!P) { closeSheet(); toast('O café é pago pela Google Play, no app Android.', 3600); return }
    $('cf-go').disabled = true;
    try {
      await P.purchaseProduct({ productIdentifier: CAFES[pick][0], productType: 'inapp', isConsumable: true });
      D.supporter = true; save(); SFX.fanfare(); coffeeThanks(); if (cur === 'perfil') renderPerfil();
    } catch (e) { const m = String((e && (e.message || e.code)) || ''); if ($('cf-go')) $('cf-go').disabled = false; if (!/cancel/i.test(m)) toast('Não consegui concluir o pagamento. Tente de novo.') }
  };
  draw();
  if (P) try { const r = await P.getProducts({ productIdentifiers: CAFES.map(c => c[0]), productType: 'inapp' }); (r.products || []).forEach(p => { const i = CAFES.findIndex(c => c[0] === p.identifier); if (i >= 0 && p.priceString) price[i] = p.priceString }); if ($('cf-go')) draw() } catch (e) { }
}
function coffeeThanks() {
  openSheet(`<div class="grab"></div><div style="display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center"><img src="img/m/cafe.png" alt="" style="width:180px;height:180px;object-fit:contain"><div class="h1" style="font-size:22px">${I18N.t('Você enviou um café para o desenvolvedor!')}</div><div class="help">${I18N.t('Obrigado pelo seu apoio! Ele ajuda o Tomatinho a continuar grátis para todos.')}</div><span class="apoio">${I18N.t('Apoiador do Tomatinho')}</span></div><button class="btn3" id="ct-ok">${I18N.t('Voltar ao app')}</button>`);
  burst($('app'), 18); $('ct-ok').onclick = closeSheet;
}
function renderPerfil() {
  const s = D.settings, sw = (id, on, t) => `<button class="row" id="${id}" role="switch" aria-checked="${!!on}"><div class="tx"><div class="t1">${t}</div></div><span class="sw ${on ? 'on' : ''}"></span></button>`;
  const seg = (attr, cur, opts) => `<div class="seg">${opts.map(([v, t]) => `<button data-${attr}="${v}" class="${cur === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  $('pfbody').innerHTML = `<div style="display:flex;gap:14px;align-items:center;margin:4px 0 18px"><div class="avbtn" style="width:64px;height:64px;font-size:26px">${esc((s.name || 'T')[0].toUpperCase())}</div><div style="flex:1;min-width:0">${D.supporter ? `<span class="apoio sm">${I18N.t('Apoiador')}</span>` : ''}<div class="flab" style="margin-left:2px">Como posso te chamar?</div><input class="field" id="pf-name" value="${esc(s.name)}" placeholder="Seu nome" autocomplete="given-name"><input class="field" id="pf-mail" type="email" inputmode="email" value="${esc(s.email || '')}" placeholder="Seu e-mail" autocomplete="email" style="margin-top:8px"></div></div>
    <div class="sech">Preferências</div><div class="card list">${sw('t-snd', s.sound, 'Sons')}${sw('t-vib', s.vibrate, 'Vibração')}${sw('t-cb', s.cb, 'Modo daltônico')}
      <div class="row" style="flex-wrap:wrap;gap:10px"><div class="tx"><div class="t1">Idioma</div></div>${seg('lg', I18N.lang, [['pt', 'PT'], ['en', 'EN'], ['es', 'ES']])}</div>
      <div class="row" style="flex-wrap:wrap;gap:10px"><div class="tx"><div class="t1">Aparência</div></div>${seg('th', s.theme || 'light', [['auto', 'Auto'], ['light', 'Claro'], ['dark', 'Escuro']])}</div></div>
    <div class="sech">Conta e dados</div><div id="cloudbox"></div>
    <div class="card list" style="margin-top:12px"><button class="row" id="exp">${ico('grn', 'box')}<div class="tx"><div class="t1">Salvar backup</div><div class="t2">Baixa um arquivo com suas listas</div></div>${CHEV}</button><label class="row" for="imp" style="cursor:pointer">${ico('blu', 'clip')}<div class="tx"><div class="t1">Restaurar backup</div></div>${CHEV}<input type="file" id="imp" accept="application/json,.json" class="sr"></label><button class="row" id="share-app">${ico('yel', 'users')}<div class="tx"><div class="t1">Indicar o Tomatinho</div><div class="t2">Mande para quem faz compras com você</div></div>${CHEV}</button><button class="row" id="rate-btn">${ico('yel', 'star')}<div class="tx"><div class="t1">Avaliar na Play Store</div><div class="t2">Sua nota ajuda mais gente a achar o app</div></div>${CHEV}</button><button class="row" id="cafe-btn">${ico('yel', 'cup')}<div class="tx"><div class="t1">Pague um café pro dev</div><div class="t2">Ajuda o app a seguir grátis</div></div>${CHEV}</button><button class="row" id="reset">${ico('pch', 'trash')}<div class="tx"><div class="t1" style="color:var(--red)">Apagar conta</div><div class="t2">Apaga seus dados e você começa do zero</div></div></button></div>
    <div class="help" style="font-size:13px;margin:14px 4px 0">Com o e-mail confirmado, suas listas ficam salvas na sua conta.</div><div class="help" style="font-size:12px;margin:10px 4px 0;opacity:.7"><a href="privacidade.html" target="_blank" rel="noopener" style="color:inherit">Política de privacidade</a> · <a href="termos.html" target="_blank" rel="noopener" style="color:inherit">Termos</a> · <span id="vtag2">Versão ${APP_VERSION}</span></div>`;
  const pw = $('pf-pw'); if (pw) pw.onclick = () => paywall('geral');
  $('pf-mail').onchange = e => { const v = e.target.value.trim(); if (v && !okMail(v)) { restart(e.target, 'shake'); toast('E-mail inválido. Confira e tente de novo.'); return } D.settings.email = v; save(); toast('E-mail salvo.') };
  $('pf-name').onchange = e => { D.settings.name = e.target.value.trim(); save(); setAv(); renderPerfil() };
  if (window.Cloud) window.Cloud.menu($('cloudbox'));
  $('t-snd').onclick = () => { D.settings.sound = !D.settings.sound; save(); if (D.settings.sound) { ac(); SFX.plink() } renderPerfil() };
  $('t-vib').onclick = () => { D.settings.vibrate = !D.settings.vibrate; save(); buzz(20); renderPerfil() };
  $('t-cb').onclick = () => { D.settings.cb = !D.settings.cb; save(); applyTheme(); SFX.plink(); renderPerfil() };
  document.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => setLang(b.dataset.lg));
  document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { D.settings.theme = b.dataset.th; save(); applyTheme(); SFX.plink(); renderPerfil() });
  $('reset').onclick = deleteAccountSheet; $('cafe-btn').onclick = () => { SFX.tap(); coffeeSheet() }; $('rate-btn').onclick = rateApp;
  $('share-app').onclick = async () => { const url = 'https://play.google.com/store/apps/details?id=app.tomatinho.lista', text = 'Uso o Tomatinho para organizar a lista de compras. Experimente:'; SFX.tap(); try { if (navigator.share) await navigator.share({ title: 'Tomatinho', text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); toast('Link copiado.') } } catch (x) {} };
  $('exp').onclick = () => { const b = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `tomatinho-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Backup salvo nos seus downloads.') };
  $('imp').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (d.v !== 3 || !Array.isArray(d.lists)) throw 0; if (!confirm(I18N.t('Restaurar este backup? Ele substitui os dados deste aparelho.'))) return; D = d; D.settings = Object.assign({ name: '', sound: true, vibrate: true }, D.settings); save(); setAv(); go('inicio'); toast('Backup restaurado!') } catch (x) { toast('Esse arquivo não é um backup do Tomatinho.') } }; r.readAsText(f) };
}
$('pf-back').onclick = () => { SFX.whoosh(); go(prevTab) };
function menuSheet() { go('perfil') }
function deleteAccountSheet() {
  const shared = D.lists.some(l => l.cloud);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/pensando.png" style="width:64px;height:64px;flex:none" alt=""><div class="h1" style="font-size:22px">Apagar sua conta?</div></div>
    <div class="help">Isso apaga suas listas, seu histórico de compras, seu nome, seu e-mail e seus pontos.${shared || (window.Cloud && window.Cloud.signedIn && window.Cloud.signedIn()) ? ' Sua conta de login também é apagada, e as listas que você compartilhou deixam de existir para quem estava nelas.' : ''} Não dá para desfazer.</div>
    <button class="btn3 red" id="del-y">Apagar tudo</button><button class="btn3 ghost" id="del-n">Cancelar</button><div class="legal8">Saiba o que é apagado na <a href="https://joycenascimento.github.io/Tomatinho-/privacidade.html#apagar-conta" target="_blank" rel="noopener">Política de privacidade</a>.</div>`);
  $('del-n').onclick = closeSheet;
  $('del-y').onclick = async () => {
    $('del-y').disabled = true; $('del-y').textContent = I18N.t('Apagando…');
    try { if (window.Cloud && window.Cloud.deleteAccount) await Promise.race([window.Cloud.deleteAccount(), new Promise(r => setTimeout(r, 8000))]) } catch (e) { }
    try { Object.keys(localStorage).filter(k => k.startsWith('tomatinho') || k.startsWith('sb-')).forEach(k => localStorage.removeItem(k)) } catch (e) { }
    try { sessionStorage.clear() } catch (e) { }
    location.reload();
  };
}

/* ===== COMO VOCÊ FAZ SUA LISTA (Figma 1.07) ===== */
const COMO = [['caderno', 'Anoto no caderno', 'Fotografe e eu leio', '#FFD3B0'], ['notas', 'Uso as notas do celular', 'Cole e eu organizo', '#C9DDFF'], ['cabeca', 'Faço de cabeça', 'Fale e eu anoto', '#E3D6FF'], ['nao', 'Ainda não faço lista', 'Comece e eu ajudo', '#BFE6C9']];
function renderComo() {
  const v = D.settings.how;
  $('comoopts').innerHTML = COMO.map(([k, t, st, bg]) => `<button class="ob8opt ${v === k ? 'on' : ''}" role="radio" aria-checked="${v === k}" data-k="${k}"><span class="ob8ico" style="background:${bg}"><img src="img/oi/${k}.svg" alt=""></span><span class="ob8otx"><span class="ob8ot" style="display:block">${I18N.t(t)}</span><span class="ob8os" style="display:block">${I18N.t(st)}</span></span><span class="ob8rad"><img src="img/oi/check.svg" alt=""></span></button>`).join('');
  $('comogo').disabled = !v;
  $('comoopts').querySelectorAll('[data-k]').forEach(o => o.onclick = () => { D.settings.how = o.dataset.k; save(); SFX.plink(); buzz(6); renderComo() });
}
$('comogo').onclick = async () => {
  const first = !isOnb(); D.onboarded = true; D.onb = ONB; save(); ac(); SFX.fanfare(); go('inicio');
  const tip = { caderno: 'Dica: em Criar lista, tire foto do seu caderno e eu leio.', notas: 'Dica: em Criar lista, cole sua lista inteira. Eu separo por seção.', cabeca: 'Dica: em Criar lista, é só falar os itens que eu anoto.', nao: 'Vamos começar? Toque em Criar lista.' }[D.settings.how];
  if (first && D.settings.email && window.Cloud && window.Cloud.confirmEmail && !window.Cloud.signedIn()) await window.Cloud.confirmEmail(D.settings.email);
  if (tip) setTimeout(() => toast(tip, 4200), 700);
};

/* ===== ABERTURA (v8.3): a animação combinada, quadro a quadro ===== */
function splash() {
  const s = $('splash'); if (!s) return;
  const box = $('ab8box'), t = $('ab8t');
  const fit = () => { const W = s.clientWidth || innerWidth, H = s.clientHeight || innerHeight; box.style.transform = `scale(${Math.min(W / 390, H / 844)})` };
  fit(); addEventListener('resize', fit);
  const FR = ['tchau1', 'tchau2', 'tchau3', 'pulo1', 'pulo2', 'pulo3', 'carrinho1', 'carrinho2', 'carrinho3', 'carrinho-joia'], SRC = {};
  FR.forEach(k => { SRC[k] = 'img/abertura/' + k + '.png'; const i = new Image(); i.src = SRC[k] });
  let done = false, gm = null;
  const end = () => { if (done) return; done = true; if (gm) try { gm.gain.setTargetAtTime(0, A.currentTime, .05) } catch (e) { } removeEventListener('resize', fit); s.classList.add('out'); setTimeout(() => s.remove(), 450) };
  s.addEventListener('click', end);
  if (reduced()) { t.src = SRC['carrinho-joia']; t.style.transform = 'translate(-30px,0) scale(1.15)'; setTimeout(end, 1600); return }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const set = (f, x = 0, y = 0, sx = 1, sy = 1, r = 0, k = 1) => { t.src = SRC[f]; t.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${sx * k},${sy * k})` };
  /* som: mesma trilha e efeitos do protótipo (se o aparelho bloquear o áudio, segue em silêncio) */
  let A = null; try { if (D.settings.sound !== false) A = ac() } catch (e) { }
  const on = () => A && A.state === 'running' && !done;
  const tone = (type, f0, f1, dur, vol = .18, when = 0) => { if (!on()) return; const o = A.createOscillator(), g = A.createGain(), n = A.currentTime + when; o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(f1, n + dur); g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + dur); o.connect(g).connect(A.destination); o.start(n); o.stop(n + dur + .02) };
  const whistle = () => { tone('sine', 1100, 1900, .14, .15); tone('sine', 1100, 2100, .18, .15, .2) };
  const hop = () => tone('square', 260, 620, .07, .06);
  const boing = () => { if (!on()) return; const o = A.createOscillator(), l = A.createOscillator(), lg = A.createGain(), g = A.createGain(), n = A.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(160, n); o.frequency.exponentialRampToValueAtTime(420, n + .28); l.frequency.value = 22; lg.gain.value = 40; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.22, n); g.gain.exponentialRampToValueAtTime(.001, n + .32); o.connect(g).connect(A.destination); o.start(n); l.start(n); o.stop(n + .34); l.stop(n + .34) };
  const rattle = ms => { if (!on()) return; for (let i = 0; i < ms / 70; i++) { const b = A.createBuffer(1, 800, A.sampleRate), d = b.getChannelData(0); for (let j = 0; j < 800; j++)d[j] = (Math.random() * 2 - 1) * (1 - j / 800); const sN = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); f.type = 'bandpass'; f.frequency.value = 2600; g.gain.value = .11; sN.buffer = b; sN.connect(f).connect(g).connect(A.destination); sN.start(A.currentTime + i * .07) } };
  const N = n => 440 * Math.pow(2, (n - 69) / 12), nm = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const midi = x => { const m = x.match(/^([A-G]#?)(\d)$/); return 12 * (+m[2] + 1) + nm[m[1]] };
  const pn = (f, tt, d, v) => { const o = A.createOscillator(), o2 = A.createOscillator(), g = A.createGain(), g2 = A.createGain(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2.003; g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(v, tt + .008); g.gain.exponentialRampToValueAtTime(.001, tt + d); g2.gain.value = .35; o.connect(g); o2.connect(g2).connect(g); g.connect(gm); o.start(tt); o2.start(tt); o.stop(tt + d + .05); o2.stop(tt + d + .05) };
  const tuba = (f, tt, d) => { const o = A.createOscillator(), lp = A.createBiquadFilter(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 380; g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.32, tt + .025); g.gain.exponentialRampToValueAtTime(.001, tt + d); o.connect(lp).connect(g).connect(gm); o.start(tt); o.stop(tt + d + .05) };
  const whis = (f, tt, d, v) => { const o = A.createOscillator(), l = A.createOscillator(), lg = A.createGain(), g = A.createGain(); o.type = 'sine'; o.frequency.value = f; l.frequency.value = 6; lg.gain.value = f * .012; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(v, tt + .03); g.gain.setValueAtTime(v, tt + d * .7); g.gain.exponentialRampToValueAtTime(.001, tt + d); o.connect(g).connect(gm); o.start(tt); l.start(tt); o.stop(tt + d + .05); l.stop(tt + d + .05) };
  const music = () => { if (!on()) return;
    gm = A.createGain(); gm.gain.value = .16; const comp = A.createDynamicsCompressor(); gm.connect(comp).connect(A.destination);
    const T = A.currentTime + .05, B = 60 / 112, ch = { C: ['C3', 'G2', 'C4', 'E4', 'G4'], Dm: ['D3', 'A2', 'D4', 'F4', 'A4'], G7: ['G2', 'D3', 'B3', 'F4', 'G4'], A7: ['A2', 'E3', 'C#4', 'G4', 'A4'] };
    ['C', 'C', 'Dm', 'G7', 'C', 'C', 'A7', 'G7'].forEach((c, i) => { const [r, f, ...tri] = ch[c], tt = T + i * B; tuba(N(midi(i % 2 ? f : r)), tt, B * .7); tri.forEach(n => pn(N(midi(n)), tt + B / 2, .25, .07)) });
    [['E5', 0, .25], ['G5', .5, .25], ['E5', 1, .25], ['C5', 1.5, .45], ['F5', 2, .25], ['A5', 2.5, .25], ['F5', 3, .25], ['D5', 3.5, .45], ['G5', 4, .2], ['G5', 4.5, .2], ['A5', 5, .2], ['G5', 5.5, .4], ['E5', 6, .45], ['D5', 7, .45]].forEach(([n, b, d]) => { const tt = T + b * B, f = N(midi(n)); whis(f, tt, d * B * 2, .11); pn(f, tt, .3, .09) });
    const tf = T + 8 * B; tuba(N(midi('C2')), tf, 1); ['C4', 'E4', 'G4', 'C5'].forEach(n => pn(N(midi(n)), tf, 1.2, .08)); whis(N(midi('C6')), tf, .8, .1) };
  (async () => {
    if (A && A.state !== 'running') { try { await Promise.race([A.resume(), wait(250)]) } catch (e) { } }
    await wait(150);
    // 1. tchau
    music(); whistle();
    for (const f of ['tchau1', 'tchau2', 'tchau3', 'tchau2', 'tchau1', 'tchau2', 'tchau3', 'tchau2']) { if (done) return; set(f); await wait(130) }
    // 2. sai pulando para a direita
    let x = 0;
    for (let i = 0; i < 4; i++) { if (done) return; set('pulo1', x, 10, 1.08, .9); hop(); await wait(110); x += 55; set('pulo2', x, -60, .94, 1.06); await wait(150); x += 55; set('pulo3', x, -20); await wait(110) }
    set('pulo3', 600, 0); await wait(450);
    // 3. volta pela esquerda empurrando o carrinho
    x = -470; rattle(1500);
    for (let i = 0; i < 4; i++) { if (done) return; set('carrinho1', x, 10, 1.05, .92, 0, 1.15); hop(); await wait(110); x += 55; set('carrinho2', x, -45, .96, 1.04, 0, 1.15); await wait(150); x += 55; set('carrinho3', x, -10, 1, 1, 0, 1.15); await wait(110) }
    // 4. joinha
    set('carrinho-joia', -30, 0, 1, 1, 0, 1.15); boing();
    for (const [sx, sy, y] of [[1.1, .9, 8], [.94, 1.08, -24], [1.04, .97, 0], [1, 1, 0]]) { if (done) return; set('carrinho-joia', -30, y, sx, sy, 0, 1.15); await wait(140) }
    await wait(900); end();
  })();
}

let helloPlayed = false; // libera o áudio no primeiro toque (sem som de entrada)
document.addEventListener('pointerdown', () => { helloPlayed = true; const a = ac(); if (a && a.state !== 'running') a.resume().catch(() => { }) }, { capture: true, once: true });

/* ===== META ===== */
const hasGoal = l => +l.goal > 0;
function updGoal() { rerender() }
function checkGoal() {
  const l = L(), sp = spentOf(l), mk = monthKey(); l.alerts = l.alerts || {}; if (!hasGoal(l)) return;
  if (sp > l.goal && l.alerts.over !== mk) { l.alerts.over = mk; SFX.over(); buzz([40, 60, 40]); toast('Passou da meta em ' + money(sp - l.goal) + '. Quer rever algum item?'); restart($('bag'), 'shake') }
  else if (sp >= l.goal * .8 && sp <= l.goal && l.alerts.warn !== mk) { l.alerts.warn = mk; SFX.warn(); buzz([20, 40, 20]); toast('Atenção: você chegou a 80% da meta.') }
  save();
}
function goalSheet() {
  const l = L(); let g = hasGoal(l) ? +l.goal : 1000;
  openSheet(`<div class="grab"></div><div class="h" style="font-size:24px">Meta desta compra</div>
    <div style="font-weight:700;font-size:14px;color:var(--mut);margin-top:-8px">Eu aviso quando chegar a 80% e quando passar.</div>
    <div class="stepper"><button id="g-m" aria-label="Diminuir 50">–</button><input class="field h" id="g-val" inputmode="numeric" style="text-align:center;font-size:34px;height:60px;border:none" aria-label="Valor da meta"><button id="g-p" aria-label="Aumentar 50">+</button></div>
    <div class="chips" id="g-chips"></div><button class="btn3" id="g-save">Salvar meta</button>${hasGoal(l) ? '<button class="btn3 ghost" id="g-none">Comprar sem meta</button>' : '<button class="btn3 ghost" id="g-none">Agora não</button>'}`);
  $('g-none').onclick = () => { l.goal = 0; l.alerts = {}; save(); closeSheet(); SFX.tuck(); updGoal() };
  const draw = (fromInput) => { if (!fromInput) $('g-val').value = 'R$ ' + g.toLocaleString('pt-BR'); $('g-chips').innerHTML = [400, 600, 800, 1000, 1200, 1500].map(v => `<button class="chip ${v === g ? 'on' : ''}" data-v="${v}">${money(v)}</button>`).join('');
    document.querySelectorAll('#g-chips .chip').forEach(c => c.onclick = () => { g = +c.dataset.v; SFX.plink(); draw() }) };
  draw();
  $('g-val').oninput = e => { const n = parseInt(e.target.value.replace(/\D/g, '')) || 0; g = n; draw(true) };
  $('g-m').onclick = () => { g = Math.max(50, g - 50); SFX.tick(); buzz(5); draw() }; $('g-p').onclick = () => { g += 50; SFX.tick(); buzz(5); draw() };
  $('g-save').onclick = () => { if (g < 1) return; l.goal = g; l.alerts = {}; save(); closeSheet(); SFX.stamp(); updGoal(); toast('Meta salva: ' + money(g) + '. Eu aviso em 80%.') };
}
/* ===== LEMBRETES (itens esquecidos) ===== */
function reminderCandidate() {
  if (!L()) return null;
  const l = L(), have = new Set(l.items.map(i => norm(i.name))), now = Date.now(), mk = monthKey();
  const cands = Object.entries(D.lastBought).map(([k, v]) => ({ k, ...v })).filter(x => !have.has(x.k) && now - x.t >= 55 * DAY && D.reminders.snooze[x.k] !== mk && (x.count || 1) >= 1);
  cands.sort((a, b) => (b.count || 1) - (a.count || 1) || a.t - b.t);
  return cands[0];
}
function renderReminder() {
  const slot = $('remindslot'), c = reminderCandidate();
  if (!c) { slot.innerHTML = ''; return }
  const months = Math.max(2, Math.round((Date.now() - c.t) / (30 * DAY)));
  const nm = D.settings.name ? esc(D.settings.name) : '', it = esc(c.name.toLowerCase()), lg = window.I18N ? I18N.lang : 'pt';
  const bubble = lg === 'en' ? `${nm ? nm + ', it' : 'It'}'s been <b>${months} months</b> since you added <b>${it}</b> to the list. Add it?`
    : lg === 'es' ? `${nm ? nm + ', hace' : 'Hace'} <b>${months} meses</b> que no pones <b>${it}</b> en la lista. ¿Lo agrego?`
    : `${nm ? nm + ', faz' : 'Faz'} <b>${months} meses</b> que você não coloca <b>${it}</b> na lista. Quer acrescentar?`;
  if (slot.dataset.k === c.k && slot.innerHTML) return;
  slot.dataset.k = c.k;
  slot.innerHTML = `<div class="remind in"><img src="img/m/pesquisando.png" alt=""><div class="bub">${bubble}<div class="acts"><button class="btn3 sm green" id="r-yes">Adicionar</button><button class="btn3 sm white" id="r-no" style="color:var(--mut)">Agora não</button></div></div></div>`;
  setTimeout(() => { SFX.plink(); buzz(8) }, 300);
  $('r-yes').onclick = () => { addItem(c.name, c.qty || 1, c.aisle, c.price || 0); slot.innerHTML = ''; toast(`${esc(c.name)} adicionado em ${esc(c.aisle)}.`); rerender() };
  $('r-no').onclick = () => { D.reminders.snooze[c.k] = monthKey(); save(); slot.innerHTML = ''; SFX.tuck(); toast('Tudo bem! Lembro de novo no mês que vem.'); renderReminder() };
}
/* ===== ITENS ===== */
function addItem(name, qty = 1, aisle, price = 0) {
  const l = ensureList(); name = name.trim(); if (!name) return;
  const ex = l.items.find(i => norm(i.name) === norm(name));
  if (ex) { ex.qty = (ex.qty || 1) + qty; save(); SFX.pop(2); return ex }
  const known = D.lastBought[norm(name)];
  const it = { id: uid(), name: name[0].toUpperCase() + name.slice(1), qty, unit: known?.unit || '', price: price || 0, aisle: aisle || known?.aisle || guessAisle(name), on: false, at: Date.now() };
  l.items.push(it); save(); SFX.add(); buzz(10); return it;
}
$('quickadd').onsubmit = e => {
  e.preventDefault(); const v = $('qa').value; if (!v.trim()) return;
  const { qty, name } = parseQuick(v); const it = addItem(name, qty); $('qa').value = '';
  if (it) toast(`${esc(it.name)} → ${esc(it.aisle)}<button class="undo" id="chg">TROCAR</button>`, 3200), setTimeout(() => { const c = $('chg'); if (c) c.onclick = () => { curAisle = it.aisle; editSheet(it.id) } }, 30);
  renderLista();
};
const itemLine = t => `${t.qty > 1 ? t.qty + (t.unit ? ' ' + esc(t.unit) : ' un.') : (t.unit ? '1 ' + esc(t.unit) : '1 un.')}${t.price ? ' · ' + money(t.price) : ' · sem preço'}${t.on && t.by ? ' · ✓ ' + esc(t.by) : ''}`;
function itemMenu(id) {
  const t = L().items.find(i => i.id === id);
  openSheet(`<div class="grab"></div><div style="display:flex;align-items:center;gap:12px"><div class="h" style="font-size:22px;flex:1">${esc(t.name)}</div><div style="font-weight:800;color:var(--mut)">${itemLine(t)}</div></div>
   <div class="card" style="overflow:hidden"><button class="row" id="m-miss">Não tinha no mercado</button><button class="row" id="m-ed">Editar item</button><button class="row" id="m-cmp"><span style="flex:1">Comparar com outra marca</span>${isPremium() ? '' : PTAG}</button><button class="row" id="m-del" style="color:#B3261E">Apagar da lista</button></div>
   <button class="btn3 ghost" id="m-x">Cancelar</button>`);
  $('m-miss').onclick = () => missingSheet(id); $('m-ed').onclick = () => editSheet(id); $('m-cmp').onclick = () => { closeSheet(); startCompare(t) }; $('m-del').onclick = () => delConfirm(id); $('m-x').onclick = closeSheet;
}
function editSheet(id) {
  const l = L(), isNew = !id, t = isNew ? { name: '', qty: 1, unit: '', price: 0, aisle: curAisle || 'Outros' } : l.items.find(i => i.id === id);
  let qty = t.qty || 1, dest = t.aisle;
  openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">${isNew ? 'Novo item' : 'Editar item'}</div>
   <div><div class="flab">Nome</div><input class="field" id="e-n" value="${esc(t.name)}" placeholder="Ex.: Requeijão" autocomplete="off"></div>
   <div style="display:flex;gap:12px;align-items:flex-end"><div style="flex:1"><div class="flab">Quantidade</div><div class="stepper"><button id="e-m" style="width:46px;height:46px" aria-label="Menos">–</button><div class="h" style="font-size:26px" id="e-q">${qty}</div><button id="e-p" style="width:46px;height:46px" aria-label="Mais">+</button></div></div>
   <div style="width:110px"><div class="flab">Medida</div><input class="field" id="e-u" value="${esc(t.unit || '')}" placeholder="un., kg…"></div></div>
   <div><div class="flab">Preço total (R$)</div><input class="field" id="e-pr" data-money inputmode="numeric" value="${t.price ? moneyMask(Math.round(t.price * 100)) : ''}" placeholder="R$ 0,00"></div>
   <div><div class="flab">Seção</div><select class="field sel" id="e-c">${AISLES.map(x => `<option value="${x}"${x === dest ? ' selected' : ''}>${I18N.t(x)}</option>`).join('')}</select></div>
   <button class="btn3" id="e-s">${isNew ? 'Adicionar à lista' : 'Salvar alterações'}</button>`);
  if (isNew) setTimeout(() => $('e-n').focus(), 350);
  $('e-c').onchange = e => { dest = e.target.value; SFX.plink() };
  const bump = () => { $('e-q').textContent = qty; restart($('e-q'), 'bounce'); SFX.tick(); buzz(5) };
  $('e-m').onclick = () => { qty = Math.max(1, qty - 1); bump() }; $('e-p').onclick = () => { qty++; bump() };
  $('e-n').oninput = () => { if (isNew && !dest_touched) { const g = guessAisle($('e-n').value); if (g !== 'Outros') { dest = g; $('e-c').value = g } } };
  let dest_touched = false; $('e-c').addEventListener('change', () => dest_touched = true);
  $('e-s').onclick = () => {
    const name = $('e-n').value.trim(); if (!name) { restart($('e-n'), 'shake'); return }
    const price = num($('e-pr').value || '0') || 0;
    if (isNew) { const it = addItem(name, qty, dest, price); if (it) { it.unit = $('e-u').value.trim(); it.qty = qty; it.price = price } toast(`${esc(name)} adicionado em ${esc(dest)}.`) }
    else { Object.assign(t, { name, qty, unit: $('e-u').value.trim(), price, aisle: dest }); SFX.stamp(); toast(dest === curAisle ? 'Item atualizado.' : `Movido para ${esc(dest)}.`) }
    save(); closeSheet(); buzz(10);
    rerender();
  };
}
function delConfirm(id) {
  const l = L(), t = l.items.find(i => i.id === id);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/pensando.png" style="width:64px;height:64px" alt=""><div><div class="h" style="font-size:22px">Apagar ${esc(t.name)}?</div><div style="font-weight:700;color:var(--mut);font-size:14px">Ele sai desta lista. Dá para desfazer logo depois.</div></div></div>
   <button class="btn3" id="d-y">Apagar item</button><button class="btn3 white" id="d-n" style="color:var(--ink)">Manter na lista</button>`);
  $('d-n').onclick = closeSheet;
  $('d-y').onclick = () => {
    closeSheet(); const el = document.querySelector(`.it[data-id="${id}"]`); if (el) el.classList.add('gone'); SFX.crumple(); buzz([10, 20, 10]);
    const idx = l.items.indexOf(t);
    setTimeout(() => { l.items.splice(l.items.indexOf(t), 1); save(); rerender() }, 380);
    toast(`${esc(t.name)} apagado.<button class="undo" id="undo">DESFAZER</button>`, 4500);
    setTimeout(() => { const u = $('undo'); if (u) u.onclick = () => { if (!l.items.includes(t)) l.items.splice(Math.min(idx, l.items.length), 0, t); curAisle = t.aisle; save(); SFX.undo(); buzz(8); toast('Voltou para a lista!'); rerender() } }, 30);
  };
}
/* ===== COMPARAR (sem internet: preço, tamanho e rótulo) ===== */
const PRIO = [['⚖', 'Melhor equilíbrio', 'Preço, nutrição e ingredientes juntos', 'Vamos considerar todos os critérios para encontrar uma opção equilibrada!'],
['$', 'Economizar', 'Menor preço por grama ou litro', 'Vou caçar o menor preço por grama pra você!'],
['♥', 'Melhor perfil nutricional', 'Menos açúcar por 100 g', 'Vou olhar o açúcar com lupa!'],
['≡', 'Ingredientes', 'Lista mais curta e sem aditivos', 'Quanto menos ingredientes, melhor. Deixa comigo!']];
let CMP = { prio: 0, prods: [], from: null };
const blankProd = () => ({ name: '', price: '', size: '', sugar: '', ingr: '', status: 'empty', manual: false });
function startCompare(item) { if (item && !isPremium()) { paywall('comparar'); return } const a = blankProd(); if (item) { a.hint = item.name; if (item.price) a.price = String(Math.round(item.price / (item.qty || 1) * 100) / 100).replace('.', ',') } CMP = { prio: CMP.prio, from: item ? item.id : null, prods: [a, blankProd()] }; go(item ? 'cmp2' : 'cmp1') }
function renderCmp1() {
  const PC = ['lil', 'yel', 'grn', 'blu'];
  $('opts').innerHTML = PRIO.map((p, i) => `<div class="row opt ${i === CMP.prio ? 'on' : ''}" data-i="${i}" role="radio" tabindex="0" aria-checked="${i === CMP.prio}"><div class="ico ${PC[i]}" style="font-weight:900;font-size:19px">${p[0]}</div><div class="tx"><div class="t1">${p[1]}</div><div class="t2">${p[2]}</div></div><div class="radio"></div></div>`).join('');
  $('cmpsay').textContent = PRIO[CMP.prio][3];
  $('cmpgo').textContent = I18N.t(isPremium() ? 'Fotografar produtos' : 'Desbloquear com Premium'); $('cmpptag').innerHTML = isPremium() ? '' : PTAG;
  document.querySelectorAll('#opts .opt').forEach(o => { o.onclick = () => { CMP.prio = +o.dataset.i; SFX.plink(); buzz(6); renderCmp1(); restart($('cmpm'), 'bounce') }; o.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); o.click() } } });
}
function renderCmp2() {
  const chip = (t, c) => `<span class="pchip" style="${c ? 'background:' + c + ';color:#fff' : ''}">${t}</span>`;
  const NUTRI = { a: '#1E8F4E', b: '#5DAA3D', c: '#E0A93A', d: '#E0712F', e: '#D0412E' };
  const manualForm = (p, i) => `
    <input class="field" data-k="name" value="${esc(p.name)}" placeholder="Nome e marca">
    <div class="g2"><input class="field" data-k="price" inputmode="decimal" value="${esc(p.price)}" placeholder="Preço R$"><input class="field" data-k="size" inputmode="decimal" value="${esc(p.size)}" placeholder="Tamanho g/ml"></div>
    <div class="g2"><input class="field" data-k="sugar" inputmode="decimal" value="${esc(p.sugar)}" placeholder="Açúcar g/100g"><input class="field" data-k="ingr" inputmode="numeric" value="${esc(p.ingr)}" placeholder="Nº ingredientes"></div>`;
  $('prods').innerHTML = CMP.prods.map((p, i) => {
    const head = `<div style="display:flex;justify-content:space-between;align-items:center"><div class="lbl">Produto ${i + 1}</div>${p.status !== 'empty' || p.manual || CMP.prods.length > 2 ? `<button class="ib" data-rm="${i}" style="height:32px;min-width:32px" aria-label="${p.status === 'empty' && !p.manual ? 'Remover produto' : 'Trocar produto'}">✕</button>` : ''}</div>`;
    if (p.status === 'loading') return `<div class="card prod" data-i="${i}">${head}<div class="scanwait"><img src="img/m/pesquisando.png" alt="" class="wob"><div><div style="font-weight:900;color:var(--ink)">Lendo a embalagem…</div><div style="font-size:13px">Leva só alguns segundos.</div></div></div></div>`;
    if (p.status === 'ok') return `<div class="card prod" data-i="${i}">${head}
      <div style="display:flex;gap:12px;align-items:center">${p.img ? `<img src="${esc(p.img)}" alt="" class="pimg">` : `<div class="pimg" style="display:flex;align-items:center;justify-content:center;font-size:26px">🛒</div>`}
      <div style="flex:1;min-width:0"><div style="font-weight:900;font-size:16px;line-height:1.2">${esc(p.name)}</div><div style="font-weight:700;font-size:13px;color:var(--mut)">${esc([p.brand, p.qtyText].filter(Boolean).join(' · '))}</div></div></div>
      ${p.priceFromTag ? '<div><span class="tag" style="background:var(--grn);color:var(--grni)">Preço da etiqueta</span></div>' : ''}
      <div style="display:flex;flex-wrap:wrap;gap:6px">${p.nutri ? chip('Nutri-Score ' + p.nutri.toUpperCase(), NUTRI[p.nutri]) : ''}${p.sugar !== '' ? chip(String(p.sugar).replace('.', ',') + ' g açúcar/100g') : ''}${p.sodium !== undefined && p.sodium !== '' ? chip(p.sodium + ' mg sódio/100g') : ''}${p.ingr !== '' ? chip(p.ingr + ' ingredientes') : ''}${p.add !== undefined && p.add !== '' ? chip(p.add + ' aditivos') : ''}</div>
      <div><div class="flab">Preço na prateleira (R$)</div><input class="field h" data-k="price" inputmode="decimal" value="${esc(p.price)}" placeholder="0,00" style="font-size:22px"></div></div>`;
    if (p.status === 'notfound' || p.manual) return `<div class="card prod" data-i="${i}">${head}${p.status === 'notfound' ? `<div style="font-weight:800;font-size:14px;color:#B3261E">${esc(p.err || 'Não consegui ler essa foto.')} Preencha à mão ou tente outra foto:</div><label class="linkbtn" for="pf${i}" style="font-size:14px">Tirar outra foto</label><input type="file" id="pf${i}" data-photo="${i}" accept="image/*" capture="environment" class="sr">` : ''}${manualForm(p, i)}</div>`;
    return `<div class="card prod empty" data-i="${i}">${head}
      <label class="btn3 scanbtn" for="pf${i}" style="cursor:pointer">${svgI('camera').replace('<svg', '<svg width="22" height="22" style="fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"')}${p.hint ? 'Fotografar ' + esc(p.hint.toLowerCase()) : 'Tirar foto'}</label>
      <input type="file" id="pf${i}" data-photo="${i}" accept="image/*" capture="environment" class="sr">
      <button class="linkbtn" data-man="${i}" style="color:var(--mut);font-size:14px">ou digitar os dados</button></div>`;
  }).join('');
  $('prods').querySelectorAll('input').forEach(inp => inp.oninput = () => { CMP.prods[+inp.closest('.prod').dataset.i][inp.dataset.k] = inp.value });
  $('prods').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const i = +b.dataset.rm, p = CMP.prods[i]; if (p.status === 'empty' && !p.manual) CMP.prods.splice(i, 1); else CMP.prods[i] = Object.assign(blankProd(), { price: p.status === 'ok' ? '' : p.price, hint: p.hint }); SFX.tuck(); renderCmp2() });
  $('prods').querySelectorAll('[data-photo]').forEach(inp => inp.onchange = e => { const f = e.target.files && e.target.files[0]; if (f) productPhoto(+inp.dataset.photo, f) });
  $('prods').querySelectorAll('[data-man]').forEach(b => b.onclick = () => { const p = CMP.prods[+b.dataset.man]; p.manual = true; if (p.hint && !p.name) p.name = p.hint; SFX.plink(); renderCmp2() });
  $('addprod').style.display = CMP.prods.length >= 4 ? 'none' : '';
}

/* ===== SCANNER (código de barras + Open Food Facts) ===== */
let SCAN = null;
async function openScanner(i) {
  closeScanner();
  const el = document.createElement('div'); el.className = 'scan'; el.id = 'scan';
  el.innerHTML = `<video id="scanv" playsinline muted autoplay></video><div class="scanshade"></div>
    <div class="scantop"><button class="ib" id="scanx" aria-label="Fechar" style="background:rgba(255,255,255,.92)">✕</button><div style="flex:1;color:#fff;font-weight:900;font-size:16px;text-align:center">Produto ${i + 1}</div><div style="width:40px"></div></div>
    <div class="scanframe"><i></i><b></b></div>
    <div class="scanfoot"><div id="scanmsg" style="font-weight:900;font-size:16px">Aponte para o código de barras</div>
      <form id="scanform" style="display:flex;gap:8px;width:100%"><input class="field" id="scanean" inputmode="numeric" placeholder="ou digite o número do código" autocomplete="off" style="flex:1"><button class="btn3" style="width:auto;padding:0 18px;flex:none">OK</button></form></div>`;
  $('app').appendChild(el); SFX.whoosh();
  SCAN = { i, stop: null, done: false };
  $('scanx').onclick = closeScanner;
  $('scanform').onsubmit = e => { e.preventDefault(); const v = $('scanean').value.replace(/\D/g, ''); if (v.length < 8) { restart($('scanean'), 'shake'); return } gotCode(v) };
  const msg = t => { const m = $('scanmsg'); if (m) m.textContent = t };
  try {
    if ('BarcodeDetector' in window) {
      const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
      if (!SCAN) { stream.getTracks().forEach(t => t.stop()); return }
      const v = $('scanv'); v.srcObject = stream; await v.play();
      SCAN.stop = () => stream.getTracks().forEach(t => t.stop());
      const loop = async () => {
        if (!SCAN || SCAN.done) return;
        try { const r = await det.detect(v); if (r.length) { gotCode(r[0].rawValue); return } } catch (e) { }
        setTimeout(loop, 180);
      };
      loop();
    } else {
      const { BrowserMultiFormatReader } = await import('https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/+esm');
      if (!SCAN) return;
      const reader = new BrowserMultiFormatReader();
      const ctrl = await reader.decodeFromConstraints({ video: { facingMode: 'environment' } }, $('scanv'), (res) => { if (res && SCAN && !SCAN.done) gotCode(res.getText()) });
      if (!SCAN) { ctrl.stop(); return }
      SCAN.stop = () => ctrl.stop();
    }
  } catch (e) {
    msg(e && e.name === 'NotAllowedError' ? 'Sem acesso à câmera. Libere a câmera para este site ou digite o código.' : 'Não consegui abrir a câmera. Digite o número do código.');
    el.classList.add('nocam');
  }
}
function closeScanner() { if (SCAN && SCAN.stop) try { SCAN.stop() } catch (e) { } SCAN = null; const el = $('scan'); if (el) el.remove() }
async function gotCode(code) {
  if (!SCAN || SCAN.done) return; SCAN.done = true; const i = SCAN.i;
  tone(1568, .09, { type: 'square', vol: .06 }); tone(2093, .12, { type: 'square', vol: .05, at: .08 }); buzz(40);
  const f = document.querySelector('.scanframe'); if (f) f.classList.add('hit');
  setTimeout(closeScanner, 250);
  const p = CMP.prods[i]; Object.assign(p, { ean: code, status: 'loading' }); renderCmp2();
  try {
    const fields = 'product_name,product_name_pt,generic_name_pt,brands,quantity,product_quantity,product_quantity_unit,nutriments,ingredients_n,additives_n,nutriscore_grade,image_front_small_url,image_small_url';
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`);
    const j = await r.json();
    if (!r.ok || j.status !== 1 || !j.product) throw new Error('notfound');
    const d = j.product, n = d.nutriments || {};
    let size = parseFloat(d.product_quantity); const u = String(d.product_quantity_unit || '').toLowerCase();
    if (u === 'kg' || u === 'l') size *= 1000;
    Object.assign(p, {
      status: 'ok', manual: false,
      name: (d.product_name_pt || d.product_name || d.generic_name_pt || 'Produto ' + code).trim(),
      brand: String(d.brands || '').split(',')[0].trim(), qtyText: d.quantity || '', img: d.image_front_small_url || d.image_small_url || '',
      size: size > 0 ? String(size) : '', sugar: n.sugars_100g !== undefined ? String(Math.round(n.sugars_100g * 10) / 10) : '',
      ingr: d.ingredients_n !== undefined && d.ingredients_n !== null ? String(d.ingredients_n) : '', add: d.additives_n !== undefined && d.additives_n !== null ? String(d.additives_n) : '',
      nutri: /^[a-e]$/.test(d.nutriscore_grade || '') ? d.nutriscore_grade : ''
    });
    SFX.ripen(); buzz([15, 30, 15]);
  } catch (e) {
    Object.assign(p, { status: 'notfound', manual: true, name: p.name || p.hint || '' }); SFX.tuck();
  }
  renderCmp2();
  setTimeout(() => { const inp = document.querySelector(`.prod[data-i="${i}"] input[data-k="price"]`); if (inp && !inp.value) inp.focus() }, 120);
}
async function offLookup(code) {
  const fields = 'product_name,product_name_pt,brands,quantity,product_quantity,product_quantity_unit,nutriments,ingredients_n,additives_n,nutriscore_grade,image_front_small_url';
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${fields}`);
  const j = await r.json(); if (!r.ok || j.status !== 1 || !j.product) return null; return j.product;
}
async function barcodeFrom(dataUrl) {
  try { if (!('BarcodeDetector' in window)) return ''; const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); const bmp = await createImageBitmap(await (await fetch(dataUrl)).blob()); const r = await det.detect(bmp); return r.length ? r[0].rawValue : '' } catch (e) { return '' }
}
async function productPhoto(i, file) {
  if (!iaReady()) return;
  const p = CMP.prods[i]; Object.assign(p, { status: 'loading', manual: false }); renderCmp2(); SFX.whoosh();
  try {
    const data = await shrinkImage(file, 1400);
    const [ean, out] = await Promise.all([barcodeFrom(data), callIA(data, 'produto')]);
    if (out._status === 401) { if (!window.Cloud.signedIn()) { Object.assign(p, { status: 'empty' }); renderCmp2(); window.Cloud.login(); return } throw new Error('Não consegui conectar agora.') }
    if (out._status === 429) throw new Error(`Você já usou as ${out.limite || ''} leituras de foto deste mês.`);
    if (out._status !== 200 || !out.legivel) throw new Error(out.error === 'ocupado' ? 'A leitura está muito procurada agora.' : 'Não consegui ler essa foto.');
    const g = out.produto, toBase = (v, u) => v == null ? '' : String(/^(kg|l)$/i.test(u) ? v * 1000 : v);
    Object.assign(p, { status: 'ok', manual: false, img: data, name: g.name || p.hint || '', brand: g.brand, qtyText: g.size_value ? String(g.size_value).replace('.', ',') + ' ' + g.size_unit : '', size: toBase(g.size_value, g.size_unit),
      price: g.price ? String(g.price).replace('.', ',') : p.price, priceFromTag: !!g.price, sugar: g.sugar_100 == null ? '' : String(g.sugar_100), sodium: g.sodium_100 == null ? '' : String(Math.round(g.sodium_100)), ingr: g.ingredients_count == null ? '' : String(g.ingredients_count), add: '', nutri: '' });
    const code = ean || g.barcode;
    if (code && code.length >= 8) { // completa com a ficha exata do código de barras, se existir
      const d = await offLookup(code).catch(() => null);
      if (d) { const n = d.nutriments || {}; p.ean = code;
        if (p.sugar === '' && n.sugars_100g !== undefined) p.sugar = String(Math.round(n.sugars_100g * 10) / 10);
        if (p.sodium === '' && n.sodium_100g !== undefined) p.sodium = String(Math.round(n.sodium_100g * 1000));
        if (p.ingr === '' && d.ingredients_n != null) p.ingr = String(d.ingredients_n);
        if (d.additives_n != null) p.add = String(d.additives_n);
        if (/^[a-e]$/.test(d.nutriscore_grade || '')) p.nutri = d.nutriscore_grade;
        if (!p.size && d.product_quantity) { let z = parseFloat(d.product_quantity); if (/^(kg|l)$/i.test(d.product_quantity_unit || '')) z *= 1000; if (z > 0) p.size = String(z) } }
    }
    SFX.ripen(); buzz([15, 30, 15]);
  } catch (e) { Object.assign(p, { status: 'notfound', manual: true, err: e.message, name: p.name || p.hint || '' }); SFX.tuck() }
  renderCmp2();
  setTimeout(() => { const inp = document.querySelector(`.prod[data-i="${i}"] input[data-k="price"]`); if (inp && !inp.value) inp.focus() }, 120);
}
const num = v => { let s = String(v).replace(/[^0-9,.-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); return parseFloat(s) };
function scoreCmp() {
  const P = CMP.prods.filter(p => p.name.trim() && num(p.price) > 0).map(p => { const ng = p.nutri ? 'abcde'.indexOf(p.nutri) : NaN, ad = num(p.add); return { ...p, pr: num(p.price), sz: num(p.size), su: !isNaN(num(p.sugar)) ? num(p.sugar) : (!isNaN(ng) ? ng * 8 : NaN), ig: !isNaN(num(p.ingr)) ? num(p.ingr) + (isNaN(ad) ? 0 : ad * 3) : NaN, ng, ad, sugar0: num(p.sugar), ingr0: num(p.ingr) } });
  P.forEach(p => p.unit = p.sz > 0 ? p.pr / p.sz * 100 : p.pr);
  const norm01 = (k) => { const v = P.map(p => p[k]).filter(x => !isNaN(x)); if (!v.length) return () => .5; const mn = Math.min(...v), mx = Math.max(...v); return x => isNaN(x) ? .5 : mx === mn ? 0 : (x - mn) / (mx - mn) };
  const nu = norm01('unit'), ns = norm01('su'), ni = norm01('ig');
  P.forEach(p => { const s = [nu(p.unit), ns(p.su), ni(p.ig)]; p.score = CMP.prio === 0 ? (s[0] + s[1] + s[2]) / 3 : CMP.prio === 1 ? s[0] : CMP.prio === 2 ? (isNaN(p.su) ? 1 : s[1]) : (isNaN(p.ig) ? 1 : s[2]) });
  P.sort((a, b) => a.score - b.score || a.unit - b.unit);
  return P;
}
function runCmp3() {
  const P = scoreCmp(); $('cmpprio').textContent = PRIO[CMP.prio][1];
  const [A, B] = P; const bySize = P.every(p => p.sz > 0);
  const card = (p, i) => `<div class="card pc" id="pc${i}"><div class="crown">★ Melhor</div>${p.img ? `<img src="${esc(p.img)}" alt="" style="width:56px;height:56px;object-fit:contain;align-self:center;border-radius:10px;background:#fff">` : ''}<div style="font-weight:900;font-size:14px;line-height:1.25;min-height:36px">${esc(p.name)}</div><div class="h" style="font-size:22px">${money(p.pr)}</div><div style="font-size:12px;font-weight:800;color:var(--mut)">${bySize ? money(p.unit) + ' / 100 g' : ''}</div>${!isNaN(p.sugar0) ? `<div style="font-size:12px;font-weight:800;color:var(--mut)">${String(p.sugar0).replace('.', ',')} g açúcar/100 g</div>` : ''}${p.nutri ? `<div style="font-size:12px;font-weight:900;color:var(--mut)">Nutri-Score ${p.nutri.toUpperCase()}</div>` : ''}</div>`;
  $('duel').innerHTML = P.slice(0, 4).map(card).join('') + (P.length === 2 ? '<div class="vs" id="vs">VS</div>' : '');
  const rs = [];
  if (bySize && B) { const d = B.unit - A.unit; if (d > 0.005) rs.push(`${money(d)} mais barato a cada 100 g (${Math.round(d / B.unit * 100)}% a menos)`) }
  if (!isNaN(A.sugar0) && B && !isNaN(B.sugar0) && A.sugar0 < B.sugar0) rs.push(A.sugar0 === 0 ? 'Sem açúcar' : B.sugar0 / A.sugar0 >= 1.2 ? `${(B.sugar0 / A.sugar0).toFixed(1).replace('.0', '').replace('.', ',')}× menos açúcar` : `Menos açúcar: ${String(A.sugar0).replace('.', ',')} g contra ${String(B.sugar0).replace('.', ',')} g`);
  if (A.nutri && B && B.nutri && A.ng < B.ng) rs.push(`Nutri-Score ${A.nutri.toUpperCase()} contra ${B.nutri.toUpperCase()}`);
  if (!isNaN(A.ad) && B && !isNaN(B.ad) && A.ad < B.ad) rs.push(A.ad === 0 ? 'Sem aditivos' : `${A.ad} aditivos contra ${B.ad}`);
  if (!isNaN(A.ingr0) && B && !isNaN(B.ingr0) && A.ingr0 < B.ingr0) rs.push(`${A.ingr0} ingredientes contra ${B.ingr0}`);
  if (!rs.length) rs.push('Melhor no critério que você escolheu');
  $('reasons').innerHTML = rs.map(r => `<div class="reason"><span style="color:var(--green);font-weight:900">✓</span>${esc(r)}</div>`).join('');
  $('cmpverdict').textContent = 'Hmm… deixa eu pensar…'; SFX.vs(); SFX.drum(); restart($('vs'), 'go');
  setTimeout(() => { $('pc0').classList.add('win'); P.slice(1).forEach((_, i) => $('pc' + (i + 1)).classList.add('lose')); SFX.stamp(); SFX.ripen(); buzz([15, 30, 15]); burst($('pc0'), 16) }, 1000);
  document.querySelectorAll('.reason').forEach((r, i) => setTimeout(() => { r.classList.add('in'); SFX.plink() }, 1450 + i * 260));
  const monthly = bySize && B ? (B.unit - A.unit) * A.sz / 100 : 0;
  setTimeout(() => $('cmpverdict').textContent = `${PRIO[CMP.prio][1]}: ${A.name} é a melhor escolha.` + (monthly > .5 ? ` Levando este todo mês, você economiza uns ${money(monthly)}.` : ''), 2300);
  CMP.winner = A; const mk = monthKey(); D.cmpMonth = D.cmpMonth || {}; if (!CMP.counted) { CMP.counted = true; D.cmpMonth[mk] = (D.cmpMonth[mk] || 0) + 1; save() }
}
$('cmpgo').onclick = () => { if (!isPremium()) { paywall('comparar'); return } go('cmp2') }; $('cmpback1').onclick = () => { closeScanner(); go('cmp1') };
$('cmpback2').onclick = () => go('cmp2'); $('cmpprio2').onclick = () => go('cmp1');
$('addprod').onclick = () => { CMP.prods.push(blankProd()); renderCmp2(); SFX.plink() };
$('cmprun').onclick = () => { if (scoreCmp().length < 2) { toast('Fotografe 2 produtos e confira o preço de cada um.'); SFX.tuck(); return } go('cmp3') };
$('take').onclick = () => {
  const w = CMP.winner, l = ensureList(); if (!w) return;
  const ex = CMP.from && l.items.find(i => i.id === CMP.from);
  if (ex) { ex.name = w.name; ex.price = Math.round(w.pr * (ex.qty || 1) * 100) / 100 } else addItem(w.name, 1, guessAisle(w.name), w.pr);
  save(); SFX.add(); buzz(10); toast(`${esc(w.name)} na lista!`); go('lista');
};
/* ===== FECHAR COMPRA ===== */
function closePurchase() {
  const l = L(), sp = spentOf(l), on = l.items.filter(i => i.on);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/cesta.png" style="width:64px;height:64px" alt=""><div><div class="h" style="font-size:22px">Fechar compra</div><div style="font-weight:700;color:var(--mut);font-size:14px">${on.length} ${on.length === 1 ? 'item marcado' : 'itens marcados'}. Os que faltaram continuam na lista.</div></div></div>
   <div><div class="flab">Quanto você pagou? (R$)</div><input class="field h" id="paid" data-money inputmode="numeric" style="font-size:26px" value="${sp ? moneyMask(Math.round(sp * 100)) : ''}" placeholder="0,00"></div>
   <button class="btn3 green" id="c-y">Salvar e comemorar</button><button class="btn3 ghost" id="c-n">Ainda não</button>`);
  $('c-n').onclick = closeSheet;
  $('c-y').onclick = () => {
    const paid = num($('paid').value) || sp, now = Date.now();
    D.history.push({ id: uid(), date: now, month: monthKey(), list: l.name, total: paid, goal: l.goal, items: on.map(i => ({ name: i.name, qty: i.qty, price: i.price, aisle: i.aisle })) });
    on.forEach(i => { const k = norm(i.name), prev = D.lastBought[k]; D.lastBought[k] = { name: i.name, t: now, aisle: i.aisle, qty: i.qty, unit: i.unit, price: i.price, count: (prev?.count || 0) + 1 } });
    l.items = l.items.filter(i => !i.on); l.alerts = {};
    const back = l.items.filter(i => i.later); back.forEach(i => delete i.later); backMsg = back.length ? `Voltaram para a lista: ${back.map(i => esc(i.name.toLowerCase())).join(', ')}.` : '';
    const moved = toHome(on);
    D.coins += 30; save(); closeSheet(); go('fim', { paid, moved, goal: l.goal, n: on.length, list: l.name, lid: l.id, hid: D.history[D.history.length - 1].id, people: peopleOf(l) });
  };
}
function countTo(el, to, fmt, dur) { const st = performance.now(); let last = -1; const step = t => { const p = Math.min(1, (t - st) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = fmt(v); if (v !== last) { if (v % 2 === 0) SFX.tick(); last = v } if (p < 1) requestAnimationFrame(step) }; requestAnimationFrame(step) }
const GROC = [
  '<svg viewBox="0 0 40 40"><rect x="10" y="6" width="20" height="30" rx="3" fill="#fff" stroke="#3B2A20" stroke-width="3"/><path d="M10 14 L20 6 L30 14" fill="#61C4DB" stroke="#3B2A20" stroke-width="3" stroke-linejoin="round"/><rect x="13" y="19" width="14" height="9" rx="2" fill="#61C4DB"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M5 26 C5 12 35 12 35 26 Z" fill="#E7A65A" stroke="#3B2A20" stroke-width="3" stroke-linejoin="round"/><rect x="5" y="24" width="30" height="9" rx="3" fill="#D58C3E" stroke="#3B2A20" stroke-width="3"/><path d="M13 17 l3 4 M20 15 l3 4 M27 17 l2 4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M6 12 C10 32 30 36 36 24 C28 28 16 24 12 10 Z" fill="#FFD84D" stroke="#3B2A20" stroke-width="3" stroke-linejoin="round"/><path d="M6 12 l-1 -4" stroke="#3B2A20" stroke-width="3" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 40 40"><rect x="14" y="4" width="12" height="7" rx="2" fill="#3E9B6A" stroke="#3B2A20" stroke-width="3"/><path d="M14 11 h12 l4 8 v16 a2 2 0 0 1 -2 2 h-16 a2 2 0 0 1 -2 -2 v-16 z" fill="#8FD0A6" stroke="#3B2A20" stroke-width="3" stroke-linejoin="round"/><rect x="12" y="21" width="16" height="8" fill="#fff"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M20 36 L10 12 H30 Z" fill="#FA855A" stroke="#3B2A20" stroke-width="3" stroke-linejoin="round"/><path d="M20 12 C16 4 12 4 12 4 M20 12 C20 4 20 2 20 2 M20 12 C24 4 28 4 28 4" stroke="#3E9B6A" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>',
  '<svg viewBox="0 0 40 40"><path d="M4 30 L34 14 L36 30 Z" fill="#FFDE97" stroke="#3B2A20" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="25" r="2.5" fill="#E0A93A"/><circle cx="30" cy="22" r="2" fill="#E0A93A"/></svg>',
  '<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="13" fill="#7DBB6C" stroke="#3B2A20" stroke-width="3"/><path d="M12 20 q8 -6 16 0 M13 26 q7 -5 14 0" stroke="#4E8A47" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>'
];
let lastFim = null;
// pedido de avaliação: janela nativa da Google Play, num momento bom (depois de concluir a 3ª compra), no máximo a cada 90 dias. Sem prêmio e sem perguntar antes se gostou (regras da Play).
function maybeAskReview() {
  try {
    const P = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins.InAppReview; if (!P) return;
    if ((D.history || []).length < 3 || Date.now() - (D.reviewAt || 0) < 90 * DAY) return;
    D.reviewAt = Date.now(); save(); setTimeout(() => P.requestReview().catch(() => { }), 900);
  } catch (e) { }
}
function rateApp() { SFX.tap(); if (NATIVE_APP) { location.href = 'market://details?id=app.tomatinho.lista'; return } window.open('https://play.google.com/store/apps/details?id=app.tomatinho.lista', '_blank') } // no Android abre o app da Play Store
function finale(r) {
  lastFim = r; $('again').textContent = I18N.t(r && r.moved ? 'Concluir' : 'Voltar para o início');
  const goal = +r.goal > 0, ok = !goal || r.paid <= r.goal;
  $('fimmsg').innerHTML = !goal ? `Você gastou ${money(r.paid)} nesta compra.` : ok ? `Você ficou ${money(r.goal - r.paid)} abaixo da meta.${streak() ? `<br>Sequência: ${streak()} ${streak() === 1 ? 'mês' : 'meses'} na meta.` : ''}` : `Passou ${money(r.paid - r.goal)} da meta.<br>Mês que vem a gente acerta!`;
  $('t2l').textContent = !goal ? 'GASTO' : ok ? 'ECONOMIA' : 'ACIMA';
  document.querySelectorAll('#s-fim .reveal,.tile').forEach(e => e.classList.remove('in'));
  const box = $('cartitems'), tom = $('fimimg'), cart = $('cart');
  box.innerHTML = ''; tom.classList.remove('on'); cart.classList.remove('roll');
  // lugares dentro do carrinho (2 camadas: fundo e topo do monte)
  const spots = [[58, 58], [88, 56], [118, 58], [146, 56], [72, 32], [104, 28], [134, 32], [92, 8], [120, 6]];
  const N = 0; cart.style.display = 'none'; $('stage').classList.add('solo');
  const pieces = ['MINI', 0, 1, 'MINI', 2, 3, 4, 5, 6];
  for (let k = 0; k < N; k++) setTimeout(() => {
    const it = document.createElement('div'); it.className = 'citem';
    const pc = pieces[k]; it.innerHTML = pc === 'MINI' ? MINI.replace('width="26" height="26"', 'width="40" height="40"') : GROC[pc];
    const [x, y] = spots[k]; it.style.left = x * 206 / 200 - 20 + 'px'; it.style.top = y * 156 / 150 - 4 + 'px';
    box.appendChild(it);
    const rot = (Math.random() * 40 - 20) | 0;
    it.animate([{ transform: `translateY(-230px) rotate(${rot * 6}deg)`, opacity: 1 }, { transform: `translateY(6px) rotate(${rot}deg) scale(1.1,.9)`, opacity: 1, offset: .8 }, { transform: `translateY(0) rotate(${rot}deg)`, opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.45,0,.9,.6)', fill: 'forwards' })
      .onfinish = () => { SFX.pop(k); buzz(8); restart(cart, 'gulp') };
  }, 150 + k * 190);
  const base = 150 + N * 190 + 500;
  setTimeout(() => { cart.classList.remove('gulp'); restart(cart, 'roll'); tom.classList.add('on'); SFX.fanfare(); buzz([30, 60, 30, 60, 80]); setTimeout(() => burst(tom, ok ? 44 : 14), 300) }, base - 300);
  setTimeout(() => $('fimt').classList.add('in'), base); setTimeout(() => $('fimmsg').classList.add('in'), base + 150);
  document.querySelectorAll('.tile').forEach((t, i) => setTimeout(() => { t.classList.add('in'); SFX.plink() }, base + 400 + i * 220));
  setTimeout(() => countTo($('t1'), 30, v => '+' + v, 900), base + 600);
  setTimeout(() => countTo($('t2'), Math.round(goal ? Math.abs(r.goal - r.paid) : r.paid), v => 'R$ ' + v, 800), base + 820);
  setTimeout(() => countTo($('t3'), r.n, v => String(v), 600), base + 1040);
  setTimeout(() => $('fimbtn').classList.add('in'), base + 1500);
  renderSplit(r); setTimeout(() => $('split').classList.add('in'), base + 1300);
}
/* ===== EM CASA (validade) ===== */
const PLACES = { geladeira: 'Geladeira', congelador: 'Congelador', armario: 'Armário', fruteira: 'Fruteira' };
const SHELF = [ // [regra, lugar, dias] — estimativa conservadora; a pessoa ajusta depois
  [/leite condensado|creme de leite em caixa|leite em p[oó]/, 'armario', 180],
  [/frango|carne|bife|patinho|alcatra|picanha|cox[aã]o|maminha|lingui[cç]a|peixe|salm[aã]o|til[aá]pia|porco|lombo|costela|hamb[uú]rguer|alm[oô]ndega|mo[ií]da|fil[eé]|cora[cç][aã]o|bacon/, 'congelador', 90],
  [/presunto|mortadela|salame|peito de peru|apresuntado/, 'geladeira', 5],
  [/iogurte|coalhada|kefir/, 'geladeira', 10], [/leite/, 'geladeira', 7],
  [/queijo|mu[cç]arela|mussarela|requeij[aã]o|ricota|cottage/, 'geladeira', 15], [/manteiga|margarina/, 'geladeira', 60],
  [/ovo/, 'geladeira', 21], [/creme de leite|nata|chantilly/, 'geladeira', 10],
  [/p[aã]o|bisnaguinha|bolo|torrada fresca/, 'armario', 5],
  [/alface|r[uú]cula|couve|espinafre|agri[aã]o|cheiro|salsinha|coentro|cebolinha|hortel[aã]|manjeric[aã]o/, 'geladeira', 4],
  [/morango|uva|framboesa|amora|mirtilo/, 'geladeira', 4], [/banana/, 'fruteira', 4],
  [/batata|cebola|alho|ab[oó]bora|mandioca|inhame/, 'armario', 20],
  [/cenoura|abobrinha|pepino|piment[aã]o|br[oó]colis|couve-flor|vagem|berinjela|beterraba|chuchu/, 'geladeira', 7],
  [/tomate/, 'fruteira', 5], [/abacate|mam[aã]o|manga|ma[cç][aã]|p[eê]ra|laranja|lim[aã]o|abacaxi|melancia|mel[aã]o|kiwi|tangerina|mexerica|maracuj[aá]/, 'fruteira', 7],
];
const AISLE_SHELF = { 'Hortifrúti': ['fruteira', 5], 'Laticínios': ['geladeira', 10], 'Carnes': ['congelador', 90], 'Padaria': ['armario', 5], 'Congelados': ['congelador', 90] };
const dayStart = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() };
function estimateShelf(i) {
  const n = (i.name || '').toLowerCase();
  for (const [re, place, days] of SHELF) if (re.test(n)) return { place, days };
  const a = AISLE_SHELF[i.aisle]; return a ? { place: a[0], days: a[1] } : null;
}
function toHome(items) {
  D.home = D.home || []; let moved = 0; const now = Date.now();
  items.forEach(i => {
    const e = estimateShelf(i); if (!e) return;
    D.home.push({ id: uid(), name: i.name, aisle: i.aisle, place: e.place, exp: dayStart(now) + e.days * DAY, est: true, added: now });
    moved++;
  });
  if (moved) Notif.sync();
  return moved;
}
const daysLeft = h => Math.round((dayStart(h.exp) - dayStart(Date.now())) / DAY);
function dueLabel(h) {
  const d = daysLeft(h), ap = h.est ? '≈ ' : '';
  if (d < 0) return ['Venceu', 'bad']; if (d === 0) return ['Hoje', 'bad']; if (d === 1) return [ap + 'Amanhã', 'bad'];
  if (d <= 3) return [`${ap}${h.est ? d + ' dias' : 'Em ' + d + ' dias'}`, 'warn'];
  if (d >= 60) return [`${ap}${Math.round(d / 30)} meses`, h.place === 'congelador' ? 'ice' : 'ok'];
  return [`${ap}${d} dias`, h.place === 'congelador' ? 'ice' : 'ok'];
}
const fmtDay = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const isoDay = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
const fromIso = s => { const [y, m, d] = (s || '').split('-').map(Number); return y ? new Date(y, m - 1, d).getTime() : 0 };
let casaFilter = 'todos';
function renderCasa() {
  const all = (D.home || []).slice().sort((x, y) => x.exp - y.exp), list = all.filter(h => casaFilter === 'todos' || h.place === casaFilter || (casaFilter === 'armario' && h.place === 'fruteira'));
  const camBtn = '';
  let fab = $('ca-fab'); if (!fab) { fab = document.createElement('button'); fab.id = 'ca-fab'; fab.className = 'fab'; fab.setAttribute('aria-label', 'Fotografar validade'); fab.innerHTML = svgI('camera').replace('<svg', '<svg width="26" height="26" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"'); $('s-casa').appendChild(fab) } fab.onclick = validityPhoto;
  let h = `<div class="help" style="margin:-4px 4px 14px">O que vence primeiro aparece no topo.</div>${camBtn}`;
  if (!all.length) {
    h += `<div style="text-align:center;padding:18px 8px 0"><img src="img/m/geladeira.png" alt="" style="width:190px;height:190px"><div class="h1" style="font-size:20px;margin-top:6px">Nada por aqui ainda</div><div class="help" style="margin-top:6px">Quando você fechar uma compra, guardo aqui o que pode estragar e te aviso antes de vencer.</div></div><button class="btn3 white" id="ca-add" style="margin-top:16px">Anotar item à mão</button>`;
    $('cbody').innerHTML = h; $('ca-add').onclick = () => homeItemSheet(null); return;
  }
  h += `<div class="chips" style="margin:14px 0 4px;flex-wrap:nowrap;overflow-x:auto">${[['todos', 'Todos'], ['geladeira', 'Geladeira'], ['congelador', 'Congelador'], ['armario', 'Armário']].map(([k, t]) => `<button class="chip ${casaFilter === k ? 'on' : ''}" data-cf="${k}">${t}</button>`).join('')}</div>`;
  const row = x => { const [lab, kind] = dueLabel(x); return `<button class="row" data-hi="${x.id}"><div class="tx"><div class="t1">${esc(x.name)}</div><div class="t2">${PLACES[x.place] || ''} · ${x.est ? 'data estimada' : 'vence ' + fmtDay(x.exp)}</div></div><span class="due ${kind}">${esc(lab)}</span></button>` };
  const soon = list.filter(x => daysLeft(x) <= 3), ok = list.filter(x => daysLeft(x) > 3);
  if (soon.length) h += `<div class="sech">Vence logo</div><div class="card list">${soon.map(row).join('')}</div>`;
  if (ok.length) h += `<div class="sech">Tudo certo</div><div class="card list">${ok.map(row).join('')}</div>`;
  if (!list.length) h += `<div class="help" style="margin:18px 4px">Nada guardado aqui.</div>`;
  h += `<button class="btn3 white" id="ca-add" style="margin-top:16px">Anotar item à mão</button><div class="help" style="font-size:13px;margin:12px 4px 0">Toque num item para anotar a data, marcar “Usei” ou “Estragou”.</div>`;
  $('cbody').innerHTML = h;
  $('ca-add').onclick = () => homeItemSheet(null);
  document.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { casaFilter = b.dataset.cf; SFX.tap(); renderCasa() });
  document.querySelectorAll('[data-hi]').forEach(b => b.onclick = () => homeItemSheet(D.home.find(x => x.id === b.dataset.hi)));
}
function placeSeg(cur) { return `<div class="seg" id="hm-pl">${['geladeira', 'congelador', 'armario'].map(k => `<button type="button" data-pl="${k}" class="${cur === k || (k === 'armario' && cur === 'fruteira') ? 'on' : ''}" style="flex:1">${PLACES[k]}</button>`).join('')}</div>` }
function wirePlace(o) { document.querySelectorAll('#hm-pl [data-pl]').forEach(b => b.onclick = () => { o.place = b.dataset.pl; document.querySelectorAll('#hm-pl [data-pl]').forEach(x => x.classList.toggle('on', x === b)); SFX.tap() }) }
// confirmar/editar um item (da foto, à mão ou tocando num item)
function homeItemSheet(item, read) {
  const isNew = !item, o = { place: item ? item.place : (read && read.place) || 'geladeira' };
  const date = read && read.date ? read.date : item ? isoDay(item.exp) : isoDay(Date.now() + 7 * DAY);
  const name = item ? item.name : (read && read.name) || '';
  const sug = [...new Set((D.home || []).map(x => x.name).concat(Object.values(D.lastBought || {}).map(x => x.name)))].slice(0, 40);
  const title = read ? 'Validade' : isNew ? 'Anotar validade' : esc(item.name);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/pesquisando.png" alt="" style="width:56px;height:56px;flex:none"><div><div class="h" style="font-size:22px">${title}</div><div style="font-weight:700;color:var(--mut);font-size:14px">${read ? 'Li a data na foto. Confira e ajuste se precisar.' : item && item.est ? 'A data é uma estimativa. Ajuste se souber a certa.' : 'Eu te aviso antes de vencer.'}</div></div></div>
   <div><div class="flab">Vence em</div><input class="field" id="hm-d" type="date" value="${date}"><div id="hm-left" style="font-weight:800;font-size:13px;margin:6px 6px 0;color:var(--okd)"></div></div>
   <div><div class="flab">Qual produto é?</div><input class="field" id="hm-n" list="hm-sug" autocomplete="off" placeholder="Ex.: Iogurte natural" value="${esc(name)}"><datalist id="hm-sug">${sug.map(s => `<option value="${esc(s)}">`).join('')}</datalist></div>
   <div><div class="flab">Onde vai guardar?</div>${placeSeg(o.place)}</div>
   <button class="btn3" id="hm-ok">Salvar</button>
   ${item ? `<div style="display:flex;gap:10px"><button class="btn3 white" id="hm-used" style="flex:1">Usei</button><button class="btn3 white" id="hm-bad" style="flex:1">Estragou</button></div>` : read ? `<button class="btn3 ghost" id="hm-again" style="color:var(--red)">Fotografar outro item</button>` : `<button class="btn3 ghost" id="hm-x">Cancelar</button>`}`);
  wirePlace(o);
  const left = () => { const t = fromIso($('hm-d').value); if (!t) { $('hm-left').textContent = ''; return } const d = Math.round((t - dayStart(Date.now())) / DAY); $('hm-left').textContent = d < 0 ? 'Já venceu' : d === 0 ? 'Vence hoje' : d === 1 ? 'Vence amanhã' : `Daqui a ${d} dias`; $('hm-left').style.color = d <= 1 ? 'var(--red)' : 'var(--okd)' };
  $('hm-d').oninput = left; left();
  if (!name) setTimeout(() => $('hm-n').focus(), 250);
  const save1 = () => {
    const n = $('hm-n').value.trim(), t = fromIso($('hm-d').value);
    if (!n) { restart($('hm-n'), 'shake'); toast('Escreva qual produto é.'); return false }
    if (!t) { restart($('hm-d'), 'shake'); return false }
    D.home = D.home || [];
    let x = item || D.home.find(h => norm(h.name) === norm(n) && h.est);
    if (!x) { x = { id: uid(), name: n, added: Date.now() }; D.home.push(x) }
    Object.assign(x, { name: n, exp: t, est: false, place: o.place }); save(); Notif.sync(); SFX.add(); return true;
  };
  $('hm-ok').onclick = () => { if (save1()) { closeSheet(); if (cur === 'casa') renderCasa(); else go('casa'); toast('Validade anotada. Eu te aviso antes de vencer.') } };
  const done = st => { D.homeLog = (D.homeLog || []).concat([{ name: item.name, st, t: Date.now() }]).slice(-300); D.home = D.home.filter(h => h.id !== item.id); save(); Notif.sync(); closeSheet(); renderCasa(); if (st === 'usei') { SFX.fanfare(); toast('Boa! Nada desperdiçado. 🍅') } else toast('Tudo bem, na próxima eu aviso antes.') };
  if ($('hm-used')) { $('hm-used').onclick = () => done('usei'); $('hm-bad').onclick = () => done('estragou') }
  if ($('hm-again')) $('hm-again').onclick = () => { if (save1()) validityPhoto() };
  if ($('hm-x')) $('hm-x').onclick = closeSheet;
}
function validityPhoto() {
  if (!iaReady()) return;
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/pesquisando.png" alt="" style="width:64px;height:64px;flex:none"><div class="h1" style="font-size:22px">Fotografe a validade</div></div>
    <div class="help">Mostre bem de perto a data impressa na embalagem, com boa luz.</div>
    <label class="btn3" for="vd-in" style="cursor:pointer">${svgI('camera').replace('<svg', '<svg width="22" height="22" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"')} Tirar foto</label>
    <input type="file" id="vd-in" accept="image/*" capture="environment" class="sr">
    <label class="btn3 white" for="vd-gal" style="cursor:pointer">Escolher da galeria</label><input type="file" id="vd-gal" accept="image/*" class="sr">
    <button class="btn3 ghost" id="vd-hand">Prefiro anotar à mão</button>`);
  $('vd-hand').onclick = () => homeItemSheet(null);
  const run = async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    openSheet(`<div class="grab"></div><div class="scanwait" style="padding:18px 4px"><img src="img/m/pesquisando.png" class="wob" alt=""><div><div style="font-weight:900;font-size:18px;color:var(--ink)">Lendo a validade…</div><div style="font-size:14px">Leva só alguns segundos.</div></div></div>`);
    try {
      const out = await callIA(await shrinkImage(f, 1200), 'validade');
      if (out._status === 401) { if (!window.Cloud.signedIn()) { closeSheet(); window.Cloud.login(); return } return photoErr('Não consegui conectar agora. Confira a internet e tente de novo.') }
      if (out._status === 429) return photoErr(`Você já usou as ${out.limite || ''} leituras de foto deste mês. Dá para anotar à mão.`);
      if (out._status !== 200) return photoErr('Não consegui ler agora. Tente de novo em instantes.');
      if (!out.legivel) return photoErr('Não achei a data nessa foto. Tente mais de perto, com boa luz, ou anote à mão.');
      const m = out.produto && (D.home || []).find(h => norm(h.name).includes(norm(out.produto).split(' ')[0]));
      homeItemSheet(null, { date: out.validade, name: m ? m.name : out.produto || '', place: m ? m.place : null });
    } catch (x) { photoErr('Não consegui enviar a foto. Confira a internet e tente de novo.') }
  };
  $('vd-in').onchange = run; $('vd-gal').onchange = run;
}
// tela depois de fechar a compra
function renderGuardei(n) {
  const first = !D.homeIntro;
  $('gbody').innerHTML = `<img src="img/m/geladeira.png" alt="" class="g-art"><div class="h1" style="font-size:26px;text-align:center;line-height:1.15">Suas compras já<br>estão em casa!</div>
   <div class="help" style="text-align:center;margin:10px 8px 0">Guardei ${n === 1 ? 'o item que pode estragar' : `os ${n} itens que podem estragar`} em Em casa, com uma validade aproximada. Carnes no congelador duram bem mais.</div>
   <div class="g-tip ${first ? 'yel' : 'blu'}">${first ? `<svg viewBox="0 0 24 24" width="26" height="26" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15z"/><path d="M10 21h4"/></svg><span>Eu te aviso antes de vencer, para você usar tudo e nada estragar. É só ativar as notificações.</span>` : `${svgI('camera').replace('<svg', '<svg width="26" height="26" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none"')}<span>Quer lembretes certeiros? Em Em casa, tire uma foto da validade ou anote a data de cada produto.</span>`}</div>`;
  $('g-go').textContent = I18N.t(first ? 'Ativar notificações' : 'Ir para Em casa'); $('g-no').textContent = I18N.t(first ? 'Agora não' : 'Depois');
  $('g-go').onclick = async () => { SFX.tap(); if (first) { D.homeIntro = 1; save(); const ok = await Notif.enable(); toast(ok ? 'Pronto! Eu te aviso antes de vencer.' : Notif.native() ? 'Sem permissão. Dá para ativar depois nas configurações do celular.' : 'Os lembretes chegam no app do Tomatinho da Play Store.', 3800) } go('casa') };
  $('g-no').onclick = () => { D.homeIntro = 1; save(); go('inicio'); if (backMsg) { setTimeout(() => toast(backMsg, 4000), 500); backMsg = '' } };
}
// lembretes no celular (app da Play Store)
const Notif = {
  plugin() { try { return window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins.LocalNotifications } catch (e) { return null } },
  native() { return !!this.plugin() },
  async enable() { const p = this.plugin(); if (!p) return false; try { const r = await p.requestPermissions(); D.notifOn = r.display === 'granted'; save(); if (D.notifOn) await this.sync(); return D.notifOn } catch (e) { return false } },
  async sync() {
    const p = this.plugin(); if (!p || !D.notifOn) return;
    try {
      const pend = await p.getPending(); if (pend.notifications.length) await p.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
      const byDay = {}, now = Date.now();
      (D.home || []).forEach(h => [[1, 'amanhã'], [0, 'hoje']].forEach(([before, word]) => {
        const at = dayStart(h.exp) - before * DAY + 9 * 36e5; if (at <= now) return;
        (byDay[at] = byDay[at] || { word, items: [] }).items.push(h.name.toLowerCase());
      }));
      const list = Object.keys(byDay).map(Number).sort((a, b) => a - b).slice(0, 48).map(at => {
        const g = byDay[at], it = g.items, one = it.length === 1;
        return { id: Number(isoDay(at).replace(/-/g, '')) * 10 + (g.word === 'hoje' ? 1 : 0), title: one ? `${it[0][0].toUpperCase() + it[0].slice(1)} vence ${g.word}` : `${it.length} itens vencem ${g.word}`, body: one ? 'Que tal usar hoje? 🍅' : `${it.slice(0, 3).join(', ')}${it.length > 3 ? '…' : ''}. Que tal usar hoje? 🍅`, schedule: { at: new Date(at), allowWhileIdle: true }, extra: { go: 'casa' } };
      });
      if (list.length) await p.schedule({ notifications: list });
    } catch (e) { }
  },
};
try { const p = Notif.plugin(); if (p) p.addListener('localNotificationActionPerformed', () => { if (isOnb()) go('casa') }) } catch (e) { }

/* ===== DIVIDIR A CONTA ===== */
let SPL = null;
function renderSplit(r) {
  const me = (D.settings.name || 'Você').trim().split(/\s+/)[0];
  if (!SPL || SPL.hid !== r.hid) {
    const others = (r.people || []).map(n => (n || '').trim().split(/\s+/)[0]).filter(n => n && n.toLowerCase() !== me.toLowerCase());
    const prev = D.settings.splitWith || [];
    const ppl = [me, ...(others.length ? others : prev)].filter((n, i, a) => a.findIndex(x => x.toLowerCase() === n.toLowerCase()) === i);
    SPL = { hid: r.hid, total: Math.round((+r.paid || 0) * 100) / 100, list: r.list, on: D.settings.split !== false && ppl.length > 1, ppl: ppl.map(n => ({ n, sel: true, v: 0 })), mode: 'igual' };
  }
  drawSplit();
}
function splitShares() {
  const sel = SPL.ppl.filter(p => p.sel); if (!sel.length) return [];
  if (SPL.mode === 'igual') { const c = Math.floor(SPL.total * 100 / sel.length) / 100, last = Math.round((SPL.total - c * (sel.length - 1)) * 100) / 100; return sel.map((p, i) => ({ n: p.n, v: i === sel.length - 1 ? last : c })) }
  return sel.map(p => ({ n: p.n, v: +p.v || 0 }));
}
function drawSplit() {
  const box = $('split'); if (!box || !SPL) return;
  const sh = splitShares(), sum = Math.round(sh.reduce((a, s) => a + s.v, 0) * 100) / 100, diff = Math.round((SPL.total - sum) * 100) / 100;
  const sw = `<button class="sw${SPL.on ? ' on' : ''}" id="sp-on" role="switch" aria-checked="${SPL.on}" aria-label="Dividir a conta" style="border:none;cursor:pointer"></button>`;
  let h = `<div class="card" style="padding:16px 18px;text-align:left"><div style="display:flex;align-items:center;gap:12px"><div style="flex:1"><div style="font-weight:800;font-size:17px">Dividir a conta</div><div style="font-weight:700;font-size:13px;color:var(--mut)">Mostra quanto cada um paga</div></div>${sw}</div>`;
  if (SPL.on) {
    h += `<div class="flab" style="margin-top:14px">Quem divide</div><div style="display:flex;flex-wrap:wrap;gap:8px">${SPL.ppl.map((p, i) => `<button class="chip${p.sel ? ' on' : ''}" data-sp="${i}" aria-pressed="${p.sel}" style="height:42px;padding:0 14px 0 6px;gap:8px"><span class="av" style="width:30px;height:30px;font-size:13px;background:${AVC[i % AVC.length]}">${esc(p.n[0].toUpperCase())}</span>${esc(p.n)}${p.sel ? ' <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</button>`).join('')}<button class="chip" id="sp-add" style="height:42px">+ Pessoa</button></div>
      <div class="seg" style="margin-top:12px"><button class="${SPL.mode === 'igual' ? 'on' : ''}" data-md="igual">${sh.length === 2 ? 'Metade cada' : 'Partes iguais'}</button><button class="${SPL.mode === 'valor' ? 'on' : ''}" data-md="valor">Valores diferentes</button></div>`;
    if (SPL.mode === 'igual') {
      const v = sh.length ? sh[0].v : 0;
      h += `<div style="display:flex;align-items:flex-end;gap:10px;margin-top:14px"><div style="flex:1"><div class="flab" style="margin:0">Cada um paga</div><div style="font-weight:900;font-size:26px">${money(v)}</div></div></div>`;
    } else {
      h += `<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">${SPL.ppl.map((p, i) => p.sel ? `<label style="display:flex;align-items:center;gap:10px;font-weight:800"><span style="flex:1">${esc(p.n)}</span><input class="field" data-money data-vl="${i}" inputmode="numeric" placeholder="R$ 0,00" value="${p.v ? moneyMask(Math.round(p.v * 100)) : ''}" style="width:130px;height:44px;text-align:right"></label>` : '').join('')}</div>
        <div style="font-weight:700;font-size:13px;margin-top:8px;color:${Math.abs(diff) < .01 ? 'var(--okd)' : 'var(--red)'}">${Math.abs(diff) < .01 ? 'Fecha certinho com o total' : diff > 0 ? `Faltam ${money(diff)} para fechar o total` : `Passou ${money(-diff)} do total`}</div>`;
    }
    const others = sh.filter(s => s.n.toLowerCase() !== SPL.ppl[0].n.toLowerCase());
  }
  box.innerHTML = `<div style="font-weight:800;font-size:13px;color:var(--mut);margin:16px 4px 8px;text-align:left">Total da compra · ${money(SPL.total)}</div>` + h + `</div>`;
  $('sp-on').onclick = () => { SPL.on = !SPL.on; D.settings.split = SPL.on; if (SPL.on && SPL.ppl.length < 2) { drawSplit(); addSplitPerson(); return } save(); SFX.tap(); drawSplit() };
  if (!SPL.on) return keepSplit();
  box.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { const p = SPL.ppl[+b.dataset.sp]; p.sel = !p.sel; SFX.tap(); drawSplit() });
  box.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { SPL.mode = b.dataset.md; if (SPL.mode === 'valor') { const sh = splitShares(); SPL.ppl.forEach(p => { if (!p.v) p.v = 0 }); if (!SPL.ppl.some(p => p.v)) { const c = Math.floor(SPL.total * 100 / Math.max(1, sh.length)) / 100; SPL.ppl.filter(p => p.sel).forEach(p => p.v = c) } } SFX.tap(); drawSplit() });
  box.querySelectorAll('[data-vl]').forEach(inp => inp.onchange = () => { SPL.ppl[+inp.dataset.vl].v = num(inp.value) || 0; drawSplit() });
  box.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => { const s = splitShares().find(x => x.n === b.dataset.wa); const t = `🍅 Compra "${SPL.list}" no Tomatinho: total ${money(SPL.total)}. Sua parte: ${money(s.v)}.`; SFX.whoosh(); window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank') });
  $('sp-add').onclick = addSplitPerson;
  keepSplit();
}
function addSplitPerson() {
  openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">Quem divide com você?</div><input class="field" id="spn" placeholder="Nome" autocomplete="off"><button class="btn3" id="spn-ok">Adicionar</button><button class="btn3 ghost" id="spn-x">Cancelar</button>`);
  setTimeout(() => $('spn').focus(), 200); $('spn-x').onclick = closeSheet;
  $('spn-ok').onclick = () => { const n = $('spn').value.trim().split(/\s+/)[0]; if (!n) { restart($('spn'), 'shake'); return } if (!SPL.ppl.some(p => p.n.toLowerCase() === n.toLowerCase())) SPL.ppl.push({ n, sel: true, v: 0 }); SPL.on = true; D.settings.split = true; closeSheet(); SFX.add(); drawSplit() };
}
function keepSplit() { // guarda no histórico e lembra com quem você costuma dividir
  const h = D.history.find(x => x.id === SPL.hid); if (!h) return;
  if (SPL.on) { h.split = splitShares(); D.settings.splitWith = SPL.ppl.slice(1).map(p => p.n) } else delete h.split;
  save();
}
/* ===== TOQUE LONGO ===== */
function longPress(el, fn) {
  let t = null, sx = 0, sy = 0;
  const cancel = () => { clearTimeout(t); t = null };
  el.addEventListener('pointerdown', e => { if (e.target.closest('.chk,.more,button')) return; sx = e.clientX; sy = e.clientY; cancel(); t = setTimeout(() => { el._lp = true; buzz(25); SFX.plink(); restart(el, 'squish'); fn() }, 480) });
  el.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel() });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, cancel));
  el.addEventListener('contextmenu', e => e.preventDefault());
}

/* ===== PESSOAS / CONVIDAR ===== */
const AVC = ['#CA3537', '#2D7F93', '#3E9B6A', '#E0A93A', '#8A5BC4'];
const avatars = names => `<span class="avs">${names.slice(0, 3).map((n, i) => `<span class="av" style="background:${AVC[i % AVC.length]}">${esc((n || '?').trim()[0] || '?').toUpperCase()}</span>`).join('')}</span>`;
function peopleOf(l) { return l.cloud && window.Cloud && window.Cloud.people ? window.Cloud.people(l) : [] }
function renderPeople() {
  const l = L(), p = peopleOf(l), el = $('people');
  el.innerHTML = p.length > 1 ? `<button class="people" id="pplbtn" aria-label="Pessoas na lista: ${esc(p.join(', '))}. Convidar">${avatars(p)}<span>+</span></button>`
    : `<button class="people none" id="pplbtn"><span aria-hidden="true">👥</span> Convidar</button>`;
  $('pplbtn').onclick = p.length > 1 ? () => { SFX.tap(); go('membros') } : invite;
}
function invite() {
  SFX.tap(); ensureList();
  if (window.Cloud && window.Cloud.invite) return window.Cloud.invite();
  if (window.TOMATINHO_CONFIG && TOMATINHO_CONFIG.supabaseUrl) toast('Conectando… tente de novo em alguns segundos.');
  else toast('A lista compartilhada não está ligada neste app.');
}
function listMenu(id) {
  const l = D.lists.find(x => x.id === id);
  openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">${esc(l.name)}</div>
   <div class="card" style="overflow:hidden"><button class="row" id="lm-open">Abrir lista</button><button class="row" id="lm-inv">Convidar alguém</button><button class="row" id="lm-ren">Renomear</button>${D.lists.length > 1 ? '<button class="row" id="lm-del" style="color:#B3261E">Apagar lista</button>' : ''}</div>
   <button class="btn3 ghost" id="lm-x">Cancelar</button>`);
  $('lm-x').onclick = closeSheet;
  $('lm-open').onclick = () => { D.active = id; save(); closeSheet(); go('lista') };
  $('lm-inv').onclick = () => { D.active = id; save(); closeSheet(); go('membros'); setTimeout(invite, 350) };
  $('lm-ren').onclick = () => { const n = prompt(I18N.t('Novo nome da lista'), l.name); if (n && n.trim()) { l.name = n.trim(); save(); closeSheet(); renderListas() } };
  const d = $('lm-del'); if (d) d.onclick = () => { if (!confirm(I18N.lang === 'en' ? `Delete the list “${l.name}”? This can't be undone.` : I18N.lang === 'es' ? `¿Borrar la lista “${l.name}”? No se puede deshacer.` : `Apagar a lista “${l.name}”? Não dá para desfazer.`)) return; D.lists = D.lists.filter(x => x.id !== id); if (D.active === id) D.active = D.lists[0].id; save(); closeSheet(); SFX.crumple(); renderListas() };
}

/* ===== APARÊNCIA E IDIOMA ===== */
function setLang(g) {
  D.settings.lang = g; save(); I18N.set(g); SFX.plink();
  if (cur === 'oi') renderOi(); else if (cur === 'perfil') renderPerfil(); else if (cur === 'como') renderComo(); else rerender();
}
function applyTheme() {
  const t = D.settings.theme || 'light', dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.cb = D.settings.cb ? '1' : '0';
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = dark ? '#201D1B' : '#F1ECE5';
  try { const sb = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SystemBars; if (sb) sb.setStyle({ style: dark ? 'DARK' : 'LIGHT' }) } catch (e) { } // ícones da barra do celular na cor certa
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (D && (D.settings.theme || 'light') === 'auto') applyTheme() });
let backMsg = '';
$('again').onclick = () => { curAisle = null; maybeAskReview(); if (lastFim && lastFim.moved) { go('guardei', lastFim.moved); return } go('inicio'); if (backMsg) { setTimeout(() => toast(backMsg, 4000), 500); backMsg = '' } };

/* ===== SHEET / TOAST / CONFETE ===== */
let lastFocus = null;
function openSheet(html) { lastFocus = document.activeElement; $('sheet').innerHTML = html; $('sheetbg').classList.add('show'); $('sheet').classList.add('show'); SFX.whoosh(); const f = $('sheet').querySelector('button,input'); if (f && f.tagName === 'BUTTON') setTimeout(() => f.focus({ preventScroll: true }), 50) }
function closeSheet() { $('sheetbg').classList.remove('show'); $('sheet').classList.remove('show'); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }) }
$('sheetbg').onclick = () => { if (D.onboarded) closeSheet() };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('sheet').classList.contains('show') && D.onboarded) closeSheet() });
let tt; function toast(msg, ms = 2600) { const t = $('toast'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), ms) }
function burst(el, n, cols = ['#E0453A', '#58B26F', '#FFDE97', '#FA855A', '#61C4DB']) {
  if (!el || reduced()) return;
  const app = $('app').getBoundingClientRect(), r = el.getBoundingClientRect(), cx = r.left + r.width / 2 - app.left, cy = r.top + r.height / 2 - app.top;
  for (let k = 0; k < n; k++) {
    const c = document.createElement('div'); c.className = 'conf'; c.style.background = cols[k % cols.length]; if (k % 3 === 0) c.style.borderRadius = '50%'; $('app').appendChild(c);
    const ang = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 120, dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp - 70;
    c.animate([{ transform: `translate(${cx}px,${cy}px)`, opacity: 1 }, { transform: `translate(${cx + dx}px,${cy + dy + 170}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => c.remove()
  }
}
document.addEventListener('pointerdown', e => { if (helloPlayed && e.target.closest('.btn3,.circ,.chip')) SFX.tap() }, true);
$('search').onclick = () => { SFX.tap(); go('busca') };
$('scancel').onclick = () => { $('sq').blur(); go('lista') };
/* ===== NÃO TINHA NO MERCADO / PARA DEPOIS ===== */
function missingSheet(id) {
  const l = L(), t = l.items.find(i => i.id === id);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/pensando.png" style="width:64px;height:64px" alt=""><div><div class="h" style="font-size:22px">Não tinha ${esc(t.name.toLowerCase())}?</div><div style="font-weight:700;color:var(--mut);font-size:14px;line-height:1.4">Acontece! O que eu faço com ele?</div></div></div>
   <button class="btn3" id="ms-later" style="background:#2D7F93;box-shadow:0 5px 0 #1D5866">Lembrar na próxima compra</button>
   <button class="btn3 white" id="ms-del" style="color:#B3261E">Tirar da lista</button>
   <button class="btn3 ghost" id="ms-x">Cancelar</button>`);
  $('ms-x').onclick = closeSheet;
  $('ms-del').onclick = () => delConfirm(id);
  $('ms-later').onclick = () => {
    const a = t.aisle; t.later = true; t.on = false; save(); closeSheet(); SFX.tuck(); buzz(8);
    toast(`Guardei ${esc(t.name.toLowerCase())} para a próxima compra.<button class="undo" id="lt-undo">DESFAZER</button>`, 4000);
    setTimeout(() => { const u = $('lt-undo'); if (u) u.onclick = () => { delete t.later; save(); SFX.undo(); toast('Voltou para a lista!'); rerender() } }, 30);
    rerender(); const left = itemsOf(l, a); if (left.length && left.every(x => x.on)) setTimeout(() => aisleDone(a), 400);
  };
}
function renderLater() {
  const l = L(), lt = l.items.filter(i => i.later), slot = $('laterslot');
  if (!lt.length) { slot.innerHTML = ''; return }
  const names = lt.slice(0, 3).map(i => esc(i.name.toLowerCase())).join(', ') + (lt.length > 3 ? '…' : '');
  slot.innerHTML = `<div class="later" role="button" tabindex="0" id="laterbtn"><span aria-hidden="true" style="font-size:18px">⏰</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b>Para a próxima compra:</b> ${names}</span><span aria-hidden="true">›</span></div>`;
  $('laterbtn').onclick = laterSheet;
}
function laterSheet() {
  const l = L(), lt = l.items.filter(i => i.later);
  if (!lt.length) { closeSheet(); rerender(); return }
  openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">Para a próxima compra</div>
   <div style="font-weight:700;color:var(--mut);font-size:14px;margin-top:-6px">Não tinha no mercado. Eles voltam sozinhos para a lista quando você fechar esta compra.</div>
   <div class="card" style="overflow:hidden">${lt.map(t => `<div class="res" style="cursor:default"><div style="flex:1;min-width:0"><div class="nm">${esc(t.name)}</div><div class="q">${esc(t.aisle)}</div></div><button class="btn3 sm white" data-back="${t.id}" style="color:var(--ink);width:auto;padding:0 14px">Voltar agora</button><button class="ib" data-del="${t.id}" aria-label="Tirar ${esc(t.name)} da lista" style="color:#B3261E">✕</button></div>`).join('')}</div>
   <button class="btn3 white" id="lt-x" style="color:var(--ink)">Fechar</button>`);
  $('lt-x').onclick = closeSheet;
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { const t = l.items.find(i => i.id === b.dataset.back); delete t.later; save(); SFX.add(); rerender(); laterSheet() });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { l.items = l.items.filter(i => i.id !== b.dataset.del); save(); SFX.crumple(); rerender(); laterSheet() });
}
/* ===== BUSCA ===== */
const fold = s => [...String(s)].map(c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()[0] || c).join('');
function hl(text, q) {
  if (!q) return esc(text);
  const i = fold(text).indexOf(q); if (i < 0) return esc(text);
  return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
}
function openSearch() { $('sq').value = ''; renderSearch(); setTimeout(() => $('sq').focus(), 250) }
function renderSearch() {
  const l = L(), raw = $('sq').value.trim(), q = fold(raw);
  const mine = l.items.filter(i => !q || fold(i.name).includes(q) || fold(i.aisle).includes(q)).sort((a, b) => (a.on - b.on) || a.name.localeCompare(b.name, 'pt-BR'));
  const have = new Set(l.items.map(i => norm(i.name)));
  const usual = q ? Object.values(D.lastBought).filter(x => !have.has(norm(x.name)) && fold(x.name).includes(q)).sort((a, b) => (b.count || 1) - (a.count || 1)).slice(0, 8) : [];
  const MN = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  let h = '';
  if (mine.length) h += `<div class="sec">${q ? 'Na sua lista' : `Sua lista · ${mine.length} ${mine.length === 1 ? 'item' : 'itens'}`}</div><div class="card" style="overflow:hidden">${mine.map(t => `<div class="res" data-id="${t.id}">
      ${t.later ? '<span aria-hidden="true" style="width:28px;text-align:center;font-size:18px">⏰</span>' : `<div class="box ${t.on ? 'on' : ''}" role="checkbox" aria-checked="${!!t.on}" aria-label="Marcar ${esc(t.name)}" data-tick="${t.id}">${t.on ? CHK.replace('width="26" height="26"', 'width="18" height="18"') : ''}</div>`}
      <div style="flex:1;min-width:0"><div class="nm" style="${t.on ? 'text-decoration:line-through;color:var(--mut)' : ''}">${hl(t.name, q)}</div><div class="q">${t.later ? 'Para a próxima compra' : esc(t.aisle) + ' · ' + itemLine(t)}</div></div>
      ${t.price && !t.later ? `<div style="font-weight:900;font-size:15px">${money(t.price)}</div>` : ''}</div>`).join('')}</div>`;
  if (usual.length) h += `<div class="sec">Você costuma comprar</div><div class="card" style="overflow:hidden">${usual.map(x => { const d = new Date(x.t); return `<div class="res" style="cursor:default"><div style="flex:1;min-width:0"><div class="nm">${hl(x.name, q)}</div><div class="q">Última vez em ${MN[d.getMonth()]}${x.price ? ' · ' + money(x.price) : ''}</div></div><button class="plus" data-usual="${esc(x.name)}" aria-label="Adicionar ${esc(x.name)}">+</button></div>` }).join('')}</div>`;
  if (raw && !l.items.some(i => norm(i.name) === norm(raw))) h += `<button class="dashed" id="s-new">+ Adicionar “${esc(raw)}” como novo item</button>`;
  if (!h) h = `<div class="empty"><img src="img/m/dormindo.png" alt=""><div style="font-weight:800;color:var(--mut)">Sua lista está vazia. Digite o que procura para adicionar.</div></div>`;
  $('sres').innerHTML = h;
  $('sres').querySelectorAll('[data-tick]').forEach(b => b.onclick = e => {
    e.stopPropagation(); const t = l.items.find(i => i.id === b.dataset.tick); t.on = !t.on;
    if (t.on) { combo++; D.coins++; SFX.pop(combo); buzz(10) } else { combo = 0; SFX.tuck(); buzz(5) }
    save(); renderSearch(); if (t.on) checkGoal();
  });
  $('sres').querySelectorAll('.res[data-id]').forEach(r => r.onclick = () => { const t = l.items.find(i => i.id === r.dataset.id); if (t.later) { laterSheet(); return } $('sq').blur(); go('lista', t.id) });
  $('sres').querySelectorAll('[data-usual]').forEach(b => b.onclick = () => { const x = D.lastBought[norm(b.dataset.usual)]; addItem(x.name, x.qty || 1, x.aisle, x.price || 0); toast(`${esc(x.name)} adicionado em ${esc(x.aisle)}.`); renderSearch() });
  const n = $('s-new'); if (n) n.onclick = () => { const { qty, name } = parseQuick(raw); const it = addItem(name, qty); if (it) toast(`${esc(it.name)} → ${esc(it.aisle)}`); $('sq').value = ''; renderSearch() };
}
$('sq').oninput = renderSearch;
$('sq').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const n = $('s-new'); if (n) n.click() } };
/* ===== BOAS-VINDAS (Figma 1.02 a 1.06) ===== */
let oiIndex = 0, OI_INVITE = false;
const OI = [
  { img: 'img/m/lista.png', bg: 'img/oi/bg1.svg', tag: 'PLANEJAR', t: 'Monto a lista com você', p: 'Fotografe, fale ou cole sua lista. Eu anoto e organizo por seção.' },
  { img: 'img/m/amigo-laranja.png', bg: 'img/oi/bg2.svg', tag: 'COMPRAR', t: 'Compra em equipe', p: 'Quem você convidar edita a lista na hora. No fim, eu divido a conta.' },
  { img: 'img/m/pesquisando.png', bg: 'img/oi/bg3.svg', tag: 'DECIDIR', t: 'Ajudo você a escolher', p: 'Compare preço, ingredientes e mais. É só tirar foto do produto.' },
  { img: 'img/m/geladeira.png', bg: 'img/oi/bg4.svg', tag: 'GUARDAR E USAR', t: 'Eu aviso antes de vencer', p: 'Guardo as validades e lembro você na véspera.' }
];
const LEGAL8 = `${I18N.t('Ao continuar, você aceita os')} <a href="https://joycenascimento.github.io/Tomatinho-/termos.html" target="_blank" rel="noopener">${I18N.t('Termos')}</a> ${I18N.t('e a')} <a href="https://joycenascimento.github.io/Tomatinho-/privacidade.html" target="_blank" rel="noopener">${I18N.t('Política de Privacidade')}</a>.`;
function renderOi() {
  if (OI_INVITE || oiIndex >= OI.length) { oiEntrar(); return }
  $('ob8slides').hidden = false; $('ob8in').hidden = true;
  const tr = $('oitrack');
  tr.innerHTML = OI.map(s => `<div class="ob8s"><img class="ob8bg" src="${s.bg}" alt=""><div class="ob8art"><img src="${s.img}" alt=""></div><div class="ob8txt"><span class="ob8tag">${I18N.t(s.tag)}</span><h1>${I18N.t(s.t)}</h1><p>${I18N.t(s.p)}</p></div></div>`).join('');
  $('oidots').innerHTML = OI.map(() => '<i></i>').join('');
  tr.onscroll = () => { const i = Math.round(tr.scrollLeft / tr.clientWidth); if (i !== oiIndex && i < OI.length) { oiIndex = i; SFX.tick(); oiFoot() } };
  $('oiskip').onclick = () => { SFX.plink(); oiEntrar() };
  $('oi-next').onclick = () => { SFX.plink(); if (oiIndex >= OI.length - 1) oiEntrar(); else oiGo(oiIndex + 1) };
  setTimeout(() => { tr.scrollLeft = oiIndex * tr.clientWidth; oiFoot() }, 0);
}
function oiGo(i) { const tr = $('oitrack'); oiIndex = i; tr.scrollTo({ left: i * tr.clientWidth, behavior: reduced() ? 'auto' : 'smooth' }); oiFoot() }
function oiFoot() {
  $('oidots').querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === oiIndex));
  $('oi-next').textContent = I18N.t(oiIndex === OI.length - 1 ? 'Começar' : 'Próximo');
}
/* 1.06 Entrar */
function oiEntrar() {
  if (window.OI_LOGGED && !OI_INVITE) { go('como'); return } // já entrou na conta: pula o 1.06
  oiIndex = OI.length; $('ob8slides').hidden = true; const v = $('ob8in'); v.hidden = false;
  const native = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const google = window.TOMATINHO_CONFIG && TOMATINHO_CONFIG.google;
  $('oifoot').innerHTML = `<h2 id="ob8h">${OI_INVITE ? I18N.t('Você foi convidado!') : I18N.t('Vamos começar?')}</h2><p class="ob8lead" id="ob8lead">${OI_INVITE ? I18N.t('Carregando o convite…') : I18N.t('Use em outro celular e compartilhe com quem compra com você.')}</p>
    ${google ? '<div class="ob8g" id="oi-g"></div>' : ''}
    <button class="ob8btn" id="oi-mail"><img src="img/oi/mail.svg" alt="">${I18N.t('Continuar com e-mail')}</button>
    <button class="ob8link" id="oi-in">${I18N.t('Já tenho conta')}</button>
    <div class="ob8legal">${LEGAL8}</div>`;
  const next = () => { setAv(); ac(); SFX.plink(); go('como') };
  const gb = $('oi-g'); if (gb) { if (window.Cloud && window.Cloud.gButton) window.Cloud.gButton(gb, nat => { if (!nat) next() }); else gb.innerHTML = `<button class="ob8btn wht" type="button"><img src="img/oi/google.svg" alt="">${I18N.t('Continuar com Google')}</button>` }
  $('oi-mail').onclick = () => { SFX.plink(); mailSheet8(next) };
  $('oi-in').onclick = () => { ac(); SFX.plink(); if (window.Cloud) window.Cloud.login(); else toast('Sem internet agora. Conecte-se e tente de novo.') }; // abre o login; só depois de entrar vai para o 1.07
  if (OI_INVITE) inviteFill();
}
function mailSheet8(next) {
  openSheet(`<div class="grab"></div><div class="h" style="font-size:24px">${I18N.t('Continuar com e-mail')}</div>
    <div><div class="flab">${I18N.t('Seu nome')}</div><input class="field" id="oi-name" autocomplete="given-name" value="${esc(D.settings.name || '')}"></div>
    <div><div class="flab">${I18N.t('Seu e-mail')}</div><input class="field" id="oi-mail-in" type="email" inputmode="email" autocomplete="email" placeholder="voce@email.com" value="${esc(D.settings.email || '')}"></div>
    <button class="ob8btn" id="oi-go" disabled>${I18N.t('Continuar')}</button>`);
  const chk = () => { $('oi-go').disabled = !($('oi-name').value.trim() && okMail($('oi-mail-in').value)) }; $('oi-name').oninput = chk; $('oi-mail-in').oninput = chk; chk();
  $('oi-go').onclick = () => { D.settings.name = $('oi-name').value.trim(); D.settings.email = $('oi-mail-in').value.trim(); save(); closeSheet(); next() };
}
const INVITE_ID = new URLSearchParams(location.search).get('lista');
function inviteMode() { OI_INVITE = true; oiIndex = OI.length }
async function inviteFill() {
  if (!window.Cloud || !window.Cloud.inviteInfo) return setTimeout(inviteFill, 300);
  const d = await window.Cloud.inviteInfo(INVITE_ID), h = $('ob8h'), p = $('ob8lead'); if (!h) return;
  if (!d) { p.textContent = 'Não achei essa lista. Peça um novo convite.'; return }
  const who = (d.owner || '').trim().split(/\s+/)[0]; if (who) h.textContent = `${who} te convidou!`;
  p.textContent = `${d.name || 'Lista de compras'} · ${d.items} ${plural(d.items, 'item', 'itens')}`;
}
if (window.TOMATINHO_CONFIG && window.TOMATINHO_CONFIG.supabaseUrl) import('./cloud.js?v=8.5').catch(e => console.warn('lista compartilhada indisponível', e));
const NATIVE_APP = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
if (NATIVE_APP && 'serviceWorker' in navigator) { navigator.serviceWorker.getRegistrations().then(rs => { if (!rs.length) return; Promise.all(rs.map(r => r.unregister())).then(() => (window.caches ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))) : 0)).then(() => { if (!sessionStorage.getItem('tm-sw')) { sessionStorage.setItem('tm-sw', '1'); location.reload() } }) }).catch(() => { }) }
else if ('serviceWorker' in navigator && location.protocol === 'https:') { navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => { }); let rl = !navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (rl || sessionStorage.getItem('tm-rl')) return; rl = true; sessionStorage.setItem('tm-rl', '1'); location.reload() }) }

/* ================================================================
   v8: telas conforme o Figma v16 (Início, Lista, Suas listas, Em casa, Perfil e folhas)
   As funções abaixo substituem as versões anteriores com o mesmo nome.
   ================================================================ */
const I8P = {
  back: '<path d="M15 5l-7 7 7 7"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  addp: '<circle cx="9" cy="8" r="4"/><path d="M2 21c.6-3.8 3.4-6 7-6s6.4 2.2 7 6M19 8v6M16 11h6"/>',
  right: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M5 9l7 7 7-7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/>', send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  cup: '<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3"/>',
  out: '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 16l4-4-4-4M20 12H9"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  repeat: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
  pen: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/>', cols: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
  warn: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>', cam: '<path d="M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', vol: '<path d="M4 9h4l5-4v14l-5-4H4zM17 8a5 5 0 0 1 0 8"/>', phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  minus: '<path d="M5 12h14"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>'
};
const i8 = (k, s = 22) => `<svg class="i8" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${I8P[k]}</svg>`;
const cb8 = (id, k, label) => `<button class="cb8" id="${id}" aria-label="${label}">${i8(k)}</button>`;
const itemLine8 = t => { const q = t.qty > 1 ? t.qty + ' ' + (t.unit ? esc(t.unit) : 'un.') : '1 ' + (t.unit ? esc(t.unit) : 'un.'); return q + (t.price ? ' · ' + money(+t.price) : '') + (t.on && t.by ? ' · ' + esc(t.by) + ' pegou' : '') };
function peopleTxt(l) { const p = peopleOf(l); if (!l.cloud) return ''; if (p.length <= 1) return 'só você'; if (p.length === 2) return 'você e ' + esc(p.find(n => n !== D.settings.name) || p[1]); return p.length + ' pessoas' }
function listCard(l, hot) {
  const act = l.items.filter(i => !i.later), n = act.length, d = act.filter(i => i.on).length, pct = n ? Math.round(d / n * 100) : 0, pp = peopleTxt(l);
  return `<div class="c8 lc8" data-l="${l.id}" role="button" tabindex="0"><div class="lc8h"><div class="tx8"><div class="t8">${esc(l.name)}</div><div class="s8">${n ? `${d} de ${n} no carrinho` : 'Lista vazia'}${pp ? ' · ' + pp : ''}</div></div><span class="pct8 ${hot ? 'hot' : ''}">${pct}%</span></div><div class="bar8"><i style="width:${pct}%"></i></div></div>`;
}
function wireListCards(root) {
  root.querySelectorAll('[data-l]').forEach(c => { c.onclick = () => { if (c._lp) { c._lp = false; return } D.active = c.dataset.l; save(); curAisle = null; SFX.plink(); go('lista') }; longPress(c, () => listMenu(c.dataset.l)); c.onkeydown = e => { if (e.key === 'Enter') c.click() } });
}
function hello() { const nm = D.settings.name, hr = new Date().getHours(); return (hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite') + (nm ? ', ' + esc(nm) : '') + '!' }

/* ---------- INÍCIO (2.01, 1.08) ---------- */
function renderInicio() {
  fabNew('s-inicio'); setAv();
  $('i-hi').innerHTML = D.lists.length ? hello() : 'Oi' + (D.settings.name ? ', ' + esc(D.settings.name) : '') + '!';
  let h = '';
  const soon = (D.home || []).filter(x => daysLeft(x) >= 0 && daysLeft(x) <= 1);
  if (soon.length) { const today = soon.some(x => daysLeft(x) === 0); h += `<button class="alert8" id="i-due"><img src="img/m/oi.png" alt=""><div><b>${soon.length} ${plural(soon.length, 'item vence', 'itens vencem')} ${today ? 'hoje' : 'amanhã'}</b><span>Confira na aba Em casa.</span></div></button>` }
  if (!D.lists.length) {
    h += `<div class="empty8"><img src="img/m/dormindo.png" alt=""><div class="et8">Nenhuma lista ainda</div><div class="es8">Me acorde criando a primeira: fale, fotografe, cole ou digite.</div><button class="btn3" id="i-new">${i8('plus', 20)} Criar lista</button></div>`;
    $('i-body').innerHTML = h; $('i-new').onclick = createListSheet;
  } else {
    const ls = D.lists.slice().sort((a, b) => (b.id === D.active) - (a.id === D.active)).slice(0, 3);
    h += `<div class="sh8"><span>Suas listas</span><button class="lk8" id="i-all">Todas as listas</button></div>${ls.map(l => listCard(l, l.id === D.active)).join('')}<div id="remindslot"></div>`;
    $('i-body').innerHTML = h; $('i-all').onclick = () => { SFX.whoosh(); go('listas') }; wireListCards($('i-body'));
    delete $('remindslot').dataset.k; renderReminder();
  }
  if ($('i-due')) $('i-due').onclick = () => { SFX.whoosh(); go('casa') };
}

/* ---------- LISTA POR SEÇÃO (2.03, 2.11) ---------- */
function updListaHead() { }
function renderLista(focusId) {
  if (!L()) { go('listas'); return }
  const l = L(); renderPeople();
  const act = l.items.filter(i => !i.later), n = act.length, d = act.filter(i => i.on).length, as = aislesOf(l), sp = spentOf(l); OPEN[l.id] = OPEN[l.id] || {};
  const op = OPEN[l.id], firstOpen = as.find(a => !itemsOf(l, a).every(i => i.on));
  if (focusId) { const t = l.items.find(i => i.id === focusId); if (t) op[t.aisle] = true } else if (curAisle) { op[curAisle] = true; curAisle = null }
  let h = `<div class="tt8">${esc(l.name)}</div><div class="st8">${n ? `${d} de ${n} itens no carrinho` : 'Nenhum item ainda'}</div>`;
  if (!n) {
    h += `<div class="empty8"><img src="img/m/lista.png" alt=""><div class="et8">Sua lista está vazia</div><div class="es8">Adicione por foto ou texto.</div><button class="btn3" id="l-add0">${i8('plus', 20)} Adicionar item</button></div><div id="laterslot"></div>`;
  } else {
    const g = hasGoal(l), pc = g ? Math.min(100, sp / l.goal * 100) : (d / n * 100);
    h += `<button class="c8 sum8" id="l-goal"><div><div class="sv8">${money(sp)}</div><div class="s8">no carrinho · ${g ? 'meta: ' + money(l.goal) : 'definir meta'}</div></div><div class="mini8 ${g && sp > l.goal ? 'over' : g && sp >= l.goal * .8 ? 'warn' : ''}"><i style="width:${pc}%"></i></div></button><div id="laterslot"></div>`;
    h += as.map(a => {
      const it = itemsOf(l, a), dn = it.filter(i => i.on).length, open = op[a] !== undefined ? op[a] : a === firstOpen;
      return `<section class="c8 sec8 ${open ? 'open' : ''}" data-a="${esc(a)}"><header role="button" tabindex="0" aria-expanded="${open}">${aisleIco(a)}<div class="tx8"><div class="t8">${esc(a)}</div><div class="s8">${dn === it.length ? 'Tudo no carrinho' : `${dn} de ${it.length} no carrinho`}</div></div><span class="cv8">${i8(open ? 'down' : 'right', 20)}</span></header>
      ${open ? `<div class="its8">${it.map(t => `<div class="it8 ${t.on ? 'on' : ''}" data-id="${t.id}"><button class="ck8" role="checkbox" aria-checked="${!!t.on}" aria-label="Marcar ${esc(t.name)}">${t.on ? i8('check', 16) : ''}</button><div class="tx8"><div class="t8"><span class="nm8">${esc(t.name)}</span></div><div class="s8">${itemLine8(t)}</div></div><button class="mo8" aria-label="Opções de ${esc(t.name)}">${i8('more', 20)}</button></div>`).join('')}</div>` : ''}</section>`;
    }).join('');
  }
  $('l-body').innerHTML = h; renderLater();
  const anyOn = act.some(i => i.on), all = n && d === n;
  $('finishrow').innerHTML = anyOn ? `<button class="btn3 ${all ? 'green' : 'white'}" id="finish">${all ? 'Fechar compra' : 'Fechar compra agora'}</button>` : '';
  if (anyOn) $('finish').onclick = closePurchase;
  let fab = $('l-fab'); if (!fab) { fab = document.createElement('button'); fab.id = 'l-fab'; fab.className = 'fabn'; fab.setAttribute('aria-label', 'Adicionar item'); fab.innerHTML = i8('plus', 26); $('s-lista').appendChild(fab); fab.onclick = () => { SFX.tap(); addItemSheet() } }
  fab.hidden = !n; fab.classList.toggle('up', anyOn);
  if ($('l-add0')) $('l-add0').onclick = () => { SFX.tap(); addItemSheet() };
  if ($('l-goal')) $('l-goal').onclick = goalSheet;
  $('l-body').querySelectorAll('.sec8>header').forEach(hd => { const a = hd.parentElement.dataset.a; const tg = () => { op[a] = !hd.parentElement.classList.contains('open'); SFX.tick(); buzz(4); renderLista() }; hd.onclick = tg; hd.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg() } } });
  $('l-body').querySelectorAll('.it8').forEach(el => {
    const id = el.dataset.id; el.querySelector('.ck8').onclick = () => toggleItem(id);
    el.querySelector('.tx8').onclick = () => { if (el._lp) { el._lp = false; return } toggleItem(id) };
    longPress(el, () => itemMenu(id)); el.querySelector('.mo8').onclick = e => { e.stopPropagation(); itemMenu(id) };
  });
  $('l-body').querySelectorAll('.it8.on .nm8').forEach(nm => requestAnimationFrame(() => drawStrike(nm, false, hash(nm.closest('.it8').dataset.id))));
  if (focusId) setTimeout(() => { const el = document.querySelector(`.it8[data-id="${focusId}"]`); if (el) { el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); restart(el, 'shake') } }, 120);
}
function toggleItem(id) {
  const l = L(), t = l.items.find(i => i.id === id); if (!t) return; t.on = !t.on; save();
  const el = document.querySelector(`.it8[data-id="${id}"]`), nm = el && el.querySelector('.nm8'), ck = el && el.querySelector('.ck8');
  if (t.on) { combo++; D.coins++; SFX.pencil(t.name.length); buzz(12); checkGoal() } else { combo = 0; SFX.eraser(); buzz(5) }
  if (!el) { renderLista(); return }
  el.classList.toggle('on', t.on); ck.setAttribute('aria-checked', t.on); ck.innerHTML = t.on ? i8('check', 16) : ''; restart(ck, 'ckpop');
  if (t.on) drawStrike(nm, true); else eraseStrike(nm);
  el.querySelector('.s8').innerHTML = itemLine8(t);
  const sec = el.closest('.sec8'), it = itemsOf(l, t.aisle), dn = it.filter(i => i.on).length;
  sec.querySelector('header .s8').textContent = dn === it.length ? 'Tudo no carrinho' : `${dn} de ${it.length} no carrinho`;
  const act = l.items.filter(i => !i.later), n = act.length, d = act.filter(i => i.on).length, sp = spentOf(l);
  $('l-body').querySelector('.st8').textContent = `${d} de ${n} itens no carrinho`;
  const sv = $('l-body').querySelector('.sv8'); if (sv) { sv.textContent = money(sp); restart(sv, 'bump8') }
  const mini = $('l-body').querySelector('.mini8>i'); if (mini) mini.style.width = (hasGoal(l) ? Math.min(100, sp / l.goal * 100) : d / n * 100) + '%';
  const anyOn = act.some(i => i.on), all = n && d === n;
  $('finishrow').innerHTML = anyOn ? `<button class="btn3 ${all ? 'green' : 'white'}" id="finish">${all ? 'Fechar compra' : 'Fechar compra agora'}</button>` : '';
  if (anyOn) $('finish').onclick = closePurchase; const fab = $('l-fab'); if (fab) fab.classList.toggle('up', anyOn);
  if (t.on && dn === it.length) setTimeout(() => aisleDone(t.aisle), 450);
}
function aisleDone(a) {
  const l = L(); if (!itemsOf(l, a).every(x => x.on)) return;
  const sec = [...document.querySelectorAll('.sec8')].find(s => s.dataset.a === a);
  SFX.ripen(); buzz([20, 40, 20]); D.coins += 10; save(); combo = 0;
  if (sec) { restart(sec, 'ripe8'); burst(sec.querySelector('.ico') || sec, 18) }
  const as = aislesOf(l), allDone = as.every(x => itemsOf(l, x).every(i => i.on)), op = OPEN[l.id] = OPEN[l.id] || {};
  setTimeout(() => {
    if (cur !== 'lista') return; op[a] = false; const nx = as.find(x => !itemsOf(l, x).every(i => i.on)); if (nx) op[nx] = true;
    renderLista();
    if (allDone) { SFX.fanfare(); burst($('app'), 28); toast('Tudo no carrinho! Hora de fechar a compra.') } else toast(`${esc(a)} completo · +10 tomatinhos`);
  }, 900);
}
function addItemSheet() { curAisle = null; editSheet(null) }

/* ---------- SUAS LISTAS (2.06, 2.08, 2.12) ---------- */
let lsTab = 'ativas';
function renderListas() {
  fabNew('s-listas'); const hs = (D.history || []).slice().reverse();
  let h = `<div class="seg seg8"><button data-lt="ativas" class="${lsTab === 'ativas' ? 'on' : ''}">Ativas · ${D.lists.length}</button><button data-lt="feitas" class="${lsTab === 'feitas' ? 'on' : ''}">Concluídas · ${hs.length}</button></div>`;
  if (lsTab === 'ativas') {
    h += D.lists.length ? D.lists.map(l => listCard(l, l.id === D.active)).join('') : `<div class="empty8"><img src="img/m/pesquisando.png" alt=""><div class="et8">Nenhuma lista ainda</div><div class="es8">Crie a primeira do jeito que você já faz.</div><button class="btn3" id="newlistbtn">${i8('plus', 20)} Criar lista</button></div>`;
  } else {
    h += hs.length ? hs.map(x => `<div class="c8 hc8"><div class="t8">${esc(x.list || 'Compra')}</div><div class="s8">${fmtDay(x.date)} · ${(x.items || []).length} ${plural((x.items || []).length, 'item', 'itens')} · ${money(x.total)}</div><div class="hca8"><button class="lk8b" data-again="${x.id}">${i8('repeat', 18)} Usar de novo</button><button class="lk8b" data-res="${x.id}">Abrir resumo</button></div></div>`).join('')
      : `<div class="empty8"><img src="img/m/dormindo.png" alt=""><div class="et8">Nenhuma compra concluída</div><div class="es8">Conclua uma lista e ela aparece aqui.</div></div>`;
  }
  $('lbody').innerHTML = h;
  document.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { lsTab = b.dataset.lt; SFX.tap(); renderListas() });
  wireListCards($('lbody')); if ($('newlistbtn')) $('newlistbtn').onclick = createListSheet;
  document.querySelectorAll('[data-again]').forEach(b => b.onclick = () => useAgain(b.dataset.again));
  document.querySelectorAll('[data-res]').forEach(b => b.onclick = () => { resumoId = b.dataset.res; go('resumo') });
}
function useAgain(hid) {
  const x = D.history.find(h => h.id === hid); if (!x) return;
  const l = newList(x.list || I18N.t('Nova lista')); (x.items || []).forEach(i => l.items.push({ id: uid(), name: i.name, qty: i.qty || 1, unit: i.unit || '', price: i.price || 0, aisle: i.aisle || guessAisle(i.name), on: false, at: Date.now() }));
  D.active = l.id; save(); SFX.fanfare(); go('lista'); toast(`Lista “${esc(l.name)}” pronta com ${l.items.length} ${plural(l.items.length, 'item', 'itens')}.`);
}

/* ---------- RESUMO DA COMPRA (2.10) ---------- */
let resumoId = null;
function renderResumo() {
  const x = D.history.find(h => h.id === resumoId); if (!x) { go('listas'); return }
  const its = x.items || [], g = +x.goal > 0, by = {};
  its.forEach(i => { const a = i.aisle || 'Outros'; by[a] = by[a] || { n: 0, v: 0 }; by[a].n++; by[a].v += +i.price || 0 });
  const secs = Object.entries(by).sort((a, b) => b[1].v - a[1].v), max = Math.max(1, ...secs.map(s => s[1].v));
  $('rbody').innerHTML = `<div class="tt8">${esc(x.list || 'Compra')}</div><div class="st8"><span class="ok8">${i8('check', 14)} Concluída</span> ${fmtDay(x.date)} · ${its.length} ${plural(its.length, 'item', 'itens')}</div>
   <div class="c8 tot8"><div class="rw8"><span class="s8">Total pago</span>${g ? `<span class="s8">meta ${money(x.goal)}</span>` : ''}</div><div class="big8">${money(x.total)}</div>${g ? `<div class="bar8"><i style="width:${Math.min(100, x.total / x.goal * 100)}%"></i></div><div class="s8 ${x.total <= x.goal ? 'okt8' : 'bad8'}">${x.total <= x.goal ? i8('check', 14) + ' ' + money(x.goal - x.total) + ' abaixo da meta' : money(x.total - x.goal) + ' acima da meta'}</div>` : ''}</div>
   ${secs.length ? `<div class="lab8">Por seção</div><div class="c8">${secs.map(([a, s]) => `<div class="rs8">${aisleIco(a)}<div class="tx8"><div class="rw8"><span class="t8">${esc(a)} <small>· ${s.n} ${plural(s.n, 'item', 'itens')}</small></span><b>${s.v ? money(s.v) : ''}</b></div><div class="bar8 thin"><i style="width:${s.v / max * 100}%"></i></div></div></div>`).join('')}</div>` : ''}
   <button class="btn3" id="r-again">${i8('repeat', 20)} Usar de novo</button>`;
  $('r-again').onclick = () => useAgain(x.id);
}

/* ---------- EM CASA (6.04) ---------- */
function renderCasa() {
  const all = (D.home || []).slice().sort((x, y) => x.exp - y.exp), list = all.filter(h => casaFilter === 'todos' || h.place === casaFilter || (casaFilter === 'armario' && h.place === 'fruteira'));
  let fab = $('ca-fab'); if (!fab) { fab = document.createElement('button'); fab.id = 'ca-fab'; fab.className = 'fab'; fab.setAttribute('aria-label', 'Fotografar validade'); fab.innerHTML = i8('cam', 26); $('s-casa').appendChild(fab) } fab.onclick = validityPhoto;
  if (!all.length) { $('cbody').innerHTML = `<div class="empty8"><img src="img/m/geladeira.png" alt=""><div class="et8">Nada guardado ainda</div><div class="es8">Conclua uma compra e eu guardo os itens aqui.</div><button class="btn3" id="ca-add">${i8('cam', 20)} Fotografar validade</button><button class="btn3 ghost" id="ca-hand">Anotar à mão</button></div>`; $('ca-add').onclick = validityPhoto; $('ca-hand').onclick = () => homeItemSheet(null); return }
  const due = x => { const d = daysLeft(x); if (d < 0) return ['Venceu', 'bad']; if (d === 0) return ['Hoje', 'bad']; if (d === 1) return ['Amanhã', 'bad']; if (d <= 3) return ['Em ' + d + ' dias', 'warn']; return ['Em ' + d + ' dias', x.place === 'congelador' ? 'ice' : 'ok'] };
  const row = x => { const [t, k] = due(x); return `<button class="hr8" data-hi="${x.id}"><div class="tx8"><div class="t8">${esc(x.name)}</div><div class="s8">${PLACES[x.place] || ''}${x.qty > 1 ? ' · ' + x.qty + ' un.' : ''}</div></div><span class="du8 ${k}">${t}</span></button>` };
  const soon = list.filter(x => daysLeft(x) <= 3), ok = list.filter(x => daysLeft(x) > 3);
  let h = `<div class="chips8">${[['todos', 'Todos'], ['geladeira', 'Geladeira'], ['congelador', 'Congelador'], ['armario', 'Armário']].map(([k, t]) => `<button class="ch8 ${casaFilter === k ? 'on' : ''}" data-cf="${k}">${casaFilter === k ? i8('check', 14) : ''}${t}</button>`).join('')}</div>`;
  if (soon.length) h += `<div class="lab8">Perto de vencer</div><div class="c8">${soon.map(row).join('')}</div>`;
  if (ok.length) h += `<div class="lab8">No prazo</div><div class="c8">${ok.map(row).join('')}</div>`;
  if (!list.length) h += `<div class="es8" style="margin:24px 4px">Nada guardado aqui.</div>`;
  $('cbody').innerHTML = h;
  document.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { casaFilter = b.dataset.cf; SFX.tap(); renderCasa() });
  document.querySelectorAll('[data-hi]').forEach(b => b.onclick = () => homeItemSheet(D.home.find(x => x.id === b.dataset.hi)));
}

/* ---------- PERFIL (7.01) ---------- */
function renderPerfil() {
  const s = D.settings, signed = !!(window.Cloud && window.Cloud.signedIn && window.Cloud.signedIn()), mail = signed ? window.Cloud.email() : '';
  const seg = (attr, c, opts) => `<div class="seg seg8 sm">${opts.map(([v, t]) => `<button data-${attr}="${v}" class="${c === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const rw = (id, ic, t, tail = i8('right', 20), cls = '') => `<button class="pr8 ${cls}" id="${id}">${i8(ic)}<span class="t8">${t}</span>${tail}</button>`;
  $('pfbody').innerHTML = `<button class="ph8" id="pf-me"><span class="av8 lg">${esc((s.name || 'T')[0].toUpperCase())}</span><span class="tx8"><span class="pn8">${esc(s.name || 'Seu nome')}${D.supporter ? `<span class="sup8">${i8('cup', 14)} Apoia o app</span>` : ''}</span><span class="s8">${signed ? esc(mail) + ' · Conta salva' : 'Toque para mudar seu nome'}</span></span></button>
   <div class="lab8">Preferências</div><div class="c8">
     <div class="pr8">${i8('globe')}<span class="t8">Idioma</span>${seg('lg', I18N.lang, [['pt', 'PT'], ['en', 'EN'], ['es', 'ES']])}</div>
     <div class="pr8">${i8('moon')}<span class="t8">Tema</span>${seg('th', s.theme || 'light', [['auto', 'Auto'], ['light', 'Claro'], ['dark', 'Escuro']])}</div>
     <button class="pr8" id="t-rem" role="switch" aria-checked="${s.remind !== false}">${i8('bell')}<span class="t8">Lembretes de validade</span><span class="sw ${s.remind !== false ? 'on' : ''}"></span></button></div>
   <div class="lab8">Acessibilidade</div><div class="c8">${[['t-snd', 'vol', s.sound, 'Sons'], ['t-vib', 'phone', s.vibrate, 'Vibração'], ['t-cb', 'eye', s.cb, 'Cores para daltonismo'], ['t-hc', 'eye', s.hc, 'Alto contraste']].map(([id, ic, on, t]) => `<button class="pr8" id="${id}" role="switch" aria-checked="${!!on}">${i8(ic)}<span class="t8">${t}</span><span class="sw ${on ? 'on' : ''}"></span></button>`).join('')}</div>
   <div class="lab8">Apoie o Tomatinho</div><div class="c8">${rw('share-app', 'send', 'Indicar o Tomatinho')}${rw('rate-btn', 'star', 'Avaliar na Play Store')}${rw('cafe-btn', 'cup', 'Apoiar com um café')}</div>
   <div class="lab8">Conta</div><div class="c8">${signed ? rw('pf-out', 'out', 'Sair da conta', '') : rw('pf-in', 'shield', 'Salvar minhas listas na conta')}${rw('reset', 'trash', 'Excluir conta', '', 'dang')}</div>
   <div class="foot8"><a href="https://joycenascimento.github.io/Tomatinho-/privacidade.html" target="_blank" rel="noopener">Política de privacidade</a> · <a href="https://joycenascimento.github.io/Tomatinho-/termos.html" target="_blank" rel="noopener">Termos de uso</a> · Versão ${APP_VERSION}<br>© 2027 Tomatinho. Nome, mascote e ilustrações protegidos por direitos autorais.</div>`;
  $('pf-me').onclick = nameSheet;
  document.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => setLang(b.dataset.lg));
  document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { D.settings.theme = b.dataset.th; save(); applyTheme(); SFX.plink(); renderPerfil() });
  $('t-snd').onclick = () => { s.sound = !s.sound; save(); if (s.sound) { ac(); SFX.plink() } renderPerfil() };
  $('t-vib').onclick = () => { s.vibrate = !s.vibrate; save(); buzz(20); renderPerfil() };
  $('t-cb').onclick = () => { s.cb = !s.cb; save(); applyTheme(); SFX.plink(); renderPerfil() };
  $('t-hc').onclick = () => { s.hc = !s.hc; save(); applyTheme(); SFX.plink(); renderPerfil() };
  $('t-rem').onclick = () => { D.settings.remind = D.settings.remind === false; save(); try { Notif.sync() } catch (e) { } SFX.plink(); renderPerfil() };
  $('share-app').onclick = async () => { const url = 'https://play.google.com/store/apps/details?id=app.tomatinho.lista', text = 'Uso o Tomatinho para organizar a lista de compras. Experimente:'; SFX.tap(); try { if (navigator.share) await navigator.share({ title: 'Tomatinho', text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); toast('Link copiado.') } } catch (x) { } };
  $('rate-btn').onclick = rateApp; $('cafe-btn').onclick = () => { SFX.tap(); coffeeSheet() }; $('reset').onclick = deleteAccountSheet;
  if ($('pf-out')) $('pf-out').onclick = signOutDialog; if ($('pf-in')) $('pf-in').onclick = () => window.Cloud && window.Cloud.login();
}
function nameSheet() {
  openSheet(`<div class="grab"></div><div class="sht8"><div class="t8 big">Como posso te chamar?</div>${cb8('ns-x', 'x', 'Fechar')}</div><input class="field" id="ns-n" value="${esc(D.settings.name || '')}" placeholder="Seu nome" autocomplete="given-name"><button class="btn3" id="ns-ok">Salvar</button>`);
  $('ns-x').onclick = closeSheet; setTimeout(() => $('ns-n').focus(), 300);
  $('ns-ok').onclick = () => { D.settings.name = $('ns-n').value.trim(); save(); setAv(); closeSheet(); renderPerfil() };
}
function signOutDialog() {
  openSheet(`<div class="grab"></div><div class="t8 big" style="text-align:center">Sair da conta?</div><div class="es8" style="text-align:center">Suas listas ficam salvas na conta. Para ver de novo, é só entrar com o mesmo e-mail.</div><button class="btn3" id="so-y">Sair</button><button class="btn3 white" id="so-n">Cancelar</button>`);
  $('so-n').onclick = closeSheet;
  $('so-y').onclick = async () => { try { await window.Cloud.signOut() } catch (e) { } closeSheet(); toast('Você saiu da conta. As listas continuam neste aparelho.'); renderPerfil() };
}

/* ---------- SONS E ACESSIBILIDADE (7.07) ---------- */
function renderSons() {
  const s = D.settings, sw = (id, ic, on, t) => `<button class="pr8" id="${id}" role="switch" aria-checked="${!!on}">${i8(ic)}<span class="t8">${t}</span><span class="sw ${on ? 'on' : ''}"></span></button>`;
  $('sbody').innerHTML = `<div class="tt8">Sons e acessibilidade</div><div class="lab8">Sons e vibração</div><div class="c8">${sw('t-snd', 'vol', s.sound, 'Sons')}${sw('t-vib', 'phone', s.vibrate, 'Vibração')}</div>
   <div class="lab8">Visão</div><div class="c8">${sw('t-cb', 'eye', s.cb, 'Cores para daltonismo')}${sw('t-hc', 'eye', s.hc, 'Alto contraste')}</div>
   <div class="es8" style="margin:12px 4px">Cores para daltonismo troca vermelho e verde por azul e laranja. Alto contraste deixa textos e bordas mais fortes, para quem precisa de mais definição. O tamanho do texto segue o do seu celular.</div>`;
  $('t-snd').onclick = () => { s.sound = !s.sound; save(); if (s.sound) { ac(); SFX.plink() } renderSons() };
  $('t-vib').onclick = () => { s.vibrate = !s.vibrate; save(); buzz(20); renderSons() };
  $('t-cb').onclick = () => { s.cb = !s.cb; save(); applyTheme(); SFX.plink(); renderSons() };
  $('t-hc').onclick = () => { s.hc = !s.hc; save(); applyTheme(); SFX.plink(); renderSons() };
}

/* ---------- FOLHAS: criar lista (2.02, 2.02b), opções do item (3.04b), editar item (3.03), lista (2.04) ---------- */
const HOW8 = [['zero', 'pen', 'Digitar os itens', 'O jeito mais rápido'], ['photo', 'cam', 'Fotografar a lista', 'Eu leio o caderno ou o papel'], ['paste', 'copy', 'Colar uma lista', 'Das notas ou do WhatsApp']];
let howSel = 'zero';
function createListSheet(keepName) {
  const nm = typeof keepName === 'string' ? keepName : '', h = HOW8.find(x => x[0] === howSel);
  openSheet(`<div class="grab"></div><div class="sht8"><div><div class="t8 big">Criar lista</div><div class="s8">Dê um nome e escolha como começar.</div></div>${cb8('cl-x', 'x', 'Fechar')}</div>
   <div><div class="flab8">Nome da lista</div><input class="field" id="cl-name" placeholder="Ex.: Compras do mês" autocomplete="off" value="${esc(nm)}"></div>
   <div><div class="flab8">Como quer adicionar os itens?</div><button class="field sel8" id="cl-how">${h[2]}${i8('down', 20)}</button></div>
   <button class="btn3" id="cl-go">Criar lista</button>`);
  $('cl-x').onclick = closeSheet; if (!nm) setTimeout(() => $('cl-name').focus(), 350);
  $('cl-how').onclick = () => howSheet($('cl-name').value);
  $('cl-go').onclick = () => {
    const name = $('cl-name').value.trim() || I18N.t('Nova lista');
    if (howSel === 'photo') { photoFlow(name); return }
    if (howSel === 'paste') { pasteSheet(name); return }
    const l = newList(name); D.active = l.id; save(); closeSheet(); SFX.add(); go('lista'); toast(`Lista “${esc(l.name)}” criada.`); setTimeout(addItemSheet, 450);
  };
}
function howSheet(nm) {
  openSheet(`<div class="grab"></div><div class="t8 big">Como quer adicionar?</div><div class="c8">${HOW8.map(([k, ic, t, s]) => `<button class="op8 ${howSel === k ? 'on' : ''}" data-how="${k}"><span class="oi8">${i8(ic, 20)}</span><span class="tx8"><span class="t8">${t}</span><span class="s8">${s}</span></span>${howSel === k ? i8('check', 20) : ''}</button>`).join('')}</div>`);
  document.querySelectorAll('[data-how]').forEach(b => b.onclick = () => { howSel = b.dataset.how; SFX.plink(); createListSheet(nm) });
}
function itemMenu(id) {
  const t = L().items.find(i => i.id === id); if (!t) return;
  openSheet(`<div class="grab"></div><div><div class="t8 big">${esc(t.name)}</div><div class="s8">${itemLine8(t)} · ${esc(t.aisle)}</div></div>
   <div class="c8">${[['m-ed', 'pen', 'Editar item', 'Nome, quantidade, preço e seção'], ['m-cmp', 'cols', 'Comparar', 'Fotografe e veja qual levar'], ['m-miss', 'warn', 'Não achei no mercado', 'Fica para a próxima compra']].map(([i, ic, a, b]) => `<button class="op8" id="${i}"><span class="oi8">${i8(ic, 20)}</span><span class="tx8"><span class="t8">${a}</span><span class="s8">${b}</span></span></button>`).join('')}</div>
   <div class="c8"><button class="op8 dang" id="m-del"><span class="oi8">${i8('trash', 20)}</span><span class="tx8"><span class="t8">Remover da lista</span></span></button></div>`);
  $('m-miss').onclick = () => missingSheet(id); $('m-ed').onclick = () => editSheet(id); $('m-cmp').onclick = () => { closeSheet(); startCompare(t) }; $('m-del').onclick = () => delConfirm(id);
}
const UNITS8 = ['un.', 'kg', 'g', 'L', 'ml'];
function editSheet(id) {
  const l = L() || ensureList(), isNew = !id, t = isNew ? { name: '', qty: 1, unit: '', price: 0, aisle: curAisle || 'Outros' } : l.items.find(i => i.id === id);
  let qty = t.qty || 1, dest = t.aisle, unit = UNITS8.includes(t.unit) ? t.unit : 'un.', touched = !isNew;
  openSheet(`<div class="grab"></div><div class="sht8"><div class="t8 big">${isNew ? 'Adicionar item' : 'Editar item'}</div>${cb8('e-x', 'x', 'Fechar')}</div>
   <div><div class="flab8">Nome</div><input class="field" id="e-n" value="${esc(t.name)}" placeholder="Ex.: Requeijão" autocomplete="off"></div>
   <div><div class="flab8">Quantidade</div><div class="stp8"><button class="cb8 sm" id="e-m" aria-label="Menos">${i8('minus', 18)}</button><b id="e-q">${qty}</b><button class="cb8 sm" id="e-p" aria-label="Mais">${i8('plus', 18)}</button></div></div>
   <div><div class="flab8">Medida</div><div class="seg seg8 full" id="e-u">${UNITS8.map(u => `<button data-u="${u}" class="${u === unit ? 'on' : ''}">${u}</button>`).join('')}</div></div>
   <div><div class="flab8">Preço total</div><input class="field" id="e-pr" data-money inputmode="numeric" value="${t.price ? moneyMask(Math.round(t.price * 100)) : ''}" placeholder="R$ 0,00"></div>
   <div><div class="flab8">Seção</div><select class="field sel" id="e-c">${AISLES.map(x => `<option value="${x}"${x === dest ? ' selected' : ''}>${I18N.t(x)}</option>`).join('')}</select></div>
   <button class="btn3" id="e-s">${isNew ? 'Adicionar à lista' : 'Salvar item'}</button>${isNew ? '' : '<button class="lkr8" id="e-del">Remover item</button>'}`);
  $('e-x').onclick = closeSheet; if (isNew) setTimeout(() => $('e-n').focus(), 350);
  document.querySelectorAll('#e-u [data-u]').forEach(b => b.onclick = () => { unit = b.dataset.u; document.querySelectorAll('#e-u [data-u]').forEach(x => x.classList.toggle('on', x === b)); SFX.tap() });
  $('e-c').onchange = e => { dest = e.target.value; touched = true; SFX.plink() };
  const bump = () => { $('e-q').textContent = qty; restart($('e-q'), 'bounce'); SFX.tick(); buzz(5) };
  $('e-m').onclick = () => { qty = Math.max(1, qty - 1); bump() }; $('e-p').onclick = () => { qty++; bump() };
  $('e-n').oninput = () => { if (!touched) { const g = guessAisle($('e-n').value); if (g !== 'Outros') { dest = g; $('e-c').value = g } } };
  if ($('e-del')) $('e-del').onclick = () => delConfirm(id);
  $('e-s').onclick = () => {
    const name = $('e-n').value.trim(); if (!name) { restart($('e-n'), 'shake'); return }
    const price = num($('e-pr').value || '0') || 0, u = unit === 'un.' ? '' : unit;
    if (isNew) { const it = addItem(name, qty, dest, price); if (it) { it.unit = u; it.qty = qty; it.price = price } toast(`${esc(name)} adicionado em ${esc(dest)}.`) }
    else { Object.assign(t, { name, qty, unit: u, price, aisle: dest }); SFX.stamp(); toast('Item atualizado.') }
    save(); closeSheet(); buzz(10); if (cur === 'lista') renderLista(); else rerender();
  };
}

/* ---------- navegação com as telas novas ---------- */
['resumo', 'sons'].forEach(k => { if (!SCR.includes(k)) SCR.push(k) }); TABOF.resumo = 'listas'; TABOF.sons = 'perfil';
function go(s, arg) {
  if (s === 'pe' || s === 'cor') s = 'lista';
  SCR.forEach(k => { const e = $('s-' + k); if (e) e.classList.toggle('off', k !== s) }); cur = s;
  const t = TABOF[s]; $('tabs').classList.toggle('hide', !t);
  if (t) { prevTab = s; document.querySelectorAll('.tabs button').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current') }) }
  ({ inicio: renderInicio, lista: () => renderLista(arg), listas: renderListas, membros: renderMembros, casa: renderCasa, guardei: () => renderGuardei(arg), insights: renderInsights, perfil: renderPerfil, busca: openSearch, oi: renderOi, como: renderComo, cmp1: renderCmp1, cmp2: renderCmp2, cmp3: runCmp3, fim: () => finale(arg), resumo: renderResumo, sons: renderSons }[s] || (() => { }))();
}
function rerender() { const f = { inicio: renderInicio, lista: () => renderLista(), listas: renderListas, membros: renderMembros, casa: renderCasa, insights: renderInsights, perfil: renderPerfil, sons: renderSons }[cur]; if (f) f() }
function renderPeople() {
  const l = L(), p = peopleOf(l), el = $('people'); if (!el) return;
  el.innerHTML = cb8('pplbtn', 'addp', p.length > 1 ? 'Pessoas na lista' : 'Convidar');
  $('pplbtn').onclick = p.length > 1 ? () => { SFX.tap(); go('membros') } : invite;
}
$('r-back').onclick = () => { SFX.whoosh(); go('listas') };
$('so-back').onclick = () => { SFX.whoosh(); go('perfil') };
$('ls-search').onclick = () => { SFX.tap(); if (L()) go('busca'); else toast('Crie uma lista primeiro.') };
(function () { const at = applyTheme; applyTheme = function () { at(); document.documentElement.dataset.hc = D && D.settings.hc ? '1' : '0' } })();

/* ===== INÍCIO DO APP (no fim do arquivo, depois de tudo definido) ===== */
load(); D.cmpMonth = D.cmpMonth || {}; I18N.set(D.settings.lang || I18N.detect()); applyTheme(); setAv(); if (!isOnb()) { oiIndex = 0; if (INVITE_ID) inviteMode(); if (D.onb !== ONB) { const keep = { sound: D.settings.sound, vibrate: D.settings.vibrate, lang: D.settings.lang, theme: D.settings.theme, cb: D.settings.cb }; D = blank(); D.cmpMonth = {}; D.settings = Object.assign(D.settings, keep); saveLocal(); setAv() } } splash(); try { go(isOnb() ? 'inicio' : 'oi') } catch (e) { console.error(e) } const vtag = $('vtag'); if (vtag) vtag.textContent = 'Versão ' + APP_VERSION;
/* No app Android, links externos (termos, privacidade etc.) abrem no navegador do celular, sem trocar o app pela versão web */
if (NATIVE_APP) {
  const wopen = window.open.bind(window), P = window.Capacitor && Capacitor.Plugins;
  const ext = url => { if (P && P.Browser) P.Browser.open({ url }).catch(() => wopen(url, '_system')); else wopen(url, '_system') };
  window.open = (url, t, f) => /^https?:/i.test(String(url || '')) ? (ext(String(url)), null) : wopen(url, t, f);
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="http"]'); if (!a) return; e.preventDefault(); ext(/\/(termos|privacidade)\.html/.test(a.href) ? a.href.replace(/(\.html)(#|$)/, '$1?app=1$2') : a.href) }, true);
}
/* O #app nunca rola: ao focar um campo numa folha, o navegador rolava o #app inteiro e as telas ficavam "vazias" (listas sumindo) */
(() => { const a = $('app'), fix = () => { if (a.scrollTop || a.scrollLeft) { a.scrollTop = 0; a.scrollLeft = 0 } }; a.addEventListener('scroll', fix, { passive: true }); addEventListener('resize', () => setTimeout(fix, 50)); document.addEventListener('focusout', () => setTimeout(fix, 80)) })();

/* ================= v8.5: correções da versão 32 (Figma v16) ================= */
Object.assign(I8P, {
  cart: '<path d="M3 4h2l2.2 11h10.6L20 8H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M10 21v-6h4v6"/>',
  list: '<rect x="5" y="3.5" width="14" height="17.5" rx="3"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a4.5 4.5 0 0 1-2.8-2.8l.8-1-1-2z"/>'
});
['missoes', 'indicar'].forEach(k => { if (!SCR.includes(k)) SCR.push(k) }); TABOF.missoes = 'inicio'; TABOF.indicar = 'perfil';
function go(s, arg) {
  if (s === 'pe' || s === 'cor') s = 'lista';
  SCR.forEach(k => { const e = $('s-' + k); if (e) e.classList.toggle('off', k !== s) }); cur = s;
  const t = TABOF[s]; $('tabs').classList.toggle('hide', !t || s === 'indicar');
  if (t) { prevTab = s; document.querySelectorAll('.tabs button').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current') }) }
  const sc = $('s-' + s) && $('s-' + s).querySelector('.scroll'); if (sc && s !== 'lista') sc.scrollTop = 0;
  ({ inicio: renderInicio, lista: () => renderLista(arg), listas: renderListas, membros: renderMembros, casa: renderCasa, guardei: () => renderGuardei(arg), insights: renderInsights, perfil: renderPerfil, busca: openSearch, oi: renderOi, como: renderComo, cmp1: renderCmp1, cmp2: renderCmp2, cmp3: runCmp3, fim: () => finale(arg), resumo: renderResumo, sons: renderSons, missoes: renderMissoes, indicar: renderIndicar }[s] || (() => { }))();
  if (s === 'cmp3') mission('comparar');
}

/* ---------- MISSÕES (8.01 a 8.05) ---------- */
const MISS = [
  { k: 'lista', g: 0, ic: 'list', bg: '#FFE08F', t: 'Crie sua primeira lista', s: 'Do jeito que você já faz', go: () => createListSheet() },
  { k: 'item', g: 0, ic: 'plus', bg: '#FFD3B0', t: 'Adicione um item', s: 'Eu separo por seção', go: () => { if (!D.lists.length) return createListSheet(); go('lista'); setTimeout(addItemSheet, 350) } },
  { k: 'carrinho', g: 0, ic: 'cart', bg: '#FFE08F', t: 'Marque um item no carrinho', s: 'Risque enquanto compra', go: () => D.lists.length ? go('lista') : createListSheet() },
  { k: 'convite', g: 0, ic: 'users', bg: '#C9DDFF', t: 'Convide alguém para a lista', s: 'Todo mundo edita junto', go: () => { if (!D.lists.length) return createListSheet(); go('lista'); setTimeout(invite, 350) } },
  { k: 'foto', g: 1, ic: 'cam', bg: '#FFD3B0', t: 'Fotografe uma lista de papel', s: 'Eu leio e separo os itens', go: () => { howSel = 'photo'; createListSheet() } },
  { k: 'comparar', g: 1, ic: 'cols', bg: '#E3D6FF', t: 'Compare 2 produtos', s: 'Descubra qual vale mais a pena', go: () => startCompare() },
  { k: 'fechar', g: 1, ic: 'check', bg: '#BFE6C9', t: 'Feche uma compra', s: 'Eu somo e divido a conta', go: () => D.lists.length ? go('lista') : createListSheet() },
  { k: 'guardar', g: 1, ic: 'home', bg: '#BFE6C9', t: 'Guarde uma compra na aba Em casa', s: 'Eu aviso antes de vencer', go: () => go('casa') },
  { k: 'validade', g: 1, ic: 'cam', bg: '#C9DDFF', t: 'Fotografe uma validade', s: 'Eu leio a data da embalagem', go: () => { go('casa'); setTimeout(validityPhoto, 350) } }
];
const MISS_EXTRA = { k: 'indicar', ic: 'send', bg: '#FFE08F', t: 'Indique o Tomatinho', s: 'Lista é melhor em dupla', go: () => go('indicar') };
const missDone = k => !!(D.missions && D.missions[k]);
const missCount = () => MISS.filter(m => missDone(m.k)).length;
function mission(k) {
  D.missions = D.missions || {}; if (D.missions[k] || !isOnb()) return; D.missions[k] = Date.now(); save();
  const m = MISS.find(x => x.k === k); if (!m) return;
  const n = missCount(), nx = MISS.find(x => !missDone(x.k));
  setTimeout(() => {
    if ($('sheet').classList.contains('show')) { toast(`Missão feita · ${n} de ${MISS.length}`); return }
    SFX.ripen(); buzz([15, 30, 15]);
    if (n === MISS.length) { go('missoes'); burst($('app'), 30); return }
    openSheet(`<div class="grab"></div><div class="mf8"><span class="mf8ok">${i8('check', 18)}</span><div><div class="s8">Missão feita · ${n} de ${MISS.length}</div><div class="t8 big">${I18N.t(m.t)}</div></div></div>
      ${nx ? `<div class="c8 mf8nx"><span class="ob8ico" style="background:${nx.bg}">${i8(nx.ic, 20)}</span><div class="tx8"><div class="s8">Próxima missão</div><div class="t8">${I18N.t(nx.t)}</div></div></div>
      <button class="ob8btn" id="mf-go">Fazer agora</button>` : ''}<button class="ob8link" id="mf-x">Depois</button>`);
    if ($('mf-go')) $('mf-go').onclick = () => { closeSheet(); setTimeout(nx.go, 250) };
    $('mf-x').onclick = closeSheet;
  }, 900);
}
function missionCard() {
  const n = missCount(); if (n >= MISS.length || D.missHide) return '';
  const nx = MISS.find(x => !missDone(x.k));
  return `<button class="ms8card" id="i-miss"><img src="img/oi/missao.png" alt=""><span class="tx8"><span class="t8">Conheça o Tomatinho</span><span class="s8">${n} de ${MISS.length} missões feitas.<br>Próxima: ${I18N.t(nx.t).toLowerCase()}</span><span class="ms8bar"><i style="width:${n / MISS.length * 100}%"></i></span></span><span class="ms8cv">${i8('right', 20)}</span></button>`;
}
let missMore = false;
function renderMissoes() {
  const n = missCount(), all = n === MISS.length;
  const row = m => `<div class="ms8row ${missDone(m.k) ? 'done' : ''}"><span class="ob8ico" style="background:${m.bg}">${i8(m.ic, 20)}</span><span class="tx8"><span class="t8">${I18N.t(m.t)}</span><span class="s8">${I18N.t(m.s)}</span></span>${missDone(m.k) ? `<span class="ms8ok">${i8('check', 16)}</span>` : `<button class="ms8do" data-mk="${m.k}">Fazer</button>`}</div>`;
  const group = (title, arr) => {
    const done = arr.filter(m => missDone(m.k)), todo = arr.filter(m => !missDone(m.k));
    const doneRow = done.length > 1 ? `<div class="ms8row done"><span class="ob8ico" style="background:#FFE08F">${i8('cart', 20)}</span><span class="tx8"><span class="t8">${done.length} missões feitas</span><span class="s8">${done.map(m => I18N.t(m.t).split(' ').slice(-1)[0]).join(', ')}</span></span><span class="ms8ok">${i8('check', 16)}</span></div>` : done.map(row).join('');
    return `<div class="lab8">${title}</div><div class="c8">${doneRow}${todo.map(row).join('')}</div>`;
  };
  const g0 = MISS.filter(m => m.g === 0), g1 = MISS.filter(m => m.g === 1), g1show = missMore ? g1 : g1.slice(0, Math.max(2, g1.filter(missDone2 => missDone(missDone2.k)).length + 2));
  $('msbody').innerHTML = `<div class="ms8top">${cb8('ms-back', 'back', 'Voltar')}<div class="tt8" style="margin:0">Missões</div></div>
    ${all ? `<div class="ms8all"><img src="img/m/feliz.png" alt=""><div class="s8">${MISS.length} de ${MISS.length} missões</div><div class="tt8">Missões completas!</div><div class="es8">Lista, foto, carrinho e validade: agora é com você. Vamos ao mercado?</div><button class="ob8btn" id="ms-home">Voltar ao início</button><button class="ob8btn wht" id="ms-ind">Indicar o Tomatinho</button></div>`
      : `<div class="c8 ms8head"><img src="img/oi/missao.png" alt=""><div class="tx8"><div class="t8">${n} de ${MISS.length} feitas</div><div class="s8">Cada missão mostra um jeito de usar o app.</div><div class="ms8bar"><i style="width:${n / MISS.length * 100}%"></i></div></div></div>
      ${group('Para começar', g0)}${group('No dia a dia', g1show)}${!missMore && g1show.length < g1.length ? `<button class="ob8link" id="ms-more">Mais ${g1.length - g1show.length} missões</button>` : ''}
      ${missMore || g1show.length === g1.length ? `<div class="lab8">Extra</div><div class="c8">${row(MISS_EXTRA)}</div><div class="es8" style="text-align:center;margin:8px 0 24px">É só um tour: cada missão te mostra um jeito novo de usar o Tomatinho.</div>` : ''}`}`;
  $('ms-back').onclick = () => { SFX.whoosh(); go('inicio') };
  if ($('ms-more')) $('ms-more').onclick = () => { missMore = true; SFX.tap(); renderMissoes() };
  if ($('ms-home')) $('ms-home').onclick = () => { D.missHide = 1; save(); go('inicio') };
  if ($('ms-ind')) $('ms-ind').onclick = () => go('indicar');
  document.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const m = MISS.concat(MISS_EXTRA).find(x => x.k === b.dataset.mk); SFX.tap(); m.go() });
}
// quando cada coisa acontece, marca a missão
{ const _nl = newList; newList = function (...a) { const r = _nl(...a); mission('lista'); return r };
  const _ai = addItem; addItem = function (...a) { const r = _ai(...a); if (r) mission('item'); return r };
  const _th = toHome; toHome = function (...a) { const r = _th(...a); if (r && (r.length || r > 0)) mission('guardar'); return r };
  const _tg = toggleItem; toggleItem = function (id) { _tg(id); const t = L() && L().items.find(i => i.id === id); if (t && t.on) mission('carrinho') };
  const _ia = callIA; callIA = async function (d, mode) { const out = await _ia(d, mode); try { if (out && out._status === 200) { if (mode === 'lista') mission('foto'); if (mode === 'validade' && out.legivel) mission('validade') } } catch (e) { } return out };
  const _inv = invite; invite = function (...a) { const r = _inv.apply(this, a); mission('convite'); return r };
}

/* ---------- INÍCIO: missões, compra concluída (2.09) e lembrete do que faltou ---------- */
function renderInicio() {
  fabNew('s-inicio'); setAv();
  $('i-hi').innerHTML = D.lists.length ? hello() : 'Oi' + (D.settings.name ? ', ' + esc(D.settings.name) : '') + '!';
  let h = '';
  const soon = (D.home || []).filter(x => daysLeft(x) >= 0 && daysLeft(x) <= 1);
  if (soon.length) { const today = soon.some(x => daysLeft(x) === 0); h += `<button class="alert8" id="i-due"><img src="img/m/oi.png" alt=""><div><b>${soon.length} ${plural(soon.length, 'item vence', 'itens vencem')} ${today ? 'hoje' : 'amanhã'}</b><span>Confira na aba Em casa.</span></div></button>` }
  const last = (D.history || []).slice(-1)[0], showDone = last && !last.seen && Date.now() - (last.date || 0) < 2 * DAY;
  if (showDone) { const n = (last.items || []).length; h += `<div class="c8 dn8"><div class="dn8h"><img src="img/oi/feita.png" alt=""><div><div class="ok8">${i8('check', 14)} Compra concluída</div><div class="t8">${esc(last.list || 'Compra')}</div><div class="s8">${n} ${plural(n, 'item', 'itens')} · ${money(last.total)}</div></div></div><div class="es8">A lista está em Concluídas. Se usar de novo, os itens voltam desmarcados.</div><div class="dn8a"><button class="ob8btn" id="dn-again">${i8('repeat', 20)} Usar de novo</button><button class="ob8btn wht" id="dn-res">Abrir resumo</button></div></div>` }
  const lt = laterAll();
  if (lt.length && D.lists.length) h += `<button class="c8 lt8" id="i-later"><span class="ob8ico" style="background:#FFE08F">${i8('bell', 20)}</span><span class="tx8"><span class="t8">Faltou no mercado</span><span class="s8">${lt.slice(0, 3).map(x => esc(x.t.name.toLowerCase())).join(', ')}${lt.length > 3 ? '…' : ''} · para a próxima compra</span></span>${i8('right', 20)}</button>`;
  if (!D.lists.length) {
    h += missionCard() + `<div class="empty8"><img src="img/m/dormindo.png" alt=""><div class="et8">Nenhuma lista ainda</div><div class="es8">Me acorde criando a primeira: fale, fotografe, cole ou digite.</div><button class="btn3" id="i-new">${i8('plus', 20)} Criar lista</button></div>`;
    $('i-body').innerHTML = h; $('i-new').onclick = createListSheet;
  } else {
    const ls = D.lists.slice().sort((a, b) => (b.id === D.active) - (a.id === D.active)).slice(0, 3);
    h += missionCard() + `<div class="sh8"><span>Suas listas</span><button class="lk8" id="i-all">Todas as listas</button></div>${ls.map(l => listCard(l, l.id === D.active)).join('')}<div id="remindslot"></div>`;
    $('i-body').innerHTML = h; $('i-all').onclick = () => { SFX.whoosh(); go('listas') }; wireListCards($('i-body'));
    delete $('remindslot').dataset.k; renderReminder();
  }
  if ($('i-due')) $('i-due').onclick = () => { SFX.whoosh(); go('casa') };
  if ($('i-miss')) $('i-miss').onclick = () => { SFX.whoosh(); go('missoes') };
  if ($('i-later')) $('i-later').onclick = laterAllSheet;
  if (showDone) { $('dn-again').onclick = () => { last.seen = 1; save(); useAgain(last.id) }; $('dn-res').onclick = () => { last.seen = 1; save(); resumoId = last.id; go('resumo') } }
}

/* ---------- "Não achei no mercado": lembrete na Início e ao criar uma lista nova, nunca grudado nos itens ---------- */
function laterAll() { const out = []; D.lists.forEach(l => l.items.forEach(t => { if (t.later) out.push({ l, t }) })); return out }
function laterAllSheet() {
  const lt = laterAll(); if (!lt.length) { closeSheet(); rerender(); return }
  openSheet(`<div class="grab"></div><div class="sht8"><div><div class="t8 big">Para a próxima compra</div><div class="s8">Não tinha no mercado. Quando você criar ou abrir a próxima lista, eu lembro.</div></div>${cb8('la-x', 'x', 'Fechar')}</div>
   <div class="c8">${lt.map(({ l, t }) => `<div class="pr8"><span class="tx8"><span class="t8">${esc(t.name)}</span><span class="s8">${esc(l.name)} · ${esc(t.aisle)}</span></span><button class="ms8do" data-lb="${t.id}">Voltar à lista</button><button class="cb8 sm" data-ld="${t.id}" aria-label="Tirar ${esc(t.name)}">${i8('trash', 18)}</button></div>`).join('')}</div>`);
  $('la-x').onclick = closeSheet;
  const find = id => laterAll().find(x => x.t.id === id);
  document.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => { const x = find(b.dataset.lb); if (x) { delete x.t.later; save(); SFX.add() } laterAllSheet(); rerender() });
  document.querySelectorAll('[data-ld]').forEach(b => b.onclick = () => { const x = find(b.dataset.ld); if (x) { x.l.items = x.l.items.filter(i => i.id !== x.t.id); save(); SFX.crumple() } laterAllSheet(); rerender() });
}
function renderLater() {
  const l = L(), slot = $('laterslot'); if (!slot || !l) return;
  // só numa lista diferente da que tem o item guardado, e se ele ainda não estiver nela
  const have = new Set(l.items.map(i => norm(i.name))), lt = laterAll().filter(x => x.l.id !== l.id && !have.has(norm(x.t.name)));
  if (!lt.length) { slot.innerHTML = ''; return }
  slot.innerHTML = `<div class="c8 lt8 in"><span class="ob8ico" style="background:#FFE08F">${i8('bell', 20)}</span><span class="tx8"><span class="t8">Faltou na última compra</span><span class="s8">${lt.slice(0, 3).map(x => esc(x.t.name.toLowerCase())).join(', ')}${lt.length > 3 ? '…' : ''}</span></span><button class="ms8do" id="lt-add">Adicionar</button></div>`;
  $('lt-add').onclick = () => { lt.forEach(({ l: o, t }) => { o.items = o.items.filter(i => i.id !== t.id); delete t.later; t.on = false; l.items.push(t) }); save(); SFX.add(); toast(`${lt.length} ${plural(lt.length, 'item voltou', 'itens voltaram')} para esta lista.`); renderLista() };
}

/* ---------- Toque longo numa lista (com Apagar lista, 2.05) ---------- */
function listMenu(id) {
  const l = D.lists.find(x => x.id === id); if (!l) return;
  openSheet(`<div class="grab"></div><div class="sht8"><div><div class="t8 big">${esc(l.name)}</div><div class="s8">${l.items.length} ${plural(l.items.length, 'item', 'itens')}</div></div>${cb8('lm-x', 'x', 'Fechar')}</div>
   <div class="c8">${[['lm-open', 'list', 'Abrir lista'], ['lm-inv', 'addp', 'Convidar alguém'], ['lm-ren', 'pen', 'Renomear']].map(([i, ic, t]) => `<button class="op8" id="${i}"><span class="oi8">${i8(ic, 20)}</span><span class="tx8"><span class="t8">${t}</span></span></button>`).join('')}</div>
   <div class="c8"><button class="op8 dang" id="lm-del"><span class="oi8">${i8('trash', 20)}</span><span class="tx8"><span class="t8">Apagar lista</span></span></button></div>`);
  $('lm-x').onclick = closeSheet;
  $('lm-open').onclick = () => { D.active = id; save(); closeSheet(); go('lista') };
  $('lm-inv').onclick = () => { D.active = id; save(); closeSheet(); go('lista'); setTimeout(invite, 350) };
  $('lm-ren').onclick = () => renameSheet(l);
  $('lm-del').onclick = () => delListSheet(l);
}
function renameSheet(l) {
  openSheet(`<div class="grab"></div><div class="t8 big">Renomear lista</div><input class="field" id="rn-n" value="${esc(l.name)}" autocomplete="off"><button class="ob8btn" id="rn-ok">Salvar</button><button class="ob8link" id="rn-x">Cancelar</button>`);
  setTimeout(() => $('rn-n').focus(), 300); $('rn-x').onclick = closeSheet;
  $('rn-ok').onclick = () => { const n = $('rn-n').value.trim(); if (!n) { restart($('rn-n'), 'shake'); return } l.name = n; save(); closeSheet(); SFX.stamp(); rerender() };
}
function delListSheet(l) {
  const p = peopleOf(l).filter(n => n && n.toLowerCase() !== (D.settings.name || '').toLowerCase()), n = l.items.length;
  openSheet(`<div class="grab"></div><div class="t8 big">Excluir “${esc(l.name)}”?</div><div class="s8" style="font-size:15px">${n ? `${n === 1 ? 'O item será excluído' : `Os ${n} itens serão excluídos`}` : 'A lista será excluída'}${p.length ? ` para você e para ${esc(p.join(', '))}` : ''}. Não dá para desfazer.</div>
   <button class="ob8btn" id="dl-ok">Excluir lista</button><button class="ob8btn wht" id="dl-x">Manter lista</button>`);
  $('dl-x').onclick = closeSheet;
  $('dl-ok').onclick = () => {
    D.lists = D.lists.filter(x => x.id !== l.id); if (D.active === l.id) D.active = D.lists[0] ? D.lists[0].id : null;
    save(); closeSheet(); SFX.crumple(); buzz(20); toast(`Lista “${esc(l.name)}” excluída.`); if (cur === 'lista') go('listas'); else rerender();
  };
}

/* ---------- Convidar (5.01) e Indicar (9.01, 9.02) ---------- */
function renderIndicar() {
  const url = 'https://play.google.com/store/apps/details?id=app.tomatinho.lista', text = 'Uso o Tomatinho para organizar a lista de compras. Experimente: ' + url;
  $('in-wa').innerHTML = `${i8('wa', 22)} Enviar pelo WhatsApp`; $('in-copy').innerHTML = `${i8('copy', 20)} Copiar link`; $('in-copy').disabled = false;
  $('in-back').onclick = () => { SFX.whoosh(); go(prevTabOf()) };
  $('in-wa').onclick = () => { SFX.whoosh(); mission('indicar'); window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank') };
  $('in-copy').onclick = async () => { try { await navigator.clipboard.writeText(url) } catch (e) { } mission('indicar'); SFX.plink(); $('in-copy').innerHTML = `${i8('check', 20)} Link copiado`; $('in-copy').disabled = true; toast('Link copiado. É só colar onde quiser.') };
}
let backFromIndicar = 'perfil'; const prevTabOf = () => backFromIndicar;
(() => { const b = $('share-app'); })();

/* ---------- Compra feita (6.01, 6.02) ---------- */
function finale(r) {
  lastFim = r; D.history.forEach(h => { if (h.id !== r.hid) h.seen = 1 }); save();
  $('again').textContent = I18N.t('Fechar');
  $('fm-sub').textContent = `${r.list || 'Compra'} · ${r.n} ${plural(r.n, 'item', 'itens')}`;
  $('fm-tot').textContent = money(r.paid);
  SFX.fanfare(); buzz([30, 60, 30]); setTimeout(() => burst($('fimimg'), 30), 200); restart($('fimimg'), 'bounce');
  mission('fechar');
  SPL = null; renderSplit(r);
}
function drawSplit() {
  const box = $('split'); if (!box || !SPL) return;
  const sh = splitShares(), sum = Math.round(sh.reduce((a, s) => a + s.v, 0) * 100) / 100, diff = Math.round((SPL.total - sum) * 100) / 100;
  const av = (n, i) => `<span class="av8 sm" style="background:${AVC[i % AVC.length]}">${esc((n || '?')[0].toUpperCase())}</span>`;
  let h = `<div class="c8 sp8"><div class="sp8h"><span class="t8">Dividir a conta</span><button class="sw${SPL.on ? ' on' : ''}" id="sp-on" role="switch" aria-checked="${SPL.on}" aria-label="Dividir a conta"></button></div>`;
  if (SPL.on) {
    h += `<div class="lab8" style="margin:16px 0 8px">Quem divide</div><div class="sp8p">${SPL.ppl.map((p, i) => `<button class="sp8c${p.sel ? ' on' : ''}" data-sp="${i}" aria-pressed="${p.sel}">${av(p.n, i)}<span>${esc(p.n)}</span>${p.sel ? i8('check', 16) : ''}</button>`).join('')}<button class="sp8c add" id="sp-add">${i8('plus', 16)}<span>Pessoa</span></button></div>
      <div class="seg seg8 full" style="margin-top:14px"><button class="${SPL.mode === 'igual' ? 'on' : ''}" data-md="igual">Partes iguais</button><button class="${SPL.mode === 'valor' ? 'on' : ''}" data-md="valor">Valores diferentes</button></div>`;
    if (SPL.mode === 'igual') h += `<div class="sp8r"><div><div class="s8">Cada pessoa paga</div><div class="sp8v">${money(sh.length ? sh[0].v : 0)}</div></div><div class="s8">${money(SPL.total)} ÷ ${sh.length}</div></div>`;
    else h += `<div class="sp8vals">${SPL.ppl.map((p, i) => p.sel ? `<label class="sp8row">${av(p.n, i)}<span>${esc(p.n)}</span><input class="field" data-money data-vl="${i}" inputmode="numeric" value="${p.v ? moneyMask(Math.round(p.v * 100)) : ''}" placeholder="R$ 0,00"></label>` : '').join('')}</div>
      <div class="sp8ok ${Math.abs(diff) < .01 ? 'ok' : 'bad'}">${Math.abs(diff) < .01 ? `${i8('check', 16)} Fechou certinho: ${money(SPL.total)}` : diff > 0 ? `Faltam ${money(diff)} para fechar ${money(SPL.total)}` : `Passou ${money(-diff)} de ${money(SPL.total)}`}</div>`;
  }
  box.innerHTML = h + `</div>`;
  $('sp-on').onclick = () => { SPL.on = !SPL.on; D.settings.split = SPL.on; if (SPL.on && SPL.ppl.length < 2) { drawSplit(); addSplitPerson(); return } save(); SFX.tap(); drawSplit() };
  if (!SPL.on) return keepSplit();
  box.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { const p = SPL.ppl[+b.dataset.sp]; p.sel = !p.sel; SFX.tap(); drawSplit() });
  box.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { const eq = (SPL.mode = 'igual', splitShares()); SPL.mode = b.dataset.md; if (SPL.mode === 'valor' && !SPL.ppl.some(p => p.v)) eq.forEach(x => { const p = SPL.ppl.find(q => q.n === x.n); if (p) p.v = x.v }); SFX.tap(); drawSplit() });
  box.querySelectorAll('[data-vl]').forEach(inp => inp.onchange = () => { SPL.ppl[+inp.dataset.vl].v = num(inp.value) || 0; drawSplit() });
  $('sp-add').onclick = addSplitPerson;
  keepSplit();
}

/* ---------- Café (7.04, 7.05, 7.06) ---------- */
async function coffeeSheet() {
  let pick = 1; const price = CAFES.map(c => c[2]); const P = iap();
  const draw = () => {
    openSheet(`<div class="grab"></div><div class="cf8h"><div class="t8 big">${I18N.t('Pague um café')}</div><div class="s8">${I18N.t('Seu café ajuda a manter o app grátis e sem anúncios.')}</div></div>
      <div class="cf8row">${CAFES.map((c, i) => `<button class="cf8c${i === pick ? ' on' : ''}" data-cup="${i}" aria-pressed="${i === pick}">${i === 1 ? `<span class="cf8tag">${I18N.t('Sugestão')}</span>` : ''}<span class="cf8i"><svg width="${c[3]}" height="${c[3]}" viewBox="0 0 52 52" fill="none" aria-hidden="true">${CUP}</svg></span><span class="t8">${I18N.t(c[1])}</span><span class="s8">${price[i]}</span></button>`).join('')}</div>
      <button class="ob8btn" id="cf-go">${I18N.t('Pagar um café')} ${I18N.t(CAFES[pick][1]).toLowerCase()}</button>
      <div class="s8" style="text-align:center">${I18N.t('Pagamento único pelo Google Play. Você ganha um selo no Perfil.')}</div>
      <button class="ob8link" id="cf-x">${I18N.t('Agora não')}</button>`);
    document.querySelectorAll('[data-cup]').forEach(b => b.onclick = () => { pick = +b.dataset.cup; SFX.tap(); draw() });
    $('cf-x').onclick = closeSheet; $('cf-go').onclick = pay;
  };
  const fail = () => {
    openSheet(`<div class="grab"></div><div class="cf8h"><img src="img/m/pensando.png" alt="" style="width:120px;height:auto"><div class="t8 big">Pagamento não concluído</div><div class="s8">O Google Play não confirmou. Tente de novo ou mude a forma de pagamento.</div></div>
      <button class="ob8btn" id="pf-re">Tentar de novo</button><button class="ob8link" id="pf-x">Agora não</button>`);
    $('pf-re').onclick = draw; $('pf-x').onclick = closeSheet;
  };
  const pay = async () => {
    if (!P) { closeSheet(); toast('O café é pago pela Google Play, no app Android.', 3600); return }
    $('cf-go').disabled = true;
    try {
      await P.purchaseProduct({ productIdentifier: CAFES[pick][0], productType: 'inapp', isConsumable: true });
      D.supporter = true; save(); SFX.fanfare(); coffeeThanks(); if (cur === 'perfil') renderPerfil();
    } catch (e) { const m = String((e && (e.message || e.code)) || ''); if (/cancel/i.test(m)) { if ($('cf-go')) $('cf-go').disabled = false; return } console.warn('cafe', m); fail() }
  };
  draw();
  if (P) try { const r = await P.getProducts({ productIdentifiers: CAFES.map(c => c[0]), productType: 'inapp' }); (r.products || []).forEach(p => { const i = CAFES.findIndex(c => c[0] === p.identifier); if (i >= 0 && p.priceString) price[i] = p.priceString }); if ($('cf-go')) draw() } catch (e) { }
}
function coffeeThanks() {
  openSheet(`<div class="grab"></div><div class="cf8h"><img src="img/m/cafe.png" alt="" style="width:170px;height:auto"><div class="t8 big">Café enviado!</div><div class="s8">Obrigado! Seu apoio ajuda a manter o app grátis.</div></div>
    <div class="c8 cf8selo"><span class="sup8">${i8('cup', 14)} Apoia o Tomatinho</span><span class="s8">Este selo aparece no seu Perfil</span></div>
    <button class="ob8btn" id="ct-ok">Voltar ao app</button>`);
  burst($('app'), 18); $('ct-ok').onclick = closeSheet;
}

/* no Perfil, "Indicar o Tomatinho" abre a tela 9.01 */
{ const _rp = renderPerfil; renderPerfil = function () { _rp(); const b = $('share-app'); if (b) b.onclick = () => { SFX.whoosh(); backFromIndicar = 'perfil'; go('indicar') } } }
/* "+10 tomatinhos" não existe mais (não há pontuação) */
{ const _t = toast; toast = function (m, ms) { return _t(String(m).replace(/\s*·\s*\+\d+ tomatinhos/i, ''), ms) } }

/* ---------- Pessoas na lista (5.02, 5.03) ---------- */
function renderMembros() {
  const l = LL(); if (!l || !l.id) { go('listas'); return }
  const me = D.settings.name || I18N.t('Você'), p = peopleOf(l);
  const info = l.cloud && window.Cloud && window.Cloud.peopleInfo ? window.Cloud.peopleInfo(l) : null;
  const owner = l.cloud && window.Cloud && window.Cloud.amOwner ? window.Cloud.amOwner(l) : !l.cloud;
  const av = (n, i) => `<span class="av8" style="background:${AVC[i % AVC.length]}">${esc((n || '?').trim()[0] || '?').toUpperCase()}</span>`;
  const rows = []; let i = 0;
  if (info && info.length) info.sort((x, y) => (y.you - x.you) || (y.owner - x.owner) || (x.at - y.at)).forEach(m => rows.push(`<div class="pr8">${av(m.you ? me : m.name, i++)}<span class="tx8"><span class="t8">${esc(m.you ? me + ' (você)' : m.name)}</span><span class="s8">${m.owner ? 'Criou a lista' : m.at ? 'Entrou ' + ago(m.at) : 'Na lista'}</span></span>${owner && !m.you ? `<button class="cb8 sm" data-rm="${esc(m.id)}" data-nm="${esc(m.name)}" aria-label="Opções de ${esc(m.name)}">${i8('more', 18)}</button>` : ''}</div>`));
  else (p.length ? p : [me]).forEach(n => rows.push(`<div class="pr8">${av(n, i++)}<span class="tx8"><span class="t8">${esc(n === me ? me + ' (você)' : n)}</span><span class="s8">${!p.length ? 'Criou a lista' : 'Na lista'}</span></span></div>`));
  (l.invites || []).forEach((v, k) => rows.push(`<div class="pr8"><span class="av8" style="background:#B9AA9C">${esc((v.name || '?').trim()[0] || '?').toUpperCase()}</span><span class="tx8"><span class="t8">${esc(v.name)}</span><span class="s8">Convite enviado ${ago(v.at)}</span></span><button class="ms8do" data-re="${k}">Reenviar</button></div>`));
  $('mbody').innerHTML = `<div class="ms8top">${cb8('mb-back', 'back', 'Voltar')}<div class="tt8" style="margin:0">Pessoas</div></div><div class="s8" style="margin:-4px 0 12px">Na lista “${esc(l.name)}”</div><div class="c8">${rows.join('')}</div><button class="ob8btn" id="mb-inv" style="margin-top:16px">${i8('addp', 20)} Convidar mais alguém</button>`;
  $('mb-back').onclick = () => { SFX.whoosh(); go('lista') }; $('mb-inv').onclick = invite;
  document.querySelectorAll('[data-re]').forEach(b => b.onclick = () => { const v = l.invites[+b.dataset.re]; SFX.tap(); if (window.Cloud && window.Cloud.inviteAgain && l.cloud) window.Cloud.inviteAgain(v.name); else invite() });
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const id = b.dataset.rm, nm = b.dataset.nm;
    openSheet(`<div class="grab"></div><div class="t8 big">Tirar ${esc(nm)} da lista?</div><div class="s8">${esc(nm)} não vai mais ver nem editar “${esc(l.name)}”.</div><button class="ob8btn" id="rm-go">Tirar da lista</button><button class="ob8btn wht" id="rm-x">Cancelar</button>`);
    $('rm-x').onclick = closeSheet; $('rm-go').onclick = async () => { if (await window.Cloud.removeMember(l, id)) { closeSheet(); renderMembros(); toast(`${esc(nm)} saiu da lista.`) } } });
}
/* quem já usava: conta como feito o que já fez */
(() => { try { if (!D || !isOnb()) return; D.missions = D.missions || {}; const m = D.missions, t = Date.now();
  if (D.lists.length || (D.history || []).length) m.lista = m.lista || t;
  if (D.lists.some(l => l.items.length) || (D.history || []).length) m.item = m.item || t;
  if ((D.history || []).length) { m.carrinho = m.carrinho || t; m.fechar = m.fechar || t }
  if ((D.home || []).length) m.guardar = m.guardar || t;
  if (D.lists.some(l => l.cloud && peopleOf(l).length > 1)) m.convite = m.convite || t;
  save() } catch (e) { } })();
