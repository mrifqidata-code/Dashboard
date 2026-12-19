/* Kerangka bersama Dashboard: menu kategori & sub-menu, filter center yang diingat di semua halaman,
   dan utilitas baca Sheet feed. Dimuat sebelum skrip halaman; halaman memakai window.DA. */
(function(){
'use strict';
const ROOT = new URL('../', document.currentScript.src).href;
/* ---------- Area saya: daftar center yang dipakai di semua halaman ----------
   Bawaan = area yang dipakai saat ini, termasuk MKS (center baru). TMP & HIB ada di feed
   dan roster, tetapi baru ikut tampil bila dicentang di pemilih Area (Area 8). */
const AREA_KEY = 'dashboardApp.areas';
const AREA_AUTO_KEY = 'dashboardApp.areas.auto';         // penanda migrasi area tersimpan
const AREA_DEFAULT = ['KLM','KWC','PML','BTU','PDP','PLT','MKS'];
const AREA_EXTRA = ['TMP','HIB'];
const AREA_KNOWN = AREA_DEFAULT.concat(AREA_EXTRA);
const cleanCode = s => String(s == null ? '' : s).toUpperCase().trim();
const areas = {
  get(){
    const a = lsGet(AREA_KEY);
    if (!Array.isArray(a)) return AREA_DEFAULT.slice();
    const seen = new Set(), out = [];
    a.forEach(x => { const c = cleanCode(x); if (/^[A-Z]{2,5}$/.test(c) && !seen.has(c)){ seen.add(c); out.push(c); } });
    // Area yang sudah tersimpan di perangkat lama belum mengenal MKS: tambahkan sekali saja.
    // Kalau nanti MKS tidak dicentang lalu disimpan, pilihan itu dihormati (tidak dipaksa lagi).
    if (lsGet(AREA_AUTO_KEY) !== true){
      if (!seen.has('MKS')){ seen.add('MKS'); out.push('MKS'); }
      lsSet(AREA_AUTO_KEY, true);
      if (out.length) lsSet(AREA_KEY, out);
    }
    return out.length ? out : AREA_DEFAULT.slice();
  },
  set(list){
    const seen = new Set(), out = [];
    (list || []).forEach(x => { const c = cleanCode(x); if (/^[A-Z]{2,5}$/.test(c) && !seen.has(c)){ seen.add(c); out.push(c); } });
    lsSet(AREA_KEY, out.length ? out : AREA_DEFAULT.slice());
    lsSet(AREA_AUTO_KEY, true);
  },
  known(){ return AREA_KNOWN.slice(); },
  isDefault(){ const a = areas.get(); return a.length === AREA_DEFAULT.length && AREA_DEFAULT.every(c => a.includes(c)); }
};
const centers = () => areas.get();
const CENTERS = areas.get();
/* ---------- Roster SA per center (dipakai halaman Student Advisor) ----------
   Satu sumber nama & center; halaman Weekly dan SUNP memakai daftar ini. */
const SA_ROSTER = {
  KLM: ['Siska','Intan','Abdul','Cindy'],
  KWC: ['Dhika','Kany','Reza','Omah','Keshya','Yoga'],
  PML: ['Ratna','Laras','Annisfiah','Diana'],
  BTU: ['Fertika','Putri','Shafa','Ayu'],
  // HIB & TMP aktif bila dicentang di pemilih Area (Area 8).
  HIB: ['Agung','Mayda','Vina','Gema','Rubi'],
  TMP: ['Ety','Fany','Sari','Algi'],
  // MKS = center baru (mulai 12 Des 2026); Ety ikut MKS dan masih tercatat di TMP untuk data lama.
  MKS: ['Ainil','Indiva','Ety']
};
// Indeks roster: satu nama bisa tercatat di lebih dari satu center (mis. Ety di TMP & MKS).
// Baris Register Trial dicocokkan ke center-nya; bila center baris bukan center roster, pakai entri pertama.
const SA_ENTRIES = [], SA_INDEX = new Map();
Object.entries(SA_ROSTER).forEach(([c, list]) => list.forEach((n, i) => {
  const k = n.toLowerCase();
  const meta = {name:n, center:c, order:i, key:c.toLowerCase() + '|' + k};
  SA_ENTRIES.push(meta);
  if (!SA_INDEX.has(k)) SA_INDEX.set(k, []);
  SA_INDEX.get(k).push(meta);
}));
function saRosterFor(name, center){
  const a = SA_INDEX.get(String(name||'').trim().toLowerCase());
  if (!a || !a.length) return null;
  if (a.length === 1) return a[0];
  const c = String(center||'').trim().toUpperCase();
  return a.find(m => m.center === c) || a[0];
}
const ICON = {
  center: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  sa: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M16 11l2 2 3.5-4"/></svg>',
  kelas: '<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/><path d="M8 4v16M16 4v16"/></svg>'
};
// Kategori (menu bawah) dan sub-menu (menu atas). Sub-menu tanpa href = belum tersedia.
// tabs = sub-tab di dalam satu sub-menu (baris tab di atas halaman); tab pertama = halaman sub-menu itu sendiri.
const NAV = [
  {id:'center', label:'Center', subs:[
    {id:'center', label:'Rekap Acquisition', href:'center/'},
    {id:'center-trial', label:'Class Trial', href:'center/trial/'},
    {id:'center-sunp', label:'SUNP', href:'center/sunp/'},
    {id:'center-source-lead', label:'Source Lead', href:'center/source-lead/'},
    {id:'center-retention', label:'Retention', href:'center/retention/'},
    {id:'center-cash', label:'Cash & Piutang', href:'center/cash/', tabs:[
      {id:'center-cash', label:'Ringkasan', href:'center/cash/'},
      {id:'center-cash-cb', label:'Cash Bertahap', href:'center/cash/bertahap/'}]}]},
  {id:'sa', label:'Student Advisor', short:'SA', subs:[
    {id:'sa', label:'Acquisition', href:'sa/'},
    {id:'sa-weekly', label:'Weekly', href:'sa/weekly/'},
    {id:'sa-sunp', label:'SUNP', href:'sa/sunp/'},
    {id:'sa-retention', label:'Retention', href:'sa/retention/'},
    {id:'sa-pip', label:'PIP', href:'sa/pip/'}]},
  {id:'kelas', label:'Kelas', subs:[
    {id:'kelas', label:'Slot Map', href:'kelas/'},
    {id:'kelas-utilisasi', label:'Utilisasi', href:'kelas/utilisasi/'},
    {id:'kelas-coach', label:'Coach', href:'kelas/coach/'},
    {id:'kelas-student', label:'Student', href:'kelas/student/'}]}
];

/* ---------- Utilitas ---------- */
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function lsGet(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
function lsSet(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
function fmtTime(ts){
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleDateString('id-ID',{day:'numeric',month:'short'}) + ' ' + d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
}
function parseCSV(text){
  const rows = []; let row = [], cell = '', q = false;
  for (let i=0; i<text.length; i++){
    const ch = text[i];
    if (q){
      if (ch==='"'){ if (text[i+1]==='"'){ cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch==='"') q = true;
    else if (ch===','){ row.push(cell); cell = ''; }
    else if (ch==='\n'){ row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch!=='\r') cell += ch;
  }
  if (cell!=='' || row.length){ row.push(cell); rows.push(row); }
  return rows;
}
// Angka dari CSV Sheets: "34.9", "34,9", "328553000", "328,553,000", "328.553.000", "-" (kosong)
function sheetNum(s){
  s = String(s==null?'':s).trim().replace(/\s|Rp|%/g,'');
  if (s==='' || s==='-' || s[0]==='#') return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if (/^-?\d+,\d{1,2}$/.test(s)) return Number(s.replace(',', '.'));
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return Number(s.replace(/,/g,''));
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return Number(s.replace(/\./g,'').replace(',', '.'));
  const n = Number(s); return isFinite(n) ? n : null;
}
// Sheet yang dibagikan "siapa saja yang punya link" bisa dibaca langsung dari browser.
// export?format=csv membaca nilai apa adanya; gviz cadangan bila export diblokir.
async function fetchPublicCsv(id, sheet){
  const sheetParam = sheet ? '&sheet=' + encodeURIComponent(sheet) : '';
  const urls = sheet
    ? [
        `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv${sheetParam}`,
        `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`
      ]
    : [
        `https://docs.google.com/spreadsheets/d/${id}/export?format=csv`,
        `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv`
      ];
  let lastErr = null;
  for (const u of urls){
    try {
      const r = await fetch(u, {cache:'no-store', credentials:'omit'});
      if (!r.ok){ lastErr = {code:'http', status:r.status}; continue; }
      const t = await r.text();
      if (/^\s*<(!doctype|html)/i.test(t)){ lastErr = {code:'private'}; continue; }   // halaman login Google
      return t;
    } catch(e){ lastErr = {code: navigator.onLine === false ? 'offline' : 'blocked', message: e && e.message}; }
  }
  throw lastErr || {code:'blocked'};
}

/* ---------- New Class Trial: sumber data tab SA (Acquisition, Weekly, SUNP) ----------
   Satu baris per peserta; baris identik persis (ekspor ganda) dihitung sekali.
   SA diambil dari kolom J (* SA). Sejak 18 Des 2026 baris baru bergeser 1 kolom mulai F
   (F kosong, G = Phone No): J berisi umur, SA pindah ke K, Show up ke O, jenis fee ke P
   atau Paid Amount Q, Reasons ke V, Parent Engagement ke AA. Deteksi per baris supaya
   baris lama tetap terbaca. */
const NCT_ID = '1CLm1NYROYjPEGisRGw-A2ZMEk7OP6d3pDJywxTBJDXA';
const NCT_SHEET = 'New Class Trial';
const NCT_PHONE_RE = /^[\d\s+.,()-]{8,}$/;
const NCT_AGE_RE = /(tahun|thn|bulan|bln|\bth\b|\bmo\b|\byo\b)/i;
const NCT_MON3 = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const nctT = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const nctPad = n => String(n).padStart(2, '0');
function nctIso(s){
  s = nctT(s); let m;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return m[1] + '-' + nctPad(m[2]) + '-' + nctPad(m[3]);
  if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) return m[3] + '-' + nctPad(m[1]) + '-' + nctPad(m[2]);
  if ((m = /^(\d{1,2})[\s-]([A-Za-z]{3,})\.?[\s-](\d{4})$/.exec(s))){
    const k = NCT_MON3.indexOf(m[2].slice(0, 3).toLowerCase());
    return k >= 0 ? m[3] + '-' + nctPad(k + 1) + '-' + nctPad(m[1]) : null;
  }
  return null;
}
function nctAgeName(v){
  const s = nctT(v).toLowerCase();
  if (!s) return 'Lainnya';
  if (/^6\s*-\s*1[78]\s*mo/.test(s) || s === 'baby') return 'Baby';
  if (/^18\s*-\s*36\s*mo/.test(s) || s === 'tiny') return 'Tiny';
  if (/^3\s*-\s*5\s*yo/.test(s) || s === 'little') return 'Little';
  if (/^5\s*-\s*8/.test(s) || s === 'kids' || s === 'kid') return 'Kids';
  if (/^9\s*-\s*12\s*yo/.test(s) || s === 'star') return 'Star';
  return 'Lainnya';
}
// Age group baris bergeser tidak ada di kolom Age Group (berisi 'Trial'): ambil dari Class,
// atau dari Kids Age bila Class tidak standar (mis. Adaptive). Sama dengan halaman Class Trial.
function nctAgeFromClass(cls, kidsAge){
  const byClass = {baby:'Baby', tiny:'Tiny', little:'Little', kid:'Kids', kids:'Kids', star:'Star'};
  const m = byClass[nctT(cls).toLowerCase()];
  if (m) return m;
  const x = /(\d+(?:[.,]\d+)?)\s*(tahun|thn|th|bulan|bln|mo|yo|y)\b/i.exec(nctT(kidsAge));
  if (!x) return 'Lainnya';
  const n = Number(x[1].replace(',', '.'));
  const mo = /^(tahun|thn|th|yo|y)/i.test(x[2]) ? n * 12 : n;
  return mo < 18 ? 'Baby' : mo <= 36 ? 'Tiny' : mo < 60 ? 'Little' : mo < 108 ? 'Kids' : mo < 156 ? 'Star' : 'Lainnya';
}
function nctFee(v){
  const s = nctT(v).toLowerCase();
  if (!s) return '';
  if (/^regis(t)? fee only$/.test(s)) return 'dp';
  if (/^(regis \+ )?member fee$/.test(s) || /^regis(t)? fee \+ member( fee)?$/.test(s)) return 'rf';
  return '';
}
async function nctRows(from, to){
  const tq = `select * where B >= date '${from}' and B <= date '${to}'`;
  const url = `https://docs.google.com/spreadsheets/d/${NCT_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(NCT_SHEET)}&tq=${encodeURIComponent(tq)}`;
  const res = await fetch(url, {cache:'no-store', credentials:'omit'});
  if (!res.ok) throw Object.assign(new Error('HTTP ' + res.status), {code:'gviz'});
  const rows = parseCSV(await res.text());
  if (/^#REF/i.test(nctT((rows[0] || [])[0]))) throw Object.assign(new Error('#REF'), {code:'ref'});
  const head = (rows[0] || []).map(h => nctT(h).toLowerCase());
  const col = (...names) => { for (const n of names){ const j = head.indexOf(n); if (j >= 0) return j; } return -1; };
  const ix = {c:col('center'), d:col('date','tanggal'), cl:col('class'), a:col('age group'), ph:col('phone no'), pa:col('parents name'), ka:col('kids age'), sa:col('* sa'), su:col('* show up'), fee:col('* type of paid fee'), amt:col('paid amount'), rsn:col('* reasons not dp'), eng:col('parent engagement during pitching')};
  if (ix.c < 0 || ix.d < 0 || ix.sa < 0) throw Object.assign(new Error('format'), {code:'format'});
  const out = [], seen = new Set();
  for (const r of rows.slice(1)){
    const cells = r.map(nctT);
    if (!cells.some(Boolean)) continue;
    const k = cells.join('\u0001');
    if (seen.has(k)) continue;   // ekspor ganda di sheet: baris identik cukup dihitung sekali
    seen.add(k);
    const d = nctIso(cells[ix.d]);
    if (!d || d < from || d > to) continue;
    const c = cells[ix.c].toUpperCase();
    const sh = !cells[ix.ph] && (NCT_PHONE_RE.test(cells[ix.pa] || '') || (NCT_AGE_RE.test(cells[ix.sa] || '') && !NCT_AGE_RE.test(cells[ix.ka] || '')));
    const at = j => j < 0 ? '' : (cells[(sh && ix.ph >= 0 && j >= ix.ph) ? j + 1 : j] || '');
    let fee = nctFee(at(ix.fee));
    if (!fee && sh && ix.amt >= 0){   // baris bergeser: Paid Amount di Q (< Rp1,5 jt = DP, >= Rp1,5 jt = Full)
      const a = sheetNum(at(ix.amt));
      if (a != null && a > 0) fee = a < 1500000 ? 'dp' : 'rf';
    }
    const su = at(ix.su).toUpperCase();
    out.push({
      c, d, sa:at(ix.sa), su:su === 'TRUE', ns:su === 'FALSE', fee,
      age: sh ? nctAgeFromClass(cells[ix.cl], at(ix.ka)) : nctAgeName(cells[ix.a]),
      rsn:at(ix.rsn), eng:at(ix.eng)
    });
  }
  return out;
}

/* ---------- SA di luar roster resmi ----------
   Tab SA mengikuti kolom J (* SA): nama SA yang tidak ada di roster tetap dihitung,
   di center mana pun barisnya berada. Satu nama = satu SA (lintas center; center untuk
   pengelompokan = center dengan baris terbanyak). Placeholder seperti "Other"/"Reschedule"
   bukan nama SA dan dilewati. */
const SA_JUNK = new Set(['sa','other','others','confirmed','reschedule','rescheduled','cancel','cancelled','trial','admin','none','n/a','-','ec crosspoll','crosspoll']);
function saDynName(v){
  const s = nctT(v);
  return s && !SA_JUNK.has(s.toLowerCase()) ? s : '';
}
function saDynamic(rows){
  const by = new Map();
  for (const r of rows){
    const nm = saDynName(r.sa); if (!nm) continue;
    const low = nm.toLowerCase();
    if (SA_INDEX.has(low)) continue;      // sudah tercantum di roster resmi
    let e = by.get(low);
    if (!e){ e = {names:new Map(), centers:new Map()}; by.set(low, e); }
    e.names.set(nm, (e.names.get(nm) || 0) + 1);
    const c = nctT(r.c).toUpperCase() || 'LAINNYA';
    e.centers.set(c, (e.centers.get(c) || 0) + 1);
  }
  const pick = m => [...m.entries()].sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]))[0][0];
  const out = [];
  by.forEach((e, low) => {
    out.push({name:pick(e.names), center:pick(e.centers), key:'dyn|' + low, order:0, dyn:true});
  });
  out.sort((a, b) => a.name.localeCompare(b.name));
  out.forEach((e, i) => { e.order = 1000 + i; });
  return out;
}

/* ---------- Data murid (privat) ---------- */
// Nama murid tidak lewat feed publik: halaman bertanya ke web app Apps Script di Exboard (docs/student/Code.gs),
// yang hanya membalas bila PIN benar. Dikirim tanpa akun Google (credentials: omit), jadi tidak terpengaruh
// banyaknya akun Google yang login di HP. Dipakai Kelas → Student dan Cash & Piutang → Cash Bertahap; PIN sama.
const STUDENT_API = 'https://script.google.com/macros/s/AKfycbzHc-PlOTKY5QIqG78-P9EgC9dVjeC2qNW-gdSApZy9XK0mV-I9FTgnMv8pv0LdgUUjGQ/exec';
const PIN_KEY = 'dashboardApp.studentPin';
async function privateApi(action, pin, body){
  let res;
  try { res = await fetch(STUDENT_API, {method: 'POST', credentials: 'omit', redirect: 'follow', body: JSON.stringify({action, pin, ...body})}); }
  catch (e) { throw new Error(navigator.onLine ? 'Tidak bisa menghubungi Apps Script.' : 'HP sedang offline.'); }
  let j; try { j = await res.json(); } catch (e) { throw new Error('Balasan Apps Script tidak terbaca. Pastikan deployment versi terbaru dengan akses "Anyone".'); }
  if (!j.ok) throw new Error(j.error || 'Gagal');
  return j.data;
}
const isPinErr = e => /PIN_SALAH/.test(String(e && e.message));

/* ---------- Filter center (dipakai bersama semua halaman) ---------- */
const CENTER_KEY = 'dashboardApp.center';
const center = {
  get(){ const c = lsGet(CENTER_KEY); return c && (c==='ALL' || /^[A-Z]{2,5}$/.test(c)) ? c : 'ALL'; },
  set(c){ lsSet(CENTER_KEY, c); }
};
// Baris tombol Semua / KLM / KWC / …; onChange dipanggil dengan kode center atau 'ALL'
function centerChips(el, list, onChange, opts){
  opts = opts || {};
  const cur = center.get(), items = (opts.all===false ? [] : ['ALL']).concat(list || centers());
  const sel = items.includes(cur) ? cur : items[0];
  el.classList.add('cchips'); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Pilih center');
  el.innerHTML = items.map(c => `<button type="button" class="cchip" data-c="${esc(c)}" aria-pressed="${c===sel}">${c==='ALL' ? 'Semua' : esc(c)}</button>`).join('');
  if (!el._daBound){
    el._daBound = true;
    el.addEventListener('click', e => {
      const b = e.target.closest('button[data-c]'); if (!b) return;
      center.set(b.dataset.c);
      el.querySelectorAll('button[data-c]').forEach(x => x.setAttribute('aria-pressed', String(x===b)));
      el._daChange && el._daChange(b.dataset.c);
    });
  }
  el._daChange = onChange;
  return sel;
}

/* ---------- Font (uji coba) ---------- */
// Pilihan font diingat di perangkat ini. Default Poppins; Plus Jakarta Sans dimuat hanya bila dipilih.
const FONT_KEY = 'dashboardApp.font';
const FONTS = {
  poppins: {label:'Poppins'},
  jakarta: {label:'Plus Jakarta Sans', family:'"Plus Jakarta Sans"', css:'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap'}
};
const font = {
  get(){ const f = lsGet(FONT_KEY); return FONTS[f] ? f : 'poppins'; },
  apply(k){
    const f = FONTS[k] || FONTS.poppins;
    if (f.css && !document.getElementById('da-font-css')){
      const l = document.createElement('link'); l.id = 'da-font-css'; l.rel = 'stylesheet'; l.href = f.css; document.head.appendChild(l);
    }
    let st = document.getElementById('da-font');
    if (!f.family){ if (st) st.remove(); return; }
    if (!st){ st = document.createElement('style'); st.id = 'da-font'; document.head.appendChild(st); }
    st.textContent = `body{font-family:${f.family},system-ui,-apple-system,"Segoe UI",Roboto,sans-serif !important}`;
  },
  set(k){ lsSet(FONT_KEY, k); font.apply(k); }
};
font.apply(font.get());

/* ---------- Pemilih Area (area saya) ---------- */
// Subjudul header yang isinya daftar center (mis. "KLM · KWC · PML · ...") ikut daftar area aktif.
function syncBrandCenters(){
  const p = document.querySelector('.top-inner .brand p');
  if (!p) return;
  const t = p.textContent.trim();
  if (/^(?:[A-Z]{2,5}\s*[·•|]\s*)+[A-Z]{2,5}$/.test(t)) p.textContent = centers().join(' · ');
}
function mountAreaPicker(){
  const top = document.querySelector('.top-inner');
  if (!top || document.getElementById('daAreaBtn')) return;
  const host = top.querySelector('.right') || top.querySelector('.sync') || top;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'daAreaBtn'; btn.className = 'areabtn';
  btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  const paint = () => {
    const list = centers();
    btn.title = 'Area saya: ' + list.join(', ');
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h9"/><circle cx="18.5" cy="18" r="2.5"/></svg><span>Area <b>${list.length}</b></span>`;
  };
  paint();
  host.appendChild(btn);
  let panel = null;
  const onKey = e => { if (e.key === 'Escape') close(); };
  const onDoc = e => { if (panel && !panel.contains(e.target) && !btn.contains(e.target)) close(); };
  function close(){
    if (panel){ panel.remove(); panel = null; }
    btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('pointerdown', onDoc, true);
  }
  function open(){
    close();
    const cur = centers();
    panel = document.createElement('div');
    panel.className = 'areapanel'; panel.id = 'daAreaPanel';
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Pilih area');
    panel.innerHTML = `<div class="ap-head"><b>Area saya</b><small>Centang area yang dipakai di Center, Student Advisor, dan Kelas.</small></div>
      <div class="ap-list">${areas.known().map(c => `<label><input type="checkbox" value="${esc(c)}"${cur.includes(c) ? ' checked' : ''}><span>${esc(c)}</span>${AREA_DEFAULT.includes(c) ? '' : '<em>di luar area</em>'}</label>`).join('')}</div>
      <div class="ap-foot"><button type="button" class="ap-reset">Bawaan</button><button type="button" class="ap-save">Terapkan</button></div>`;
    document.body.appendChild(panel);
    const r = btn.getBoundingClientRect();
    panel.style.top = Math.round(r.bottom + 8) + 'px';
    panel.style.right = Math.max(12, Math.round(innerWidth - r.right)) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    panel.querySelector('.ap-save').addEventListener('click', () => {
      const sel = Array.from(panel.querySelectorAll('input:checked')).map(x => x.value);
      if (!sel.length){ panel.querySelector('.ap-list').classList.add('shake'); return; }
      areas.set(sel); close(); location.reload();
    });
    panel.querySelector('.ap-reset').addEventListener('click', () => { areas.set(AREA_DEFAULT); close(); location.reload(); });
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDoc, true);
  }
  btn.addEventListener('click', () => { panel ? close() : open(); });
}

/* ---------- Navigasi ---------- */
function mountNav(pageId){
  const owns = s => s.id===pageId || (s.tabs || []).some(t => t.id===pageId);
  const cat = NAV.find(c => c.subs.some(owns)) || NAV[0];
  const cur = cat.subs.find(owns);
  const top = document.querySelector('.top-inner');
  mountAreaPicker();
  syncBrandCenters();
  if (top){
    const nav = document.createElement('nav');
    nav.className = 'appnav'; nav.setAttribute('aria-label', 'Kategori');
    nav.innerHTML = NAV.map(c => `<a href="${ROOT + c.subs[0].href}"${c===cat ? ' aria-current="page"' : ''}>${ICON[c.id]}<span>${esc(c.short && innerWidth < 900 ? c.short : c.label)}</span></a>`).join('');
    top.appendChild(nav);
    document.body.classList.add('has-appnav');
  }
  const header = document.querySelector('header.top');
  if (header && cat.subs.length > 1){
    const sub = document.createElement('nav');
    sub.className = 'subnav'; sub.setAttribute('aria-label', cat.label);
    sub.innerHTML = `<div class="wrap">${cat.subs.map(s => s.href
      ? `<a href="${/^https?:/.test(s.href) ? s.href : ROOT + s.href}"${s===cur ? ' aria-current="page"' : ''}>${esc(s.label)}</a>`
      : `<span class="soon" title="Segera hadir">${esc(s.label)} <small>segera</small></span>`).join('')}<button type="button" class="fontbtn" title="Ganti font (uji coba)"></button></div>`;
    header.insertAdjacentElement('afterend', sub);
    const fb = sub.querySelector('.fontbtn');
    const label = () => { fb.innerHTML = `<b>Aa</b> ${esc(FONTS[font.get()].label)}`; };
    fb.addEventListener('click', () => { font.set(font.get()==='jakarta' ? 'poppins' : 'jakarta'); label(); });
    label();
  }
  const main = document.querySelector('main');
  if (cur && cur.tabs && main){
    const tabs = document.createElement('nav');
    tabs.className = 'tabnav'; tabs.setAttribute('aria-label', cur.label);
    tabs.innerHTML = cur.tabs.map(t => `<a href="${ROOT + t.href}"${t.id===pageId ? ' aria-current="page"' : ''}>${esc(t.label)}</a>`).join('');
    main.insertAdjacentElement('afterbegin', tabs);
  }
  const me = cur && cur.tabs ? cur.tabs.find(t => t.id===pageId) : cur;
  if (me && me.href) { try { localStorage.setItem('dashboardApp.last', me.href); } catch(e){} }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => {});
}

/* ---------- Navigasi halaman Center Manager ----------
   Salinan halaman Student Advisor untuk Center Manager: tanpa menu internal dan tanpa
   pemilih Area. Datanya tetap dari feed/Exboard pusat yang sama. */
function mountCM(pageId){
  const TABS = [
    {id:'acq',    label:'Acquisition', href:'cm/acq/'},
    {id:'weekly', label:'Weekly',      href:'cm/weekly/'},
    {id:'sunp',   label:'SUNP',        href:'cm/sunp/'}
  ];
  const embed = /(?:^|[?&])embed=1(?:&|$)/.test(location.search);
  const top = document.querySelector('.top-inner');
  const header = document.querySelector('header.top');
  if (!embed && top && !document.getElementById('cmBadge')){
    const b = document.createElement('span');
    b.id = 'cmBadge'; b.className = 'cmbadge'; b.textContent = 'Center Manager';
    const right = top.querySelector('.right');
    if (right) top.insertBefore(b, right); else top.appendChild(b);
  }
  if (!embed && header){
    const nav = document.createElement('nav');
    nav.className = 'subnav';
    nav.setAttribute('aria-label', 'Student Advisor');
    nav.innerHTML = `<div class="wrap">${TABS.map(t =>
      `<a href="${ROOT + t.href}"${t.id === pageId ? ' aria-current="page"' : ''}>${t.label}</a>`).join('')}</div>`;
    header.insertAdjacentElement('afterend', nav);
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => {});
}

window.DA = {ROOT, CENTERS, centers, areas, AREA_DEFAULT, AREA_KNOWN, SA_ROSTER, SA_ENTRIES, saRosterFor, saDynamic, NAV, esc, lsGet, lsSet, fmtTime, parseCSV, sheetNum, fetchPublicCsv, nctRows, center, centerChips, mountNav, mountCM, mountAreaPicker, font,
  PIN_KEY, privateApi, isPinErr};
})();
