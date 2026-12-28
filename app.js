/* Tomatinho — lista de compras por corredor. Dados ficam só neste aparelho (localStorage). */
'use strict';
const $ = id => document.getElementById(id);
const KEY = 'tomatinho-v3';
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
  v: 3, active: null, lists: [], history: [], lastBought: {}, coins: 0,
  reminders: { snooze: {} }, settings: { name: '', sound: true, vibrate: true }, onboarded: false
});
let D;
function load() {
  try { D = JSON.parse(localStorage.getItem(KEY)) } catch (e) { D = null }
  if (!D || D.v !== 3) D = blank();
  D.settings = Object.assign({ name: '', sound: true, vibrate: true }, D.settings);
  if (!D.lists.length) { const l = newList('Compras do mês'); D.active = l.id }
}
function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch (e) { toast('Não consegui salvar neste aparelho.') } }
let saveT; function save() { clearTimeout(saveT); saveT = setTimeout(() => { saveLocal(); if (window.cloudSync) window.cloudSync() }, 120) }
function rerender() { if (!$('s-cor').classList.contains('off')) { if (curAisle && itemsOf(L(), curAisle).length) renderCor(); else go('pe') } else if (!$('s-pe').classList.contains('off')) renderPe() }
function newList(name) { const l = { id: uid(), name, goal: 0, items: [], created: Date.now() }; D.lists.push(l); return l }
const L = () => D.lists.find(l => l.id === D.active) || D.lists[0];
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

/* ===== SVGs ===== */
const TSVG = (s, badge = true) => `<svg width="${s}" height="${s}" viewBox="0 0 60 60" aria-hidden="true"><ellipse class="body" cx="30" cy="34" rx="24" ry="21" stroke-width="2.5"/><ellipse cx="21" cy="27" rx="6" ry="4" fill="#fff" opacity=".35"/><path d="M30 14l4-6 1 7 7-2-4 6 7 2-8 2 1 6-6-4-6 4 1-6-8-2 7-2-4-6 7 2z" fill="#58B26F" stroke="#3E7B4F" stroke-width="1.5" stroke-linejoin="round"/>${badge ? '<g class="badge"><circle cx="47" cy="47" r="11" fill="#fff" stroke="#3E9B6A" stroke-width="2.5"/><path d="M42 47.5l3.5 3.5 6.5-7" fill="none" stroke="#3E9B6A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>' : ''}</svg>`;
const MINI = `<svg viewBox="0 0 60 60" width="26" height="26"><ellipse cx="30" cy="34" rx="24" ry="21" fill="#E0453A" stroke="#B3261E" stroke-width="3"/><ellipse cx="21" cy="27" rx="6" ry="4" fill="#fff" opacity=".4"/><path d="M30 14l4-6 1 7 7-2-4 6 7 2-8 2 1 6-6-4-6 4 1-6-8-2 7-2-4-6 7 2z" fill="#58B26F" stroke="#3E7B4F" stroke-width="2"/><circle cx="23" cy="36" r="2.2" fill="#3B2A20"/><circle cx="37" cy="36" r="2.2" fill="#3B2A20"/><path d="M26 42q4 3 8 0" fill="none" stroke="#3B2A20" stroke-width="2" stroke-linecap="round"/></svg>`;
const CHK = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function restart(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls) }

/* ===== NAVEGAÇÃO ===== */
let curAisle = null, lastRipened = null;
function go(s, arg) {
  const map = { listas: 's-listas', pe: 's-pe', cor: 's-cor', busca: 's-busca', oi: 's-oi', cmp1: 's-cmp1', cmp2: 's-cmp2', cmp3: 's-cmp3', fim: 's-fim' };
  Object.values(map).forEach(id => $(id).classList.add('off')); $(map[s]).classList.remove('off');
  if (s === 'pe') renderPe(arg); if (s === 'cor') renderCor(); if (s === 'cmp1') renderCmp1(); if (s === 'cmp2') renderCmp2(); if (s === 'cmp3') runCmp3(); if (s === 'fim') finale(arg); if (s === 'busca') openSearch(); if (s === 'listas') renderListas(); if (s === 'oi') renderOi();
}

/* ===== INÍCIO ===== */
function renderTop() {
  const l = L();
  $('listpill').innerHTML = `<span aria-hidden="true">🛒</span> ${esc(l.name)}${l.cloud ? ' <span aria-label="lista compartilhada">👥</span>' : ''} <span aria-hidden="true" style="color:var(--mut)">▾</span>`;
  $('streak').textContent = streak(); $('coins').textContent = D.coins;
}
function renderPe(ripened) {
  const l = L(); renderTop();
  const st = states(l), v = $('vine');
  const ripe = st.filter(x => x[1] === 'ripe').length;
  $('prog').textContent = st.length ? `${ripe} de ${st.length} corredores prontos` : 'Lista vazia';
  renderPeople();
  updGoal();
  if (!st.length) {
    v.style.height = 'auto';
    v.innerHTML = `<div class="empty"><img src="img/sonolento.png" alt=""><div class="h" style="font-size:24px">Lista vazinha</div><div style="font-weight:700;color:var(--mut);line-height:1.4">Digite um item aqui embaixo. Eu coloco no corredor certo.</div></div>`;
  } else {
    const W = v.clientWidth || 390, gap = 112, top = 56, H = top + st.length * gap + 10;
    const pts = st.map((_, i) => [i % 2 ? W * .68 : W * .32, top + i * gap]);
    let d = `M${W * .5} -10`; let prev = [W * .5, -10];
    pts.forEach(p => { d += ` C ${prev[0]} ${prev[1] + 55}, ${p[0]} ${p[1] - 55}, ${p[0]} ${p[1]}`; prev = p });
    d += ` C ${prev[0]} ${prev[1] + 40}, ${W * .5} ${H - 20}, ${W * .5} ${H}`;
    let leaves = ''; pts.forEach((p, i) => { if (i === pts.length - 1) return; const q = pts[i + 1], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, s = i % 2 ? 1 : -1; leaves += `<path d="M${mx} ${my}c${s * 22} -10 ${s * 38} -2 ${s * 44} 12 ${-s * 18} 6 ${-s * 34} 2 ${-s * 44} -12z" fill="#7DBB6C" stroke="#4E8A47" stroke-width="2"/>` });
    let h = `<svg class="stem" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="#5E9B57" stroke-width="9" stroke-linecap="round"/><path class="flow" d="${d}" fill="none" stroke="#8FC77F" stroke-width="3" stroke-linecap="round"/>${leaves}</svg>`;
    st.forEach(([a, s], i) => {
      const [x, y] = pts[i], n = itemsOf(l, a).length, done = itemsOf(l, a).filter(t => t.on).length, size = s === 'cur' ? 74 : s === 'ripe' ? 60 : 52, left = i % 2 === 0;
      h += `<div class="tom ${s}" data-a="${esc(a)}" role="button" aria-label="${esc(a)}: ${done} de ${n}" style="left:${x}px;top:${y}px">${TSVG(size)}</div>`;
      if (s === 'cur') h += `<div class="card callout ${ripened ? '' : 'pop'}" style="top:${y}px;${left ? `left:${x + 52}px` : `right:${W - x + 52}px`}"><div style="font-weight:900;font-size:16px">${esc(a)}</div><div style="font-weight:800;font-size:12px;color:#C2410C">${done ? 'Amadurecendo' : 'Próximo'} · ${done} de ${n}</div><button class="btn3 sm" data-open="${esc(a)}">Abrir corredor</button></div>`;
      else h += `<div class="tlabel" data-a="${esc(a)}" style="top:${y}px;${left ? `left:${x + 42}px` : `right:${W - x + 42}px;text-align:right`}">${esc(a)}<small style="color:${s === 'ripe' ? '#3E7B4F' : '#9A8676'}">${s === 'ripe' ? 'Maduro · pronto' : `Verde · ${n} ${n === 1 ? 'item' : 'itens'}`}</small></div>`;
    });
    v.style.height = H + 'px'; v.innerHTML = h;
    v.querySelectorAll('.tom,.tlabel').forEach(t => t.onclick = () => { const tm = v.querySelector(`.tom[data-a="${CSS.escape(t.dataset.a)}"]`); restart(tm, 'wobble'); SFX.plink(); buzz(8); setTimeout(() => openAisle(t.dataset.a), 260) });
    v.querySelectorAll('[data-open]').forEach(b => b.onclick = e => { e.stopPropagation(); openAisle(b.dataset.open) });
    if (ripened) {
      const t = v.querySelector(`.tom[data-a="${CSS.escape(ripened)}"]`);
      if (t) {
        t.classList.replace('ripe', 'cur');
        const scroller = $('pescroll'); scroller.scrollTo({ top: Math.max(0, parseFloat(t.style.top) - 160), behavior: reduced() ? 'auto' : 'smooth' });
        setTimeout(() => { t.classList.replace('cur', 'ripe'); t.classList.add('ripen'); SFX.stamp(); buzz([15, 30, 15]); burst(t, 14) }, 450);
        setTimeout(() => { const n = v.querySelector('.tom.cur'); if (n) { n.classList.add('ripen'); SFX.plink() } }, 1100);
        if (ripe === st.length) setTimeout(() => { toast('Todos os corredores maduros! Hora de fechar a compra.'); SFX.fanfare() }, 1400);
      }
    }
  }
  const all = st.length && ripe === st.length, anyOn = l.items.some(i => i.on);
  $('finishrow').innerHTML = anyOn ? `<button class="btn3 ${all ? 'green' : 'white'}" id="finish" style="${all ? '' : 'color:var(--ink)'}">${all ? 'Fechar compra' : 'Fechar compra agora'}</button>` : '';
  if (anyOn) $('finish').onclick = closePurchase;
  renderLater(); renderReminder();
}
function openAisle(a) { curAisle = a; SFX.whoosh(); go('cor') }

