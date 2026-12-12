import { toWords } from './words.js';

const DEFAULT_TERMS = [
  '1. The quotation covers the materials and installation services listed above.',
  '2. Installation will be carried out professionally and according to standard electrical and solar installation practices.',
  '3. Any additional materials or work not listed in this quotation will be discussed and agreed upon with the client before execution.',
  '4. Payment terms will be agreed upon by both parties before commencement of the installation.',
  '5. Any remaining balance from the material purchase after all approved expenditure shall be returned to the client.'
].join('\n');
const DEFAULT_SETTINGS = { name: 'NOOR TECH', tagline: 'Lets bring the future close', phone: '08146087231, 07047094882', email: 'Nuraa60@yahoo.com', logo: '', terms: DEFAULT_TERMS, currency: '₦' };
const CUR = { '₦': ['Naira', 'Kobo'], '$': ['Dollars', 'Cents'], '£': ['Pounds', 'Pence'], '€': ['Euros', 'Cents'] };
const TITLE = 'QUOTATION FOR SOLAR POWER SYSTEM INSTALLATION';

const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { alert('Could not save: browser storage is full or blocked.'); return false; } };
let settings = { ...DEFAULT_SETTINGS, ...load('nt_settings', {}) };
let quotes = load('nt_quotes', []);
let cur = null; // quotation being edited
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const money = (n) => settings.currency + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const prettyDate = (d) => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const blank = () => ({ id: uid(), date: today(), client: '', number: '', location: '', title: TITLE, items: [{ d: '', q: '1', u: '', p: '' }], terms: settings.terms });
const lineAmt = (it) => { const q = parseFloat(it.q), p = parseFloat(it.p); return q > 0 && p >= 0 ? Math.round(q * p * 100) / 100 : 0; };
const total = (q) => Math.round(q.items.reduce((s, i) => s + lineAmt(i), 0) * 100) / 100;
const itemOk = (it) => it.d.trim() && parseFloat(it.q) > 0 && it.p !== '' && parseFloat(it.p) >= 0;
const valid = (q) => q.items.length > 0 && q.items.every(itemOk);

function docHTML(q) {
  const [maj, min] = CUR[settings.currency] || ['Naira', 'Kobo'];
  const rows = q.items.map((it, i) => `<tr><td class="m">${i + 1}</td><td>${esc(it.d)}</td><td class="m">${esc(it.q)}${it.u ? ' ' + esc(it.u) : ''}</td><td class="r">${it.p === '' ? '—' : money(parseFloat(it.p) || 0)}</td><td class="r">${money(lineAmt(it))}</td></tr>`).join('');
  const t = total(q);
  const f = (label, v) => `<div><b>${label}</b>${v ? esc(v) : '<span class="ul"></span>'}</div>`;
  return `<div class="doc"><div class="c">${settings.logo ? `<img class="logo" src="${settings.logo}">` : ''}<h1>${esc(settings.name)}</h1><div class="tag">${esc(settings.tagline)}</div><h2 class="t">${esc(q.title || TITLE)}</h2></div>
  <div class="info">${f('Date:', prettyDate(q.date))}${f('Quotation No.:', q.number)}${f('Client:', q.client)}${f('Location:', q.location)}</div>
  <h3>SYSTEM &amp; INSTALLATION DETAILS</h3>
  <table><thead><tr><th style="width:50px" class="m">S/N</th><th>Description</th><th class="m" style="width:100px">Qty</th><th class="r" style="width:120px">Unit Price</th><th class="r" style="width:130px">Amount</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="gt"><span>GRAND TOTAL:</span><span>${money(t)}</span></div>
  <p><b>Amount in Words:</b> ${toWords(t, maj, min)}</p>
  <h3>TERMS &amp; CONDITIONS</h3><div class="terms">${esc(q.terms)}</div>
  <h3>CONTACT</h3><div><b>${esc(settings.name)}</b><br>Phone: ${esc(settings.phone)}<br>Email: ${esc(settings.email)}</div><p><b>${esc(settings.tagline)}.</b></p></div>`;
}

function fitPreview(box) {
  const pv = $('.pv', box), inner = $('.inner', box);
  if (!pv || !inner) return;
  const s = Math.min(1, pv.clientWidth / 794);
  inner.style.transform = `scale(${s})`;
  pv.style.height = inner.offsetHeight * s + 'px';
}
const previewBox = (q) => `<div class="pv"><div class="inner" style="width:794px">${docHTML(q)}</div></div>`;

