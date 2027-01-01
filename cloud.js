// Tomatinho: lista compartilhada (Supabase). Só carrega quando config.js tem as chaves.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const cfg = window.TOMATINHO_CONFIG;
const sb = createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
let wantShare = false, user = null, chan = null, attached = null, members = {}, memberList = [], busy = false, again = false;
const me = () => user && user.id;
const real = () => !!(user && !user.is_anonymous); // conta com e-mail confirmado (para compartilhar)
const myName = () => D.settings.name || 'Alguém';
const keyOf = i => JSON.stringify([i.name, i.qty || 1, i.unit || '', +i.price || 0, i.aisle, !!i.on, !!i.later]);
const fromRow = (r, old) => ({ ...(old || {}), id: r.id, name: r.name, qty: r.qty, unit: r.unit, price: +r.price, aisle: r.aisle, on: r.on_cart, later: !!r.later, by: r.on_cart && r.checked_by && r.checked_by !== me() ? (r.checked_by_name || members[r.checked_by] || '') : '', at: old?.at || Date.now() });
const inviteUrl = id => location.origin + location.pathname + '?lista=' + id;
const pendingInvite = () => new URLSearchParams(location.search).get('lista');

/* ===== SESSÃO SILENCIOSA (sem pedir e-mail) ===== */
async function ensureSession() {
  if (user) return true;
  const r = await sb.auth.signInAnonymously({ options: { data: { name: D.settings.name || '', email: D.settings.email || '' } } });
  if (r.error || !r.data || !r.data.user) return false;
  user = r.data.user; return true;
}

/* ===== ENTRAR ===== */
function loginSheet(why) {
  openSheet(`<div class="grab"></div><div class="sht8"><div><div class="t8 big">${why || 'Entrar na sua conta'}</div><div class="s8">Digite seu e-mail. Eu mando um código, sem senha.</div></div></div>
   <div><div class="flab">Seu e-mail</div><input class="field" id="cl-mail" type="email" inputmode="email" autocomplete="email" placeholder="voce@email.com" value="${esc(D.settings.email || '')}"></div>
   <button class="ob8btn" id="cl-send">Enviar código</button><button class="ob8link" id="cl-x">Agora não</button><div class="help" style="font-size:12px;text-align:center">${I18N.t('Ao continuar, você aceita os')} <a href="https://joycenascimento.github.io/Tomatinho-/termos.html" target="_blank" rel="noopener" style="color:inherit;font-weight:800">${I18N.t('Termos')}</a> ${I18N.t('e a')} <a href="https://joycenascimento.github.io/Tomatinho-/privacidade.html" target="_blank" rel="noopener" style="color:inherit;font-weight:800">${I18N.t('Política de privacidade')}</a>.</div>`);
  $('cl-x').onclick = closeSheet;
  $('cl-send').onclick = async () => {
    const email = $('cl-mail').value.trim(); if (!/^\S+@\S+\.\S+$/.test(email)) { restart($('cl-mail'), 'shake'); return }
    $('cl-send').disabled = true;
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname + location.search } });
    if (error) { $('cl-send').disabled = false; toast('Não consegui enviar: ' + esc(error.message)); return }
    codeSheet(email);
  };
}
function codeSheet(email) {
  openSheet(`<div class="grab"></div><div class="h" style="font-size:22px">Olhe seu e-mail</div>
   <div style="font-weight:700;color:var(--mut);font-size:14px;line-height:1.4">Mandei para <b>${esc(email)}</b>. Toque no link do e-mail ou digite o código aqui.</div>
   <input class="field h" id="cl-code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Código" style="font-size:26px;text-align:center;letter-spacing:4px">
   <button class="btn3" id="cl-ok">Entrar</button><button class="btn3 ghost" id="cl-back">Trocar e-mail</button>`);
  $('cl-back').onclick = () => loginSheet();
  $('cl-ok').onclick = async () => {
    const token = $('cl-code').value.replace(/\D/g, ''); if (token.length < 6) { restart($('cl-code'), 'shake'); return }
    const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
    if (error) { restart($('cl-code'), 'shake'); toast('Código inválido ou vencido.'); return }
    closeSheet();
  };
}