/* ===== META ===== */
const hasGoal = l => +l.goal > 0;
function updGoal() {
  const l = L(), sp = spentOf(l), pl = plannedOf(l), m = $('gm');
  m.style.display = hasGoal(l) ? '' : 'none';
  if (!hasGoal(l)) { $('goalv').textContent = 'Sem meta'; $('goals').textContent = `${money(sp)} no carrinho` + (pl ? ` · lista toda ${money(pl)}` : ''); $('editgoal').textContent = 'DEFINIR'; return }
  $('editgoal').textContent = 'EDITAR';
  m.querySelector('i').style.width = Math.min(100, sp / l.goal * 100) + '%';
  m.classList.toggle('warn', sp >= l.goal * .8 && sp <= l.goal); m.classList.toggle('over', sp > l.goal);
  $('goalv').textContent = 'Meta: ' + money(l.goal);
  $('goals').textContent = sp > l.goal ? `${money(sp)} no carrinho · passou ${money(sp - l.goal)}` : `${money(sp)} no carrinho · faltam ${money(l.goal - sp)}` + (pl > l.goal ? ' · a lista toda passa da meta' : '');
}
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
  slot.innerHTML = `<div class="remind in"><img src="img/curioso.png" alt=""><div class="bub">${bubble}<div class="acts"><button class="btn3 sm green" id="r-yes">Adicionar</button><button class="btn3 sm white" id="r-no" style="color:var(--mut)">Agora não</button></div></div></div>`;
  setTimeout(() => { SFX.plink(); buzz(8) }, 300);
  $('r-yes').onclick = () => { addItem(c.name, c.qty || 1, c.aisle, c.price || 0); slot.innerHTML = ''; toast(`${esc(c.name)} adicionado em ${esc(c.aisle)}.`); renderPe() };
  $('r-no').onclick = () => { D.reminders.snooze[c.k] = monthKey(); save(); slot.innerHTML = ''; SFX.tuck(); toast('Tudo bem! Lembro de novo no mês que vem.'); renderReminder() };
}