/* ---------- views ---------- */
function go(v) { ({ home, history: historyView, settings: settingsView })[v](); window.scrollTo(0, 0); }
function home() {
  app.innerHTML = `<div class="card" style="text-align:center;padding:36px 16px">${settings.logo ? `<img src="${settings.logo}" style="max-height:80px"><br>` : ''}<h2 style="font-size:30px;margin-bottom:4px">${esc(settings.name)}</h2><p style="margin:0 0 24px">${esc(settings.tagline)}</p>
  <button class="pri big" data-act="new">CREATE NEW QUOTATION</button><div style="margin-top:14px" class="row" style="justify-content:center"><button data-go="settings">COMPANY SETTINGS</button><button data-go="history">QUOTATION HISTORY</button></div></div>
  <div class="card"><h2>QUOTATION HISTORY</h2>${quotes.length ? quotes.slice(0, 5).map(histRow).join('') + (quotes.length > 5 ? '<button data-go="history">View all ' + quotes.length + '</button>' : '') : '<p>No quotations yet. Click “Create New Quotation” to start.</p>'}</div>`;
}
const histRow = (q) => `<div class="item hcard"><div><b>${esc(q.client || 'No client name')}</b> ${q.number ? '· #' + esc(q.number) : ''}<br><small>${prettyDate(q.date)} · ${money(total(q))}</small></div><div class="row"><button class="sm" data-act="view" data-id="${q.id}">View</button><button class="sm" data-act="edit" data-id="${q.id}">Edit</button><button class="sm" data-act="dup" data-id="${q.id}">Duplicate</button><button class="sm pri" data-act="dl" data-id="${q.id}">Download</button><button class="sm dng" data-act="del" data-id="${q.id}">Delete</button></div></div>`;

function historyView() {
  app.innerHTML = `<div class="card"><h2>QUOTATION HISTORY</h2><input id="search" placeholder="Search by client name or quotation number"><div id="list" style="margin-top:12px"></div></div>`;
  const draw = () => {
    const t = $('#search').value.trim().toLowerCase();
    const l = quotes.filter((q) => !t || q.client.toLowerCase().includes(t) || q.number.toLowerCase().includes(t));
    $('#list').innerHTML = l.length ? l.map(histRow).join('') : '<p>No quotations found.</p>';
  };
  $('#search').oninput = draw; draw();
}

function settingsView() {
  const s = settings;
  app.innerHTML = `<div class="card"><h2>COMPANY SETTINGS</h2><div class="grid2"><label>Company name<input id="s_name" value="${esc(s.name)}"></label><label>Tagline<input id="s_tagline" value="${esc(s.tagline)}"></label><label>Phone number(s)<input id="s_phone" value="${esc(s.phone)}"></label><label>Email<input id="s_email" value="${esc(s.email)}"></label><label>Currency<select id="s_currency">${Object.keys(CUR).map((c) => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label>Logo (optional)<input type="file" id="s_logo" accept="image/*"></label></div>
  <div id="logoBox">${s.logo ? `<img src="${s.logo}" style="max-height:60px"> <button class="sm dng" data-act="rmlogo">Remove logo</button>` : ''}</div>
  <label>Default terms &amp; conditions<textarea id="s_terms" rows="9">${esc(s.terms)}</textarea></label>
  <div class="row"><button class="pri" data-act="savesettings">Save settings</button><button data-act="resetterms">Restore original terms</button></div></div>`;
  $('#s_logo').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, 400 / img.width), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); settings.logo = c.toDataURL('image/png'); $('#logoBox').innerHTML = `<img src="${settings.logo}" style="max-height:60px"> <small>(click Save settings)</small>`; }; img.src = r.result; };
    r.readAsDataURL(f);
  };
}

