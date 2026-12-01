'use strict';
/* global Receipt */

// ======================= Utilità =======================
const esc = Receipt.esc;
const $ = (sel, root = document) => root.querySelector(sel);
const pad = (n) => String(n).padStart(2, '0');
const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const isoToDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const daysFrom = (iso) => Math.round((isoToDate(iso) - isoToDate(todayIso())) / 864e5);
const fmt = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');
const FIELD_NAMES = { nome: 'nome', cognome: 'cognome', nascita: 'data di nascita', provNascita: 'provincia di nascita', cf: 'codice fiscale', email: 'email', cell: 'cellulare', indirizzo: 'indirizzo', citta: 'città', scadenza: 'scadenza', stato: 'stato' };
const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const DOW = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const ICON = {
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15v3M12 9v9M17 12v6"/></svg>',
  bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-15-6.7L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15 6.7L21 16"/><path d="M16 16h5v5"/></svg>',
  eyeoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
};
const BRAND = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6c0 9 2 17 8 20 6-3 8-11 8-20-5 2-11 2-16 0z"/><path d="M9 12.5h.01M15 12.5h.01"/><path d="M9.5 18c1.2 1.6 3.6 1.6 4.8 0"/><path d="M22 9c3 .3 6 .1 6-.1 0 7-1.7 12.6-5.5 14.6"/></svg>';

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ======================= Stato =======================
const App = {
  data: null, dataFile: '',
  view: 'dashboard',
  sel: new Set(),
  detailKey: null,
  filters: { q: '', stato: '', scad: '', stampa: '', latestOnly: true },
  sort: { key: 'cognome', dir: 1 },
  cal: { y: new Date().getFullYear(), m: new Date().getMonth(), mode: 'mese', day: null, showHidden: false },
  busy: false,
  dash: null, dashLoading: false,
  corsi: null, csLoading: false, cs: { season: null, mode: 'mese', mi: null, sel: new Set() },
  bk: null,
  avvisi: null, avSel: new Set(), avKnown: new Set(), avLoading: false,
};

function setData(snap) {
  App.data = snap.state;
  for (const k of ['dataFile', 'version', 'copyright', 'csv', 'defaultDataFile', 'mail', 'corsi']) if (snap[k] !== undefined) (k === 'corsi' ? (App.corsiInfo = snap[k]) : (App[k] = snap[k]));
  App.corsi = null; // i dati del calendario corsisti si ricalcolano alla prossima apertura
  App.dash = null;
  App.avvisi = null; // i dati degli avvisi si ricalcolano alla prossima apertura
}
const S = () => App.data.settings;

function statusOf(m) {
  const d = daysFrom(m.scadenza);
  if (d < 0) return 'expired';
  if (d <= S().soonDays) return 'soon';
  if (d <= S().warnDays) return 'warn';
  return 'ok';
}
const STATUS_LABEL = { expired: 'Scaduta', soon: 'In scadenza', warn: 'Da rinnovare', ok: 'Valida' };
function expText(m) {
  const d = daysFrom(m.scadenza);
  const unit = (n) => (n > 60 ? `${Math.round(n / 30.4)} mesi` : `${n} gg`);
  if (d < 0) return `scaduta da ${unit(-d)}`;
  if (d === 0) return 'scade oggi';
  return `tra ${unit(d)}`;
}
function age(iso) {
  if (!iso) return null;
  const b = isoToDate(iso), t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--;
  return a;
}

function derive() {
  const mem = Object.values(App.data.memberships);
  const latest = new Map();
  for (const m of mem) {
    const c = latest.get(m.personId);
    if (!c || m.iscrizione > c.iscrizione || (m.iscrizione === c.iscrizione && m.scadenza > c.scadenza)) latest.set(m.personId, m);
  }
  const rows = mem.map((m) => ({ m, p: App.data.persons[m.personId] || { id: m.personId, nome: '', cognome: '', cf: '', email: '', cell: '', indirizzo: '', citta: '', nascita: '', provNascita: '' }, isLatest: latest.get(m.personId) === m, st: statusOf(m) }));
  return { rows, latest, todo: rows.filter((r) => !r.m.printed) };
}
const byName = (a, b) => (a.p.cognome + ' ' + a.p.nome).localeCompare(b.p.cognome + ' ' + b.p.nome, 'it');

// ======================= Shell =======================
function renderSide() {
  const { todo } = derive();
  const item = (v, icon, label, count) => `<button class="nav" data-nav="${v}" ${App.view === v ? 'aria-current="page"' : ''}>${ICON[icon]}<span>${label}</span>${count != null ? `<span class="count ${count ? '' : 'zero'}">${count}</span>` : ''}</button>`;
  const last = App.data.imports[App.data.imports.length - 1];
  $('#side').innerHTML = `
    <div class="brand"><img src="brand.png" alt="" width="40" height="40"><span>AROTRON</span></div>
    ${item('dashboard', 'chart', 'Dashboard')}
    ${item('lista', 'users', 'Tesserati')}
    ${item('stampare', 'print', 'Da stampare', todo.length)}
    ${item('calendario', 'cal', 'Calendario tesserati')}
    ${item('corsisti', 'book', 'Calendario corsisti', App.corsiInfo && App.corsiInfo.overdue ? App.corsiInfo.overdue : null)}
    ${item('bonifici', 'bank', 'Bonifici')}
    ${item('avvisi', 'mail', 'Avvisi', App.mail ? App.mail.dueCount : 0)}
    ${item('impostazioni', 'cog', 'Impostazioni')}
    <div class="side-bottom">
      <div class="meta">${last ? `Ultimo caricamento<br><b>${new Date(last.at).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}</b>${last.nuovi && !last.firstImport ? ` · ${last.nuovi} nuovi` : ''}` : 'Nessun file ancora caricato'}</div>
      <button class="btn-reload" data-act="reload" ${App.busy ? 'disabled' : ''}>${ICON.sync}<span>${App.busy ? 'Lettura…' : 'Rileggi file'}</span></button>
      <button class="btn-quit" data-act="quit-app">${ICON.power}<span>Chiudi app</span></button>
      <div class="meta ver">v${esc(App.version || '')}</div>
    </div>`;
}

function render() {
  renderSide();
  const main = $('#main');
  const scroll = main.scrollTop;
  let body;
  if (!Object.keys(App.data.memberships).length && App.view !== 'impostazioni') body = welcome();
  else if (App.view === 'lista' || App.view === 'stampare') body = listView();
  else if (App.view === 'calendario') body = calendarView();
  else if (App.view === 'avvisi') body = avvisiView();
  else if (App.view === 'corsisti') body = corsistiView();
  else if (App.view === 'dashboard') body = dashboardView();
  else if (App.view === 'bonifici') body = bonificiView();
  else body = settingsView();
  main.innerHTML = `<div class="view">${body}</div><footer class="app-foot">Tesserati · versione ${esc(App.version || '')} · ${esc(App.copyright || '')}</footer>`;
  main.scrollTop = scroll;
  if (App.view === 'lista' || App.view === 'stampare') renderTable();
  renderDrawer();
}

function welcome() {
  return `<div class="empty"><h2>Benvenuto in Tesserati</h2>
    <p>Per iniziare carica il file CSV esportato da Younity.<br>Le tessere presenti ora verranno segnate come già stampate: da quel momento, a ogni lettura, risulteranno “da stampare” solo i nuovi tesserati.</p>
    <p>Il file viene cercato nella cartella <b>Download</b> (<span class="path">${esc(App.csv ? App.csv.folder : '')}</span>).</p>
    <button class="btn primary" data-act="reload">${ICON.sync} Leggi il file</button>
    <button class="btn" data-act="pick-import">Scegli un altro file…</button>
    <button class="btn" data-act="new-person">${ICON.plus} Inserisci un tesserato a mano</button></div>`;
}