/* ===== SINCRONIZAR ===== */
async function sync() {
  if (!user) return;
  if (busy) { again = true; return } busy = true;
  try {
    if (real()) await backupNew();
    for (const l of D.lists) if (l.cloud && l.snap && (attached === l.cloud || l.mine)) await syncList(l);
    if (real()) await pushProfile();
  } catch (e) { console.warn('sync', e) }
  finally { busy = false; if (again) { again = false; setTimeout(sync, 300) } }
}
async function syncList(l) {
  {
    l.snap = l.snap || {}; const ups = [], dels = [];
    for (const i of l.items) {
      const k = keyOf(i); if (l.snap[i.id] === k) continue;
      const was = l.snap[i.id] ? JSON.parse(l.snap[i.id])[5] : false;
      const row = { list_id: l.cloud, id: i.id, name: i.name, qty: i.qty || 1, unit: i.unit || '', price: +i.price || 0, aisle: i.aisle, on_cart: !!i.on, later: !!i.later, deleted: false, updated_by: me(), updated_at: new Date().toISOString() };
      if (i.on && !was) { row.checked_by = me(); row.checked_by_name = myName() }
      if (!i.on) { row.checked_by = null; row.checked_by_name = null }
      ups.push([row, i.id, k]);
    }
    const ids = new Set(l.items.map(i => i.id));
    for (const id of Object.keys(l.snap)) if (!ids.has(id)) dels.push(id);
    if (ups.length) { const { error } = await sb.from('items').upsert(ups.map(u => u[0])); if (error) throw error; ups.forEach(([, id, k]) => l.snap[id] = k) }
    if (dels.length) { const { error } = await sb.from('items').update({ deleted: true, updated_by: me(), updated_at: new Date().toISOString() }).eq('list_id', l.cloud).in('id', dels); if (error) throw error; dels.forEach(id => delete l.snap[id]) }
    const lk = JSON.stringify([l.name, +l.goal]);
    if (l.snapList !== lk) { const { error } = await sb.from('lists').update({ name: l.name, goal: l.goal, updated_at: new Date().toISOString() }).eq('id', l.cloud); if (error) throw error; l.snapList = lk }
    if (ups.length || dels.length) saveLocal();
  }
}
window.cloudSync = sync;