function formView() {
  app.innerHTML = `<div class="split"><div>
  <div class="card"><h2>General Information</h2><div class="grid2"><label>Date<input type="date" data-f="date" value="${esc(cur.date)}"></label><label>Client name<input data-f="client" value="${esc(cur.client)}"></label><label>Quotation No.<input data-f="number" value="${esc(cur.number)}"></label><label>Location<input data-f="location" value="${esc(cur.location)}"></label></div><label>Quotation title<input data-f="title" value="${esc(cur.title)}"></label></div>
  <div class="card"><h2>Items &amp; Installation Details</h2><div id="items"></div><button data-act="add">+ ADD ITEM</button><p id="totals" style="font-weight:bold;color:#163a5c"></p><p id="err" class="err"></p></div>
  <div class="card"><h2>Terms &amp; Conditions</h2><textarea data-f="terms" rows="8">${esc(cur.terms)}</textarea></div>
  <div class="row"><button class="pri" data-act="download">DOWNLOAD</button><button data-act="savequote">Save quotation</button><button data-go="home">Cancel</button></div></div>
  <div><div class="card"><h2>Live Preview</h2><div id="prev"></div></div></div></div>`;
  drawItems(); refresh();
}
function drawItems() {
  $('#items').innerHTML = cur.items.map((it, i) => `<div class="item" data-i="${i}"><div class="row" style="justify-content:space-between"><b>Item ${i + 1}</b><button class="sm dng" data-act="rm" data-i="${i}">Delete</button></div>
  <label>Description<input data-k="d" value="${esc(it.d)}"></label><div class="grid3"><label>Quantity<input data-k="q" type="number" min="0" step="any" inputmode="decimal" value="${esc(it.q)}"></label><label>Unit (optional)<input data-k="u" placeholder="metres, lot…" value="${esc(it.u)}"></label><label>Unit price<input data-k="p" type="number" min="0" step="any" inputmode="decimal" value="${esc(it.p)}"></label></div><div class="amt">Amount: <span data-amt>${money(lineAmt(it))}</span></div></div>`).join('');
}
function refresh(showErr) {
  const t = total(cur), [maj, min] = CUR[settings.currency] || ['Naira', 'Kobo'];
  $('#totals').innerHTML = `Subtotal: ${money(t)}<br>Grand Total: ${money(t)}<br><small>${toWords(t, maj, min)}</small>`;
  document.querySelectorAll('.item[data-i]').forEach((el) => {
    const it = cur.items[+el.dataset.i]; $('[data-amt]', el).textContent = money(lineAmt(it));
    if (showErr) { const bad = (k) => (k === 'd' ? !it.d.trim() : k === 'q' ? !(parseFloat(it.q) > 0) : !(it.p !== '' && parseFloat(it.p) >= 0)); el.querySelectorAll('[data-k]').forEach((inp) => { if (inp.dataset.k !== 'u') inp.classList.toggle('bad', bad(inp.dataset.k)); }); }
  });
  $('#err').textContent = showErr && !valid(cur) ? 'Please fix the highlighted items: each needs a description, a quantity above 0 and a unit price (0 or more).' : '';
  $('#prev').innerHTML = previewBox(cur); fitPreview($('#prev'));
}