/* ===== ITENS ===== */
function addItem(name, qty = 1, aisle, price = 0) {
  const l = L(); name = name.trim(); if (!name) return;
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
  renderPe();
};
const itemLine = t => `${t.qty > 1 ? t.qty + (t.unit ? ' ' + esc(t.unit) : ' un.') : (t.unit ? '1 ' + esc(t.unit) : '1 un.')}${t.price ? ' · ' + money(t.price) : ' · sem preço'}${t.on && t.by ? ' · ✓ ' + esc(t.by) : ''}`;
function renderCor() {
  const l = L(), a = curAisle, its = itemsOf(l, a);
  if (!its.length) { go('pe'); return }
  $('cname').textContent = a;
  $('ctom').innerHTML = `<div class="tom static green" id="htom">${TSVG(64)}</div>`;
  const box = $('items');
  box.innerHTML = its.map(t => `<div class="card it ${t.on ? 'on' : ''}" data-id="${t.id}"><div class="chk" role="checkbox" tabindex="0" aria-checked="${t.on}" aria-label="Marcar ${esc(t.name)}">${CHK}</div><div class="tx" style="flex:1;min-width:0;cursor:pointer"><div class="nm">${esc(t.name)}</div><div class="q">${itemLine(t)}</div></div><button class="more" aria-label="Ações de ${esc(t.name)}">•••</button></div>`).join('')
    + `<button class="card row" id="additem" style="justify-content:center;color:var(--red);font-weight:900;box-shadow:none;border-style:dashed;flex:none">+ Adicionar item em ${esc(a)}</button>`;
  box.querySelectorAll('.it').forEach(el => {
    const id = el.dataset.id; const tg = () => toggle(id, el);
    el.querySelector('.chk').onclick = tg; el.querySelector('.chk').onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tg() } };
    longPress(el, () => itemMenu(id));
    el.querySelector('.tx').onclick = () => { if (el._lp) { el._lp = false; return } tg() }; el.querySelector('.more').onclick = e => { e.stopPropagation(); itemMenu(id) }
  });
  $('additem').onclick = () => editSheet(null);
  updCor();
}
function updCor() {
  const l = L(), its = itemsOf(l, curAisle), d = its.filter(t => t.on).length, n = its.length;
  $('cbar').style.width = (n ? d / n * 100 : 0) + '%'; $('ccount').textContent = `${d} de ${n}`;
  const allOn = l.items.filter(i => i.on).length;
  $('bagt').textContent = `Sacola: ${allOn} de ${l.items.length} ${l.items.length === 1 ? 'item' : 'itens'}`;
  const sp = spentOf(l), bb = $('bagbar'); $('bagbar').parentElement.style.display = hasGoal(l) ? '' : 'none'; bb.style.width = Math.min(100, sp / l.goal * 100) + '%'; bb.style.background = sp > l.goal ? '#E0453A' : sp >= l.goal * .8 ? '#FA855A' : 'var(--peach)';
  $('bags').textContent = hasGoal(l) ? `${money(sp)} de ${money(l.goal)} da meta` : `${money(sp)} no carrinho`;
  const ht = $('htom'); if (ht) { ht.classList.remove('green', 'half', 'ripe'); ht.classList.add(n && d === n ? 'ripe' : d > 0 ? 'half' : 'green') }
}
function flyToBag(from) {
  if (reduced()) return Promise.resolve();
  const app = $('app').getBoundingClientRect(), f = from.getBoundingClientRect(), t = $('bagimg').getBoundingClientRect();
  const el = document.createElement('div'); el.className = 'flyer'; el.innerHTML = MINI; $('app').appendChild(el);
  const x0 = f.left - app.left + 11, y0 = f.top - app.top + 11, x1 = t.left - app.left + 15, y1 = t.top - app.top + 14, mx = (x0 + x1) / 2 - 40, my = Math.min(y0, y1) - 120;
  const kf = []; for (let s = 0; s <= 12; s++) { const u = s / 12, x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * mx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * my + u * u * y1; kf.push({ transform: `translate(${x}px,${y}px) rotate(${u * 360}deg) scale(${1 + .4 * Math.sin(u * Math.PI) - u * .3})` }) }
  return new Promise(r => { el.animate(kf, { duration: 650, easing: 'cubic-bezier(.5,0,.5,1)' }).onfinish = () => { el.remove(); r() } });
}
let combo = 0;
function toggle(id, el) {
  const l = L(), t = l.items.find(i => i.id === id); if (!t) return; t.on = !t.on; save();
  el.querySelector('.chk').setAttribute('aria-checked', t.on);
  if (t.on) {
    combo++; D.coins++; el.classList.add('on'); SFX.pop(combo); buzz(10);
    const f = document.createElement('div'); f.className = 'float'; f.textContent = combo > 1 ? `+1 na sacola · combo x${combo}` : '+1 na sacola'; el.appendChild(f); setTimeout(() => f.remove(), 1200);
    updCor();
    flyToBag(el.querySelector('.chk')).then(() => { restart($('bag'), 'gulp'); SFX.drop(); checkGoal(); if (itemsOf(l, curAisle).every(x => x.on)) aisleDone() });
    return;
  }
  combo = 0; el.classList.remove('on'); SFX.tuck(); buzz(5); restart(el, 'shake'); updCor(); updGoal();
}
function aisleDone() {
  const ht = $('htom'); restart(ht, 'ripen'); SFX.ripen(); buzz([20, 40, 20]); burst(ht, 22);
  D.coins += 10; save();
  const bag = $('bag'); bag.classList.add('done'); $('bagt').textContent = `${curAisle} maduro! +10 tomatinhos`;
  const a = curAisle;
  setTimeout(() => { combo = 0; bag.classList.remove('done'); if (!$('s-cor').classList.contains('off')) go('pe', a) }, 1700);
}
function itemMenu(id) {
  const t = L().items.find(i => i.id === id);
  openSheet(`<div class="grab"></div><div style="display:flex;align-items:center;gap:12px"><div class="h" style="font-size:22px;flex:1">${esc(t.name)}</div><div style="font-weight:800;color:var(--mut)">${itemLine(t)}</div></div>
   <div class="card" style="overflow:hidden"><button class="row" id="m-miss">Não tinha no mercado</button><button class="row" id="m-ed">Editar item</button><button class="row" id="m-cmp">Comparar com outra marca</button><button class="row" id="m-del" style="color:#B3261E">Apagar da lista</button></div>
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
   <div><div class="flab">Preço total (R$)</div><input class="field" id="e-pr" inputmode="decimal" value="${t.price ? String(t.price).replace('.', ',') : ''}" placeholder="0,00"></div>
   <div><div class="flab">Corredor</div><div class="chips" id="e-c">${AISLES.map(x => `<button class="chip ${x === dest ? 'on' : ''}" data-a="${x}">${x}</button>`).join('')}</div></div>
   <button class="btn3" id="e-s">${isNew ? 'Adicionar à lista' : 'Salvar alterações'}</button>`);
  if (isNew) setTimeout(() => $('e-n').focus(), 350);
  document.querySelectorAll('#e-c .chip').forEach(c => c.onclick = () => { dest = c.dataset.a; document.querySelectorAll('#e-c .chip').forEach(x => x.classList.toggle('on', x === c)); SFX.plink() });
  const bump = () => { $('e-q').textContent = qty; restart($('e-q'), 'bounce'); SFX.tick(); buzz(5) };
  $('e-m').onclick = () => { qty = Math.max(1, qty - 1); bump() }; $('e-p').onclick = () => { qty++; bump() };
  $('e-n').oninput = () => { if (isNew && !dest_touched) { const g = guessAisle($('e-n').value); if (g !== 'Outros') { dest = g; document.querySelectorAll('#e-c .chip').forEach(x => x.classList.toggle('on', x.dataset.a === g)) } } };
  let dest_touched = false; document.querySelectorAll('#e-c .chip').forEach(c => c.addEventListener('click', () => dest_touched = true));
  $('e-s').onclick = () => {
    const name = $('e-n').value.trim(); if (!name) { restart($('e-n'), 'shake'); return }
    const price = parseFloat(($('e-pr').value || '0').replace(/[^0-9,.]/g, '').replace(',', '.')) || 0;
    if (isNew) { const it = addItem(name, qty, dest, price); if (it) { it.unit = $('e-u').value.trim(); it.qty = qty; it.price = price } toast(`${esc(name)} adicionado em ${esc(dest)}.`) }
    else { Object.assign(t, { name, qty, unit: $('e-u').value.trim(), price, aisle: dest }); SFX.stamp(); toast(dest === curAisle ? 'Item atualizado.' : `Movido para ${esc(dest)}.`) }
    save(); closeSheet(); buzz(10);
    if (!$('s-cor').classList.contains('off')) renderCor(); else renderPe();
  };
}
function delConfirm(id) {
  const l = L(), t = l.items.find(i => i.id === id);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/pensativo.png" style="width:64px;height:64px" alt=""><div><div class="h" style="font-size:22px">Apagar ${esc(t.name)}?</div><div style="font-weight:700;color:var(--mut);font-size:14px">Ele sai desta lista. Dá para desfazer logo depois.</div></div></div>
   <button class="btn3" id="d-y">Apagar item</button><button class="btn3 white" id="d-n" style="color:var(--ink)">Manter na lista</button>`);
  $('d-n').onclick = closeSheet;
  $('d-y').onclick = () => {
    closeSheet(); const el = document.querySelector(`.it[data-id="${id}"]`); if (el) el.classList.add('gone'); SFX.crumple(); buzz([10, 20, 10]);
    const idx = l.items.indexOf(t);
    setTimeout(() => { l.items.splice(l.items.indexOf(t), 1); save(); if (!$('s-cor').classList.contains('off')) renderCor(); updGoal() }, 380);
    toast(`${esc(t.name)} apagado.<button class="undo" id="undo">DESFAZER</button>`, 4500);
    setTimeout(() => { const u = $('undo'); if (u) u.onclick = () => { if (!l.items.includes(t)) l.items.splice(Math.min(idx, l.items.length), 0, t); curAisle = t.aisle; save(); SFX.undo(); buzz(8); toast('Voltou para a lista!'); if (!$('s-cor').classList.contains('off')) renderCor(); else renderPe() } }, 30);
  };
}

/* ===== COMPARAR (sem internet: preço, tamanho e rótulo) ===== */
const PRIO = [['⚖', 'Melhor equilíbrio', 'Preço, nutrição e ingredientes juntos', 'Vamos considerar todos os critérios para encontrar uma opção equilibrada!'],
['$', 'Economizar', 'Menor preço por grama ou litro', 'Vou caçar o menor preço por grama pra você!'],
['♥', 'Melhor perfil nutricional', 'Menos açúcar por 100 g', 'Vou olhar o açúcar com lupa!'],
['≡', 'Ingredientes', 'Lista mais curta e sem aditivos', 'Quanto menos ingredientes, melhor. Deixa comigo!']];
let CMP = { prio: 0, prods: [], from: null };
const blankProd = () => ({ name: '', price: '', size: '', sugar: '', ingr: '', status: 'empty', manual: false });
function startCompare(item) { const a = blankProd(); if (item) { a.hint = item.name; if (item.price) a.price = String(Math.round(item.price / (item.qty || 1) * 100) / 100).replace('.', ',') } CMP = { prio: CMP.prio, from: item ? item.id : null, prods: [a, blankProd()] }; go('cmp1') }
function renderCmp1() {
  $('opts').innerHTML = PRIO.map((p, i) => `<div class="card opt ${i === CMP.prio ? 'on' : ''}" data-i="${i}" role="radio" tabindex="0" aria-checked="${i === CMP.prio}"><div style="width:44px;height:44px;border-radius:14px;background:#F6F1E8;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:#2D7F93">${p[0]}</div><div style="flex:1"><div style="font-weight:900;font-size:16px">${p[1]}</div><div style="font-weight:700;font-size:13px;color:var(--mut)">${p[2]}</div></div><div class="rad"></div></div>`).join('');
  $('cmpsay').textContent = PRIO[CMP.prio][3];
  document.querySelectorAll('#opts .opt').forEach(o => o.onclick = () => { CMP.prio = +o.dataset.i; SFX.plink(); buzz(6); renderCmp1(); restart($('cmpm'), 'bounce') });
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
    if (p.status === 'loading') return `<div class="card prod" data-i="${i}">${head}<div class="scanwait"><img src="img/curioso.png" alt="" class="wob"><div>Procurando o código <b>${esc(p.ean)}</b>…</div></div></div>`;
    if (p.status === 'ok') return `<div class="card prod" data-i="${i}">${head}
      <div style="display:flex;gap:12px;align-items:center">${p.img ? `<img src="${esc(p.img)}" alt="" class="pimg">` : `<div class="pimg" style="display:flex;align-items:center;justify-content:center;font-size:26px">🛒</div>`}
      <div style="flex:1;min-width:0"><div style="font-weight:900;font-size:16px;line-height:1.2">${esc(p.name)}</div><div style="font-weight:700;font-size:13px;color:var(--mut)">${esc([p.brand, p.qtyText].filter(Boolean).join(' · '))}</div></div></div>
      <div style="display:flex;flex-wrap:wrap;gap:6px">${p.nutri ? chip('Nutri-Score ' + p.nutri.toUpperCase(), NUTRI[p.nutri]) : ''}${p.sugar !== '' ? chip(String(p.sugar).replace('.', ',') + ' g açúcar/100g') : ''}${p.ingr !== '' ? chip(p.ingr + ' ingredientes') : ''}${p.add !== undefined && p.add !== '' ? chip(p.add + ' aditivos') : ''}</div>
      <div><div class="flab">Preço na prateleira (R$)</div><input class="field h" data-k="price" inputmode="decimal" value="${esc(p.price)}" placeholder="0,00" style="font-size:22px"></div></div>`;
    if (p.status === 'notfound' || p.manual) return `<div class="card prod" data-i="${i}">${head}${p.status === 'notfound' ? `<div style="font-weight:800;font-size:14px;color:#B3261E">Não achei o código ${esc(p.ean)}. Preencha à mão:</div>` : ''}${manualForm(p, i)}</div>`;
    return `<div class="card prod empty" data-i="${i}">${head}
      <button class="btn3 scanbtn" data-scan="${i}"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 8v8M10 8v8M13 8v8M16 8v8" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>${p.hint ? 'Escanear ' + esc(p.hint.toLowerCase()) : 'Escanear código de barras'}</button>
      <button class="linkbtn" data-man="${i}" style="color:var(--mut);font-size:14px">ou digitar os dados</button></div>`;
  }).join('');
  $('prods').querySelectorAll('input').forEach(inp => inp.oninput = () => { CMP.prods[+inp.closest('.prod').dataset.i][inp.dataset.k] = inp.value });
  $('prods').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const i = +b.dataset.rm, p = CMP.prods[i]; if (p.status === 'empty' && !p.manual) CMP.prods.splice(i, 1); else CMP.prods[i] = Object.assign(blankProd(), { price: p.status === 'ok' ? '' : p.price, hint: p.hint }); SFX.tuck(); renderCmp2() });
  $('prods').querySelectorAll('[data-scan]').forEach(b => b.onclick = () => openScanner(+b.dataset.scan));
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
const num = v => parseFloat(String(v).replace(',', '.'));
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
  const card = (p, i) => `<div class="card pc" id="pc${i}"><div class="crown">★ MELHOR</div>${p.img ? `<img src="${esc(p.img)}" alt="" style="width:56px;height:56px;object-fit:contain;align-self:center;border-radius:10px;background:#fff">` : ''}<div style="font-weight:900;font-size:14px;line-height:1.25;min-height:36px">${esc(p.name)}</div><div class="h" style="font-size:22px">${money(p.pr)}</div><div style="font-size:12px;font-weight:800;color:var(--mut)">${bySize ? money(p.unit) + ' / 100 g' : ''}</div>${!isNaN(p.sugar0) ? `<div style="font-size:12px;font-weight:800;color:var(--mut)">${String(p.sugar0).replace('.', ',')} g açúcar/100 g</div>` : ''}${p.nutri ? `<div style="font-size:12px;font-weight:900;color:var(--mut)">Nutri-Score ${p.nutri.toUpperCase()}</div>` : ''}</div>`;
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
  CMP.winner = A;
}
$('cmpbtn').onclick = () => startCompare(null);
$('cmpx').onclick = () => go(curAisle ? 'cor' : 'pe'); $('cmpgo').onclick = () => go('cmp2'); $('cmpback1').onclick = () => { closeScanner(); go('cmp1') };
$('cmpback2').onclick = () => go('cmp2'); $('cmpprio2').onclick = () => go('cmp1');
$('addprod').onclick = () => { CMP.prods.push(blankProd()); renderCmp2(); SFX.plink() };
$('cmprun').onclick = () => { if (scoreCmp().length < 2) { toast('Escaneie 2 produtos e coloque o preço de cada um.'); SFX.tuck(); return } go('cmp3') };
$('take').onclick = () => {
  const w = CMP.winner, l = L(); if (!w) return;
  const ex = CMP.from && l.items.find(i => i.id === CMP.from);
  if (ex) { ex.name = w.name; ex.price = Math.round(w.pr * (ex.qty || 1) * 100) / 100 } else addItem(w.name, 1, curAisle || guessAisle(w.name), w.pr);
  save(); SFX.add(); buzz(10); toast(`${esc(w.name)} na lista!`); go(curAisle && itemsOf(l, curAisle).length ? 'cor' : 'pe');
};

/* ===== FECHAR COMPRA ===== */
function closePurchase() {
  const l = L(), sp = spentOf(l), on = l.items.filter(i => i.on);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/sacola.png" style="width:64px;height:64px" alt=""><div><div class="h" style="font-size:22px">Fechar compra</div><div style="font-weight:700;color:var(--mut);font-size:14px">${on.length} ${on.length === 1 ? 'item marcado' : 'itens marcados'}. Os que faltaram continuam na lista.</div></div></div>
   <div><div class="flab">Quanto você pagou? (R$)</div><input class="field h" id="paid" inputmode="decimal" style="font-size:26px" value="${sp ? String(Math.round(sp * 100) / 100).replace('.', ',') : ''}" placeholder="0,00"></div>
   <button class="btn3 green" id="c-y">Salvar e comemorar</button><button class="btn3 ghost" id="c-n">Ainda não</button>`);
  $('c-n').onclick = closeSheet;
  $('c-y').onclick = () => {
    const paid = num($('paid').value) || sp, now = Date.now();
    D.history.push({ id: uid(), date: now, month: monthKey(), list: l.name, total: paid, goal: l.goal, items: on.map(i => ({ name: i.name, qty: i.qty, price: i.price, aisle: i.aisle })) });
    on.forEach(i => { const k = norm(i.name), prev = D.lastBought[k]; D.lastBought[k] = { name: i.name, t: now, aisle: i.aisle, qty: i.qty, unit: i.unit, price: i.price, count: (prev?.count || 0) + 1 } });
    l.items = l.items.filter(i => !i.on); l.alerts = {};
    const back = l.items.filter(i => i.later); back.forEach(i => delete i.later); backMsg = back.length ? `Voltaram para a lista: ${back.map(i => esc(i.name.toLowerCase())).join(', ')}.` : '';
    D.coins += 30; save(); closeSheet(); go('fim', { paid, goal: l.goal, n: on.length });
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
function finale(r) {
  const goal = +r.goal > 0, ok = !goal || r.paid <= r.goal;
  $('fimmsg').innerHTML = !goal ? `Você gastou ${money(r.paid)} nesta compra.` : ok ? `Você ficou ${money(r.goal - r.paid)} abaixo da meta.${streak() ? `<br>Sequência: ${streak()} ${streak() === 1 ? 'mês' : 'meses'} na meta.` : ''}` : `Passou ${money(r.paid - r.goal)} da meta.<br>Mês que vem a gente acerta!`;
  $('t2l').textContent = !goal ? 'GASTO' : ok ? 'ECONOMIA' : 'ACIMA';
  document.querySelectorAll('#s-fim .reveal,.tile').forEach(e => e.classList.remove('in'));
  const box = $('cartitems'), tom = $('fimimg'), cart = $('cart');
  box.innerHTML = ''; tom.classList.remove('on'); cart.classList.remove('roll');
  // lugares dentro do carrinho (2 camadas: fundo e topo do monte)
  const spots = [[58, 58], [88, 56], [118, 58], [146, 56], [72, 32], [104, 28], [134, 32], [92, 8], [120, 6]];
  const N = reduced() ? 0 : spots.length;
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
  $('pplbtn').onclick = invite;
}
function invite() {
  SFX.tap();
  if (window.Cloud && window.Cloud.invite) return window.Cloud.invite();
  if (window.TOMATINHO_CONFIG && TOMATINHO_CONFIG.supabaseUrl) toast('Conectando… tente de novo em alguns segundos.');
  else toast('A lista compartilhada não está ligada neste app.');
}

/* ===== MINHAS LISTAS ===== */
function renderListas() {
  const MN = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], mk = monthKey();
  const spentMonth = D.history.filter(h => h.month === mk).reduce((a, h) => a + h.total, 0);
  let h = `<div class="card" style="padding:14px 16px;display:flex;align-items:center;gap:12px;flex:none"><img src="img/tomatinho.png" alt="" style="width:52px;height:52px"><div style="flex:1"><div class="lbl">Gasto em ${MN[new Date().getMonth()]}</div><div class="h" style="font-size:24px">${money(spentMonth)}</div></div><div style="text-align:right;font-weight:900;font-size:13px;color:var(--mut)">🔥 ${streak()}<br>🍅 ${D.coins}</div></div>`;
  h += D.lists.map(l => {
    const act = l.items.filter(i => !i.later), done = act.filter(i => i.on).length, n = act.length, lt = l.items.length - n, sp = spentOf(l), p = peopleOf(l);
    const st = states(l);
    return `<div class="card lcard ${l.id === D.active ? 'act' : ''}" data-l="${l.id}" role="button" tabindex="0">
      <div style="display:flex;align-items:center;gap:10px"><div style="flex:1;min-width:0"><div style="font-weight:900;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(l.name)}</div>
        <div style="font-weight:800;font-size:13px;color:var(--mut)">${n ? `${done} de ${n} marcados` : 'Lista vazia'}${lt ? ` · ${lt} para depois` : ''}</div></div>
        ${l.cloud ? avatars(p.length ? p : ['?']) : ''}<button class="ib" data-lm="${l.id}" aria-label="Opções de ${esc(l.name)}">•••</button></div>
      ${n ? `<div class="meter" style="height:10px"><i style="width:${done / n * 100}%;background:var(--ok)"></i></div>` : ''}
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">${st.map(([, s]) => `<div class="tom static ${s}">${TSVG(18, false)}</div>`).join('')}<span style="margin-left:auto;font-weight:900;font-size:14px">${hasGoal(l) ? `${money(sp)} de ${money(l.goal)}` : money(sp) + ' no carrinho'}</span></div>
    </div>`;
  }).join('');
  $('lbody').innerHTML = h;
  $('lbody').querySelectorAll('[data-l]').forEach(c => c.onclick = e => { if (e.target.closest('[data-lm]')) return; D.active = c.dataset.l; save(); curAisle = null; $('remindslot').innerHTML = ''; SFX.plink(); go('pe') });
  $('lbody').querySelectorAll('[data-lm]').forEach(b => b.onclick = () => listMenu(b.dataset.lm));
}
function listMenu(id) {
  const l = D.lists.find(x => x.id === id);
  openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">${esc(l.name)}</div>
   <div class="card" style="overflow:hidden"><button class="row" id="lm-open">Abrir lista</button><button class="row" id="lm-inv">Convidar alguém</button><button class="row" id="lm-ren">Renomear</button>${D.lists.length > 1 ? '<button class="row" id="lm-del" style="color:#B3261E">Apagar lista</button>' : ''}</div>
   <button class="btn3 ghost" id="lm-x">Cancelar</button>`);
  $('lm-x').onclick = closeSheet;
  $('lm-open').onclick = () => { D.active = id; save(); closeSheet(); go('pe') };
  $('lm-inv').onclick = () => { D.active = id; save(); closeSheet(); go('pe'); setTimeout(invite, 350) };
  $('lm-ren').onclick = () => { const n = prompt(I18N.t('Novo nome da lista'), l.name); if (n && n.trim()) { l.name = n.trim(); save(); closeSheet(); renderListas() } };
  const d = $('lm-del'); if (d) d.onclick = () => { if (!confirm(I18N.lang === 'en' ? `Delete the list “${l.name}”? This can't be undone.` : I18N.lang === 'es' ? `¿Borrar la lista “${l.name}”? No se puede deshacer.` : `Apagar a lista “${l.name}”? Não dá para desfazer.`)) return; D.lists = D.lists.filter(x => x.id !== id); if (D.active === id) D.active = D.lists[0].id; save(); closeSheet(); SFX.crumple(); renderListas() };
}
$('newlist').onsubmit = e => { e.preventDefault(); const n = $('nlname').value.trim(); if (!n) return; const l = newList(n); D.active = l.id; $('nlname').value = ''; save(); SFX.add(); go('pe'); toast(`Lista “${esc(n)}” criada.`) };
$('lmenu').onclick = () => menuSheet();