/* ===== BACKUP DA CONTA (todas as listas + histórico) ===== */
// toda lista deste aparelho vira lista da conta, mesmo sem convidar ninguém
async function backupNew() {
  for (const l of D.lists) if (!l.cloud) {
    const { data, error } = await sb.from('lists').insert({ name: l.name, goal: +l.goal || 0, owner: me() }).select().single();
    if (error) { console.warn('backup', error); return }
    await sb.from('list_members').update({ display_name: myName() }).eq('list_id', data.id).eq('user_id', me());
    l.cloud = data.id; l.snap = {}; l.snapList = null; l.mine = true; saveLocal();
  }
}
let lastProfile = '';
async function pushProfile() {
  const s = D.settings, data = { history: D.history, lastBought: D.lastBought, coins: D.coins, cmpMonth: D.cmpMonth || {}, premium: !!D.premium, home: D.home || [], homeIntro: D.homeIntro || 0, notifOn: !!D.notifOn, settings: { name: s.name, email: s.email, lang: s.lang, theme: s.theme, cb: s.cb, sound: s.sound, vibrate: s.vibrate, how: s.how } };
  const k = JSON.stringify(data); if (k === lastProfile) return;
  const { error } = await sb.from('profiles').upsert({ user_id: me(), data, updated_at: new Date().toISOString() });
  if (!error) lastProfile = k;
}
// ao entrar na conta (novo celular ou reinstalação): traz tudo de volta
async function restoreAccount() {
  await new Promise(r => { const w = () => busy ? setTimeout(w, 200) : r(); w() }); // espera o backup terminar, para não trazer uma cópia vazia da lista recém-criada
  const [{ data: prof }, { data: mems }] = await Promise.all([
    sb.from('profiles').select('data').eq('user_id', me()).maybeSingle(),
    sb.from('list_members').select('list_id').eq('user_id', me())]);
  let changed = false;
  if (prof && prof.data) {
    const p = prof.data, ids = new Set(D.history.map(h => h.id));
    (p.history || []).forEach(h => { if (!ids.has(h.id)) { D.history.push(h); changed = true } });
    D.history.sort((a, b) => (a.date || 0) - (b.date || 0));
    D.lastBought = Object.assign({}, p.lastBought || {}, D.lastBought);
    D.coins = Math.max(D.coins || 0, p.coins || 0);
    D.cmpMonth = Object.assign({}, p.cmpMonth || {}, D.cmpMonth || {});
    if (p.premium) D.premium = true;
    if (Array.isArray(p.home)) { const hid = new Set((D.home || []).map(h => h.id)); D.home = (D.home || []).concat(p.home.filter(h => !hid.has(h.id))); changed = true }
    if (p.homeIntro) D.homeIntro = 1;
    const ps = p.settings || {}; ['name', 'email', 'how'].forEach(k => { if (!D.settings[k] && ps[k]) { D.settings[k] = ps[k]; changed = true } });
  }
  const ids = (mems || []).map(m => m.list_id).filter(id => !D.lists.some(l => l.cloud === id));
  if (ids.length) {
    const [{ data: lists }, { data: rows }] = await Promise.all([sb.from('lists').select('*').in('id', ids), sb.from('items').select('*').in('list_id', ids).eq('deleted', false)]);
    for (const x of lists || []) {
      if (D.lists.some(l => l.cloud === x.id)) continue;
      const items = (rows || []).filter(r => r.list_id === x.id).map(r => fromRow(r)), snap = {}; items.forEach(i => snap[i.id] = keyOf(i));
      D.lists.push({ id: Math.random().toString(36).slice(2, 9), name: x.name, goal: +x.goal || 0, items, created: Date.parse(x.created_at) || Date.now(), cloud: x.id, snap, snapList: JSON.stringify([x.name, +x.goal || 0]), mine: x.owner === me() });
      changed = true;
    }
    if (!D.active || !D.lists.some(l => l.id === D.active)) D.active = D.lists[0] && D.lists[0].id;
  }
  if (changed) { saveLocal(); setAv(); rerender(); toast('Suas listas voltaram!', 3200) }
  D.lists.forEach(l => { if (l.cloud && l.mine === undefined) l.mine = true });
}