/* ---------- export ---------- */
async function render(q) {
  const { default: html2canvas } = await import('html2canvas');
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;background:#fff';
  host.innerHTML = docHTML(q); document.body.appendChild(host);
  try { if (document.fonts?.ready) await document.fonts.ready; return await html2canvas(host.firstElementChild, { scale: 2.5, backgroundColor: '#ffffff', useCORS: true }); }
  finally { host.remove(); }
}
const fname = (q, ext) => `Quotation_${(q.number || q.client || 'NOOR-TECH').replace(/[^\w-]+/g, '_')}_${q.date}.${ext}`;
async function exportImage(q) {
  const c = await render(q);
  const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = fname(q, 'png'); a.click();
}
async function exportPdf(q) {
  const { jsPDF } = await import('jspdf');
  const c = await render(q), pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, H = 297, M = 12, pxPerMm = c.width / W, sliceH = Math.floor((H - 2 * M) * pxPerMm);
  for (let y = 0, page = 0; y < c.height; y += sliceH, page++) {
    const h = Math.min(sliceH, c.height - y), s = document.createElement('canvas');
    s.width = c.width; s.height = h; const ctx = s.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, s.width, h); ctx.drawImage(c, 0, y, c.width, h, 0, 0, c.width, h);
    if (page) pdf.addPage();
    pdf.addImage(s.toDataURL('image/jpeg', 0.95), 'JPEG', 0, M, W, h / pxPerMm);
  }
  pdf.save(fname(q, 'pdf'));
}
function modal(html) { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div>${html}</div>`; m.onclick = (e) => { if (e.target === m || e.target.dataset.act === 'close') m.remove(); }; document.body.appendChild(m); return m; }
function downloadModal(q) {
  if (!valid(q)) { alert('This quotation has missing or invalid items. Please fix them first.'); return; }
  const m = modal(`<h2>Download quotation</h2><p>Choose a format:</p><div class="row"><button class="pri" data-d="pdf">DOWNLOAD AS PDF</button><button class="pri" data-d="img">DOWNLOAD AS IMAGE (PNG)</button><button data-act="close">Cancel</button></div><p id="dmsg"></p>`);
  m.querySelectorAll('[data-d]').forEach((b) => b.onclick = async () => {
    $('#dmsg', m).textContent = 'Generating…';
    try { await (b.dataset.d === 'pdf' ? exportPdf(q) : exportImage(q)); $('#dmsg', m).textContent = 'Done. Check your downloads.'; } catch (e) { console.error(e); $('#dmsg', m).textContent = 'Failed to generate file: ' + e.message; }
  });
}
function persist() {
  const i = quotes.findIndex((x) => x.id === cur.id), copy = JSON.parse(JSON.stringify(cur));
  if (i >= 0) quotes[i] = copy; else quotes.unshift(copy);
  return save('nt_quotes', quotes);
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
  if (e.target.closest('#brand')) return go('home');
  const b = e.target.closest('[data-act]'); if (!b) return;
  const id = b.dataset.id, q = quotes.find((x) => x.id === id);
  switch (b.dataset.act) {
    case 'new': cur = blank(); formView(); break;
    case 'add': cur.items.push({ d: '', q: '1', u: '', p: '' }); drawItems(); refresh(); break;
    case 'rm': if (cur.items.length === 1) { alert('A quotation needs at least one item.'); break; } cur.items.splice(+b.dataset.i, 1); drawItems(); refresh(); break;
    case 'savequote': refresh(true); if (valid(cur) && persist()) { alert('Quotation saved to history.'); } break;
    case 'download': refresh(true); if (valid(cur)) { if (persist()) downloadModal(cur); } break;
    case 'view': modal(`<div class="row" style="justify-content:space-between"><h2>Preview</h2><button data-act="close">Close</button></div>${previewBox(q)}`); fitPreview($('.modal')); break;
    case 'edit': cur = JSON.parse(JSON.stringify(q)); formView(); break;
    case 'dup': cur = { ...JSON.parse(JSON.stringify(q)), id: uid(), number: '', date: today() }; formView(); break;
    case 'dl': downloadModal(q); break;
    case 'del': if (confirm('Delete this quotation permanently?')) { quotes = quotes.filter((x) => x.id !== id); save('nt_quotes', quotes); document.querySelector('#list') ? historyView() : home(); } break;
    case 'savesettings': Object.assign(settings, { name: $('#s_name').value.trim() || DEFAULT_SETTINGS.name, tagline: $('#s_tagline').value.trim(), phone: $('#s_phone').value.trim(), email: $('#s_email').value.trim(), currency: $('#s_currency').value, terms: $('#s_terms').value }); if (save('nt_settings', settings)) alert('Settings saved. They will apply to new quotations.'); break;
    case 'resetterms': $('#s_terms').value = DEFAULT_TERMS; break;
    case 'rmlogo': settings.logo = ''; $('#logoBox').innerHTML = '<small>Logo removed (click Save settings)</small>'; break;
  }
});
document.addEventListener('input', (e) => {
  if (!cur || !$('#prev')) return;
  const t = e.target, item = t.closest('.item[data-i]');
  if (item && t.dataset.k) cur.items[+item.dataset.i][t.dataset.k] = t.value; else if (t.dataset.f) cur[t.dataset.f] = t.value; else return;
  refresh(!!$('#err').textContent);
});
window.addEventListener('resize', () => { const p = $('#prev'); if (p) fitPreview(p); const m = $('.modal'); if (m) fitPreview(m); });
home();
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(() => {
      // warm the cache so PDF/PNG export also works offline
      setTimeout(() => { import('html2canvas'); import('jspdf'); }, 3000);
    }).catch(() => {});
  });
}