/* ===== APARÊNCIA ===== */
function setLang(g, reopenMenu) {
  D.settings.lang = g; save(); I18N.set(g); SFX.plink();
  $('remindslot').innerHTML = ''; delete $('remindslot').dataset.k;
  const cur = ['s-oi', 's-listas', 's-cor', 's-busca'].find(id => !$(id).classList.contains('off'));
  if (cur === 's-oi') renderOi(); else if (cur === 's-listas') renderListas(); else rerender();
  if (reopenMenu) menuSheet();
}
function applyTheme() {
  const t = D.settings.theme || 'auto', dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.cb = D.settings.cb ? '1' : '0';
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = dark ? '#1C1612' : '#FFFDF7';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (D && (D.settings.theme || 'auto') === 'auto') applyTheme() });

let backMsg = '';
$('again').onclick = () => { curAisle = null; go('pe'); if (backMsg) { setTimeout(() => toast(backMsg, 4000), 500); backMsg = '' } };

/* ===== LISTAS, MENU, BACKUP ===== */
function listSheet() {
  openSheet(`<div class="grab"></div><div class="h" style="font-size:24px">Minhas listas</div>
   <div class="card" style="overflow:hidden">${D.lists.map(l => `<button class="row" data-l="${l.id}"><span style="flex:1">${esc(l.name)}<span style="display:block;font-size:13px;color:var(--mut);font-weight:700">${l.items.length} ${l.items.length === 1 ? 'item' : 'itens'} · meta ${money(l.goal)}</span></span>${l.id === D.active ? '<span class="chip on" style="height:28px;font-size:12px;display:flex;align-items:center">Ativa</span>' : '›'}</button>`).join('')}</div>
   <div style="display:flex;gap:8px"><input class="field" id="nl" placeholder="Nova lista, ex.: Churrasco"><button class="btn3" id="nlb" style="width:56px;flex:none" aria-label="Criar lista">+</button></div>
   ${D.lists.length > 1 ? `<button class="btn3 ghost" id="dl" style="color:#B3261E">Apagar a lista ativa</button>` : ''}`);
  document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { D.active = b.dataset.l; save(); closeSheet(); SFX.plink(); curAisle = null; $('remindslot').innerHTML = ''; go('pe') });
  $('nlb').onclick = () => { const n = $('nl').value.trim(); if (!n) return; const l = newList(n); D.active = l.id; save(); closeSheet(); SFX.add(); go('pe'); toast(`Lista “${esc(n)}” criada.`) };
  const dl = $('dl'); if (dl) dl.onclick = () => { if (!confirm(I18N.t('Apagar a lista ativa') + '?')) return; D.lists = D.lists.filter(l => l.id !== D.active); D.active = D.lists[0].id; save(); closeSheet(); SFX.crumple(); go('pe') };
}
function menuSheet() {
  const months = {}; D.history.forEach(h => { months[h.month] = months[h.month] || { t: 0, g: h.goal }; months[h.month].t += h.total });
  const keys = Object.keys(months).sort().slice(-6), mx = Math.max(1, ...keys.map(k => months[k].t));
  const MN = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  openSheet(`<div class="grab"></div><div class="h" style="font-size:24px">Tomatinho</div>
   <div class="card" style="padding:14px 16px;display:flex;flex-direction:column;gap:10px"><div class="lbl">Gastos dos últimos meses</div>
   ${keys.length ? `<div class="hist">${keys.map(k => `<div class="${months[k].g && months[k].t > months[k].g ? 'bad' : 'ok'}"><span>${money(months[k].t).replace('R$ ', '')}</span><i style="height:${Math.max(6, months[k].t / mx * 70)}px"></i>${MN[+k.slice(5) - 1]}</div>`).join('')}</div>` : '<div style="font-weight:700;color:var(--mut)">Feche sua primeira compra para ver o histórico aqui.</div>'}</div>
   <div><div class="flab">Seu nome (para os lembretes)</div><input class="field" id="nm" value="${esc(D.settings.name)}" placeholder="Ex.: Joy"></div>
   <div id="cloudbox"></div>
   <div class="card" style="overflow:hidden">
    <button class="row" id="t-snd">Sons <span style="margin-left:auto" class="chip ${D.settings.sound ? 'on' : ''}">${D.settings.sound ? 'Ligados' : 'Desligados'}</span></button>
    <button class="row" id="t-vib">Vibração <span style="margin-left:auto" class="chip ${D.settings.vibrate ? 'on' : ''}">${D.settings.vibrate ? 'Ligada' : 'Desligada'}</span></button>
    <div class="row" style="cursor:default">Idioma <span style="margin-left:auto;display:flex;gap:6px">${['pt', 'en', 'es'].map(g => `<button class="chip ${I18N.lang === g ? 'on' : ''}" data-lg="${g}">${g.toUpperCase()}</button>`).join('')}</span></div>
    <div class="row" style="cursor:default">Aparência <span style="margin-left:auto;display:flex;gap:6px">${['auto', 'light', 'dark'].map(t => `<button class="chip ${(D.settings.theme || 'auto') === t ? 'on' : ''}" data-th="${t}">${{ auto: 'Auto', light: 'Claro', dark: 'Escuro' }[t]}</button>`).join('')}</span></div>
    <button class="row" id="t-cb">Modo daltônico <span style="margin-left:auto" class="chip ${D.settings.cb ? 'on' : ''}">${D.settings.cb ? 'Ligado' : 'Desligado'}</span></button>
    <button class="row" id="replay">Ver a apresentação</button>
    <button class="row" id="exp">Salvar backup (arquivo)</button>
    <label class="row" for="imp" style="margin:0">Restaurar backup<input type="file" id="imp" accept="application/json,.json" class="sr"></label>
   </div>
   <div style="font-size:13px;font-weight:700;color:var(--mut);line-height:1.45">Seus dados ficam só neste aparelho. Use o backup para passar para outro celular.</div>
   <button class="btn3 white" id="mx" style="color:var(--ink)">Fechar</button>`);
  $('nm').onchange = e => { D.settings.name = e.target.value.trim(); save(); $('remindslot').innerHTML = ''; renderReminder() };
  if (window.Cloud) window.Cloud.menu($('cloudbox'));
  $('t-snd').onclick = () => { D.settings.sound = !D.settings.sound; save(); if (D.settings.sound) { ac(); SFX.plink() } menuSheet(); sndIcons() };
  $('t-vib').onclick = () => { D.settings.vibrate = !D.settings.vibrate; save(); buzz(20); menuSheet() };
  $('exp').onclick = () => { const b = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `tomatinho-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Backup salvo nos seus downloads.') };
  $('imp').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (d.v !== 3 || !Array.isArray(d.lists)) throw 0; if (!confirm(I18N.t('Restaurar este backup? Ele substitui os dados deste aparelho.'))) return; D = d; save(); closeSheet(); go('pe'); toast('Backup restaurado!') } catch (x) { toast('Esse arquivo não é um backup do Tomatinho.') } }; r.readAsText(f) };
  document.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => setLang(b.dataset.lg, true));
  document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { D.settings.theme = b.dataset.th; save(); applyTheme(); SFX.plink(); menuSheet() });
  $('t-cb').onclick = () => { D.settings.cb = !D.settings.cb; save(); applyTheme(); SFX.plink(); menuSheet(); rerender() };
  $('replay').onclick = () => { closeSheet(); oiIndex = 0; go('oi') };
  $('mx').onclick = closeSheet;
}
function onboarding() {
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/tomatinho.png" style="width:84px;height:84px" alt=""><div><div class="h" style="font-size:24px">Oi! Eu sou o Tomatinho.</div><div style="font-weight:700;color:var(--mut);font-size:14px;line-height:1.4">Organizo sua lista por corredor, cuido da meta de gastos e lembro do que você esqueceu.</div></div></div>
   <div><div class="flab">Como posso te chamar?</div><input class="field" id="ob-n" placeholder="Seu nome" autocomplete="given-name"></div>
   <button class="btn3" id="ob-go">Começar</button>`);
  $('ob-go').onclick = () => { D.settings.name = $('ob-n').value.trim(); D.onboarded = true; save(); closeSheet(); ac(); SFX.fanfare(); setTimeout(() => $('qa').focus(), 400) };
}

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
function sndIcons() { document.querySelectorAll('.snd').forEach(b => { b.textContent = D.settings.sound ? '♪' : '×'; b.setAttribute('aria-pressed', D.settings.sound) }) }
document.querySelectorAll('.snd').forEach(b => b.onclick = () => { D.settings.sound = !D.settings.sound; save(); sndIcons(); if (D.settings.sound) { ac(); SFX.plink() } });
document.addEventListener('pointerdown', e => { if (e.target.closest('.btn3,.ib')) SFX.tap() }, true);