function setMembers(l, rows) {
  memberList = rows.map(m => ({ user_id: m.user_id, display_name: m.display_name || 'Alguém', joined_at: m.joined_at || null }));
  members = {}; memberList.forEach(m => members[m.user_id] = m.display_name); l.people = Object.values(members);
  const ids = memberList.map(m => m.user_id);
  if (Array.isArray(l.seen)) {
    const fresh = memberList.filter(m => !l.seen.includes(m.user_id) && m.user_id !== me());
    if (fresh.length) joinedSheet(l, fresh.map(m => m.display_name));
  }
  l.seen = ids;
  // convites que viraram gente na lista saem da lista de pendentes
  if (l.invites) { const nm = s => (s || '').trim().split(/\s+/)[0].toLowerCase(); const got = new Set(memberList.map(m => nm(m.display_name))); l.invites = l.invites.filter(v => !got.has(nm(v.name))) }
  saveLocal(); if (typeof rerender === 'function') rerender();
}
function joinedSheet(l, names) {
  const who = names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' e ' + names.slice(-1);
  SFX.fanfare(); buzz([20, 40, 20]);
  openSheet(`<div class="grab"></div><div style="text-align:center"><img src="img/m/amigo-laranja.png" style="width:220px;height:auto" alt=""></div>
   <div class="h" style="font-size:26px;text-align:center">${esc(who)} ${names.length > 1 ? 'entraram' : 'entrou'}!</div>
   <div style="font-weight:700;color:var(--mut);font-size:15px;line-height:1.45;text-align:center">Agora vocês cuidam juntos da lista “${esc(l.name)}”.</div>
   <button class="btn3" id="jn-ok">Oba!</button><button class="btn3 ghost" id="jn-see" style="color:var(--red)">Ver pessoas da lista</button>`);
  $('jn-ok').onclick = closeSheet; $('jn-see').onclick = () => { closeSheet(); go('membros') };
}
async function attach(l) {
  if (!user || !l.cloud) return;
  if (chan) { sb.removeChannel(chan); chan = null }
  attached = null;
  const [{ data: rows, error }, { data: lst }, { data: mem }] = await Promise.all([
    sb.from('items').select('*').eq('list_id', l.cloud),
    sb.from('lists').select('*').eq('id', l.cloud).maybeSingle(),
    sb.from('list_members').select('user_id,display_name,joined_at').eq('list_id', l.cloud)]);
  if (error || !lst) { toast('Não consegui abrir a lista compartilhada.'); return }
  setMembers(l, mem || []); l.owner = lst.owner;
  l.snap = l.snap || {};
  const server = {}; rows.forEach(r => server[r.id] = r);
  const out = [];
  for (const i of l.items) {
    const r = server[i.id];
    if (r && !r.deleted) { const sv = fromRow(r, i); if (l.snap[i.id] && keyOf(i) !== l.snap[i.id]) out.push(i); else { out.push(sv); l.snap[i.id] = keyOf(sv) } }
    else if (r && r.deleted) { delete l.snap[i.id] }
    else if (!l.snap[i.id]) out.push(i); // novo neste aparelho: sobe no sync
  }
  const local = new Set(l.items.map(i => i.id));
  for (const r of rows) if (!r.deleted && !local.has(r.id)) {
    if (l.snap[r.id]) continue; // apagado aqui sem internet: o sync apaga lá
    const it = fromRow(r); out.push(it); l.snap[r.id] = keyOf(it);
  }
  l.items = out; l.name = lst.name; l.goal = +lst.goal; l.snapList = JSON.stringify([l.name, +l.goal]);
  attached = l.cloud; saveLocal(); rerender(); sync();
  chan = sb.channel('lista-' + l.cloud)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'items', filter: 'list_id=eq.' + l.cloud }, p => remoteItem(l, p.new))
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'list_members', filter: 'list_id=eq.' + l.cloud }, p => { if (p.new && attached === l.cloud) setMembers(l, memberList.filter(m => m.user_id !== p.new.user_id).concat([p.new])) })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'lists', filter: 'id=eq.' + l.cloud }, p => { if (!p.new) return; l.name = p.new.name; l.goal = +p.new.goal; l.snapList = JSON.stringify([l.name, l.goal]); saveLocal(); rerender() })
    .subscribe();
}
async function remoteItem(l, r) {
  if (!r || !r.id || attached !== l.cloud) return;
  const idx = l.items.findIndex(i => i.id === r.id), old = l.items[idx];
  if (r.deleted) { if (idx >= 0) { l.items.splice(idx, 1); delete l.snap[r.id]; saveLocal(); rerender() } return }
  if (r.updated_by && !members[r.updated_by]) { const { data } = await sb.from('list_members').select('user_id,display_name').eq('list_id', l.cloud); (data || []).forEach(m => members[m.user_id] = m.display_name || 'Alguém') }
  const it = fromRow(r, old), k = keyOf(it);
  if (old && keyOf(old) === k) { l.snap[r.id] = k; if (old.by !== it.by) { old.by = it.by; rerender() } return } // eco da minha mudança
  if (idx >= 0) l.items[idx] = it; else l.items.push(it);
  l.snap[r.id] = k; saveLocal(); rerender();
  if (r.updated_by === me()) return;
  const who = esc(members[r.updated_by] || r.checked_by_name || 'Alguém');
  if (it.on && (!old || !old.on)) { toast(`${who} marcou ${esc(it.name)} · agora`); SFX.plink(); buzz(12) }
  else if (!old) { toast(`${who} adicionou ${esc(it.name)}`); SFX.add() }
}