// ======================= Elenco =======================
function listView() {
  const f = App.filters;
  const todoMode = App.view === 'stampare';
  const { todo } = derive();
  const sel = (id, opts, val) => `<select class="field" data-filter="${id}">${opts.map(([v, l]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `
    <div class="page-head">
      <div>
        <h1>${todoMode ? 'Da stampare' : 'Tesserati'}</h1>
        <p>${todoMode ? (todo.length ? `${todo.length} ricevute in attesa di stampa` : 'Tutto stampato: nessuna ricevuta in attesa.') : 'Archivio completo, con scheda e ricevuta per ogni tessera.'}</p>
      </div>
      ${!todoMode ? `<button class="btn primary" data-act="new-person">${ICON.plus} Nuovo tesserato</button>` : ''}
      ${todoMode && todo.length ? `<div style="display:flex;gap:8px"><button class="btn" data-act="mark-all-printed">Segna tutte come stampate</button><button class="btn primary" data-act="print-all-todo">${ICON.print} Stampa tutte (${todo.length})</button></div>` : ''}
    </div>
    <div class="toolbar">
      <input class="field search" type="search" placeholder="Cerca per nome, cognome, ID, codice fiscale, email, telefono, città…" value="${esc(f.q)}" data-filter="q" aria-label="Cerca">
      ${todoMode ? '' : sel('stato', [['', 'Ogni stato'], ['Attivo', 'Attivo'], ['Sospeso', 'Sospeso']], f.stato)}
      ${sel('scad', [['', 'Ogni scadenza'], ['expired', 'Scadute'], ['soon', `Entro ${S().soonDays} giorni`], ['warn', `Entro ${S().warnDays} giorni`], ['ok', 'Valide']], f.scad)}
      ${todoMode ? '' : sel('stampa', [['', 'Ricevuta: tutte'], ['todo', 'Da stampare'], ['done', 'Già stampate']], f.stampa)}
      ${sel('corsisti', [['', 'Tutti i tesserati'], ['si', 'Solo corsisti'], ['bonifico', 'Bonifico: ricevuta da stampare'], ['minori', 'Solo minorenni'], ['minori-senza', 'Minorenni senza genitore indicato']], f.corsisti || '')}
      ${todoMode ? '' : `<label class="check"><input type="checkbox" data-filter="latestOnly" ${f.latestOnly ? 'checked' : ''}> Solo ultima tessera</label>`}
    </div>
    <div id="selbar"></div>
    <div class="tablewrap"><table>
      <thead><tr>
        <th class="cbx"><input type="checkbox" id="selall" aria-label="Seleziona tutti"></th>
        ${th('cognome', 'Tesserato')}${th('id', 'ID', 'num opt')}${th('nascita', 'Nascita', 'opt')}${th('citta', 'Città', 'opt')}${th('iscrizione', 'Iscrizione', 'opt')}${th('scadenza', 'Scadenza')}${th('stato', 'Stato')}${th('ricevuta', 'Ricevuta')}
      </tr></thead>
      <tbody id="tbody"></tbody>
    </table><div class="tfoot" id="tfoot"></div></div>`;
}
function th(key, label, cls = '') {
  const on = App.sort.key === key;
  return `<th class="sortable ${cls}" data-sort="${key}" aria-sort="${on ? (App.sort.dir > 0 ? 'ascending' : 'descending') : 'none'}">${label}${on ? `<span class="arrow"> ${App.sort.dir > 0 ? '▲' : '▼'}</span>` : ''}</th>`;
}

function filteredRows() {
  const f = App.filters;
  const todoMode = App.view === 'stampare';
  const q = norm(f.q).split(/\s+/).filter(Boolean);
  let rows = derive().rows;
  if (todoMode) rows = rows.filter((r) => !r.m.printed);
  else if (f.latestOnly) rows = rows.filter((r) => r.isLatest);
  if (!todoMode && f.stato) rows = rows.filter((r) => r.m.stato === f.stato);
  if (f.scad) rows = rows.filter((r) => r.st === f.scad);
  if (!todoMode && f.corsisti === 'si') rows = rows.filter((r) => r.p.corsista);
  if (!todoMode && f.corsisti === 'bonifico') rows = rows.filter((r) => bonificoPending(r.p, r.m));
  if (f.corsisti === 'minori') rows = rows.filter((r) => isMinorP(r.p));
  if (f.corsisti === 'minori-senza') rows = rows.filter((r) => isMinorP(r.p) && !r.p.genitore);
  if (!todoMode && f.stampa) rows = rows.filter((r) => (f.stampa === 'todo') === !r.m.printed);
  if (q.length) {
    rows = rows.filter((r) => {
      const hay = norm([r.p.nome, r.p.cognome, r.p.cognome + ' ' + r.p.nome, r.p.id, r.p.cf, r.p.email, r.p.cell, r.p.citta, r.p.indirizzo, r.p.professione, r.p.genitore].join(' '));
      return q.every((t) => hay.includes(t));
    });
  }
  const k = App.sort.key, dir = App.sort.dir;
  const val = (r) => ({ cognome: (r.p.cognome + ' ' + r.p.nome).toLowerCase(), id: Number.isNaN(Number(r.p.id)) ? Number.MAX_SAFE_INTEGER : Number(r.p.id), nascita: r.p.nascita, citta: (r.p.citta || '').toLowerCase(), iscrizione: r.m.iscrizione, scadenza: r.m.scadenza, stato: r.m.stato, ricevuta: r.m.printed ? (r.m.receiptNo || 0) : -1 })[k];
  rows.sort((a, b) => { const x = val(a), y = val(b); return (x < y ? -1 : x > y ? 1 : byName(a, b)) * dir; });
  return rows;
}

function renderTable() {
  const tb = $('#tbody');
  if (!tb) return;
  const rows = filteredRows();
  const MAX = 800;
  tb.innerHTML = rows.slice(0, MAX).map((r) => {
    const { m, p } = r;
    const minor = isMinorP(p);
    return `<tr data-key="${esc(m.key)}" class="${App.detailKey === m.key ? 'active' : ''} ${minor ? 'minor-row' : ''}">
      <td class="cbx"><input type="checkbox" data-sel="${esc(m.key)}" ${App.sel.has(m.key) ? 'checked' : ''} aria-label="Seleziona ${esc(p.cognome)} ${esc(p.nome)}"></td>
      <td class="name">${esc(p.cognome)} ${esc(p.nome)}${minor ? (p.genitore ? ` <span class="badge minor" title="Genitore pagante: ${esc(p.genitore)}">MINORENNE · genitore: ${esc(p.genitore)}</span>` : ' <span class="badge minor todo-parent" title="Minorenne: indica il genitore che paga, sarà l’intestatario della ricevuta">MINORENNE · da associare al genitore pagante</span>') : ''}${p.manual ? ' <span class="badge neutral">manuale</span>' : ''}${p.corsista ? ' <span class="badge neutral">corsista</span>' : ''}${bonificoPending(p, m) ? ' <span class="badge todo" title="Pagamento con bonifico confermato: ricevuta da stampare">bonifico</span>' : ''}<small>${esc(p.email)}</small></td>
      <td class="num opt">${esc(p.id)}</td>
      <td class="opt">${fmt(p.nascita)}</td>
      <td class="opt">${esc(p.citta) || '<span style="color:var(--muted)">—</span>'}</td>
      <td class="opt">${fmt(m.iscrizione)}</td>
      <td><div class="exp"><span class="dot ${r.st}" title="${STATUS_LABEL[r.st]}"></span><span>${fmt(m.scadenza)}</span><small>${expText(m)}</small></div></td>
      <td>${m.stato === 'Attivo' ? '<span class="badge neutral">Attivo</span>' : `<span class="badge susp">${esc(m.stato)}</span>`}</td>
      <td>${m.printed ? `<span class="badge neutral">${m.receiptNo ? '✓ n° ' + esc(m.receiptLabel || m.receiptNo) : '✓ stampata'}</span>` : '<span class="badge todo">Da stampare</span>'}</td>
    </tr>`;
  }).join('');
  $('#tfoot').textContent = rows.length ? `${rows.length} tessere${rows.length > MAX ? ` (mostrate le prime ${MAX}: restringi la ricerca)` : ''}` : 'Nessun risultato per i filtri impostati.';
  const all = $('#selall');
  if (all) {
    const vis = rows.slice(0, MAX);
    const n = vis.filter((r) => App.sel.has(r.m.key)).length;
    all.checked = vis.length > 0 && n === vis.length;
    all.indeterminate = n > 0 && n < vis.length;
    all._keys = vis.map((r) => r.m.key);
  }
  renderSelbar();
}

function renderSelbar() {
  const el = $('#selbar');
  if (!el) return;
  const n = App.sel.size;
  el.innerHTML = n ? `<div class="selbar"><b>${n} selezionat${n === 1 ? 'a' : 'e'}</b>
    <button class="btn primary sm" data-act="print-sel">${ICON.print} Stampa ricevute</button>
    <button class="btn sm" data-act="flag-sel" data-v="1">Segna come stampate</button>
    <button class="btn sm" data-act="flag-sel" data-v="0">Segna da stampare</button>
    <button class="btn sm ghost" data-act="clear-sel">Deseleziona</button></div>` : '';
}

// ======================= Scheda =======================
function renderDrawer() {
  const dr = $('#drawer');
  const m = App.detailKey && App.data.memberships[App.detailKey];
  document.body.classList.toggle('drawer-open', !!m);
  if (!m) { dr.hidden = true; dr.innerHTML = ''; return; }
  const p = App.data.persons[m.personId];
  const st = statusOf(m);
  const a = age(p.nascita);
  const hist = Object.values(App.data.memberships).filter((x) => x.personId === m.personId).sort((x, y) => y.iscrizione.localeCompare(x.iscrizione));
  const edited = [...Object.keys(p.overrides || {}), ...Object.keys(m.overrides || {})];
  const led = (App.data.receipts || []).filter((r) => r.personId === p.id);
  const legacy = hist.filter((h) => h.receiptNo && !led.some((r) => r.tipo === 'annuale' && r.key === h.key && r.no === h.receiptNo))
    .map((h) => ({ tipo: 'annuale', no: h.receiptNo, label: h.receiptLabel || String(h.receiptNo), date: h.receiptDate || '', quota: h.quota, method: h.paymentMethod }));
  const issued = [...led, ...legacy].sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.no - a.no);
  const bankList = Object.values(App.data.bank || {}).filter((b) => b.status === 'confermato' && b.personId === p.id).sort((a, b) => b.date.localeCompare(a.date))
    .map((b) => ({ ...b, pending: b.target === 'tessera' ? hist.some((h) => h.bonifico && h.bonifico.date === b.date && h.bonifico.receipt == null) : (() => { const [k, v] = b.target.split(':'); const y = k === 'iscrizione' ? Number(v) : (Number(v.slice(5, 7)) >= 11 ? Number(v.slice(0, 4)) : Number(v.slice(0, 4)) - 1); const pay = p.corso && p.corso[y] && p.corso[y][k === 'iscrizione' ? 'iscrizione' : v]; return !!(pay && pay.bank && pay.no == null); })() }));
  const keep = dr.scrollTop;
  dr.hidden = false;
  dr.innerHTML = `
    <div class="d-head">
      <button class="d-close" data-act="close-drawer" aria-label="Chiudi">×</button>
      <h2>${esc(p.cognome)} ${esc(p.nome)}</h2>
      <div class="d-badges">
        <span class="badge ${st}">${STATUS_LABEL[st]} · ${expText(m)}</span>
        ${m.stato === 'Attivo' ? '<span class="badge neutral">Attivo</span>' : `<span class="badge susp">${esc(m.stato)}</span>`}
        ${a != null && a < 18 ? '<span class="badge neutral">Minorenne</span>' : ''}
        ${m.printed ? `<span class="badge neutral">✓ Ricevuta${m.receiptNo ? ' n° ' + esc(m.receiptLabel || m.receiptNo) : ''}</span>` : '<span class="badge todo">Da stampare</span>'}
        ${m.hidden ? '<span class="badge neutral">Nascosta dal calendario</span>' : ''}
        ${p.manual ? '<span class="badge neutral">Inserito a mano</span>' : ''}
        ${p.corsista ? '<span class="badge neutral">Corsista</span>' : ''}
        ${edited.length ? '<span class="badge neutral">✎ Modificato a mano</span>' : ''}
      </div>
    </div>
    <div class="d-body">
      <div class="d-sec"><h3>Azioni</h3><div class="d-actions">
        <button class="btn primary" data-act="print-one">${ICON.print} ${m.printed ? 'Ristampa ricevuta' : 'Stampa ricevuta'}</button>
        <button class="btn" data-act="flag-one" data-v="${m.printed ? 0 : 1}">${m.printed ? 'Segna da stampare' : 'Segna come stampata'}</button>
        <button class="btn" data-act="edit-person">${ICON.pen} Modifica dati</button>
        <button class="btn ${m.hidden ? '' : 'danger'}" data-act="toggle-hidden">${m.hidden ? ICON.eye + ' Rimetti nel calendario' : ICON.eyeoff + ' Rimuovi dal calendario'}</button>
        <button class="btn danger" data-act="delete-person">${ICON.trash} Elimina tesserato</button>
      </div></div>
      <div class="d-sec"><h3>Anagrafica</h3><dl class="kv">
        <dt>ID tessera</dt><dd>${esc(p.id)}</dd>
        <dt>Cognome</dt><dd>${esc(p.cognome)}</dd>
        <dt>Nome</dt><dd>${esc(p.nome)}</dd>
        <dt>Data di nascita</dt><dd>${fmt(p.nascita)}${a != null ? ` <span style="color:var(--muted)">(${a} anni)</span>` : ''}</dd>
        <dt>Provincia nascita</dt><dd>${esc(p.provNascita) || '<span style="color:var(--muted)">Estero / non indicata</span>'}</dd>
        <dt>Codice fiscale</dt><dd>${esc(p.cf)}</dd>
        <dt>Corsista</dt><dd><label class="check" style="color:var(--ink)"><input type="checkbox" id="corsista" ${p.corsista ? 'checked' : ''}> È un corsista (compare nel Calendario corsisti)</label></dd>
 ${isMinorP(p) ? `<dt>Genitore pagante</dt><dd><div class="bkminor"><span class="badge minor">MINORENNE</span><input class="field" id="genitore" list="people-dl" value="${esc(p.genitore || '')}" maxlength="120" placeholder="Nome e cognome del genitore (anche se non in archivio)" autocomplete="off" aria-label="Genitore pagante, intestatario della ricevuta"></div>${peopleDatalist()}<div class="why" style="margin-top:4px">Compare come intestatario sulle ricevute del minorenne.</div></dd>` : ''}
        <dt>Professione</dt><dd><input class="field" id="professione" value="${esc(p.professione || '')}" maxlength="120" placeholder="facoltativa" autocomplete="off" aria-label="Professione svolta" style="width:100%"></dd>
      </dl></div>
      <div class="d-sec"><h3>Contatti e residenza</h3><dl class="kv">
        <dt>Email</dt><dd>${esc(p.email) || '—'}</dd>
        <dt>Cellulare</dt><dd>${esc(p.cell) || '—'}</dd>
        <dt>Indirizzo</dt><dd>${esc(p.indirizzo) || '—'}</dd>
        <dt>Città</dt><dd>${esc(p.citta) || '—'}</dd>
        <dt>Avvisi email</dt><dd><label class="check" style="color:var(--ink)"><input type="checkbox" id="noemail" ${p.noEmail ? 'checked' : ''}> Non inviare avvisi di rinnovo</label></dd>
      </dl></div>
      <div class="d-sec"><h3>Tessera selezionata</h3><dl class="kv">
        <dt>Iscrizione</dt><dd>${fmt(m.iscrizione)}${m.iscrizioneOra ? ` <span style="color:var(--muted)">${esc(m.iscrizioneOra)}</span>` : ''}</dd>
        <dt>Scadenza</dt><dd>${fmt(m.scadenza)}</dd>
        <dt>Stato</dt><dd>${esc(m.stato)}</dd>
        <dt>Ricevuta</dt><dd>${m.printed ? `Stampata${m.printedAt ? ' il ' + new Date(m.printedAt).toLocaleDateString('it-IT') : ' (già prima del primo caricamento)'}${m.receiptNo ? ` · n° ${esc(m.receiptLabel || m.receiptNo)}` : ''}` : 'Da stampare'}</dd>
        <dt>Quota (€)</dt><dd><div class="inline-field"><input class="field" id="quota" value="${esc(m.quota)}" placeholder="vuoto = a mano" inputmode="decimal"><button class="btn sm" data-act="save-quota">Salva</button></div></dd>
        <dt>Avviso email</dt><dd>${m.reminders && m.reminders.pre ? `Inviato il ${new Date(m.reminders.pre.sentAt).toLocaleDateString('it-IT')}${m.reminders.pre.to ? ' a ' + esc(m.reminders.pre.to) : ''}${m.reminders.pre.manual ? ' <span style="color:var(--muted)">(segnato a mano)</span>' : ''}` : '<span style="color:var(--muted)">Non ancora inviato</span>'}</dd>
        <dt>Pagamento</dt><dd><select class="field" id="pay" aria-label="Metodo di pagamento">${payOptions(m.paymentMethod, 'Non indicato')}</select></dd>
      </dl></div>
      <div class="d-sec"><h3>Storico tessere (${hist.length})</h3><div class="hist">
        ${hist.map((h) => `<button data-open="${esc(h.key)}" class="${h.key === m.key ? 'on' : ''}"><span class="dot ${statusOf(h)}"></span><span class="when">${fmt(h.iscrizione)} → ${fmt(h.scadenza)}</span>${h.printed ? '<span class="badge neutral">✓</span>' : '<span class="badge todo">Da stampare</span>'}</button>`).join('')}
      </div></div>
      ${issued.length ? `<div class="d-sec"><h3>Ricevute emesse (${issued.length})</h3><div class="issued">
        ${issued.map((r) => `<div class="iss"><b>N° ${esc(r.label || r.no)}</b><span>${esc(Receipt.causale(r.tipo, r.periodo))}</span><small>${r.date ? fmt(r.date) : ''}${Receipt.formatQuota(r.quota) ? ' · ' + esc(Receipt.formatQuota(r.quota)) : ''}${r.method ? ' · ' + esc(r.method) : ''}</small></div>`).join('')}</div></div>` : ''}
      ${bankList.length ? `<div class="d-sec"><h3>Bonifici (${bankList.length})</h3><div class="issued">${bankList.map((b) => `<div class="iss"><b>${b.importo.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })}</b><span>${esc(voceLabel(b.target))}</span><small>${fmt(b.date)}${b.pending ? ' · <b>ricevuta da stampare</b>' : ''}</small></div>`).join('')}</div></div>` : ''}
      ${edited.length ? `<div class="d-sec"><h3>Modificato a mano</h3><p style="margin:0 0 8px;color:var(--muted)">Questi dati arrivavano da Younity e restano come li hai scritti anche dopo “Rileggi file”: <b>${[...new Set(edited)].map((f) => FIELD_NAMES[f] || f).join(', ')}</b>.</p>
        <button class="btn sm" data-act="reset-overrides">Torna ai dati del CSV alla prossima lettura</button></div>` : ''}
      <div class="d-sec"><h3>Note</h3><textarea class="field" id="note" placeholder="Annotazioni sul tesserato…">${esc(p.note)}</textarea></div>
    </div>`;
  dr.scrollTop = keep;
}

// ======================= Calendario =======================
function calRows() {
  const { rows } = derive();
  return rows.filter((r) => r.isLatest && (App.cal.showHidden || !r.m.hidden));
}
function chip(r) {
  return `<button class="chip ${r.st} ${r.m.stato !== 'Attivo' ? 'susp' : ''} ${r.m.hidden ? 'hid' : ''}" data-open="${esc(r.m.key)}" title="${esc(r.p.cognome + ' ' + r.p.nome)} · scade il ${fmt(r.m.scadenza)} · ${STATUS_LABEL[r.st]}${r.m.stato !== 'Attivo' ? ' · ' + r.m.stato : ''}">${esc(r.p.cognome)} ${esc(r.p.nome)}</button>`;
}
function calendarView() {
  const c = App.cal;
  const rows = calRows();
  const counts = { expired: 0, soon: 0, warn: 0, ok: 0 };
  rows.forEach((r) => counts[r.st]++);
  const legend = `<div class="legend">
    <span class="chip expired">Scadute · ${counts.expired}</span>
    <span class="chip soon">Entro ${S().soonDays} gg · ${counts.soon}</span>
    <span class="chip warn">Entro ${S().warnDays} gg · ${counts.warn}</span>
    <span class="chip ok">Valide · ${counts.ok}</span>
    <span class="chip" style="border-style:dashed;border-color:var(--muted);color:var(--muted);background:transparent">Bordo tratteggiato = sospeso</span></div>`;
  const nav = `<div class="cal-nav">
    <button class="btn sm" data-cal="prev" aria-label="Precedente">◀</button>
    <h2>${c.mode === 'mese' ? MONTHS[c.m] + ' ' + c.y : 'Anno ' + c.y}</h2>
    <button class="btn sm" data-cal="next" aria-label="Successivo">▶</button>
    <button class="btn sm" data-cal="today">Oggi</button>
    <label class="check" style="margin-left:8px"><input type="checkbox" data-cal-hidden ${c.showHidden ? 'checked' : ''}> Mostra rimosse</label>
    <div class="seg"><button data-cal="mese" aria-pressed="${c.mode === 'mese'}">Mese</button><button data-cal="anno" aria-pressed="${c.mode === 'anno'}">Anno</button></div></div>`;
  const head = `<div class="page-head"><div><h1>Calendario tesserati</h1><p>Ogni tessera compare nel giorno di scadenza, colorata in base alla distanza da oggi (${new Date().toLocaleDateString('it-IT', { dateStyle: 'long' })}).</p></div></div>`;
  return head + legend + nav + (c.mode === 'mese' ? monthGrid(rows) : yearGrid(rows));
}

function monthGrid(rows) {
  const c = App.cal;
  const first = new Date(c.y, c.m, 1);
  const lead = (first.getDay() + 6) % 7;
  const start = new Date(c.y, c.m, 1 - lead);
  const byDay = new Map();
  rows.forEach((r) => { (byDay.get(r.m.scadenza) || byDay.set(r.m.scadenza, []).get(r.m.scadenza)).push(r); });
  const today = todayIso();
  const cells = [];
  const total = Math.ceil((lead + new Date(c.y, c.m + 1, 0).getDate()) / 7) * 7;
  for (let i = 0; i < total; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const list = (byDay.get(iso) || []).sort(byName);
    const out = d.getMonth() !== c.m;
    cells.push(`<div class="day ${out ? 'out' : ''} ${iso === today ? 'today' : ''} ${c.day === iso ? 'sel' : ''}" data-day="${iso}" role="button" tabindex="0">
      <div class="dnum"><span>${d.getDate()}</span>${list.length ? `<span>${list.length}</span>` : ''}</div>
      ${list.slice(0, 3).map(chip).join('')}${list.length > 3 ? `<span class="more">+${list.length - 3} altri</span>` : ''}</div>`);
  }
  const monthRows = rows.filter((r) => r.m.scadenza.startsWith(`${c.y}-${pad(c.m + 1)}`) && (!c.day || r.m.scadenza === c.day)).sort((a, b) => a.m.scadenza.localeCompare(b.m.scadenza) || byName(a, b));
  const title = c.day ? `${Number(c.day.slice(8))} ${MONTHS[c.m]} ${c.y}` : `${MONTHS[c.m]} ${c.y}`;
  return `<div class="cal-layout">
    <div class="cal">${DOW.map((d) => `<div class="dow">${d}</div>`).join('')}${cells.join('')}</div>
    <aside class="side-card"><h3>Scadenze · ${title} <span style="font-size:14px;color:var(--muted);font-family:var(--sans)">(${monthRows.length})</span></h3>
      <div class="side-list">${monthRows.length ? monthRows.map((r) => `<div class="li ${r.m.hidden ? 'hid' : ''}" data-open="${esc(r.m.key)}">
        <span class="d">${r.m.scadenza.slice(8)}/${r.m.scadenza.slice(5, 7)}</span><span class="dot ${r.st}"></span>
        <span class="n">${esc(r.p.cognome)} ${esc(r.p.nome)}<small>${expText(r.m)}${r.m.stato !== 'Attivo' ? ' · ' + esc(r.m.stato) : ''}</small></span>
        <button class="icon-btn" data-hide="${esc(r.m.key)}" title="${r.m.hidden ? 'Rimetti nel calendario' : 'Rimuovi dal calendario'}" aria-label="${r.m.hidden ? 'Rimetti nel calendario' : 'Rimuovi dal calendario'}">${r.m.hidden ? ICON.eye : ICON.eyeoff}</button></div>`).join('') : '<div class="empty" style="padding:28px 16px">Nessuna scadenza in questo periodo.</div>'}</div>
      ${c.day ? `<div style="padding:10px 14px;border-top:1px solid var(--line)"><button class="btn sm" data-cal="clearday">Mostra tutto il mese</button></div>` : ''}
    </aside></div>`;
}

function yearGrid(rows) {
  const c = App.cal;
  const curKey = todayIso().slice(0, 7);
  return `<div class="year">${MONTHS.map((name, i) => {
    const key = `${c.y}-${pad(i + 1)}`;
    const list = rows.filter((r) => r.m.scadenza.startsWith(key));
    const cnt = { expired: 0, soon: 0, warn: 0, ok: 0 };
    list.forEach((r) => cnt[r.st]++);
    return `<button class="mcard ${key === curKey ? 'cur' : ''}" data-month="${i}"><h3>${name}</h3>
      <div class="pills">${Object.entries(cnt).filter(([, n]) => n).map(([k, n]) => `<span class="chip ${k}" style="width:auto;display:inline-block;cursor:pointer">${n}</span>`).join('') || '<span style="color:var(--muted)">—</span>'}</div>
      <div class="tot">${list.length} scadenz${list.length === 1 ? 'a' : 'e'}</div></button>`;
  }).join('')}</div>`;
}

// ======================= Bonifici (estratto conto) =======================
const seasonMonthsJs = (y) => [`${y}-11`, `${y}-12`, `${y + 1}-01`, `${y + 1}-02`, `${y + 1}-03`, `${y + 1}-04`, `${y + 1}-05`];
function voceLabel(k) {
  if (k === 'tessera') return 'Tessera associativa';
  const [kind, v] = String(k).split(':');
  if (kind === 'iscrizione') return `Iscrizione al corso ${Receipt.seasonLabel(v)}`;
  if (kind === 'rata') return `Rata di ${MONTHS[Number(v.slice(5, 7)) - 1]} ${v.slice(0, 4)}`;
  return k;
}
// Un bonifico confermato aspetta la ricevuta: tessera non ancora stampata oppure pagamento del corso senza numero di ricevuta.
function bonificoPending(p, m) {
  if (m && m.bonifico && m.bonifico.receipt == null) return true;
  return !!(p && p.corso && Object.values(p.corso).some((slots) => Object.values(slots).some((v) => v.bank && v.no == null)));
}
const personLabel = (p) => `${p.cognome} ${p.nome} (ID ${p.id})`;
// Voci tra cui scegliere per ogni bonifico: tessera, iscrizione al corso, rate. Chi paga una rata diventa corsista alla conferma.
function voceOptionsFor(person, date, current) {
  const list = ['tessera'], s = seasonOfDate(date);
  for (const y of [s, s - 1]) list.push(`iscrizione:${y}`, ...seasonMonthsJs(y).map((ym) => `rata:${ym}`));
  if (current && !list.includes(current)) list.unshift(current);
  return list;
}
const isMinorP = (p) => !!p && age(p.nascita) != null && age(p.nascita) < 18;
const peopleDatalist = () => `<datalist id="people-dl">${Object.values(App.data.persons).map((p) => `<option value="${esc(`${p.cognome} ${p.nome}`.trim())}"></option>`).join('')}</datalist>`;
const BK_CONF = { alta: ['ok', 'Fiducia alta'], media: ['warn', 'Da controllare'], bassa: ['expired', 'Da abbinare'] };

// Genitore pagante proposto per un minorenne: quello già sulla scheda, altrimenti il nome sul bonifico (se non è il minore stesso).
function payerFor(person, prop) {
  if (!isMinorP(person)) return '';
  if (person.genitore) return person.genitore;
  const own = String(person.cognome).toLowerCase().split(/\s+/);
  return own.some((w) => w && prop.payer.toLowerCase().includes(w)) ? '' : prop.payer;
}
function bkSetResult(res) {
  const rows = {};
  for (const p of res.proposals) {
    const person = p.personId ? App.data.persons[p.personId] : null;
    rows[p.hash] = { inc: p.confidence !== 'bassa' && !!p.personId, personId: p.personId, target: p.target ? targetKeyJs(p.target) : 'tessera', payer: person ? payerFor(person, p) : '' };
  }
  App.bk = { res, rows, loaded: res.loaded || null };
}
const targetKeyJs = (t) => (t.kind === 'tessera' ? 'tessera' : t.kind === 'iscrizione' ? `iscrizione:${t.season}` : `rata:${t.ym}`);
const bkOpts = () => (App.bkOpts = App.bkOpts || { all: false, quarter: '' });
async function loadBk() {
  if (App.bkLoading) return;
  App.bkLoading = true;
  try { bkSetResult(await window.api.bankView(bkOpts())); }
  catch (e) { toast('Errore: ' + e.message); }
  finally { App.bkLoading = false; if (App.view === 'bonifici' && App.bk) render(); }
}
const quarterLabel = (q) => `${q.slice(5)} ${q.slice(0, 4)} (${['gen–mar', 'apr–giu', 'lug–set', 'ott–dic'][Number(q[6]) - 1]})`;

function bonificiView() {
  const bk = App.bk;
  const head = `<div class="page-head"><div><h1>Bonifici</h1><p>Carica gli estratti conto della banca (PDF, Excel o CSV): uno per trimestre, anche parziali o dell’intero anno. I movimenti si memorizzano nell’archivio senza doppioni; trovo i bonifici in entrata, li abbino ai tesserati e preparo le ricevute.</p></div>
    <button class="btn primary" data-act="bank-open">${ICON.bank} Carica estratto conto…</button></div>`;
  if (!bk) { loadBk(); return head + '<div class="empty"><h2>Lettura dell’archivio…</h2></div>'; }
  const r = bk.res, q = bk.loaded && bk.loaded.quadratura;
  if (!r.stored) return head + '<div class="empty"><h2>Nessun estratto memorizzato</h2><p>Scegli il file scaricato dalla banca. Controllo anche che i movimenti quadrino con i saldi, così so che la lettura è completa.</p></div>';
  const sel = r.proposals.filter((p) => bk.rows[p.hash].inc && bk.rows[p.hash].personId);
  const tot = sel.reduce((a, p) => a + p.importo, 0);
  const files = `<details class="bkfiles"><summary>Estratti memorizzati: <b>${nfmt(r.files.length)}</b> ${r.files.length === 1 ? 'file' : 'file'} · <b>${nfmt(r.stored)}</b> movimenti</summary>
    <table class="bkft"><tbody>${r.files.slice().reverse().map((f) => `<tr><td>${esc(f.name)}</td><td>${f.da ? `dal ${fmt(f.da)} al ${fmt(f.a)}` : ''}</td><td>${nfmt(f.n)} movimenti${f.nuovi !== f.n ? ` (${nfmt(f.nuovi)} nuovi)` : ''}</td><td>${f.quadra === true ? '<span class="badge ok">✓ quadra</span>' : f.quadra === false ? '<span class="badge expired">✕ non quadra</span>' : '<span class="badge neutral">senza saldi</span>'}</td><td>${new Date(f.at).toLocaleDateString('it-IT')}</td></tr>`).join('')}</tbody></table>
    <button class="btn sm danger" data-act="bank-clear">Elimina gli estratti memorizzati</button> <span class="why">I bonifici già confermati o ignorati restano registrati.</span></details>`;
  const loaded = bk.loaded ? `<span class="badge neutral">Letto ${esc(bk.loaded.name)}: ${nfmt(bk.loaded.n)} movimenti, ${nfmt(bk.loaded.nuovi)} nuovi</span>${q ? (q.ok ? `<span class="badge ok" title="Saldo iniziale ${eur(q.saldoIniziale)} + entrate ${eur(q.entrate)} − uscite ${eur(q.uscite)} = saldo finale ${eur(q.saldoFinale)}">✓ Quadratura dei saldi</span>` : `<span class="badge expired" title="Mancano ${eur(q.differenza)}">✕ I movimenti non quadrano con i saldi (differenza ${eur(q.differenza)}): la lettura potrebbe essere incompleta</span>`) : '<span class="badge neutral">Quadratura non disponibile in questo file</span>'}` : '';
  const summary = `<div class="bkbar"><label>Periodo <select class="field" data-bkq>
      <option value="">Tutti gli estratti</option>${r.quarters.map((x) => `<option value="${x.id}" ${x.id === r.quarter ? 'selected' : ''}>${quarterLabel(x.id)} · ${x.n} mov.</option>`).join('')}</select></label>
    ${loaded}<span class="badge neutral">${nfmt(r.proposals.length)} da controllare</span>${r.registrati ? `<span class="badge neutral">${nfmt(r.registrati)} già registrati</span>` : ''}
    <label class="check"><input type="checkbox" data-bkall ${r.all ? 'checked' : ''}> Mostra anche le altre entrate (${nfmt(r.scartati)} escluse: POS, incassi, commissioni)</label></div>`;
  const rowsHtml = r.proposals.map((p) => {
    const st = bk.rows[p.hash], person = st.personId ? App.data.persons[st.personId] : null, minor = isMinorP(person);
    const [cls, lab] = BK_CONF[p.confidence];
    const opts = voceOptionsFor(person, p.date, st.target);
    const notes = [...p.reasons.map((x) => `<span class="why">${esc(x)}</span>`), ...p.warn.map((x) => `<span class="warnx">⚠ ${esc(x)}</span>`),
      person && p.candidates.length > 1 ? `<span class="why">altri possibili: ${esc(p.candidates.filter((c) => c.personId !== st.personId).map((c) => c.nome).join(', '))}</span>` : '',
      person && st.target === 'tessera' && Object.values(App.data.memberships).some((m) => m.personId === person.id && m.printed && !m.bonifico) ? '<span class="why">la tessera ha già una ricevuta stampata</span>' : '',
      person && st.target !== 'tessera' && !person.corsista ? '<span class="why">alla conferma verrà segnato come corsista</span>' : ''].filter(Boolean).join(' · ');
    const minorBox = minor ? `<div class="bkminor"><span class="badge minor">MINORENNE · genitore pagante</span><input class="field" list="people-dl" data-bkpay="${esc(p.hash)}" value="${esc(st.payer)}" placeholder="Nome e cognome del genitore (anche se non in archivio)" autocomplete="off" aria-label="Genitore pagante, intestatario della ricevuta"></div>` : '';
    return `<tr data-bkrow="${esc(p.hash)}" class="bk-${p.confidence} ${minor ? 'bk-minor' : ''}">
      <td class="cbx"><input type="checkbox" data-bkinc="${esc(p.hash)}" ${st.inc ? 'checked' : ''} aria-label="Includi" title="${person ? 'Includi nella conferma' : 'Prima scegli a chi abbinarlo'}"></td>
      <td class="num">${fmt(p.date)}</td><td class="num"><b>${eur(p.importo)}</b></td>
      <td><div class="bkdesc" title="${esc(p.descr)}">${esc(p.descr)}</div>${notes ? `<div class="bknotes">${notes}</div>` : ''}</td>
      <td><button class="btn sm ${person ? '' : 'primary'} bkpick" data-act="bank-pick" data-h="${esc(p.hash)}" title="${person ? 'Cambia il tesserato' : 'Scegli il tesserato a cui abbinarlo'}">${person ? esc(`${person.cognome} ${person.nome}`) : 'Abbina a un tesserato…'}</button>${minorBox}</td>
      <td><select class="field" data-bkv="${esc(p.hash)}" aria-label="Per: tessera o quota del corso">${opts.map((o) => `<option value="${esc(o)}" ${o === st.target ? 'selected' : ''}>${esc(voceLabel(o))}</option>`).join('')}</select></td>
      <td><span class="badge ${cls}">${lab}</span></td>
      <td><button class="btn sm ghost" data-act="bank-ignore" data-h="${esc(p.hash)}" title="Non è un pagamento di un tesserato: non riproporlo">Ignora</button></td></tr>`;
  }).join('');
  return head + files + summary + (r.proposals.length ? `${peopleDatalist()}
    <div class="tablewrap"><table class="bktable"><thead><tr><th class="cbx"><input type="checkbox" id="bk-all" ${sel.length === r.proposals.length ? 'checked' : ''} aria-label="Seleziona tutti"></th><th>Data</th><th>Importo</th><th>Ordinante e causale</th><th>Abbinato a</th><th>Per</th><th>Esito</th><th></th></tr></thead><tbody>${rowsHtml}</tbody></table></div>
    <div class="bkfoot"><span><b>${sel.length}</b> selezionat${sel.length === 1 ? 'o' : 'i'} · ${eur(tot)}</span>
      <button class="btn" data-act="bank-confirm" ${sel.length ? '' : 'disabled'}>Conferma selezionati</button>
      <button class="btn primary" data-act="bank-confirm-print" ${sel.length ? '' : 'disabled'}>${ICON.print} Conferma e prepara le ricevute</button></div>`
    : `<div class="empty"><h2>Nessun bonifico da controllare</h2><p>${r.registrati ? 'Quelli di questo periodo sono già stati registrati.' : 'In questo periodo non ci sono bonifici in entrata. Prova “Mostra anche le altre entrate”.'}</p></div>`);
}

function bkAssign(hash, personId) {
  const st = App.bk.rows[hash], pr = App.bk.res.proposals.find((x) => x.hash === hash);
  st.personId = personId; st.inc = !!personId;
  st.payer = personId ? payerFor(App.data.persons[personId], pr) : '';
  if (personId && !voceOptionsFor(App.data.persons[personId], pr.date, null).includes(st.target)) st.target = 'tessera';
  render();
}
function bkPickModal(hash) {
  const pr = App.bk.res.proposals.find((x) => x.hash === hash);
  const people = Object.values(App.data.persons).sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`, 'it'));
  const norm = (x) => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt">A chi appartiene questo bonifico?</h2></header>
    <div class="mbody"><p style="margin:0 0 10px;color:var(--muted)">${fmt(pr.date)} · <b>${eur(pr.importo)}</b> · ${esc(pr.descr)}</p>
      <input class="field" id="bp-q" placeholder="Scrivi cognome o nome…" autocomplete="off" aria-label="Cerca un tesserato">
      <div id="bp-list" class="bplist" role="listbox"></div></div>
    <footer><button class="btn" data-act="close-modal">Annulla</button></footer></div>`, () => {
    const q = $('#bp-q'), list = $('#bp-list');
    const draw = () => {
      const words = norm(q.value).split(/\s+/).filter(Boolean);
      const hits = people.filter((p) => { const t = norm(`${p.cognome} ${p.nome}`); return words.every((w) => t.includes(w)); });
      list.innerHTML = hits.slice(0, 60).map((p) => `<button class="bpitem" data-pid="${esc(p.id)}"><b>${esc(p.cognome)} ${esc(p.nome)}</b><span>ID ${esc(p.id)}${p.citta ? ' · ' + esc(p.citta) : ''}</span></button>`).join('')
        + (hits.length > 60 ? `<p class="why">…altri ${hits.length - 60}: scrivi di più per restringere.</p>` : '') + (hits.length ? '' : '<p class="why">Nessun tesserato trovato.</p>');
    };
    q.addEventListener('input', draw); draw(); q.focus();
    list.addEventListener('click', (e) => { const b = e.target.closest('[data-pid]'); if (b) { closeModal(); bkAssign(hash, b.dataset.pid); } });
  });
}
function bkItems(hashes) {
  const bk = App.bk;
  return hashes.map((h) => { const p = bk.res.proposals.find((x) => x.hash === h), st = bk.rows[h]; return { hash: h, date: p.date, valuta: p.valuta, importo: p.importo, descr: p.descr, payerKey: p.payerKey, personId: st.personId, targetKey: st.target, payer: st.payer }; });
}
async function bkReload(extra) {
  Object.assign(bkOpts(), extra);
  bkSetResult(await window.api.bankView(bkOpts())); render();
}
function bkLoaded(res) {
  bkSetResult(res); render();
  toast(`${res.loaded.n} movimenti letti: ${res.loaded.nuovi} nuovi, ${res.loaded.n - res.loaded.nuovi} già presenti.`);
}
function bkMappingModal(res) {
  const opt = (sel, blank) => `<option value="">${blank}</option>${res.headers.map((h, i) => `<option value="${i}" ${String(i) === String(sel) ? 'selected' : ''}>${esc(h || `Colonna ${i + 1}`)}</option>`).join('')}`;
  openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt">Quali sono le colonne?</h2></header>
    <div class="mbody"><p style="margin:0 0 12px;color:var(--muted)">Non riconosco da sola le colonne di <b>${esc(res.name)}</b>. Indicale una volta.</p>
      <div class="form"><label>Data del movimento *<select class="field" id="bm-data">${opt('', 'Scegli…')}</select></label>
        <label>Descrizione / causale *<select class="field" id="bm-descr">${opt('', 'Scegli…')}</select></label>
        <label>Entrate (o importo con segno) *<select class="field" id="bm-avere">${opt('', 'Scegli…')}</select></label>
        <label>Uscite (se è una colonna a parte)<select class="field" id="bm-dare">${opt('', 'Nessuna')}</select></label></div>
      <div id="bm-err" class="form-error" hidden></div></div>
    <footer><button class="btn" data-act="close-modal">Annulla</button><button class="btn primary" id="bm-ok">Leggi il file</button></footer></div>`, () => {
    $('#bm-ok').addEventListener('click', async () => {
      const g = (id) => $('#' + id).value;
      if (g('bm-data') === '' || g('bm-descr') === '' || g('bm-avere') === '') { $('#bm-err').hidden = false; $('#bm-err').textContent = 'Scegli almeno data, descrizione ed entrate.'; return; }
      const mapping = { headerRow: res.headerRow, data: Number(g('bm-data')), descr: Number(g('bm-descr')) };
      if (g('bm-dare') !== '') { mapping.avere = Number(g('bm-avere')); mapping.dare = Number(g('bm-dare')); } else mapping.importo = Number(g('bm-avere'));
      closeModal();
      try { const r = await window.api.bankOpen({ file: res.file, mapping, ...bkOpts() }); if (r.needMapping) toast('Non riesco a leggere il file con queste colonne.'); else bkLoaded(r); } catch (e) { toast('Errore: ' + e.message); }
    });
  });
}
async function bkConfirm(thenPrint) {
  const bk = App.bk;
  const hashes = bk.res.proposals.filter((p) => bk.rows[p.hash].inc && bk.rows[p.hash].personId).map((p) => p.hash);
  const r = await window.api.bankConfirm(bkItems(hashes));
  setData(r);
  bk.res.proposals = bk.res.proposals.filter((p) => !(App.data.bank && App.data.bank[p.hash]));   // le righe registrate escono dall'elenco
  render();
  const err = r.errors.length ? `<ul class="warns">${r.errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : '';
  if (thenPrint && r.rows.length) { if (r.errors.length) toast(`${r.errors.length} bonifici non registrati: vedi l’elenco.`); openPrintDialog(null, { rows: r.rows }); return; }
  openModal(`<div class="modal"><header><h2>${r.done.length} bonific${r.done.length === 1 ? 'o registrato' : 'i registrati'}</h2></header><div class="mbody">
    <p style="margin:0">${r.done.length ? 'I corsisti risultano pagati con la data del bonifico; le tessere hanno importo e metodo già pronti per la ricevuta.' : 'Nessun bonifico registrato.'}</p>${r.diventati && r.diventati.length ? `<p>Segnati come corsisti: <b>${esc(r.diventati.join(', '))}</b>.</p>` : ''}${err}</div>
    <footer><button class="btn" data-act="close-modal">Chiudi</button>${r.rows.length ? '<button class="btn primary" data-act="bank-print-last">Prepara le ricevute</button>' : ''}</footer></div>`);
  App.bk.lastRows = r.rows;
}

// ======================= Dashboard =======================
async function loadDash() {
  if (App.dashLoading) return;
  App.dashLoading = true;
  try { App.dash = await window.api.dashboardData(); }
  catch (e) { toast('Errore: ' + e.message); App.dash = null; }
  finally { App.dashLoading = false; if (App.view === 'dashboard' && App.dash) render(); }
}
const nfmt = (n) => Number(n).toLocaleString('it-IT');
const eur = (n) => Number(n).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const ymLabel = (ym) => `${MONTHS[Number(ym.slice(5, 7)) - 1].slice(0, 3)}${ym.slice(5, 7) === '01' ? ' ' + ym.slice(2, 4) : ''}`;
const ymFull = (ym) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;

function dTile(cls, label, value, sub, attrs) {
  return `<${attrs ? 'button' : 'div'} class="tile ${cls}" ${attrs || ''}><span class="tl">${label}</span><span class="tv">${nfmt(value)}</span><span class="ts">${sub}</span></${attrs ? 'button' : 'div'}>`;
}
// Grafico a colonne: una sola serie, valori scritti sopra le barre, tooltip con il dettaglio.
function dCols(rows, unit) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return `<div class="cols" role="img" aria-label="Grafico a colonne: ${rows.map((r) => `${ymFull(r.ym)} ${r.n}`).join(', ')}">${rows.map((r) => `<div class="col" title="${esc(ymFull(r.ym))}: ${r.n} ${unit}"><span class="cv">${r.n || ''}</span><span class="cb" style="height:${r.n ? Math.max(4, Math.round((r.n / max) * 100)) : 0}%"></span><span class="cl">${esc(ymLabel(r.ym))}</span></div>`).join('')}</div>`;
}
// Barre orizzontali con etichetta e valore a destra.
function dBars(rows, fmtv) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  return `<div class="hbars">${rows.map((r) => `<div class="hb" title="${esc(r.l)}: ${esc(fmtv ? fmtv(r.v) : nfmt(r.v))}"><span class="hl">${esc(r.l)}</span><span class="ht"><span class="hf" style="width:${r.v ? Math.max(2, Math.round((r.v / max) * 100)) : 0}%"></span></span><span class="hv">${esc(fmtv ? fmtv(r.v) : nfmt(r.v))}</span></div>`).join('')}</div>`;
}

function dashboardView() {
  if (!App.dash) { loadDash(); return '<div class="page-head"><div><h1>Dashboard</h1><p>Calcolo in corso…</p></div></div>'; }
  const d = App.dash, t = d.tessere, c = d.corsisti, r = d.ricevute;
  const oggi = new Date(d.today + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const go = (view, extra = '') => `data-act="dash-go" data-view="${view}" ${extra}`;
  const tiles = [
    dTile('ok', 'Tessere valide', t.valide, `su ${nfmt(t.totale)} tesserati`, go('lista')),
    dTile('expired', 'Tessere scadute', t.scadute, `${nfmt(t.scadute30)} negli ultimi 30 giorni`, go('lista', 'data-filtro="expired"')),
    dTile('soon', 'In scadenza', t.inScadenza, `entro ${d.soonDays} giorni`, go('lista', 'data-filtro="soon"')),
    dTile('neutral', 'Sospese', t.sospese, 'stato “Sospeso” in Younity', go('lista', 'data-stato="Sospeso"')),
    dTile('accent', 'Corsisti', c.totale, `stagione ${esc(c.label)}`, go('corsisti')),
    dTile('accent', 'Nuovi tesserati', d.nuovi30, `negli ultimi 30 giorni · ${nfmt(d.rinnovi30)} rinnovi`, go('lista')),
    dTile('accent', 'Ricevute da stampare', r.daStampare, `prossimo numero: ${esc(String(r.prossimoNumero))}`, go('stampare')),
    dTile('neutral', 'Minorenni', d.eta.minorenni, d.eta.media != null ? `età media ${d.eta.media} anni` : '—', go('lista')),
  ].join('');
  const todo = d.attenzione.length
    ? `<div class="todo">${d.attenzione.map((x) => `<button class="todo-row" ${go(x.view, `${x.filtro ? `data-filtro="${x.filtro}"` : ''} ${x.corsisti ? `data-corsisti="${x.corsisti}"` : ''}`)}><b>${nfmt(x.n)}</b><span>${esc(x.testo)}</span><span class="go">Apri →</span></button>`).join('')}</div>`
    : '<p class="allok"><span class="badge ok">✓</span> Tutto in ordine: nessuna azione richiesta.</p>';
  const segs = [['ok', 'Pagati', c.pagati], ['expired', 'Scaduti non pagati', c.scaduti], ['soon', `Da pagare entro ${d.soonDays} gg`, c.inScadenza], ['warn', 'Più avanti', c.dopo], ['skip', 'Non dovuti', c.nonDovuti]];
  const totSeg = segs.reduce((a, x) => a + x[2], 0);
  const corsiCard = c.totale
    ? `<div class="stack" role="img" aria-label="Pagamenti dei corsisti: ${segs.map((x) => `${x[1]} ${x[2]}`).join(', ')}">${segs.filter((x) => x[2]).map((x) => `<span class="seg ${x[0]}" style="flex:${x[2]}" title="${esc(x[1])}: ${x[2]}"></span>`).join('')}</div>
       <ul class="legendl">${segs.map((x) => `<li><span class="sw ${x[0]}"></span>${esc(x[1])} <b>${x[2]}</b></li>`).join('')}</ul>
       <p class="dsub">Stagione ${esc(c.label)}: ${c.phase === 'incorso' ? 'in corso' : c.phase === 'prossima' ? 'non ancora iniziata (1° novembre)' : 'conclusa'} · ${nfmt(totSeg)} scadenze in tutto.${c.prossima ? ` Prossima scadenza: <b>${new Date(c.prossima.due + 'T00:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}</b> (${c.prossima.days === 0 ? 'oggi' : 'tra ' + c.prossima.days + ' gg'}), ${c.prossima.n} pagament${c.prossima.n === 1 ? 'o' : 'i'}.` : ''}</p>
       <button class="btn sm" ${go('corsisti')}>Apri il Calendario corsisti</button>`
    : '<p class="dsub">Nessun corsista. Spunta “Corsista” nella scheda di un tesserato per vederlo nel Calendario corsisti.</p>';
  const incassi = r.emesse
    ? `<div class="bigfig">${eur(r.totale)}</div><p class="dsub" style="margin-top:0">incassi del ${esc(r.anno)} · ${nfmt(r.emesse)} ricevute emesse</p>
       ${dBars(r.perTipo.filter((x) => x.n).map((x) => ({ l: `${x.nome} (${x.n})`, v: x.importo })), eur)}
       ${r.perMetodo.length ? `<h4>Per metodo di pagamento</h4>${dBars(r.perMetodo.map((x) => ({ l: x.metodo, v: x.importo })), eur)}` : ''}
       <p class="dsub">Somma degli importi scritti sulle ricevute${r.senzaImporto ? `: ${r.senzaImporto} ricevut${r.senzaImporto === 1 ? 'a' : 'e'} senza importo non ${r.senzaImporto === 1 ? 'è inclusa' : 'sono incluse'}` : ''}.</p>`
    : `<p class="dsub">Nessuna ricevuta emessa nel ${esc(r.anno)}.</p>`;
  const ult = d.archivio.ultimaLettura;
  return `
    <div class="page-head"><div><h1>Dashboard</h1><p class="cap">${esc(oggi)}</p></div>
      <button class="btn" data-act="dash-refresh">${ICON.sync} Aggiorna</button></div>
    <div class="tiles">${tiles}</div>
    <section class="dcard wide"><h2>Da fare</h2>${todo}</section>
    <div class="dgrid">
      <section class="dcard"><h2>Tessere registrate per mese</h2><p class="dsub">Iscrizioni e rinnovi degli ultimi 12 mesi.</p>${dCols(d.iscrizioniPerMese, 'tessere')}</section>
      <section class="dcard"><h2>Scadenze dei prossimi 6 mesi</h2><p class="dsub">Tessere valide, in base alla data di scadenza.</p>${dCols(d.scadenzePerMese, 'scadenze')}</section>
      <section class="dcard"><h2>Corsisti</h2>${corsiCard}</section>
      <section class="dcard"><h2>Incassi e ricevute</h2>${incassi}</section>
      <section class="dcard"><h2>Età dei tesserati</h2>${dBars(d.eta.fasce.map((x) => ({ l: x.label, v: x.n })))}</section>
      <section class="dcard"><h2>Città di residenza</h2>${d.topCitta.length ? dBars(d.topCitta.map((x) => ({ l: x.nome, v: x.n }))) : '<p class="dsub">Nessun dato.</p>'}<p class="dsub">Le prime ${d.topCitta.length} per numero di tesserati.</p></section>
    </div>
    <section class="dcard wide"><h2>Altre notizie</h2><dl class="kv kv-wide">
      <dt>Nuovi da gennaio</dt><dd>${nfmt(d.nuoviAnno)} tesserati</dd>
      <dt>Tessere entro ${d.warnDays} giorni</dt><dd>${nfmt(t.entroWarn)} in scadenza</dd>
      <dt>Senza email valida</dt><dd>${nfmt(d.senzaEmail)} tesserati</dd>
      <dt>Avvisi email</dt><dd>${nfmt(d.avvisi.pronti)} pronti da inviare · ${nfmt(d.avvisi.inviati30)} inviati negli ultimi 30 giorni</dd>
      <dt>Ultima lettura del file</dt><dd>${ult ? `${new Date(ult.at).toLocaleString('it-IT', { dateStyle: 'long', timeStyle: 'short' })} · ${nfmt(ult.nuovi)} nuove tessere` : 'mai'}</dd>
      <dt>Cestino</dt><dd>${nfmt(d.archivio.cestino)} tesserati eliminati</dd></dl></section>`;
}

// ======================= Calendario corsisti =======================
const CS_MESI = ['Nov', 'Dic', 'Gen', 'Feb', 'Mar', 'Apr', 'Mag'];
const CS_CLASS = { paid: 'ok', expired: 'expired', soon: 'soon', warn: 'warn', future: 'future', skip: 'skip' };

async function loadCorsi() {
  if (App.csLoading) return;
  App.csLoading = true;
  try {
    const d = await window.api.corsiData(App.cs.season);
    if (App.cs.season == null) App.cs.season = d.season;
    if (App.cs.mi == null) { const i = d.months.indexOf(d.today.slice(0, 7)); App.cs.mi = i >= 0 ? i : 0; }
    App.corsi = d;
  } catch (e) { toast('Errore: ' + e.message); App.corsi = { items: [], months: [], season: App.cs.season || 0, label: '', today: todayIso(), currentSeason: 0 }; }
  finally { App.csLoading = false; if (App.view === 'corsisti') render(); }
}

const csSlotName = (slot) => (slot === 'iscrizione' ? 'Iscrizione al corso' : `Rata di ${MONTHS[Number(slot.slice(5, 7)) - 1]}`);
function csStatusText(i) {
  if (i.status === 'pagato') return `Pagato${i.bank ? ' con bonifico' : ''}${i.paidAt ? ' il ' + new Date(i.paidAt).toLocaleDateString('it-IT') : ''}${i.receipt ? ` · ricevuta n° ${esc(i.receipt.label || i.receipt.no)}` : ''}`;
  if (i.status === 'nondovuto') return 'Non dovuto';
  if (i.days < 0) return `Scaduto da ${-i.days} gg`;
  if (i.days === 0) return 'Scade oggi';
  return `Scade il ${fmt(i.due)} (tra ${i.days} gg)`;
}
const csEntry = (i) => `${i.personId}|${i.slot}`;

function corsistiView() {
  if (!App.corsi) { loadCorsi(); return '<div class="page-head"><div><h1>Calendario corsisti</h1><p>Caricamento…</p></div></div>'; }
  const d = App.corsi, cs = App.cs;
  const people = new Set(d.items.map((i) => i.personId)).size;
  const head = `<div class="page-head"><div><h1>Calendario corsisti</h1>
    <p>Stagione dei corsi da novembre a maggio: la rata mensile scade il primo di ogni mese; a novembre c’è anche l’iscrizione al corso.</p></div></div>`;
  if (!people) {
    return head + `<div class="empty"><h2>Nessun corsista</h2><p>Apri la scheda di un tesserato e spunta “Corsista”, oppure spuntala quando inserisci un nuovo tesserato.</p>
      <button class="btn primary" data-act="cs-goto-list">Vai ai tesserati</button></div>`;
  }
  const cnt = { paid: 0, expired: 0, soon: 0, rest: 0, skip: 0 };
  d.items.forEach((i) => { if (i.cls === 'paid') cnt.paid++; else if (i.cls === 'expired') cnt.expired++; else if (i.cls === 'soon') cnt.soon++; else if (i.cls === 'skip') cnt.skip++; else cnt.rest++; });
  const legend = `<div class="legend">
    <span class="chip ok">Pagati · ${cnt.paid}</span><span class="chip expired">Scaduti non pagati · ${cnt.expired}</span>
    <span class="chip soon">Da pagare entro ${S().soonDays} gg · ${cnt.soon}</span><span class="chip warn">Più avanti · ${cnt.rest}</span>
    <span class="chip skip">Non dovuti · ${cnt.skip}</span><span style="color:var(--muted);align-self:center">${people} corsist${people === 1 ? 'a' : 'i'}</span></div>`;
  const nav = `<div class="cal-nav">
    <button class="btn sm" data-cs="prev" aria-label="Stagione precedente">◀</button>
    <div><h2 style="text-transform:none">Stagione ${esc(d.label)}</h2>
      <div class="seasonline"><span>dal <b>1° novembre ${d.season}</b> al <b>31 maggio ${d.season + 1}</b></span>
        <span class="badge ${d.phase === 'incorso' ? 'ok' : d.phase === 'prossima' ? 'warn' : 'neutral'}">${d.phase === 'incorso' ? 'In corso' : d.phase === 'prossima' ? `Non ancora iniziata · parte tra ${d.daysToStart} gg` : 'Conclusa'}</span></div></div>
    <button class="btn sm" data-cs="next" aria-label="Stagione successiva">▶</button>
    <button class="btn sm" data-cs="today" ${d.season === d.currentSeason ? 'disabled' : ''}>${d.currentSeason > d.season ? 'Vai alla stagione attuale' : 'Torna alla stagione attuale'}</button>
    <div class="seg"><button data-cs="mese" aria-pressed="${cs.mode === 'mese'}">Mese</button><button data-cs="stagione" aria-pressed="${cs.mode === 'stagione'}">Stagione</button></div></div>`;
  return head + legend + nav + (cs.mode === 'mese' ? csMonthView(d) : csSeasonView(d));
}

function csMonthView(d) {
  const cs = App.cs;
  const month = d.months[cs.mi];
  const [y, mo] = month.split('-').map(Number);
  const tabs = `<div class="mtabs" role="tablist">${d.months.map((m, i) => `<button role="tab" data-csm="${i}" aria-selected="${i === cs.mi}" class="${i === cs.mi ? 'on' : ''} ${m === d.today.slice(0, 7) ? 'now' : ''}">${CS_MESI[i]}</button>`).join('')}</div>`;
  const list = d.items.filter((i) => i.slot === month || (i.slot === 'iscrizione' && cs.mi === 0));
  // griglia del mese: tutte le scadenze cadono il giorno 1
  const first = new Date(y, mo - 1, 1), lead = (first.getDay() + 6) % 7;
  const total = Math.ceil((lead + new Date(y, mo, 0).getDate()) / 7) * 7;
  const shown = list.filter((i) => i.cls !== 'skip');
  const cells = [];
  for (let k = 0; k < total; k++) {
    const dt = new Date(y, mo - 1, 1 - lead + k);
    const inMonth = dt.getMonth() === mo - 1;
    const isFirst = inMonth && dt.getDate() === 1;
    const iso = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
    cells.push(`<div class="day ${inMonth ? '' : 'out'} ${iso === d.today ? 'today' : ''}" style="cursor:default">
      <div class="dnum"><span>${dt.getDate()}</span>${isFirst && shown.length ? `<span>${shown.length}</span>` : ''}</div>
      ${isFirst ? shown.slice(0, 4).map((i) => `<button class="chip ${CS_CLASS[i.cls]}" data-open="${esc(i.key)}" title="${esc(i.cognome + ' ' + i.nome)} · ${esc(csSlotName(i.slot))} · ${esc(csStatusText(i))}">${i.slot === 'iscrizione' ? 'Iscr. · ' : ''}${esc(i.cognome)} ${esc(i.nome)}</button>`).join('') + (shown.length > 4 ? `<span class="more">+${shown.length - 4} altri</span>` : '') : ''}</div>`);
  }
  const selN = list.filter((i) => cs.sel.has(csEntry(i))).length;
  return `${tabs}<div class="cal-layout">
    <div class="cal">${DOW.map((x) => `<div class="dow">${x}</div>`).join('')}${cells.join('')}</div>
    <aside class="side-card"><h3>Scadenze · ${MONTHS[mo - 1]} ${y} <span style="font-size:14px;color:var(--muted);font-family:var(--sans)">(${list.length})</span></h3>
      ${selN ? `<div class="cs-bulk"><b>${selN}</b> selezionat${selN === 1 ? 'a' : 'e'}<button class="btn sm" data-act="cs-bulk-pay">Segna pagati</button><button class="btn sm primary" data-act="cs-bulk-print">${ICON.print} Ricevute</button></div>` : ''}
      <div class="side-list">${list.length ? list.map((i) => `<div class="li cs-row ${i.cls}">
        <input type="checkbox" data-cssel="${esc(csEntry(i))}" ${cs.sel.has(csEntry(i)) ? 'checked' : ''} aria-label="Seleziona ${esc(i.cognome)} ${esc(csSlotName(i.slot))}">
        <span class="n" data-open="${esc(i.key)}" style="cursor:pointer"><b>${esc(i.cognome)} ${esc(i.nome)}</b><small>${esc(csSlotName(i.slot))} · <span class="cst ${CS_CLASS[i.cls]}">${csStatusText(i)}</span></small></span>
        <span class="cs-act">${i.status === 'pagato' || i.status === 'nondovuto'
          ? `<button class="icon-btn" title="Annulla" aria-label="Annulla" data-act="cs-clear" data-e="${esc(csEntry(i))}">↶</button>`
          : `<button class="btn sm" data-act="cs-pay" data-e="${esc(csEntry(i))}">Pagato</button><button class="icon-btn" title="Non dovuto" aria-label="Non dovuto" data-act="cs-skip" data-e="${esc(csEntry(i))}">⊘</button>`}
          <button class="icon-btn" title="Stampa ricevuta" aria-label="Stampa ricevuta" data-act="cs-print" data-e="${esc(csEntry(i))}">${ICON.print}</button></span></div>`).join('')
        : '<div class="empty" style="padding:28px 16px">Nessuna scadenza in questo mese.</div>'}</div>
    </aside></div>`;
}

function csSeasonView(d) {
  const slots = ['iscrizione', ...d.months];
  const byPerson = new Map();
  d.items.forEach((i) => { if (!byPerson.has(i.personId)) byPerson.set(i.personId, []); byPerson.get(i.personId).push(i); });
  const rows = [...byPerson.values()].sort((a, b) => `${a[0].cognome} ${a[0].nome}`.localeCompare(`${b[0].cognome} ${b[0].nome}`, 'it'));
  const SYM = { paid: '✓', expired: '!', soon: '●', warn: '○', future: '○', skip: '–' };
  return `<p class="skipline" style="margin-top:0">Clic su una casella: segna pagato / annulla. Maiusc + clic: non dovuto. Clic sul nome: apre la scheda.</p>
    <div class="tablewrap"><table class="csmatrix"><thead><tr><th>Corsista</th>${slots.map((sl, k) => `<th class="csh">${k === 0 ? 'Iscriz.' : CS_MESI[k - 1]}<small>${fmt(d.items.find((i) => i.slot === sl).due).slice(0, 5)}</small></th>`).join('')}</tr></thead><tbody>
    ${rows.map((its) => `<tr style="cursor:default"><td class="name"><span data-open="${esc(its[0].key)}" style="cursor:pointer">${esc(its[0].cognome)} ${esc(its[0].nome)}</span></td>
      ${slots.map((sl) => { const i = its.find((x) => x.slot === sl); return `<td class="csc-td"><button class="csc ${CS_CLASS[i.cls]}" data-csc="${esc(csEntry(i))}" title="${esc(csSlotName(i.slot))}: ${esc(csStatusText(i))}" aria-label="${esc(csSlotName(i.slot))} ${esc(i.cognome)}: ${esc(csStatusText(i))}">${SYM[i.cls]}</button></td>`; }).join('')}</tr>`).join('')}
    </tbody></table></div>`;
}

async function csSet(entries, status) {
  const season = App.corsi.season;
  const res = await window.api.corsiSet(entries.map((e) => { const [personId, slot] = e.split('|'); return { personId, season, slot }; }), status);
  setData(res);
  render();
}

function csOpenPrint(entries) {
  const d = App.corsi, month = d.months[App.cs.mi];
  const byKey = new Map(d.items.map((i) => [csEntry(i), i]));
  const rows = entries.map((e) => byKey.get(e)).filter((i) => i && i.key).map((i) => ({ key: i.key, tipo: 'corso', voce: i.slot === 'iscrizione' ? 'iscrizione' : 'rata' }));
  if (!rows.length) { toast('Nessuna ricevuta da stampare.'); return; }
  openPrintDialog(null, { rows, periodo: month });
}

// ======================= Avvisi email =======================
async function loadAvvisi() {
  if (App.avLoading) return;
  App.avLoading = true;
  try {
    const d = await window.api.mailDue();
    for (const g of d.groups) if (!App.avKnown.has(g.email)) { App.avKnown.add(g.email); App.avSel.add(g.email); }
    App.avvisi = d;
  } catch (e) { toast('Errore: ' + e.message); App.avvisi = { groups: [], skipped: { senzaEmail: [], nonAttivi: 0, escluse: 0, nascoste: 0 }, log: [], today: todayIso() }; }
  finally { App.avLoading = false; if (App.view === 'avvisi') render(); }
}

function mailConfigured() { const m = S().mail; return !!(m.user && App.mail && App.mail.hasSecret); }

function avvisiView() {
  if (!App.avvisi) { loadAvvisi(); return '<div class="page-head"><div><h1>Avvisi di rinnovo</h1><p>Calcolo in corso…</p></div></div>'; }
  const d = App.avvisi, m = S().mail;
  const sel = d.groups.filter((g) => App.avSel.has(g.email));
  const selPeople = sel.reduce((a, g) => a + g.items.length, 0);
  const sk = d.skipped;
  const skipBits = [
    sk.senzaEmail.length ? `<b>${sk.senzaEmail.length}</b> senza email valida` : '', sk.escluse ? `<b>${sk.escluse}</b> esclusi dagli avvisi` : '',
    sk.nonAttivi ? `<b>${sk.nonAttivi}</b> sospesi` : '', sk.nascoste ? `<b>${sk.nascoste}</b> rimossi dal calendario` : '',
  ].filter(Boolean);
  return `
    <div class="page-head">
      <div><h1>Avvisi di rinnovo</h1>
        <p>Tessere in scadenza entro ${m.daysBefore} giorni che non hanno ancora ricevuto l’avviso. Nulla parte senza la tua conferma.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn" data-act="avvisi-mark" ${sel.length ? '' : 'disabled'}>Segna come già avvisati</button>
        <button class="btn primary" data-act="avvisi-send" ${sel.length && mailConfigured() ? '' : 'disabled'}>${ICON.mail} Invia selezionati (${sel.length})</button>
      </div>
    </div>
    ${mailConfigured() ? '' : `<div class="notice">Per inviare le email serve configurare il mittente e la password per app. <button class="btn sm" data-nav="impostazioni">Vai alle Impostazioni</button></div>`}
    ${skipBits.length ? `<p class="skipline">Non inclusi: ${skipBits.join(' · ')}.${sk.senzaEmail.length ? ` <button class="linkbtn" data-act="avvisi-noemail-list">Vedi chi</button>` : ''}</p>` : ''}
    ${d.groups.length ? `<div class="tablewrap"><table><thead><tr>
      <th class="cbx"><input type="checkbox" id="av-all" ${sel.length === d.groups.length ? 'checked' : ''} aria-label="Seleziona tutti"></th>
      <th>Destinatario</th><th>Tesserati</th><th>Scadenza</th><th></th></tr></thead><tbody>
      ${d.groups.map((g) => `<tr data-avrow="${esc(g.email)}">
        <td class="cbx"><input type="checkbox" data-avsel="${esc(g.email)}" ${App.avSel.has(g.email) ? 'checked' : ''} aria-label="Seleziona ${esc(g.email)}"></td>
        <td class="name">${esc(g.email)}</td>
        <td>${g.items.map((i) => `<div>${esc(i.cognome)} ${esc(i.nome)}</div>`).join('')}</td>
        <td>${g.items.map((i) => `<div><span class="dot ${i.days <= 7 ? 'soon' : 'warn'}"></span> ${fmt(i.scadenza)} <small style="color:var(--muted)">${i.days === 0 ? 'oggi' : 'tra ' + i.days + ' gg'}</small></div>`).join('')}</td>
        <td style="text-align:right"><button class="btn sm" data-act="avvisi-preview" data-email="${esc(g.email)}">Anteprima</button></td></tr>`).join('')}
      </tbody></table><div class="tfoot">${d.groups.length} email · ${d.groups.reduce((a, g) => a + g.items.length, 0)} tesserati${sel.length ? ` · selezionate ${sel.length} (${selPeople} tesserati)` : ''}</div></div>`
    : `<div class="empty"><h2>Nessun avviso da inviare</h2><p>Non ci sono tessere in scadenza nei prossimi ${m.daysBefore} giorni senza avviso già inviato.</p></div>`}
    <h2 style="font-size:21px;margin:30px 0 10px">Ultimi invii</h2>
    ${d.log.length ? `<div class="tablewrap"><table><thead><tr><th>Data</th><th>Destinatario</th><th>Tesserati</th><th>Esito</th></tr></thead><tbody>
      ${d.log.map((l) => `<tr style="cursor:default"><td class="num">${new Date(l.at).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}</td><td>${esc(l.to)}</td><td>${esc(l.names)}</td>
        <td>${l.ok ? '<span class="badge ok">Inviata</span>' : `<span class="badge expired" title="${esc(l.error)}">Errore</span> <small style="color:var(--muted)">${esc(l.error)}</small>`}</td></tr>`).join('')}</tbody></table></div>`
    : '<p style="color:var(--muted)">Nessun invio ancora.</p>'}`;
}

function showMailPreview(email) {
  const g = App.avvisi.groups.find((x) => x.email === email);
  if (!g) return;
  openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt">Anteprima email</h2></header>
    <div class="mbody"><dl class="kv" style="margin-bottom:12px"><dt>Da</dt><dd>${esc(S().mail.fromName || S().assoc.nome)} &lt;${esc(S().mail.user || 'indirizzo non impostato')}&gt;</dd><dt>A</dt><dd>${esc(g.to)}</dd><dt>Oggetto</dt><dd>${esc(g.subject)}</dd></dl>
    <pre class="mailtext">${esc(g.text)}</pre></div>
    <footer><button class="btn primary" data-act="close-modal">Chiudi</button></footer></div>`);
}