$('search').onclick = () => { SFX.tap(); go('busca') };
$('scancel').onclick = () => { $('sq').blur(); curAisle = null; go('pe') };
$('back').onclick = () => { SFX.whoosh(); curAisle = null; go('pe') };
$('editgoal').onclick = goalSheet; $('listpill').onclick = () => { SFX.whoosh(); go('listas') }; $('menu').onclick = menuSheet;
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!$('s-pe').classList.contains('off')) renderPe() }, 150) });

/* ===== NÃO TINHA NO MERCADO / PARA DEPOIS ===== */
function missingSheet(id) {
  const l = L(), t = l.items.find(i => i.id === id);
  openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/pensativo.png" style="width:64px;height:64px" alt=""><div><div class="h" style="font-size:22px">Não tinha ${esc(t.name.toLowerCase())}?</div><div style="font-weight:700;color:var(--mut);font-size:14px;line-height:1.4">Acontece! O que eu faço com ele?</div></div></div>
   <button class="btn3" id="ms-later" style="background:#2D7F93;box-shadow:0 5px 0 #1D5866">Lembrar na próxima compra</button>
   <button class="btn3 white" id="ms-del" style="color:#B3261E">Tirar da lista</button>
   <button class="btn3 ghost" id="ms-x">Cancelar</button>`);
  $('ms-x').onclick = closeSheet;
  $('ms-del').onclick = () => delConfirm(id);
  $('ms-later').onclick = () => {
    const a = t.aisle; t.later = true; t.on = false; save(); closeSheet(); SFX.tuck(); buzz(8);
    toast(`Guardei ${esc(t.name.toLowerCase())} para a próxima compra.<button class="undo" id="lt-undo">DESFAZER</button>`, 4000);
    setTimeout(() => { const u = $('lt-undo'); if (u) u.onclick = () => { delete t.later; save(); SFX.undo(); toast('Voltou para a lista!'); rerender() } }, 30);
    const left = itemsOf(l, a);
    if (!$('s-cor').classList.contains('off')) { if (!left.length) go('pe'); else { renderCor(); if (left.every(x => x.on)) aisleDone() } } else rerender();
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
  if (!lt.length) { closeSheet(); renderPe(); return }
  openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">Para a próxima compra</div>
   <div style="font-weight:700;color:var(--mut);font-size:14px;margin-top:-6px">Não tinha no mercado. Eles voltam sozinhos para a lista quando você fechar esta compra.</div>
   <div class="card" style="overflow:hidden">${lt.map(t => `<div class="res" style="cursor:default"><div style="flex:1;min-width:0"><div class="nm">${esc(t.name)}</div><div class="q">${esc(t.aisle)}</div></div><button class="btn3 sm white" data-back="${t.id}" style="color:var(--ink);width:auto;padding:0 14px">Voltar agora</button><button class="ib" data-del="${t.id}" aria-label="Tirar ${esc(t.name)} da lista" style="color:#B3261E">✕</button></div>`).join('')}</div>
   <button class="btn3 white" id="lt-x" style="color:var(--ink)">Fechar</button>`);
  $('lt-x').onclick = closeSheet;
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { const t = l.items.find(i => i.id === b.dataset.back); delete t.later; save(); SFX.add(); renderPe(); laterSheet() });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { l.items = l.items.filter(i => i.id !== b.dataset.del); save(); SFX.crumple(); renderPe(); laterSheet() });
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
  if (!h) h = `<div class="empty"><img src="img/sonolento.png" alt=""><div style="font-weight:800;color:var(--mut)">Sua lista está vazia. Digite o que procura para adicionar.</div></div>`;
  $('sres').innerHTML = h;
  $('sres').querySelectorAll('[data-tick]').forEach(b => b.onclick = e => {
    e.stopPropagation(); const t = l.items.find(i => i.id === b.dataset.tick); t.on = !t.on;
    if (t.on) { combo++; D.coins++; SFX.pop(combo); buzz(10) } else { combo = 0; SFX.tuck(); buzz(5) }
    save(); renderSearch(); if (t.on) checkGoal();
  });
  $('sres').querySelectorAll('.res[data-id]').forEach(r => r.onclick = () => { const t = l.items.find(i => i.id === r.dataset.id); if (t.later) { laterSheet(); return } curAisle = t.aisle; $('sq').blur(); go('cor') });
  $('sres').querySelectorAll('[data-usual]').forEach(b => b.onclick = () => { const x = D.lastBought[norm(b.dataset.usual)]; addItem(x.name, x.qty || 1, x.aisle, x.price || 0); toast(`${esc(x.name)} adicionado em ${esc(x.aisle)}.`); renderSearch() });
  const n = $('s-new'); if (n) n.onclick = () => { const { qty, name } = parseQuick(raw); const it = addItem(name, qty); if (it) toast(`${esc(it.name)} → ${esc(it.aisle)}`); $('sq').value = ''; renderSearch() };
}
$('sq').oninput = renderSearch;
$('sq').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const n = $('s-new'); if (n) n.click() } };