/* ===== COMPARTILHAR / CONVIDAR ===== */
async function share() {
  const l = LL();
  const { data, error } = await sb.from('lists').insert({ name: l.name, goal: l.goal, owner: me() }).select().single();
  if (error) { toast('Não consegui compartilhar: ' + esc(error.message)); return }
  await sb.from('list_members').update({ display_name: myName() }).eq('list_id', data.id).eq('user_id', me());
  l.cloud = data.id; l.snap = {}; l.snapList = null; l.mine = true; saveLocal();
  await attach(l); await sync(); SFX.fanfare(); inviteSheet();
}
function inviteSheet(preName) {
  const l = LL(), url = inviteUrl(l.cloud);
  const WA = '<svg class="i8" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a4.5 4.5 0 0 1-2.8-2.8l.8-1-1-2z"/></svg>';
  openSheet(`<div class="grab"></div><div class="iv8"><img src="img/m/amigo-laranja.png" alt=""><div class="t8 big">Para quem é o convite?</div></div>
   <input class="field" id="iv-name" autocomplete="off" placeholder="Nome da pessoa" value="${esc(preName || '')}">
   <div class="s8" style="text-align:center">Quem aceitar o convite poderá editar “${esc(l.name)}”.</div>
   <button class="ob8btn wa8" id="iv-wa">${WA} Enviar pelo WhatsApp</button>
   <button class="ob8link" id="iv-copy">Copiar link</button>`);
  const note = () => { const n = ($('iv-name').value || '').trim(); if (!n) return; l.invites = (l.invites || []).filter(v => v.name.toLowerCase() !== n.toLowerCase()); l.invites.push({ name: n, at: Date.now() }); saveLocal(); if (typeof rerender === 'function') rerender() };
  $('iv-wa').onclick = () => { note(); SFX.whoosh(); const n = ($('iv-name').value || '').trim(); const text = `${n ? 'Oi, ' + n + '! ' : ''}Vem fazer a lista "${l.name}" comigo no Tomatinho: ${url}`; window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); closeSheet() };
  $('iv-copy').onclick = async () => { note(); try { await navigator.clipboard.writeText(url); toast('Link do convite copiado.') } catch (e) { if (navigator.share) navigator.share({ title: 'Tomatinho', url }).catch(() => { }) } };
}
let joining = null;
async function joinFromLink(id) {
  if (joining) return joining; joining = joinNow(id); return joining;
}
async function joinNow(id) {
  const { data, error } = await sb.rpc('join_list', { p_list: id, p_name: myName() });
  history.replaceState(null, '', location.pathname);
  if (error) { toast('Esse convite não funciona mais.'); return }
  let l = D.lists.find(x => x.cloud === id);
  if (!l) { l = { id: Math.random().toString(36).slice(2, 9), name: data.name, goal: +data.goal, items: [], created: Date.now(), cloud: id, snap: {} }; D.lists.push(l) }
  D.active = l.id; curAisle = null; l.seen = null; saveLocal(); go('pe');
  await attach(l); SFX.fanfare(); toast(`Você entrou na lista “${esc(l.name)}”!`);
}
async function leave() {
  const l = LL(); if (!confirm(`Parar de compartilhar “${l.name}” neste aparelho? A lista fica aqui, só para você.`)) return;
  await sb.from('list_members').delete().eq('list_id', l.cloud).eq('user_id', me());
  if (chan) { sb.removeChannel(chan); chan = null } attached = null;
  delete l.cloud; delete l.snap; delete l.snapList; l.items.forEach(i => delete i.by); saveLocal(); closeSheet(); go('pe');
}

/* ===== MENU ===== */
function confirmEmail(email) {
  return new Promise(async res => {
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
    if (error) { toast('Não consegui enviar o código agora. Você pode confirmar depois no Perfil.'); res(false); return }
    openSheet(`<div class="grab"></div><div style="display:flex;gap:12px;align-items:center"><img src="img/m/oi.png" style="width:64px;height:64px;flex:none" alt=""><div class="h" style="font-size:22px">Confirme seu e-mail</div></div>
     <div style="font-weight:700;color:var(--mut);font-size:14px;line-height:1.45">Mandei um código para <b>${esc(email)}</b>. Assim suas listas ficam salvas: se trocar de celular ou reinstalar o app, é só entrar de novo.</div>
     <input class="field h" id="ce-code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="Código" style="font-size:26px;text-align:center;letter-spacing:4px">
     <button class="btn3" id="ce-ok">Confirmar</button><button class="btn3 ghost" id="ce-skip">Fazer depois</button>`);
    $('ce-skip').onclick = () => { closeSheet(); res(false) };
    $('ce-ok').onclick = async () => {
      const token = $('ce-code').value.replace(/\D/g, ''); if (token.length < 6) { restart($('ce-code'), 'shake'); return }
      $('ce-ok').disabled = true;
      const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
      if (error) { $('ce-ok').disabled = false; restart($('ce-code'), 'shake'); toast('Código inválido ou vencido.'); return }
      closeSheet(); res(true);
    };
  });
}