function confirmSend() {
  const sel = App.avvisi.groups.filter((g) => App.avSel.has(g.email));
  if (!sel.length) return;
  const people = sel.reduce((a, g) => a + g.items.length, 0);
  const secs = Math.min(sel.length, 100);
  openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt">Inviare ${sel.length} email?</h2></header>
    <div class="mbody"><p style="margin:0">Partiranno da <b>${esc(S().mail.user)}</b> verso <b>${sel.length}</b> indirizzi (${people} tesserati). Le email inviate non si possono richiamare.</p>
    <p style="color:var(--muted)">Un messaggio al secondo: circa ${secs} secondi.${sel.length > 100 ? ' <b>Per ogni operazione ne partono al massimo 100</b>: gli altri restano da inviare.' : ''}</p></div>
    <footer><button class="btn" data-act="close-modal">Annulla</button><button class="btn primary" data-act="avvisi-send-go">Invia ora</button></footer></div>`);
}

async function doSendAvvisi() {
  const emails = [...App.avSel];
  openModal(`<div class="modal"><header><h2>Invio in corso…</h2></header><div class="mbody"><p>Sto inviando ${emails.length} email. Non chiudere l’app.</p></div></div>`);
  try {
    const r = await window.api.mailSend(emails);
    setData(r);
    const bad = r.results.filter((x) => !x.ok);
    const why = r.stopped === 'auth' ? 'L’invio si è fermato perché il server ha rifiutato l’accesso: controlla indirizzo e password per app.' : r.stopped === 'limit' ? 'Raggiunto il tetto di 100 invii: gli altri restano da inviare, ripeti l’operazione.' : '';
    openModal(`<div class="modal"><header><h2>${bad.length ? 'Invio terminato con problemi' : 'Invio completato'}</h2></header><div class="mbody">
      <div class="stats" style="grid-template-columns:repeat(2,1fr)"><div class="stat ${r.sent ? 'hl' : ''}"><b>${r.sent}</b><span>inviate</span></div><div class="stat"><b>${bad.length}</b><span>non inviate</span></div></div>
      ${why ? `<p>${esc(why)}</p>` : ''}
      ${bad.length ? `<ul class="warns">${bad.slice(0, 12).map((x) => `<li>${esc(x.to)}: ${esc(x.error)}</li>`).join('')}${bad.length > 12 ? `<li>…e altre ${bad.length - 12}</li>` : ''}</ul><p style="color:var(--muted)">Quelle non inviate restano nell’elenco: puoi riprovare.</p>` : ''}
    </div><footer><button class="btn primary" data-act="close-modal">Chiudi</button></footer></div>`);
    render();
  } catch (e) { closeModal(); toast('Errore: ' + e.message); }
}

// ======================= Impostazioni =======================
function trashBlock() {
  const t = Object.values(App.data.trash || {}).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  if (!t.length) return '<p>Qui finiscono i tesserati eliminati. Per ora è vuoto.</p>';
  return `<p>I tesserati eliminati non tornano con la lettura del CSV. Da qui puoi ripristinarli o cancellarli per sempre.</p>
    <div class="trashlist">${t.map((x) => `<div class="tr"><span><b>${esc(x.person.cognome)} ${esc(x.person.nome)}</b> <small style="color:var(--muted)">ID ${esc(x.person.id)} · ${x.memberships.length} tessere · eliminato il ${new Date(x.deletedAt).toLocaleDateString('it-IT')}</small></span>
      <span><button class="btn sm" data-act="trash-restore" data-id="${esc(x.person.id)}">Ripristina</button> <button class="btn sm danger" data-act="trash-purge" data-id="${esc(x.person.id)}">Elimina per sempre</button></span></div>`).join('')}</div>
    <div style="margin-top:12px"><button class="btn sm danger" data-act="trash-empty">Svuota il cestino (${t.length})</button></div>`;
}

function csvBlock() {
  const c = App.csv;
  if (!c) return '';
  const where = c.auto ? 'Download (automatico)' : c.kind === 'file' ? 'File scelto' : 'Cartella scelta';
  return `<div style="margin-bottom:6px"><b>${where}</b>${c.missing ? ' <span class="badge expired">Percorso salvato non trovato: uso Download</span>' : ''}</div>
    <div class="path" style="margin-bottom:8px">${esc(c.target)}</div>
    <div>${c.file ? `Verrà letto: <b>${esc(c.file.split(/[\\/]/).pop())}</b> <span style="color:var(--muted)">(${esc(c.kind === 'folder' ? 'il più recente della cartella' : 'file indicato')})</span>` : '<span class="badge soon">Nessun file Younity…csv trovato qui: al “Rileggi file” ti verrà chiesto di sceglierlo</span>'}</div>`;
}
function settingsView() {
  const s = S(), a = s.assoc;
  const inp = (id, label, val, extra = '', wide = false) => `<label class="${wide ? 'wide' : ''}">${label}<input class="field" id="${id}" value="${esc(val)}" ${extra}></label>`;
  return `
    <div class="page-head"><div><h1>Impostazioni</h1><p>Dati dell’associazione per le ricevute, numerazione e colori del calendario.</p></div></div>
    <div class="settings">
      <section class="card"><h2>Aspetto</h2><p>Scegli la versione chiara o scura. “Automatico” segue le impostazioni del computer.</p>
        <div class="seg" style="margin-left:0" role="group" aria-label="Tema">
          ${[['system', 'Automatico'], ['light', 'Chiaro'], ['dark', 'Scuro']].map(([v, l]) => `<button data-act="set-theme" data-v="${v}" aria-pressed="${(s.theme || 'system') === v}">${l}</button>`).join('')}
        </div></section>
      <section class="card"><h2>Associazione</h2><p>Compaiono nell’intestazione di ogni ricevuta.</p>
        <div class="form">
          ${inp('s-nome', 'Nome associazione', a.nome, '', true)}
          ${inp('s-indirizzo', 'Indirizzo / sede', a.indirizzo)}
          ${inp('s-cf', 'Codice fiscale / P. IVA', a.cf)}
          ${inp('s-telefono', 'Telefono', a.telefono)}
          ${inp('s-email', 'Email', a.email)}
          <label class="wide">Nota a piè di ricevuta (facoltativa)<textarea class="field" id="s-nota" rows="2">${esc(a.nota)}</textarea></label>
          <div class="wide logo-box">${a.logo ? `<img src="${esc(a.logo)}" alt="Logo">` : '<span style="color:var(--muted)">Nessun logo</span>'}
            <button class="btn sm" data-act="pick-logo">Scegli logo…</button>${a.logo ? '<button class="btn sm danger" data-act="remove-logo">Rimuovi</button>' : ''}</div>
        </div></section>
      <section class="card"><h2>Ricevute</h2><p>Il progressivo viene assegnato alla stampa e può essere modificato in qualsiasi momento.</p>
        <div class="form">
          ${inp('s-next', 'Prossimo numero ricevuta', s.nextReceipt, 'type="number" min="1"')}
          ${inp('s-prefix', 'Prefisso (es. 2026/)', s.receiptPrefix)}
          ${inp('s-digits', 'Cifre del numero (zeri iniziali)', s.receiptDigits, 'type="number" min="1" max="10"')}
          ${inp('s-quota', 'Quota tessera predefinita € (vuoto = da scrivere a mano)', s.defaultQuota, 'inputmode="decimal"')}
          <label>Metodo di pagamento predefinito<select class="field" id="s-pay">${payOptions(s.defaultPayment, 'Da segnare a mano sulla ricevuta')}</select></label>
          <label>Tipo di ricevuta predefinito<select class="field" id="s-rtype">${[['annuale', 'Tessera associativa'], ['mensile', 'Corso – rata mensile']].map(([v, l]) => `<option value="${v}" ${s.defaultReceiptType === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${inp('s-retta', 'Rata mensile del corso predefinita € (vuoto = a mano)', s.defaultRetta, 'inputmode="decimal"')}
          ${inp('s-corso', 'Iscrizione al corso predefinita € (vuoto = a mano)', s.defaultIscrizioneCorso, 'inputmode="decimal"')}
        </div>
        <p class="path" style="margin:10px 0 0">Anteprima numero: <b id="numprev">${esc(s.receiptPrefix + String(s.nextReceipt).padStart(s.receiptDigits, '0'))}</b></p></section>
      <section class="card"><h2>Calendario</h2><p>Soglie dei colori rispetto alla data di oggi: rosso se scaduta, arancione e giallo in base ai giorni mancanti, verde oltre.</p>
        <div class="form">
          ${inp('s-soon', 'Arancione: scade entro (giorni)', s.soonDays, 'type="number" min="1"')}
          ${inp('s-warn', 'Giallo: scade entro (giorni)', s.warnDays, 'type="number" min="2"')}
        </div></section>
      <section class="card" id="mail-card"><h2>Email di avviso</h2>
        <p>Per avvisare i tesserati prima della scadenza. Gli invii partono dalla tua casella e solo dopo la tua conferma nella schermata Avvisi.</p>
        <div class="form">
          <label>Provider<select class="field" id="m-provider">${[['gmail', 'Gmail'], ['outlook', 'Outlook / Hotmail'], ['altro', 'Altro server (SMTP)']].map(([v, l]) => `<option value="${v}" ${s.mail.provider === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${inp('m-user', 'Indirizzo email del mittente', s.mail.user, 'type="email" autocomplete="off"')}
          ${inp('m-from', 'Nome del mittente (facoltativo)', s.mail.fromName, `placeholder="${esc(a.nome || 'Nome associazione')}"`)}
          ${inp('m-reply', 'Rispondi a (facoltativo)', s.mail.replyTo, `type="email" placeholder="${esc(a.email || 'info@…')}"`)}
          <div class="wide form" id="m-custom" ${s.mail.provider === 'altro' ? '' : 'hidden'} style="padding:0">
            ${inp('m-host', 'Server SMTP', s.mail.host, 'placeholder="smtp.esempio.it"')}
            ${inp('m-port', 'Porta', s.mail.port, 'type="number" min="1" max="65535"')}
            <label class="check" style="grid-column:1/-1"><input type="checkbox" id="m-secure" ${s.mail.secure ? 'checked' : ''}> Connessione protetta SSL diretta (porta 465); lascia spento per STARTTLS (587)</label>
          </div>
          ${inp('m-days', 'Avvisa quando mancano al massimo (giorni)', s.mail.daysBefore, 'type="number" min="1" max="120"')}
          <div class="wide"><label style="margin-bottom:4px">Password per app</label>
            <div class="inline-field"><input class="field" id="m-pass" type="password" autocomplete="new-password" placeholder="${App.mail && App.mail.hasSecret ? '•••••••• (salvata)' : 'incolla qui la password per app'}" style="width:260px">
              <button class="btn sm" data-act="save-mail-secret">Salva password</button>
              ${App.mail && App.mail.hasSecret ? '<button class="btn sm danger" data-act="remove-mail-secret">Rimuovi</button>' : ''}</div>
            <div style="color:var(--muted);font-size:13px;margin-top:6px">${App.mail && App.mail.canEncrypt === false ? '⚠ La cifratura sicura non è disponibile su questo computer: la password non può essere salvata.' : 'Conservata cifrata dal sistema (Portachiavi / Windows), fuori dall’archivio e dai backup. Su un altro computer va reinserita.'}</div></div>
          <label class="wide">Oggetto<input class="field" id="m-subject" value="${esc(s.mail.subject)}"></label>
          <label class="wide">Testo del messaggio<textarea class="field" id="m-body" rows="11">${esc(s.mail.body)}</textarea></label>
          <div class="wide" style="color:var(--muted);font-size:13px">Segnaposto: <code>{elenco}</code> (nomi e date di scadenza), <code>{associazione}</code>, <code>{contatti}</code> (telefono, email e sede da “Associazione”). Il testo riporta la data di scadenza, mai “tra 30 giorni”.</div>
        </div>
        <details style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Come ottenere la password per app</summary>
          <div style="margin-top:8px;color:var(--muted);line-height:1.55">
            <b style="color:var(--ink)">Gmail</b>: attiva la verifica in due passaggi sull’account Google, poi apri “Password per le app” (Account Google → Sicurezza), crea una password chiamata “Tesserati” e incolla qui le 16 lettere.<br>
            <b style="color:var(--ink)">Outlook / Hotmail</b>: Account Microsoft → Sicurezza → Opzioni di sicurezza avanzate: attiva la verifica in due passaggi e crea una “password per app”. Gli account Microsoft 365 aziendali possono richiedere che l’amministratore abiliti l’SMTP.<br>
            Non usare la password normale dell’account: non funzionerebbe e non è sicuro.</div></details>
        <div class="d-actions" style="margin-top:14px"><button class="btn" data-act="mail-test">Invia email di prova a me stesso</button>
          <span style="color:var(--muted);font-size:13px;align-self:center">Usa le impostazioni qui sopra (le salva prima).</span></div>
      </section>
      <div class="savebar"><button class="btn primary" data-act="save-settings">Salva impostazioni</button><span id="saved" style="color:var(--muted)">Salva Associazione, Ricevute, Calendario ed Email di avviso. Le sezioni qui sotto agiscono subito.</span></div>
      <section class="card"><h2>File CSV da leggere</h2>
        <p>Di norma il file esportato da Younity si trova nella cartella <b>Download</b>: l'app cerca lì il file <i>Younity…csv</i> più recente. Puoi indicare un'altra cartella oppure un file preciso.</p>
        ${csvBlock()}
        <div class="d-actions" style="margin-top:12px">
          <button class="btn" data-act="set-csv" data-kind="folder">Scegli cartella…</button>
          <button class="btn" data-act="set-csv" data-kind="file">Scegli file…</button>
          <button class="btn" data-act="set-csv" data-kind="auto" ${App.csv && App.csv.auto && !App.csv.missing ? 'disabled' : ''}>Torna a Download</button></div></section>
      <section class="card"><h2>Archivio dati</h2>
        <p>È il file dove l'app conserva tessere, flag di stampa e numerazione. Puoi tenerlo in un'altra cartella (per esempio su un disco esterno o in una cartella sincronizzata).</p>
        <div class="path" style="margin-bottom:6px">${esc(App.dataFile)}</div>
        <div style="color:var(--muted);font-size:13px;margin-bottom:12px">${App.dataFile === App.defaultDataFile ? 'Posizione predefinita.' : 'Posizione personalizzata.'} Spostando l'archivio, la copia nella vecchia posizione non viene cancellata.</div>
        <div class="d-actions"><button class="btn" data-act="change-archive">Cambia cartella…</button>
          <button class="btn" data-act="change-archive" data-reset="1" ${App.dataFile === App.defaultDataFile ? 'disabled' : ''}>Posizione predefinita</button>
          <button class="btn" data-act="show-data">Mostra nel file manager</button></div></section>
      <section class="card"><h2>Backup e ripristino</h2>
        <p>La copia contiene tutti i dati e le impostazioni (logo compreso) ed è protetta da una firma di integrità. Al ripristino l'app verifica firma e coerenza dei dati prima di toccare qualcosa, e salva a parte una copia dei dati attuali.</p>
        <div class="d-actions"><button class="btn primary" data-act="export-backup">Backup: salva copia…</button>
          <button class="btn" data-act="import-backup">Ripristina da copia…</button></div></section>
      <section class="card"><h2>Cestino</h2>${trashBlock()}</section>
      <section class="card"><h2>Informazioni</h2>
        <dl class="kv"><dt>Programma</dt><dd>Tesserati</dd><dt>Versione</dt><dd>${esc(App.version || '')}</dd><dt>Copyright</dt><dd>${esc(App.copyright || '')}</dd></dl></section>
    </div>`;
}

function readSettingsForm() {
  const v = (id) => $('#' + id).value;
  const cur = S();
  return Object.assign({}, cur, {
    assoc: Object.assign({}, cur.assoc, { nome: v('s-nome'), indirizzo: v('s-indirizzo'), cf: v('s-cf'), telefono: v('s-telefono'), email: v('s-email'), nota: v('s-nota') }),
    nextReceipt: v('s-next'), receiptPrefix: v('s-prefix'), receiptDigits: v('s-digits'), defaultQuota: v('s-quota'), defaultPayment: v('s-pay'), defaultReceiptType: v('s-rtype'), defaultRetta: v('s-retta'), defaultIscrizioneCorso: v('s-corso'),
    soonDays: v('s-soon'), warnDays: v('s-warn'),
    mail: Object.assign({}, cur.mail, { provider: v('m-provider'), user: v('m-user'), fromName: v('m-from'), replyTo: v('m-reply'), host: v('m-host'), port: v('m-port'), secure: $('#m-secure').checked, daysBefore: v('m-days'), subject: v('m-subject'), body: v('m-body') }),
  });
}

// ======================= Modali =======================
function closeModal() { $('#modal-root').innerHTML = ''; }
function openModal(html, onReady) {
  $('#modal-root').innerHTML = `<div class="overlay" data-act="modal-bg">${html}</div>`;
  if (onReady) onReady($('#modal-root'));
}

function showImportReport(res) {
  const r = res.report;
  const todo = r.nuoviKeys.length;
  const notes = [...r.warnings, ...r.avvisi];
  openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
    <header><h2 id="mt">${r.firstImport ? 'Primo caricamento completato' : 'File riletto'}</h2></header>
    <div class="mbody">
      <p style="margin:0;color:var(--muted)">${esc(r.file)} · ${r.rows} righe lette</p>
      ${r.firstImport ? `<p>Sono state importate <b>${r.nuovi}</b> tessere, tutte segnate come <b>già stampate</b>. Da ora, a ogni lettura, risulteranno “da stampare” solo i tesserati nuovi.</p>` : `
      <div class="stats">
        <div class="stat ${todo ? 'hl' : ''}"><b>${todo}</b><span>nuove tessere da stampare</span></div>
        <div class="stat"><b>${r.aggiornati}</b><span>aggiornate (dati o stato)</span></div>
        <div class="stat"><b>${r.invariati}</b><span>invariate</span></div>
      </div>`}
      ${notes.length ? `<h3 style="font-family:var(--sans);font-size:13px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin:14px 0 0">Da controllare (${notes.length})</h3><ul class="warns">${notes.slice(0, 30).map((n) => `<li>${esc(n)}</li>`).join('')}${notes.length > 30 ? `<li>…e altre ${notes.length - 30}</li>` : ''}</ul>` : ''}
    </div>
    <footer>${todo ? '<button class="btn primary" data-act="goto-todo">Vedi quelli da stampare</button>' : ''}<button class="btn" data-act="close-modal">Chiudi</button></footer></div>`);
}

const PAY = ['Contanti', 'POS', 'Bonifico'];
const payOptions = (val, blank) => [['', blank], ...PAY.map((x) => [x, x])].map(([v, l]) => `<option value="${v}" ${v === (val || '') ? 'selected' : ''}>${l}</option>`).join('');
const TIPI = [['annuale', 'Tessera associativa (annuale)', 'Tessera'], ['corso', 'Corso', 'Corso']];
const VOCI = [['rata', 'Rata mensile'], ['iscrizione', 'Iscrizione (novembre)'], ];
const optList = (list, val, short) => list.map(([v, l, sh]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${short && sh ? sh : l}</option>`).join('');
const thisMonth = () => todayIso().slice(0, 7);
const seasonOfDate = (iso) => (Number(iso.slice(5, 7)) >= 6 ? Number(iso.slice(0, 4)) : Number(iso.slice(0, 4)) - 1);
// Tipo "registrato" di una ricevuta: tessera = annuale; corso + rata = mensile; corso + iscrizione = corso.
const ledgerTipo = (st) => (st.tipo === 'annuale' ? 'annuale' : st.voce === 'iscrizione' ? 'corso' : 'mensile');

// keys: tessere da stampare. opts.rows: [{ key, tipo: 'annuale'|'corso', voce: 'rata'|'iscrizione' }] per avere più ricevute della stessa
// persona (es. rata + iscrizione di novembre); opts.periodo: mese della rata (YYYY-MM).
// Ogni ricevuta ha la sua data e il suo numero: i numeri si ricalcolano in tempo reale in ordine di data e si possono scrivere a mano.
function openPrintDialog(keys, opts = {}) {
  const { rows } = derive();
  const map = new Map(rows.map((r) => [r.m.key, r]));
  const spec = opts.rows || (keys || []).map((k) => ({ key: k }));
  const s = S();
  const top = s.defaultReceiptType === 'mensile' ? { tipo: 'corso', voce: 'rata' } : { tipo: 'annuale', voce: 'rata' };
  if (opts.rows && opts.rows.length && opts.rows.every((x) => x.tipo === opts.rows[0].tipo)) {
    top.tipo = opts.rows[0].tipo;
    const v0 = opts.rows[0].voce || 'rata';
    top.voce = opts.rows.every((x) => (x.voce || 'rata') === v0) ? v0 : 'rata';   // voci miste (rata + iscrizione): resta quella di ogni riga
  }
  const defQuotaFor = (st) => (st.tipo === 'annuale' ? s.defaultQuota : st.voce === 'iscrizione' ? s.defaultIscrizioneCorso : s.defaultRetta);
  const items = spec.map((sp, i) => ({ id: `${sp.key}#${i}`, r: map.get(sp.key), fixed: sp.tipo || null, fixedVoce: sp.voce || null, spPeriodo: sp.periodo || null, spQuota: sp.quota != null ? sp.quota : null, spMethod: sp.method || null, spMin: sp.minDate || null, spFresh: !!sp.fresh, spPayer: sp.intestatario || '', i })).filter((x) => x.r)
    .sort((x, y) => byName(x.r, y.r) || x.i - y.i);
  if (!items.length) return;
  const pages = Math.ceil(items.length / 4);
  const issued = Numbering.issuedList(App.data);
  const issuedNos = new Set(issued.map((x) => x.no));
  const today = todayIso();
  const localDate = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  // Valori per singola ricevuta: per la tessera partono da quelli salvati sulla tessera, altrimenti dai predefiniti.
  const row = {};
  items.forEach((it) => {
    const tipo = it.fixed || top.tipo, voce = it.fixedVoce || top.voce, own = tipo === 'annuale', m = it.r.m;
    const reuse = own && !!m.receiptNo && !it.spFresh;
    const st = { tipo, voce, quota: '', method: it.spMethod || (own && m.paymentMethod) || s.defaultPayment, qT: it.spQuota != null || (own && !!m.quota), mT: !!it.spMethod || (own && !!m.paymentMethod), tT: !!it.fixed, vT: !!it.fixedVoce,
      date: (reuse && m.receiptDate) || today, dT: reuse && !!m.receiptDate, no: null, nT: false, reuse, periodo: it.spPeriodo, payer: it.spPayer || it.r.p.genitore || '' };
    st.quota = it.spQuota != null ? it.spQuota : (own && m.quota) || defQuotaFor(st);
    row[it.id] = st;
  });
  const el = (kind, id) => document.querySelector(`[data-${kind}="${CSS.escape(id)}"]`);
  const ledgerOf = (st) => ledgerTipo(st);
  const reuseOf = (it, st) => ledgerOf(st) === 'annuale' && !!it.r.m.receiptNo && !it.spFresh;
  // Data del pagamento, se la conosciamo: iscrizione della tessera, oppure il giorno in cui il pagamento del corso è stato segnato.
  const payDateOf = (it, st, periodo) => {
    const lt = ledgerOf(st), m = it.r.m, p = it.r.p;
    if (it.spMin) return it.spMin;                                              // data del bonifico, se arriva dall'estratto conto
    if (lt === 'annuale') return reuseOf(it, st) ? null : (m.bonifico && m.bonifico.date) || m.iscrizione || null;
    const per = lt === 'mensile' ? (st.periodo || periodo) : null;
    const y = lt === 'mensile' ? (Number(per.slice(5, 7)) >= 11 ? Number(per.slice(0, 4)) : Number(per.slice(5, 7)) <= 5 ? Number(per.slice(0, 4)) - 1 : null) : seasonOfDate(st.date);
    const pay = y != null && p.corso && p.corso[y] ? p.corso[y][lt === 'mensile' ? per : 'iscrizione'] : null;
    return pay && pay.status === 'pagato' && pay.at ? localDate(pay.at) : null;
  };
  openModal(`<div class="modal big" role="dialog" aria-modal="true" aria-labelledby="mt">
    <header><h2 id="mt">Stampa ricevute</h2></header>
    <div class="mbody"><div class="print-grid">
      <div class="ctl">
        <div><b>${items.length}</b> ricevut${items.length === 1 ? 'a' : 'e'} · <b>${pages}</b> foglio${pages === 1 ? '' : 'i'} A4 (4 per foglio)</div>
        <div class="two">
          <label>Data per tutte<input class="field" type="date" id="p-date" value="${today}"></label>
          <label>Primo numero<input class="field" type="number" min="1" id="p-start" value="${s.nextReceipt}"></label>
        </div>
        <div class="hint" style="margin-top:-6px">I numeri seguono l’<b>ordine delle date</b> e si ricalcolano subito quando cambi una data. Ogni ricevuta ha la sua data e il suo numero: puoi scriverli a mano (il numero scritto a mano resta fermo). <button class="linkbtn" id="p-recalc" type="button">Ricalcola tutto in automatico</button></div>
        <label>Tipo di ricevuta<select class="field" id="p-tipo">${optList(TIPI, top.tipo)}</select></label>
        <label id="p-voce-w" hidden>Per il corso<select class="field" id="p-voce">${optList(VOCI, top.voce)}</select></label>
        <label id="p-per" hidden>Mese della rata<input class="field" type="month" id="p-periodo" value="${opts.periodo || thisMonth()}"></label>
        <div class="hint" id="p-corso" hidden></div>
        <div class="one">
          <label>Pagamento predefinito<select class="field" id="p-method">${payOptions(s.defaultPayment, 'Da segnare a mano')}</select></label>
        </div>
        <div class="hint"><b>Tessera associativa</b>: la quota annuale dell’associazione; una ristampa tiene lo stesso numero e la stessa data. <b>Corso</b>: rata mensile o iscrizione di novembre; ogni stampa prende un numero nuovo, la tessera non cambia e il pagamento viene segnato da solo nel Calendario corsisti. Se quota o pagamento restano vuoti c’è lo spazio da compilare a mano.</div>
        <div class="hint" id="p-range"></div>
        <div class="pissues" id="p-issues" hidden></div>
        ${s.assoc.nome ? '' : '<div class="hint" style="color:var(--org-tx);background:var(--org-bg);padding:8px 10px;border-radius:8px">Mancano i dati dell’associazione: inseriscili in Impostazioni per averli sulla ricevuta.</div>'}
        <div class="rowlist-head"><b>Una per una</b><span>quota · pagamento · tipo · data · n°</span></div>
        <div class="rowlist" id="p-rows">${items.map((it) => `<div class="prow"><span class="pn" title="${esc(it.r.p.cognome + ' ' + it.r.p.nome)}">${esc(it.r.p.cognome)} ${esc(it.r.p.nome)}</span>
          <div class="pc"><input class="field" data-rq="${esc(it.id)}" value="${esc(row[it.id].quota)}" inputmode="decimal" placeholder="€" aria-label="Quota ${esc(it.r.p.cognome)}">
          <select class="field" data-rm="${esc(it.id)}" aria-label="Pagamento ${esc(it.r.p.cognome)}">${payOptions(row[it.id].method, '—')}</select>
          <select class="field" data-rt="${esc(it.id)}" aria-label="Tipo ${esc(it.r.p.cognome)}">${optList(TIPI, row[it.id].tipo, true)}</select></div>
          <select class="field pv" data-rv="${esc(it.id)}" aria-label="Voce del corso ${esc(it.r.p.cognome)}" ${row[it.id].tipo === 'corso' ? '' : 'hidden'}>${optList(VOCI, row[it.id].voce)}</select>
          <div class="pd"><label>Data<input class="field" type="date" data-rd="${esc(it.id)}" value="${row[it.id].date}" aria-label="Data ricevuta ${esc(it.r.p.cognome)}"></label>
            <label>N°<input class="field" type="number" min="1" data-rn="${esc(it.id)}" aria-label="Numero ricevuta ${esc(it.r.p.cognome)}"></label></div>
          <div class="pi ${isMinorP(it.r.p) ? 'minor' : ''}"><label>${isMinorP(it.r.p) ? '<span class="badge minor">MINORENNE</span> Intestata a (genitore pagante)' : 'Intestata a (facoltativo)'}<input class="field" list="people-dl" data-ri="${esc(it.id)}" value="${esc(row[it.id].payer)}" maxlength="120" placeholder="Nome e cognome, anche se non in archivio" autocomplete="off"></label></div>
          <div class="pwarn" data-rw="${esc(it.id)}"></div></div>`).join('')}</div>${peopleDatalist()}
      </div>
      <div class="preview" id="pv"></div>
    </div></div>
    <footer><span class="note">Dopo la stampa ti chiedo conferma: solo con il “Sì” la tessera risulta “stampata” (per la ricevuta della tessera) e il progressivo avanza.</span>
      <button class="btn" data-act="close-modal">Annulla</button>
      <button class="btn" data-act="do-print" data-mode="pdf">Salva PDF…</button>
      <button class="btn primary" data-act="do-print" data-mode="print">${ICON.print} Stampa</button></footer></div>`, () => {
    let preview;
    // Numeri e controlli: si ricalcolano a ogni modifica, sul momento.
    const numbers = () => {
      const periodo = $('#p-periodo').value || thisMonth();
      const startVal = parseInt($('#p-start').value, 10) || 1;
      const arows = items.map((it, i) => ({ id: it.id, date: row[it.id].date, order: i, reuseNo: reuseOf(it, row[it.id]) ? it.r.m.receiptNo : null, fixedNo: row[it.id].nT && row[it.id].no ? row[it.id].no : null }));
      const nos = Numbering.assign(arows, startVal, issuedNos);
      for (const it of items) {
        const st = row[it.id];
        st.reuse = reuseOf(it, st);
        if (st.reuse) st.no = it.r.m.receiptNo; else if (!st.nT) st.no = nos[it.id];
        const ni = el('rn', it.id);
        if (document.activeElement !== ni) ni.value = st.no;
        ni.disabled = st.reuse; ni.title = st.reuse ? 'Ristampa: il numero resta quello già assegnato' : st.nT ? 'Scritto a mano (resta fermo)' : 'Calcolato in base alla data';
        ni.classList.toggle('manual', st.nT && !st.reuse);
        const di = el('rd', it.id);
        if (document.activeElement !== di) di.value = st.date;
      }
      const problems = Numbering.check(items.map((it) => ({ id: it.id, no: row[it.id].no, date: row[it.id].date, reuse: row[it.id].reuse, nome: `${it.r.p.cognome} ${it.r.p.nome}` })), issued);
      const list = [];
      for (const it of items) {
        const st = row[it.id];
        const msgs = (problems[it.id] || []).slice();
        const pm = payDateOf(it, st, periodo);
        if (pm && st.date && st.date < pm) msgs.push({ level: 'warn', text: `La data è precedente al pagamento (${fmt(pm)}): la ricevuta deve essere successiva.` });
        el('rw', it.id).innerHTML = msgs.map((x) => `<div class="${x.level === 'error' ? 'e' : 'w'}">${x.level === 'error' ? '✕' : '⚠'} ${esc(x.text)}</div>`).join('');
        msgs.forEach((x) => list.push({ level: x.level, text: `${it.r.p.cognome} ${it.r.p.nome}: ${x.text}` }));
      }
      const box = $('#p-issues');
      box.hidden = !list.length;
      box.innerHTML = list.length ? `<b>${list.length} ${list.length === 1 ? 'avviso' : 'avvisi'} su date e numeri</b> — puoi stampare comunque, dopo conferma.` : '';
      return { periodo, list };
    };
    const build = () => {
      const { periodo, list } = numbers();
      const out = [];
      let maxNew = null;
      for (const it of items) {
        const st = row[it.id], m = it.r.m, lt = ledgerTipo(st);
        const no = st.no;
        const label = st.reuse ? m.receiptLabel : s.receiptPrefix + String(no).padStart(s.receiptDigits, '0');
        if (!st.reuse) maxNew = Math.max(maxNew == null ? 0 : maxNew, no);
        const per = lt === 'mensile' ? (st.periodo || periodo) : lt === 'corso' ? String(seasonOfDate(st.date)) : '';
        out.push({ p: it.r.p, m, no, label: label || String(no), quota: st.quota.trim(), method: st.method, date: st.date, tipo: lt, periodo: per, payer: st.payer.trim(), minor: isMinorP(it.r.p) });
      }
      out.sort((x, y) => x.no - y.no || x.date.localeCompare(y.date));       // si stampa in ordine di numero
      const receipts = out.map((x) => ({ key: x.m.key, no: x.no, label: x.label, quota: x.quota, method: x.method, date: x.date, tipo: x.tipo, periodo: x.periodo, intestatario: x.payer }));
      $('#p-voce-w').hidden = top.tipo !== 'corso';
      $('#p-per').hidden = !items.some((it) => ledgerTipo(row[it.id]) === 'mensile' && !row[it.id].periodo);
      const hasIscr = receipts.some((r) => r.tipo === 'corso');
      $('#p-corso').hidden = !hasIscr;
      if (hasIscr) $('#p-corso').textContent = `Iscrizione al corso: la stagione si ricava dalla data di ogni ricevuta (${[...new Set(out.filter((x) => x.tipo === 'corso').map((x) => Receipt.seasonLabel(x.periodo)))].join(', ')}).`;
      const nums = receipts.map((x) => x.no);
      $('#p-range').textContent = `Numeri: dal ${s.receiptPrefix}${String(Math.min(...nums)).padStart(s.receiptDigits, '0')} al ${s.receiptPrefix}${String(Math.max(...nums)).padStart(s.receiptDigits, '0')}.`;
      const html = Receipt.build(out, s.assoc);
      openPrintDialog.current = { html, receipts, issues: list, nextReceipt: maxNew != null ? Math.max(s.nextReceipt, maxNew + 1) : NaN };
      const pv = $('#pv');
      const scale = Math.min(1, Math.max(300, pv.clientWidth - 48) / 794);
      const H = pages * (1123 + 18) + 28;
      pv.innerHTML = `<div style="width:${794 * scale + 24}px;height:${H * scale}px;overflow:hidden"><iframe sandbox title="Anteprima ricevute" style="width:794px;height:${H}px;transform:scale(${scale});margin-left:12px"></iframe></div>`;
      $('iframe', pv).srcdoc = Receipt.build(out, s.assoc, { preview: true });
    };
    // L'anteprima si ridisegna con un piccolo ritardo; numeri e avvisi subito.
    const later = () => { numbers(); clearTimeout(preview); preview = setTimeout(build, 200); };
    const recompute = () => {
      for (const it of items) {
        const st = row[it.id];
        if (!st.qT) { st.quota = defQuotaFor(st); el('rq', it.id).value = st.quota; }
        el('rt', it.id).value = st.tipo; el('rv', it.id).value = st.voce; el('rv', it.id).hidden = st.tipo !== 'corso';
      }
      later();
    };
    // Data per tutte: si propaga alle ricevute la cui data non è stata scelta a mano.
    $('#p-date').addEventListener('input', (e) => { for (const it of items) { const st = row[it.id]; if (!st.dT && e.target.value) st.date = e.target.value; } later(); });
    $('#p-start').addEventListener('input', later);
    $('#p-periodo').addEventListener('input', later);
    $('#p-method').addEventListener('change', (e) => {
      for (const it of items) { const st = row[it.id]; if (!st.mT) { st.method = e.target.value; el('rm', it.id).value = e.target.value; } }
      later();
    });
    $('#p-tipo').addEventListener('change', (e) => {
      top.tipo = e.target.value;
      for (const it of items) if (!row[it.id].tT) row[it.id].tipo = top.tipo;
      recompute();
    });
    $('#p-voce').addEventListener('change', (e) => {
      top.voce = e.target.value;
      for (const it of items) if (!row[it.id].vT) row[it.id].voce = top.voce;
      recompute();
    });
    $('#p-recalc').addEventListener('click', () => {
      const g = $('#p-date').value || today;
      for (const it of items) { const st = row[it.id]; st.nT = false; if (!(st.reuse && it.r.m.receiptDate)) { st.dT = false; st.date = g; } }
      $('#p-start').value = s.nextReceipt;
      recompute();
    });
    $('#p-rows').addEventListener('input', (e) => {
      const kq = e.target.dataset.rq, kd = e.target.dataset.rd, kn = e.target.dataset.rn, ki = e.target.dataset.ri;
      if (ki) { row[ki].payer = e.target.value; later(); }
      if (kq) { row[kq].quota = e.target.value; row[kq].qT = true; later(); }
      if (kd) { if (e.target.value) { row[kd].date = e.target.value; row[kd].dT = true; later(); } }
      if (kn) {
        const n = parseInt(e.target.value, 10);
        if (n > 0) { row[kn].no = n; row[kn].nT = true; } else row[kn].nT = false;   // campo svuotato: torna automatico
        later();
      }
    });
    $('#p-rows').addEventListener('change', (e) => {
      const km = e.target.dataset.rm, kt = e.target.dataset.rt, kv = e.target.dataset.rv;
      if (km) { row[km].method = e.target.value; row[km].mT = true; }
      if (kt) { row[kt].tipo = e.target.value; row[kt].tT = true; }
      if (kv) { row[kv].voce = e.target.value; row[kv].vT = true; }
      if (e.target.dataset.rn) later();   // a campo lasciato: mostra il numero effettivo
      recompute();
    });
    recompute();
  });
}

// ======================= Inserimento, modifica, eliminazione =======================
function personForm(mode) {
  const m = mode === 'edit' ? App.data.memberships[App.detailKey] : null;
  const p = m ? App.data.persons[m.personId] : {};
  const manualIsc = mode === 'create' || (m && m.manual);
  const v = (x) => esc(x || '');
  const iscr = m ? m.iscrizione : todayIso();
  const addYear = (iso) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() + 1); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
  const stati = ['Attivo', 'Sospeso'].concat(m && !['Attivo', 'Sospeso'].includes(m.stato) ? [m.stato] : []);
  const fromCsv = mode === 'edit' && !p.manual;
  openModal(`<div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="mt">
    <header><h2 id="mt">${mode === 'create' ? 'Nuovo tesserato' : 'Modifica tesserato'}</h2></header>
    <div class="mbody"><div class="form" id="pf">
      <label>Cognome *<input class="field" id="pf-cognome" value="${v(p.cognome)}" autocomplete="off"></label>
      <label>Nome *<input class="field" id="pf-nome" value="${v(p.nome)}" autocomplete="off"></label>
      <label>Data di nascita<input class="field" type="date" id="pf-nascita" value="${v(p.nascita)}" max="${todayIso()}"></label>
      <label>Provincia di nascita<input class="field" id="pf-prov" value="${v(p.provNascita)}" maxlength="4" placeholder="es. PE"></label>
      <label class="wide">Codice fiscale<input class="field" id="pf-cf" value="${v(p.cf)}" maxlength="16" autocomplete="off" style="text-transform:uppercase"></label>
      <label>Email<input class="field" type="email" id="pf-email" value="${v(p.email)}" autocomplete="off"></label>
      <label>Cellulare<input class="field" id="pf-cell" value="${v(p.cell)}" inputmode="tel" autocomplete="off"></label>
      <label class="wide">Indirizzo di residenza<input class="field" id="pf-indirizzo" value="${v(p.indirizzo)}" autocomplete="off"></label>
      <label>Città<input class="field" id="pf-citta" value="${v(p.citta)}" autocomplete="off"></label>
      <label>Professione (facoltativa)<input class="field" id="pf-prof" value="${v(p.professione)}" maxlength="120" autocomplete="off"></label>
      <label class="check wide" style="color:var(--ink)"><input type="checkbox" id="pf-corsista" ${p.corsista ? 'checked' : ''}> Corsista (compare nel Calendario corsisti)</label>
      <div class="wide pf-sep">Tessera</div>
      <label>Data di iscrizione<input class="field" type="date" id="pf-isc" value="${iscr}" ${manualIsc ? '' : 'disabled title="Arriva da Younity e non si cambia"'}></label>
      <label>Data di scadenza<input class="field" type="date" id="pf-sca" value="${m ? m.scadenza : addYear(iscr)}"></label>
      <label>Stato<select class="field" id="pf-stato">${stati.map((x) => `<option ${m ? (m.stato === x ? 'selected' : '') : x === 'Attivo' ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    </div>
    <div id="pf-err" class="form-error" role="alert" hidden></div>
    ${fromCsv ? '<p class="hint" style="margin:10px 0 0">I dati arrivati da Younity che modifichi qui restano come li scrivi anche dopo “Rileggi file”. Dalla scheda puoi tornare ai dati del CSV.</p>' : ''}
    ${mode === 'create' ? '<p class="hint" style="margin:10px 0 0">La tessera inserita compare tra quelle “Da stampare”. L’ID sarà del tipo M001.</p>' : ''}</div>
    <footer><button class="btn" data-act="close-modal">Annulla</button><button class="btn primary" data-act="save-person" data-mode="${mode}">${mode === 'create' ? 'Inserisci tesserato' : 'Salva modifiche'}</button></footer></div>`, () => {
    const isc = $('#pf-isc'), sca = $('#pf-sca');
    let scaTouched = mode === 'edit';
    sca.addEventListener('input', () => { scaTouched = true; });
    isc.addEventListener('change', () => { if (!scaTouched && isc.value) sca.value = addYear(isc.value); });
    $('#pf-cognome').focus();
  });
}

function readPersonForm() {
  const g = (id) => $('#' + id).value;
  return { cognome: g('pf-cognome'), nome: g('pf-nome'), nascita: g('pf-nascita'), provNascita: g('pf-prov'), cf: g('pf-cf'), email: g('pf-email'), cell: g('pf-cell'), indirizzo: g('pf-indirizzo'), citta: g('pf-citta'), professione: g('pf-prof'), corsista: $('#pf-corsista').checked, iscrizione: g('pf-isc'), scadenza: g('pf-sca'), stato: g('pf-stato') };
}

async function savePerson(mode) {
  const err = $('#pf-err');
  const show = (msg) => { err.textContent = msg; err.hidden = !msg; };
  const btn = $('[data-act=save-person]');
  show('');
  try {
    const data = readPersonForm();
    if (mode === 'create') {
      const res = await window.api.createPerson(data, btn.dataset.force === '1');
      if (res.duplicates) {
        show('Esiste già: ' + res.duplicates.map((d) => `${d.nome} (ID ${d.id}${d.nelCestino ? ', nel cestino' : ''}, ${d.motivo})`).join('; ') + '. Se è davvero un’altra persona, premi “Inserisci comunque”.');
        btn.dataset.force = '1'; btn.textContent = 'Inserisci comunque';
        return;
      }
      setData(res);
      closeModal();
      App.view = 'lista'; App.filters.q = ''; App.filters.stato = ''; App.filters.scad = ''; App.filters.stampa = ''; App.filters.latestOnly = true;
      App.detailKey = res.created.key;
      render();
      toast(`Tesserato inserito (ID ${res.created.personId}). È tra quelli da stampare.`);
    } else {
      const res = await window.api.editPerson(App.data.memberships[App.detailKey].personId, App.detailKey, data);
      setData(res);
      closeModal();
      App.detailKey = res.key;
      render();
      toast(res.changed.length ? 'Modifiche salvate.' : 'Nessuna modifica.');
    }
  } catch (e) { show(e.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')); }
}

function confirmDelete() {
  const m = App.data.memberships[App.detailKey];
  const p = App.data.persons[m.personId];
  const n = Object.values(App.data.memberships).filter((x) => x.personId === p.id).length;
  openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt"><header><h2 id="mt">Eliminare ${esc(p.cognome)} ${esc(p.nome)}?</h2></header>
    <div class="mbody"><p style="margin:0">Il tesserato (ID ${esc(p.id)}) e le sue <b>${n}</b> tessere escono da elenco, calendario e avvisi.</p>
    <p>Finisce nel <b>cestino</b> (Impostazioni → Cestino): da lì lo puoi ripristinare. Finché è nel cestino la lettura del CSV non lo fa tornare.</p>
    <p style="color:var(--muted);margin:0">I numeri delle ricevute già emesse restano nel registro.</p></div>
    <footer><button class="btn" data-act="close-modal">Annulla</button><button class="btn primary danger-solid" data-act="delete-go">${ICON.trash} Sposta nel cestino</button></footer></div>`);
}

function showRestoreDialog(r) {
  const s = r.summary;
  const when = s && s.createdAt ? new Date(s.createdAt).toLocaleString('it-IT', { dateStyle: 'long', timeStyle: 'short' }) : 'data non indicata';
  const check = (ok, text) => `<li style="list-style:none;margin:4px 0">${ok ? '<span class="badge ok">✓</span>' : '<span class="badge expired">✕</span>'} ${text}</li>`;
  const sigOk = r.signed && r.ok;
  openModal(`<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
    <header><h2 id="mt">${r.ok ? 'Ripristinare questa copia?' : 'Copia non utilizzabile'}</h2></header>
    <div class="mbody">
      <p style="margin:0;color:var(--muted)">${esc(r.name)}</p>
      <ul style="padding:0;margin:12px 0">
        ${r.signed ? check(r.ok || !r.errors.some((e) => e.startsWith('Firma')), 'Firma di integrità ' + (r.errors.some((e) => e.startsWith('Firma')) ? 'NON corrispondente' : 'verificata')) : check(false, 'File senza firma di integrità (formato semplice): è stato verificato solo il contenuto')}
        ${check(!r.errors.some((e) => !e.startsWith('Firma')), r.errors.some((e) => !e.startsWith('Firma')) ? 'Coerenza dei dati: problemi trovati' : 'Coerenza dei dati verificata')}
      </ul>
      ${s ? `<div class="stats"><div class="stat"><b>${s.persons}</b><span>tesserati</span></div><div class="stat"><b>${s.memberships}</b><span>tessere</span></div><div class="stat"><b>${s.toPrint}</b><span>da stampare</span></div></div>
        <p style="color:var(--muted);margin:0">Copia creata il ${esc(when)}${s.appVersion ? ' con la versione ' + esc(s.appVersion) : ''}.</p>` : ''}
      ${r.errors.length ? `<ul class="warns">${r.errors.slice(0, 8).map((e) => `<li>${esc(e)}</li>`).join('')}${r.errors.length > 8 ? `<li>…e altri ${r.errors.length - 8} problemi</li>` : ''}</ul>` : ''}
      ${r.ok ? `<p style="margin:14px 0 0"><b>Attenzione:</b> i dati attuali (${Object.keys(App.data.memberships).length} tessere) verranno sostituiti. Prima del ripristino ne viene salvata una copia accanto all’archivio.</p>` : '<p style="margin:14px 0 0">Il ripristino è stato bloccato per non danneggiare i dati attuali, che restano intatti.</p>'}
    </div>
    <footer><button class="btn" data-act="close-modal">${r.ok ? 'Annulla' : 'Chiudi'}</button>${r.ok ? `<button class="btn primary" data-act="do-restore" data-path="${esc(r.path)}">Ripristina</button>` : ''}</footer></div>`);
}

async function doPrint(mode) {
  const cur = openPrintDialog.current;
  if (!cur) return;
  if (cur.issues && cur.issues.length) {
    const righe = cur.issues.slice(0, 6).map((x) => `${x.level === 'error' ? '✕' : '⚠'} ${x.text}`).join('\n');
    if (!confirm(`Ci sono ${cur.issues.length} avvisi su date o numeri:\n\n${righe}${cur.issues.length > 6 ? '\n…' : ''}\n\nStampare comunque?`)) return;
  }
  const btns = document.querySelectorAll('.modal footer .btn');
  btns.forEach((b) => (b.disabled = true));
  try {
    const res = await window.api.print({ html: cur.html, mode, receipts: cur.receipts, nextReceipt: cur.nextReceipt });
    if (res.canceled) { toast('Stampa annullata: nessuna tessera segnata.'); btns.forEach((b) => (b.disabled = false)); return; }
    btns.forEach((b) => (b.disabled = false));
    askPrintedConfirm(cur, mode);
  } catch (e) {
    btns.forEach((b) => (b.disabled = false));
    toast('Errore: ' + e.message);
  }
}

// Conferma reale: la stampa non basta (potrebbe essere solo un'anteprima), le ricevute si segnano solo se l'utente lo dice.
function askPrintedConfirm(cur, mode) {
  const n = cur.receipts.length, tx = n === 1 ? '1 ricevuta' : `${n} ricevute`;
  const el = document.createElement('div');
  el.className = 'overlay'; el.style.zIndex = 60;
  el.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="pc-t"><header><h2 id="pc-t">${mode === 'pdf' ? 'PDF salvato: le ricevute sono state emesse?' : 'Le ricevute sono state stampate davvero?'}</h2></header>
    <div class="mbody"><p style="margin:0">Se hai solo guardato l’anteprima, scegli “No”: nulla verrà segnato e potrai stampare di nuovo. Con “Sì” segno ${tx} come stampate e assegno i numeri.</p></div>
    <footer><button class="btn" data-pc="no">No, non segnare</button><button class="btn primary" data-pc="yes">Sì, stampate: segna</button></footer></div>`;
  document.body.appendChild(el);
  el.querySelector('[data-pc=yes]').focus();
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-pc]'); if (!b) return;
    if (b.dataset.pc === 'no') { el.remove(); toast('Nessuna ricevuta segnata come stampata.'); return; }
    b.disabled = true;
    try {
      setData(await window.api.printCommit({ receipts: cur.receipts, nextReceipt: cur.nextReceipt }));
      el.remove(); closeModal(); App.sel.clear(); render();
      toast(`${tx} segnate come stampate`);
    } catch (err) { b.disabled = false; toast('Errore: ' + err.message); }
  });
}

// ======================= Azioni =======================
async function reload(pick) {
  if (App.busy) return;
  App.busy = true; renderSide();
  try {
    const res = await window.api.importCsv({ pick: !!pick });
    if (res.canceled) return;
    setData(res);
    App.sel.clear();
    render();
    showImportReport(res);
  } catch (e) {
    toast('Errore: ' + e.message);
  } finally {
    App.busy = false; renderSide();
  }
}

async function patch(keys, p, msg) {
  const res = await window.api.updateMemberships(keys, p);
  setData(res);
  render();
  if (msg) toast(msg);
}

function go(view) {
  App.view = view;
  if (view === 'calendario' || view === 'impostazioni' || view === 'bonifici') App.detailKey = null;
  if (view === 'avvisi') App.avvisi = null;
  if (view === 'corsisti') { App.corsi = null; App.cs.sel.clear(); }
  if (view === 'dashboard') App.dash = null;
  App.sel.clear();
  if (view === 'stampare') App.filters.scad = '';
  render();
  $('#main').scrollTop = 0;
}

document.addEventListener('click', async (e) => {
  const t = e.target;
  const nav = t.closest('[data-nav]');
  if (nav) return go(nav.dataset.nav);

  const sortTh = t.closest('[data-sort]');
  if (sortTh) {
    const k = sortTh.dataset.sort;
    App.sort = { key: k, dir: App.sort.key === k ? -App.sort.dir : 1 };
    render();
    return;
  }

  const hideBtn = t.closest('[data-hide]');
  if (hideBtn) {
    e.stopPropagation();
    const m = App.data.memberships[hideBtn.dataset.hide];
    return patch([m.key], { hidden: !m.hidden }, m.hidden ? 'Rimessa nel calendario.' : 'Rimossa dal calendario (resta nell’archivio).');
  }

  const open = t.closest('[data-open]');
  if (open) { App.detailKey = open.dataset.open; renderTableIfAny(); renderDrawer(); return; }

  const cal = t.closest('[data-cal]');
  if (cal) {
    const c = App.cal, a = cal.dataset.cal;
    if (a === 'prev' || a === 'next') {
      const d = a === 'prev' ? -1 : 1;
      if (c.mode === 'mese') { const x = new Date(c.y, c.m + d, 1); c.y = x.getFullYear(); c.m = x.getMonth(); c.day = null; } else c.y += d;
    } else if (a === 'today') { const n = new Date(); c.y = n.getFullYear(); c.m = n.getMonth(); c.day = null; }
    else if (a === 'mese' || a === 'anno') c.mode = a;
    else if (a === 'clearday') c.day = null;
    return render();
  }
  const csb = t.closest('[data-cs]');
  if (csb) {
    const a = csb.dataset.cs, c = App.cs;
    if (a === 'prev' || a === 'next') { c.season = (App.corsi ? App.corsi.season : c.season) + (a === 'prev' ? -1 : 1); }
    else if (a === 'today') c.season = null;
    else if (a === 'mese' || a === 'stagione') c.mode = a;
    if (a === 'prev' || a === 'next' || a === 'today') { c.sel.clear(); App.corsi = null; if (a === 'today') c.mi = null; }
    return render();
  }
  const csm = t.closest('[data-csm]');
  if (csm) { App.cs.mi = Number(csm.dataset.csm); App.cs.sel.clear(); return render(); }
  const cscell = t.closest('[data-csc]');
  if (cscell) {
    const en = cscell.dataset.csc;
    const it = App.corsi.items.find((i) => csEntry(i) === en);
    // clic: pagato <-> da pagare; Maiusc + clic: non dovuto <-> da pagare
    const status = e.shiftKey ? (it.status === 'nondovuto' ? null : 'nondovuto') : (it.status === 'dovuto' ? 'pagato' : null);
    return csSet([en], status);
  }
  const month = t.closest('[data-month]');
  if (month) { App.cal.m = Number(month.dataset.month); App.cal.mode = 'mese'; App.cal.day = null; return render(); }
  const day = t.closest('[data-day]');
  if (day) { App.cal.day = App.cal.day === day.dataset.day ? null : day.dataset.day; return render(); }

  const row = t.closest('tr[data-key]');
  if (row && !t.closest('input')) { App.detailKey = row.dataset.key; renderTable(); renderDrawer(); return; }

  const act = t.closest('[data-act]');
  if (!act) return;
  if (act.classList.contains('overlay') && t !== act) return;
  const a = act.dataset.act;
  try {
    switch (a) {
      case 'modal-bg': if (t === act) closeModal(); break;
      case 'close-modal': closeModal(); break;
      case 'reload': await reload(false); break;
      case 'pick-import': await reload(true); break;
      case 'goto-todo': closeModal(); go('stampare'); break;
      case 'close-drawer': App.detailKey = null; renderTableIfAny(); renderDrawer(); break;
      case 'print-one': openPrintDialog([App.detailKey]); break;
      case 'print-sel': openPrintDialog([...App.sel]); break;
      case 'print-all-todo': openPrintDialog(derive().todo.map((r) => r.m.key)); break;
      case 'clear-sel': App.sel.clear(); renderTable(); break;
      case 'flag-one': await patch([App.detailKey], { printed: act.dataset.v === '1' }, act.dataset.v === '1' ? 'Segnata come stampata.' : 'Rimessa tra quelle da stampare.'); break;
      case 'flag-sel': { const n = App.sel.size; await patch([...App.sel], { printed: act.dataset.v === '1' }, `${n} tessere aggiornate.`); App.sel.clear(); render(); break; }
      case 'mark-all-printed':
        if (confirm(`Segnare tutte le ${derive().todo.length} ricevute come già stampate?`)) await patch(derive().todo.map((r) => r.m.key), { printed: true }, 'Fatto: nulla più da stampare.');
        break;
      case 'toggle-hidden': { const m = App.data.memberships[App.detailKey]; await patch([m.key], { hidden: !m.hidden }, m.hidden ? 'Rimessa nel calendario.' : 'Rimossa dal calendario (resta nell’archivio).'); break; }
      case 'save-quota': await patch([App.detailKey], { quota: $('#quota').value.trim() }, 'Quota salvata.'); break;
      case 'do-print': await doPrint(act.dataset.mode); break;
      case 'save-settings': {
        setData(await window.api.saveSettings(readSettingsForm()));
        renderSide();
        $('#saved').textContent = 'Impostazioni salvate ✓';
        render();
        toast('Impostazioni salvate.');
        break;
      }
      case 'pick-logo': { const logo = await window.api.pickLogo(); if (logo) { const cur = readSettingsForm(); cur.assoc.logo = logo; setData(await window.api.saveSettings(cur)); render(); } break; }
      case 'remove-logo': { const cur = readSettingsForm(); cur.assoc.logo = ''; setData(await window.api.saveSettings(cur)); render(); break; }
      case 'export-backup': {
        const r = await window.api.exportBackup();
        if (!r.canceled) toast(`Copia salvata e verificata: ${r.summary.persons} tesserati, ${r.summary.memberships} tessere.`);
        break;
      }
      case 'import-backup': {
        const r = await window.api.inspectBackup();
        if (!r.canceled) showRestoreDialog(r);
        break;
      }
      case 'do-restore': {
        const res = await window.api.applyBackup(act.dataset.path);
        setData(res); App.sel.clear(); App.detailKey = null; closeModal(); render();
        toast('Dati ripristinati. Copia dei dati precedenti salvata accanto all’archivio.');
        break;
      }
      case 'set-csv': { const r = await window.api.setCsv(act.dataset.kind); if (!r.canceled) { setData(r); render(); toast('Origine del file CSV aggiornata.'); } break; }
      case 'change-archive': {
        const r = await window.api.changeArchive(!!act.dataset.reset);
        if (r.canceled || r.unchanged) break;
        setData(r); App.sel.clear(); App.detailKey = null; render();
        toast(r.useExisting ? 'Ora usi l’archivio presente nella nuova cartella.' : 'Archivio spostato nella nuova cartella.');
        break;
      }
      case 'avvisi-preview': showMailPreview(act.dataset.email); break;
      case 'avvisi-send': confirmSend(); break;
      case 'avvisi-send-go': await doSendAvvisi(); break;
      case 'avvisi-mark': {
        const n = App.avSel.size;
        if (!confirm(`Segnare ${n} destinatari come già avvisati, senza inviare nulla?`)) break;
        setData(await window.api.mailMarkSent([...App.avSel])); render(); toast('Segnati come già avvisati.');
        break;
      }
      case 'avvisi-noemail-list': {
        const l = App.avvisi.skipped.senzaEmail;
        openModal(`<div class="modal"><header><h2>Senza email valida</h2></header><div class="mbody"><p style="margin:0;color:var(--muted)">Non ricevono l’avviso: completa l’indirizzo nel CSV di Younity e rileggi il file.</p><ul class="warns">${l.map((x) => `<li>${esc(x.nome)} — scade il ${fmt(x.scadenza)}</li>`).join('')}</ul></div><footer><button class="btn primary" data-act="close-modal">Chiudi</button></footer></div>`);
        break;
      }
      case 'save-mail-secret': {
        const pw = $('#m-pass').value;
        if (!pw) { toast('Incolla prima la password per app.'); break; }
        setData(await window.api.saveMailSecret(pw)); render(); toast('Password salvata in modo cifrato.');
        break;
      }
      case 'remove-mail-secret': setData(await window.api.saveMailSecret('')); render(); toast('Password rimossa.'); break;
      case 'mail-test': {
        setData(await window.api.saveSettings(readSettingsForm()));
        toast('Invio della prova…');
        const r = await window.api.mailTest();
        toast(`Prova inviata a ${r.to}: controlla la posta.`);
        break;
      }
      case 'set-theme': setData(await window.api.setTheme(act.dataset.v)); render(); break;
      case 'quit-app':
        if (App.busy && !confirm('Una lettura del file è in corso. Chiudere comunque?')) break;
        await window.api.quit();
        break;
      case 'bank-open': { const res = await window.api.bankOpen(bkOpts()); if (res.canceled) break; if (res.needMapping) bkMappingModal(res); else bkLoaded(res); break; }
      case 'bank-clear':
        if (!confirm('Eliminare dall’archivio tutti gli estratti conto memorizzati?\n\nI bonifici già confermati o ignorati restano registrati; i movimenti si potranno ricaricare dai file della banca.')) break;
        bkSetResult(await window.api.bankClear()); render(); toast('Estratti memorizzati eliminati.');
        break;
      case 'bank-ignore': {
        const p = App.bk.res.proposals.find((x) => x.hash === act.dataset.h);
        setData(await window.api.bankIgnore([{ hash: p.hash, date: p.date, importo: p.importo, descr: p.descr }]));
        App.bk.res.proposals = App.bk.res.proposals.filter((x) => x.hash !== p.hash); render(); toast('Non verrà riproposto.');
        break;
      }
      case 'bank-pick': bkPickModal(act.dataset.h); break;
      case 'bank-confirm': await bkConfirm(false); break;
      case 'bank-confirm-print': await bkConfirm(true); break;
      case 'bank-print-last': closeModal(); openPrintDialog(null, { rows: App.bk.lastRows }); break;
      case 'dash-refresh': App.dash = null; render(); break;
      case 'dash-go': {
        App.filters = Object.assign({}, App.filters, { q: '', stato: act.dataset.stato || '', scad: act.dataset.filtro || '', stampa: '', corsisti: act.dataset.corsisti || '' });
        go(act.dataset.view);
        break;
      }
      case 'cs-pay': await csSet([act.dataset.e], 'pagato'); break;
      case 'cs-clear': await csSet([act.dataset.e], null); break;
      case 'cs-skip': await csSet([act.dataset.e], 'nondovuto'); break;
      case 'cs-print': csOpenPrint([act.dataset.e]); break;
      case 'cs-bulk-pay': { const e = [...App.cs.sel]; App.cs.sel.clear(); await csSet(e, 'pagato'); toast(`${e.length} pagamenti segnati.`); break; }
      case 'cs-bulk-print': csOpenPrint([...App.cs.sel]); break;
      case 'cs-goto-list': App.filters.corsisti = 'si'; go('lista'); break;
      case 'new-person': personForm('create'); break;
      case 'edit-person': personForm('edit'); break;
      case 'save-person': await savePerson(act.dataset.mode); break;
      case 'delete-person': confirmDelete(); break;
      case 'delete-go': {
        const pid = App.data.memberships[App.detailKey].personId;
        const nome = `${App.data.persons[pid].cognome} ${App.data.persons[pid].nome}`;
        const res = await window.api.deletePerson(pid);
        setData(res); closeModal(); App.detailKey = null; App.sel.clear(); render();
        toast(`${nome} spostato nel cestino (${res.tessere} tessere).`);
        break;
      }
      case 'reset-overrides': {
        const pid = App.data.memberships[App.detailKey].personId;
        setData(await window.api.resetOverrides(pid)); render();
        toast('Alla prossima lettura del file torneranno i dati di Younity.');
        break;
      }
      case 'trash-restore': { setData(await window.api.restorePerson(act.dataset.id)); render(); toast('Tesserato ripristinato.'); break; }
      case 'trash-purge':
        if (!confirm('Eliminare per sempre questo tesserato? Se è ancora nel CSV, alla prossima lettura tornerà come nuovo.')) break;
        setData(await window.api.purgeTrash(act.dataset.id)); render(); toast('Eliminato definitivamente.');
        break;
      case 'trash-empty':
        if (!confirm('Svuotare il cestino? I tesserati presenti ancora nel CSV torneranno come nuovi alla prossima lettura.')) break;
        setData(await window.api.purgeTrash(null)); render(); toast('Cestino svuotato.');
        break;
      case 'show-data': await window.api.showDataFile(); break;
      default: break;
    }
  } catch (err) {
    toast('Errore: ' + err.message);
  }
});

function renderTableIfAny() { if ($('#tbody')) renderTable(); if (App.view === 'calendario') { /* niente */ } }

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'selall') {
    (t._keys || []).forEach((k) => (t.checked ? App.sel.add(k) : App.sel.delete(k)));
    renderTable();
  } else if (t.dataset.sel) {
    t.checked ? App.sel.add(t.dataset.sel) : App.sel.delete(t.dataset.sel);
    renderTable();
  } else if (t.dataset.filter) {
    App.filters[t.dataset.filter] = t.type === 'checkbox' ? t.checked : t.value;
    renderTable();
  } else if (t.hasAttribute('data-cal-hidden')) { App.cal.showHidden = t.checked; render(); }
  else if (t.id === 'm-provider') $('#m-custom').hidden = t.value !== 'altro';
  else if (t.dataset.bkinc) {
    const st = App.bk.rows[t.dataset.bkinc];
    if (t.checked && !st.personId) { t.checked = false; toast('Prima scegli il tesserato.'); bkPickModal(t.dataset.bkinc); } else { st.inc = t.checked; render(); }
  }
  else if (t.id === 'bk-all') { App.bk.res.proposals.forEach((p) => { if (App.bk.rows[p.hash].personId) App.bk.rows[p.hash].inc = t.checked; }); render(); }
  else if (t.hasAttribute('data-bkall')) bkReload({ all: t.checked }).catch((e) => toast('Errore: ' + e.message));
  else if (t.hasAttribute('data-bkq')) bkReload({ quarter: t.value }).catch((e) => toast('Errore: ' + e.message));
  else if (t.dataset.bkv) { App.bk.rows[t.dataset.bkv].target = t.value; render(); }
  else if (t.dataset.cssel) { t.checked ? App.cs.sel.add(t.dataset.cssel) : App.cs.sel.delete(t.dataset.cssel); render(); }
  else if (t.id === 'av-all') { App.avvisi.groups.forEach((g) => (t.checked ? App.avSel.add(g.email) : App.avSel.delete(g.email))); render(); }
  else if (t.dataset.avsel) { t.checked ? App.avSel.add(t.dataset.avsel) : App.avSel.delete(t.dataset.avsel); render(); }
  else if (t.id === 'corsista' && App.detailKey) {
    const pid = App.data.memberships[App.detailKey].personId;
    window.api.updatePerson(pid, { corsista: t.checked }).then((r) => { setData(r); render(); toast(t.checked ? 'Ora è un corsista: lo trovi nel Calendario corsisti.' : 'Non è più un corsista.'); });
  }
  else if (t.id === 'noemail' && App.detailKey) {
    const pid = App.data.memberships[App.detailKey].personId;
    window.api.updatePerson(pid, { noEmail: t.checked }).then((r) => { setData(r); render(); toast(t.checked ? 'Questo tesserato non riceverà avvisi email.' : 'Avvisi email riattivati.'); });
  }
  else if (t.id === 'pay' && App.detailKey) patch([App.detailKey], { paymentMethod: t.value }, 'Metodo di pagamento salvato.');
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.filter === 'q') { App.filters.q = t.value; renderTable(); }
  if (t.dataset.bkpay && App.bk) App.bk.rows[t.dataset.bkpay].payer = t.value;
  if (['s-next', 's-prefix', 's-digits'].includes(t.id)) {
    const p = $('#s-prefix').value, d = Math.max(1, parseInt($('#s-digits').value, 10) || 4), n = Math.max(1, parseInt($('#s-next').value, 10) || 1);
    $('#numprev').textContent = p + String(n).padStart(d, '0');
  }
});
document.addEventListener('focusout', async (e) => {
  if (e.target.id === 'professione' && App.detailKey) {
    const p = App.data.persons[App.data.memberships[App.detailKey].personId];
    const val = e.target.value.replace(/\s+/g, ' ').trim();
    if (p && (p.professione || '') !== val) { setData(await window.api.updatePerson(p.id, { professione: val })); e.target.value = val; toast(val ? 'Professione salvata.' : 'Professione rimossa.'); }
  }
  if (e.target.id === 'genitore' && App.detailKey) {
    const p = App.data.persons[App.data.memberships[App.detailKey].personId];
    const val = e.target.value.replace(/\s+/g, ' ').trim();
    if (p && (p.genitore || '') !== val) { setData(await window.api.updatePerson(p.id, { genitore: val })); e.target.value = val; renderTableIfAny(); toast(val ? 'Genitore pagante salvato.' : 'Genitore pagante rimosso.'); }
  }
  if (e.target.id === 'note' && App.detailKey) {
    const m = App.data.memberships[App.detailKey];
    const p = App.data.persons[m.personId];
    if (p && p.note !== e.target.value) { setData(await window.api.updatePerson(p.id, { note: e.target.value })); toast('Nota salvata.'); }
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'professione') { e.target.blur(); return; }
  if (e.key === 'Escape') {
    if ($('#modal-root').firstChild) closeModal();
    else if (App.detailKey) { App.detailKey = null; renderTableIfAny(); renderDrawer(); }
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.day[data-day]')) { e.preventDefault(); e.target.click(); }
});

// ======================= Avvio =======================
(async function init() {
  const snap = await window.api.getState();
  setData(snap);
  render();
  if (snap.mail && snap.mail.dueCount > 0) toast(`${snap.mail.dueCount} avvisi di rinnovo pronti: apri “Avvisi”.`);
  if (snap.warning) openModal(`<div class="modal"><header><h2>Attenzione</h2></header><div class="mbody"><p>${esc(snap.warning)}</p></div><footer><button class="btn primary" data-act="close-modal">Ho capito</button></footer></div>`);
  // Se si lascia la finestra aperta a cavallo di mezzanotte, ricalcola i colori.
  let day = todayIso();
  setInterval(() => { if (todayIso() !== day) { day = todayIso(); render(); } }, 60000);
})();