/* ===== BOAS-VINDAS ===== */
let oiIndex = 0;
const OI = [
  { img: 'tomatinho', t: 'Oi! Eu sou o Tomatinho.', p: 'Vou te ajudar nas compras do mês, sem estresse e sem esquecer nada.' },
  { img: 'animado', t: 'Sua lista vira um pé de tomate', p: 'Cada corredor do mercado é um tomate. Marcou tudo do corredor? Ele amadurece.', chips: [['🥬 Hortifrúti', 'top:8%;left:-6%'], ['🧀 Laticínios', 'bottom:10%;right:-8%']] },
  { img: 'pensativo', t: 'Eu cuido da meta e da memória', p: 'Aviso quando a compra chega a 80% do valor que você quer gastar e lembro do que você costuma esquecer.', chips: [['R$ 812 de R$ 1.000', 'top:6%;right:-10%'], ['Faz 2 meses: leite?', 'bottom:8%;left:-10%']] },
  { img: 'sacola', t: 'Compre junto, em tempo real', p: 'Compartilhe a lista com quem mora com você e veja na hora quem marcou cada item.', chips: [['✓ Marco marcou arroz', 'top:10%;left:-12%']] },
  { img: 'curioso', t: 'Como posso te chamar?', p: '', last: true }
];
function renderOi() {
  const tr = $('oitrack');
  tr.innerHTML = OI.map((s, i) => `<div class="oi-slide" data-i="${i}"><div class="oi-art"><img src="img/${s.img}.png" alt="">${(s.chips || []).map(([c, pos]) => `<span class="chip2" style="${pos}">${c}</span>`).join('')}</div><h1>${s.t}</h1>${s.p ? `<p>${s.p}</p>` : ''}${s.last ? `<input class="field" id="oi-name" placeholder="Seu nome" autocomplete="given-name" value="${esc(D.settings.name)}" style="max-width:320px;text-align:center;font-size:18px">` : ''}</div>`).join('');
  $('oidots').innerHTML = OI.map(() => '<i></i>').join('');
  tr.onscroll = () => { const i = Math.round(tr.scrollLeft / tr.clientWidth); if (i !== oiIndex) { oiIndex = i; SFX.tick(); oiFoot() } };
  $('oiskip').onclick = () => oiGo(OI.length - 1);
  $('oilang').innerHTML = ['pt', 'en', 'es'].map(g => `<button class="chip ${I18N.lang === g ? 'on' : ''}" data-olg="${g}">${g.toUpperCase()}</button>`).join('');
  document.querySelectorAll('[data-olg]').forEach(b => b.onclick = () => setLang(b.dataset.olg));
  setTimeout(() => { tr.scrollLeft = oiIndex * tr.clientWidth; oiFoot() }, 0);
}
function oiGo(i) { const tr = $('oitrack'); oiIndex = i; tr.scrollTo({ left: i * tr.clientWidth, behavior: reduced() ? 'auto' : 'smooth' }); oiFoot() }
function oiFoot() {
  const last = oiIndex === OI.length - 1;
  $('oidots').querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === oiIndex));
  $('oiskip').style.visibility = last ? 'hidden' : 'visible';
  $('oifoot').innerHTML = last
    ? `<button class="btn3" id="oi-go">Começar minha lista</button>
       <button class="btn3 white" id="oi-imp" style="color:var(--ink)">Tenho um backup</button>
       ${window.TOMATINHO_CONFIG && TOMATINHO_CONFIG.supabaseUrl ? `<div class="small">Já tenho conta · <button class="linkbtn" id="oi-in" style="padding:0;font-size:14px">Entrar</button></div>` : ''}`
    : `<button class="btn3" id="oi-next">Continuar</button>`;
  if (!last) { $('oi-next').onclick = () => { SFX.plink(); oiGo(oiIndex + 1) }; return }
  const done = () => { const n = $('oi-name'); D.settings.name = (n ? n.value.trim() : '') || D.settings.name; D.onboarded = true; save(); ac(); SFX.fanfare(); go('pe') };
  $('oi-go').onclick = () => { done(); setTimeout(() => $('qa').focus(), 400) };
  $('oi-imp').onclick = () => { done(); setTimeout(menuSheet, 300) };
  const inb = $('oi-in'); if (inb) inb.onclick = () => { done(); setTimeout(() => { if (window.Cloud) window.Cloud.login(); else toast('Sem internet agora. Tente de novo pelo menu ☰.') }, 300) };
}

load(); I18N.set(D.settings.lang || I18N.detect()); applyTheme(); sndIcons(); go('pe');
if (!D.onboarded) go('oi');
if (window.TOMATINHO_CONFIG && window.TOMATINHO_CONFIG.supabaseUrl) import('./cloud.js').catch(e => console.warn('lista compartilhada indisponível', e));
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