const GSVG = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
window.Cloud = {
  confirmEmail,
  async google() {
    const P = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins;
    if (!P) return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
    // app Android: abre o Google no navegador do celular e volta para o app por app.tomatinho.lista://login
    const { data, error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: 'app.tomatinho.lista://login', skipBrowserRedirect: true } });
    if (error || !data || !data.url) { toast('Não consegui abrir o login do Google. Tente de novo.'); return }
    if (P.Browser) await P.Browser.open({ url: data.url }); else location.href = data.url;
  },
  // botão oficial do Google (janela "Fazer login no Tomatinho"); sem client id ou sem script, cai no login por redirecionamento
  async gButton(el, before) {
    if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) { el.innerHTML = '<button class="ob8btn wht" type="button">' + GSVG + '<span>' + (window.I18N ? I18N.t('Continuar com Google') : 'Continuar com Google') + '</span></button>'; el.firstChild.onclick = () => { before && before(true); window.Cloud.google() }; return }
    const fallback = () => { el.innerHTML = '<button class="btn3 white" type="button">' + GSVG + '<span>Continuar com Google</span></button>'; el.firstChild.onclick = () => { before && before(); window.Cloud.google() } };
    if (!cfg.googleClientId) return fallback();
    try {
      await new Promise((ok, no) => { if (window.google && google.accounts) return ok(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = no; document.head.appendChild(s); setTimeout(no, 6000) });
      const raw = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
      const hashed = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)))].map(b => b.toString(16).padStart(2, '0')).join('');
      google.accounts.id.initialize({ client_id: cfg.googleClientId, nonce: hashed, ux_mode: 'popup', use_fedcm_for_button: true, callback: async ({ credential }) => {
        before && before();
        const { error } = await sb.auth.signInWithIdToken({ provider: 'google', token: credential, nonce: raw });
        if (error) toast('Não consegui entrar com o Google. Tente de novo.');
      } });
      // botão do app por cima (mesmo visual dos outros), com o botão oficial do Google invisível recebendo o toque
      el.innerHTML = `<div class="btn3 white gvis" aria-hidden="true">${GSVG}<span>Continuar com Google</span></div><div class="gis"></div>`;
      google.accounts.id.renderButton(el.querySelector('.gis'), { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(400, Math.max(200, el.clientWidth || 320)), locale: (document.documentElement.lang || 'pt-BR') });
    } catch (e) { fallback() }
  },
  email() { return real() ? user.email : '' },
  login() { loginSheet() },
  signedIn() { return real() },
  async signOut() { try { await sb.auth.signOut() } catch (e) { } },
  // sessão para a IA: usa a conta com e-mail, se houver; senão cria uma sessão anônima, sem pedir nada à pessoa
  async iaToken() {
    if (!(await ensureSession())) return null;
    const { data } = await sb.auth.getSession(); return data.session ? data.session.access_token : null;
  },
  async token() { const { data } = await sb.auth.getSession(); return data.session ? data.session.access_token : null },
  async deleteAccount() { // apaga o usuário no Supabase (listas dele somem em cascata) e sai da conta
    if (!user) return;
    if (chan) { sb.removeChannel(chan); chan = null }
    try { await sb.rpc('delete_me') } catch (e) { }
    try { await sb.auth.signOut() } catch (e) { }
  },
  people(l) { return attached === l.cloud ? Object.values(members) : (l.people || []) },
  peopleInfo(l) { return attached === l.cloud ? memberList.map(m => ({ id: m.user_id, name: m.display_name, at: m.joined_at ? Date.parse(m.joined_at) : 0, you: m.user_id === me(), owner: m.user_id === l.owner })) : null },
  amOwner(l) { return !!(l && l.owner && l.owner === me()) },
  async removeMember(l, id) { const { error } = await sb.from('list_members').delete().eq('list_id', l.cloud).eq('user_id', id); if (error) { toast('Não consegui remover agora.'); return false } setMembers(l, memberList.filter(m => m.user_id !== id)); return true },
  inviteAgain(name) { inviteSheet(name) },
  async inviteInfo(id) { try { const { data } = await sb.rpc('invite_info', { p_list: id }); return data || null } catch (e) { return null } },
  async invite() {
    if (!(await ensureSession())) { wantShare = true; loginSheet('Convidar para a lista'); return }
    if (!LL().cloud) share(); else { if (attached !== LL().cloud) await attach(LL()); inviteSheet() }
  },
  menu(box) {
    const l = LL(), row = (id, t) => `<button class="row" id="${id}">${t}</button>`;
    const acct = real() ? `<div class="row" style="cursor:default"><div class="tx"><div class="t1">Listas salvas na sua conta</div><div class="t2">${esc(user.email || '')}</div></div></div>` : row('cl-save', `<div class="tx"><div class="t1">Salvar minhas listas na conta</div><div class="t2">Para trocar de celular ou reinstalar sem perder nada</div></div>`);
    box.innerHTML = `<div class="card" style="overflow:hidden;margin-bottom:12px">${acct}</div><div class="card" style="overflow:hidden"><div class="lbl" style="padding:12px 16px 0">Lista compartilhada</div>${!l.id ? '' : !l.cloud ? row('cl-share', `Compartilhar “${esc(l.name)}”`)
        : row('cl-inv', 'Convidar alguém') + row('cl-leave', 'Parar de compartilhar neste aparelho')}${real() ? row('cl-out', `Sair da conta <span style="margin-left:auto;font-size:13px;color:var(--mut)">${esc(user.email || '')}</span>`) : ''}</div>`;
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f };
    on('cl-share', () => window.Cloud.invite());
    on('cl-save', () => { if (D.settings.email) confirmEmail(D.settings.email); else loginSheet('Salvar minhas listas') }); on('cl-inv', inviteSheet); on('cl-leave', leave);
    on('cl-out', async () => { await sb.auth.signOut(); toast('Você saiu da conta. A lista continua neste aparelho.'); closeSheet() });
  }
};

/* ===== INÍCIO ===== */
async function afterLogin() {
  if (real()) { try { await restoreAccount() } catch (e) { console.warn('restore', e) } setTimeout(sync, 200) }
  const inv = pendingInvite();
  if (wantShare && !inv) { wantShare = false; closeSheet(); if (!LL().cloud) await share(); else { await attach(LL()); inviteSheet() } return }
  if (inv) await joinFromLink(inv);
  else { const l = LL(); if (l.cloud) await attach(l) }
}
const { data: s0 } = await sb.auth.getSession();
user = s0.session ? s0.session.user : null;
if (real()) enteredByLogin(user.email, (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)));
sb.auth.onAuthStateChange((ev, s) => {
  const was = user && user.id; user = s ? s.user : null;
  if (user && user.id !== was) { if (real()) { enteredByLogin(user.email, (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name))); toast('Pronto, você entrou!') } setTimeout(afterLogin, 0) }
});
if (user && !pendingInvite()) afterLogin();
else if (pendingInvite()) { const wait = setInterval(async () => { if (isOnb() && !$('sheet').classList.contains('show')) { clearInterval(wait); if (await ensureSession()) afterLogin(); else loginSheet('Entrar na lista compartilhada') } }, 400) }
// ao trocar de lista no menu, conecta a nova
let lastActive = D.active;
setInterval(() => { if (D.active !== lastActive) { lastActive = D.active; if (chan) { sb.removeChannel(chan); chan = null } attached = null; const l = LL(); if (user && l.cloud) attach(l) } }, 800);
document.addEventListener('visibilitychange', () => { const l = LL(); if (document.visibilityState === 'visible' && user && l.cloud) attach(l) });

/* Volta do login do Google no app Android (app.tomatinho.lista://login) */
try {
  const P = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins;
  if (P && P.App) P.App.addListener('appUrlOpen', async ({ url }) => {
    if (!url || !url.startsWith('app.tomatinho.lista://login')) return;
    try { if (P.Browser) P.Browser.close().catch(() => { }) } catch (e) { }
    const u = new URL(url.replace('app.tomatinho.lista://', 'https://x/')), h = new URLSearchParams((u.hash || '').slice(1)), code = u.searchParams.get('code');
    let r = null;
    if (code) r = await sb.auth.exchangeCodeForSession(code);
    else if (h.get('access_token')) r = await sb.auth.setSession({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token') });
    if (!r || r.error) toast('Não consegui entrar com o Google. Tente de novo.');
  });
} catch (e) { }
