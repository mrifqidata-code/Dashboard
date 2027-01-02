/* Sparks Music Dashboard — Shared Data Layer & Utilities */
(function(){
'use strict';

const EX_ID = '1rmXuQeO_7JtcUj5NARGYMNSKNQ13Zp_QTmsFStOJR38';
const EX_URL = `https://docs.google.com/spreadsheets/d/${EX_ID}/edit`;
const CENTERS = ['PLU', 'PPN', 'SDJ'];
const CCOLOR = { PLU:'var(--c-plu)', PPN:'var(--c-ppn)', SDJ:'var(--c-sdj)' };
const INSTRUMENTS = ['Piano', 'Drum', 'Vocal', 'Music Exploration', 'Guitar'];

// Roster 15 EC aktif dari tab "02 EC Performance" Exboard Music.
const EC_ROSTER = {
  PLU: [
    'Dellya Melany Hanifah / DMH031',
    'Nur Padila Khaerani / NPK066',
    'Nurainun Monika Refsi Siregar / NMRS026',
    'Lovina Aprilia Ambarita / LAA073',
    'Muhammad Arief Bani Adam / MABA058',
    'Arief Bregas Viratama / ABV009'
  ],
  PPN: [
    'Fakhrul Rozi Alwi / FRA062',
    'Vira Fatya Sadira / VFS063',
    'Midraara Chaerannisa / MC013',
    'Budeli Saronia Hulu / BSH061'
  ],
  SDJ: [
    'Achmat Saputra / AS077',
    'Sofya Mestari Lumbantoruan / SML074',
    'Mirtha Dwi Permatasari / MDP076',
    'Laura Tri Dharma / LTD075',
    'Mochammad Sigit Cahyono / MSC051'
  ]
};

const EC_ENTRIES = [];
const EC_BY_KEY = new Map();
const EC_BY_CODE = new Map();
Object.entries(EC_ROSTER).forEach(([center, list]) => list.forEach((full, order) => {
  const parts = full.split('/').map(s => s.trim());
  const shortName = parts[0] || full;
  const code = (parts[1] || '').toUpperCase();
  const meta = { center, full, shortName, code, order, key: full.toLowerCase() };
  EC_ENTRIES.push(meta);
  EC_BY_KEY.set(meta.key, meta);
  if (code) EC_BY_CODE.set(code, meta);
}));

function matchEC(raw, fallbackCenter){
  const t = T(raw);
  if (!t) return null;
  const low = t.toLowerCase();
  if (EC_BY_KEY.has(low)) return EC_BY_KEY.get(low);
  const parts = t.split('/').map(s => s.trim());
  const code = (parts[1] || '').toUpperCase();
  if (code && EC_BY_CODE.has(code)) return EC_BY_CODE.get(code);
  const byName = EC_ENTRIES.find(e => e.shortName.toLowerCase() === (parts[0] || '').toLowerCase());
  if (byName) return byName;
  // EC baru di luar roster tetap ditampilkan agar data tidak hilang
  const c = CENTERS.includes(fallbackCenter) ? fallbackCenter : 'PLU';
  return { center: c, full: t, shortName: parts[0] || t, code, order: 999, key: low, extra: true };
}

/* ---------- Utilitas dasar ---------- */
const ROOT = new URL('../', document.currentScript.src).href;
const esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T = s => String(s==null ? '' : s).replace(/\s+/g, ' ').trim();
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} };
const pad2 = n => String(n).padStart(2, '0');

const MON3 = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const MON_PJG = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const MON_EN3 = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];

const fmt = (v, d=0) => (v==null || isNaN(v)) ? '—' : Number(v).toLocaleString('id-ID', {maximumFractionDigits:d});
const fmtPct = (v, d=1) => (v==null || isNaN(v)) ? '—' : fmt(v, d) + '%';
function fmtRp(v){
  if (v==null || isNaN(v)) return '—';
  const a = Math.abs(v), sign = v < 0 ? '−' : '';
  if (a >= 1e9) return sign + 'Rp ' + fmt(a/1e9, 2) + ' M';
  if (a >= 1e6) return sign + 'Rp ' + fmt(a/1e6, 1) + ' jt';
  if (a >= 1e3) return sign + 'Rp ' + fmt(a/1e3, 0) + ' rb';
  return sign + 'Rp ' + fmt(a, 0);
}
function fmtTime(ts){
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleDateString('id-ID', {day:'numeric', month:'short'}) + ' ' + d.toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'});
}

function num(s){
  s = String(s==null ? '' : s).trim().replace(/\s|Rp|%/g, '');
  if (!s || s === '-' || s[0] === '#') return 0;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return Number(s.replace(/,/g, ''));
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return Number(s.replace(/\./g, '').replace(',', '.'));
  const n = Number(s.replace(/,/g, ''));
  return isFinite(n) ? n : 0;
}

function toIso(s){
  s = T(s); if (!s) return null;
  let m;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return `${m[1]}-${pad2(m[2])}-${pad2(m[3])}`;
  if ((m = /^(\d{1,2})[\s-]([A-Za-z]{3,})\.?[\s-](\d{4})$/.exec(s))){
    const k = MON_EN3.indexOf(m[2].slice(0,3).toLowerCase());
    return k >= 0 ? `${m[3]}-${pad2(k+1)}-${pad2(m[1])}` : null;
  }
  if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))){
    const a = Number(m[1]), b = Number(m[2]);
    return a > 12 ? `${m[3]}-${pad2(b)}-${pad2(a)}` : `${m[3]}-${pad2(a)}-${pad2(b)}`;
  }
  return null;
}

function isoOf(d){ return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`; }
const TODAY = isoOf(new Date());
const CUR_MONTH = TODAY.slice(0, 7);
function addDays(s, n){ const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); }
function isoWeekOf(s){
  const d = new Date(s + 'T12:00:00');
  const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay()+6)%7));
  const thu = new Date(mon); thu.setDate(mon.getDate()+3);
  const y = thu.getFullYear(), jan4 = new Date(y, 0, 4, 12);
  const w1 = new Date(jan4); w1.setDate(jan4.getDate() - ((jan4.getDay()+6)%7));
  return y + '-W' + pad2(Math.round((mon - w1)/6048e5) + 1);
}
function mondayOf(week){
  const [y, w] = week.split('-W').map(Number), jan4 = new Date(y, 0, 4, 12);
  const mon = new Date(jan4); mon.setDate(jan4.getDate() - ((jan4.getDay()+6)%7) + (w-1)*7);
  return isoOf(mon);
}
function monthLabel(m){ return `${MON_PJG[+m.slice(5)-1]} ${m.slice(0,4)}`; }
function monthShort(m){ return `${MON3[+m.slice(5)-1]} ${m.slice(0,4)}`; }
function dayLabel(s){
  const d = new Date(s + 'T12:00:00');
  return `${['Min','Sen','Sel','Rab','Kam','Jum','Sab'][d.getDay()]}, ${d.getDate()} ${MON3[d.getMonth()]} ${d.getFullYear()}`;
}
function weekRangeShort(wk){
  const mon = mondayOf(wk), sun = addDays(mon, 6);
  const a = new Date(mon+'T12:00:00'), b = new Date(sun+'T12:00:00');
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${MON3[b.getMonth()]}`
    : `${a.getDate()} ${MON3[a.getMonth()]}–${b.getDate()} ${MON3[b.getMonth()]}`;
}

/* ---------- CSV Parser ---------- */
function parseCSV(text){
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++){
    const ch = text[i];
    if (q){
      if (ch === '"'){ if (text[i+1] === '"'){ cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ','){ row.push(cell); cell = ''; }
    else if (ch === '\n'){ row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell !== '' || row.length){ row.push(cell); rows.push(row); }
  return rows;
}

/* ---------- Fetch Sheet (live gviz + local snapshot fallback) ---------- */
async function fetchSheet(sheetName, snapshotFile, tq){
  const params = `tqx=out:csv&sheet=${encodeURIComponent(sheetName)}` + (tq ? `&tq=${encodeURIComponent(tq)}` : '');
  const url = `https://docs.google.com/spreadsheets/d/${EX_ID}/gviz/tq?${params}`;
  try {
    const res = await fetch(url, {cache:'no-store', credentials:'omit'});
    if (res.ok){
      const text = await res.text();
      if (!/^\s*<(!doctype|html)/i.test(text) && text.trim().length > 20){
        return { text, source: 'live' };
      }
    }
  } catch(e){}
  // Fallback ke snapshot lokal bila koneksi/Google Sheets gagal
  const snapRes = await fetch(ROOT + 'data/' + snapshotFile, {cache:'no-store'});
  if (!snapRes.ok) throw new Error('Sheet Exboard Music belum bisa dibaca dan snapshot lokal tidak tersedia.');
  return { text: await snapRes.text(), source: 'snapshot' };
}

/* ---------- Parse Books/Regist Trial & Student Database ---------- */
function extractCenter(s){
  const m = /\b(PLU|PPN|SDJ)\b/i.exec(T(s));
  if (m) return m[1].toUpperCase();
  const m2 = /^(PLU|PPN|SDJ)/i.exec(T(s));
  return m2 ? m2[1].toUpperCase() : '';
}

function parseTrials(text){
  const rows = parseCSV(text);
  const compact = (rows[0] || []).length <= 10;
  // compact (tq 8 kolom): C, D, E, H, T, U, Y, AA -> 0..7
  const ix = compact ? {c:0, d:1, tm:2, inst:3, ec:4, su:5, fee:6, amt:7} : {c:2, d:3, tm:4, inst:7, ec:19, su:20, fee:24, amt:26};
  const out = [];
  for (let i = 1; i < rows.length; i++){
    const r = rows[i];
    if (!r || r.length <= ix.d) continue;
    const d = toIso(r[ix.d]);
    if (!d) continue;
    const center = extractCenter(r[ix.c]);
    if (!center) continue;
    const tm = normTime(r[ix.tm]);
    const inst = T(r[ix.inst]) || 'Lainnya';
    const ecRaw = T(r[ix.ec]);
    const showUp = T(r[ix.su]).toLowerCase() === 'yes';
    const noShow = T(r[ix.su]).toLowerCase() === 'no';
    const feeRaw = T(r[ix.fee]);
    const feeLow = feeRaw.toLowerCase();
    let fee = '';
    if (feeLow === 'dp') fee = 'dp';
    else if (feeLow === 'fp') fee = 'fp';
    else if (feeLow === 'dp+fp') fee = 'dpfp';
    else if (feeLow.startsWith('paid')) fee = 'other';
    out.push({
      d,
      m: d.slice(0, 7),
      w: isoWeekOf(d),
      c: center,
      tm,
      inst,
      ec: ecRaw,
      su: showUp ? 1 : 0,
      ns: noShow ? 1 : 0,
      dp: fee === 'dp' ? 1 : 0,
      fp: fee === 'fp' ? 1 : 0,
      dpfp: fee === 'dpfp' ? 1 : 0,
      other: fee === 'other' ? 1 : 0,
      paid: fee ? 1 : 0,
      full: (fee === 'fp' || fee === 'dpfp') ? 1 : 0,
      amt: num(r[ix.amt])
    });
  }
  return out;
}

function parseStudents(text){
  const rows = parseCSV(text);
  const compact = (rows[0] || []).length <= 10;
  // compact (tq 8 kolom): C, D, K, N, R, S, V, W -> 0..7
  const ix = compact ? {sid:0, st:1, src:2, td:3, dpA:4, dpD:5, fpA:6, fpD:7} : {sid:2, st:3, src:10, td:13, dpA:17, dpD:18, fpA:21, fpD:22};
  const out = [];
  for (let i = 1; i < rows.length; i++){
    const r = rows[i];
    if (!r || r.length <= ix.st) continue;
    const sid = T(r[ix.sid]);
    const center = extractCenter(sid);
    if (!center) continue;
    const status = T(r[ix.st]);
    if (!status) continue;
    const sourceLead = T(r[ix.src]) || '(Kosong)';
    const trialDate = toIso(r[ix.td]);
    const dpAmt = num(r[ix.dpA]);
    const dpDate = toIso(r[ix.dpD]);
    const fpAmt = num(r[ix.fpA]);
    const fpDate = toIso(r[ix.fpD]);
    out.push({
      sid, c: center, status, src: sourceLead,
      trialDate, dpAmt, dpDate, fpAmt, fpDate,
      rev: dpAmt + fpAmt
    });
  }
  return out;
}

/* ---------- Class Utilization Parser (Student Database Schedule 1 & 2) ---------- */
const MUSIC_ROOMS_PRIVATE = ['P1','P2','P3','P4','P5','P6','P7','P8','P9','P10'];
const MUSIC_ROOMS_GROUP = ['G1','G2'];
const MUSIC_ROOMS = MUSIC_ROOMS_PRIVATE.concat(MUSIC_ROOMS_GROUP);
const GROUP_CAP_PER_SLOT = 6;      // kapasitas kursi per slot ruangan Group (G1/G2)
const SLOTS_PER_DAY = 14;          // 14 slot 30-menit operasional/hari (exclude lunch break 12:00-13:00)
const TEACHER_WEEKLY_CAP = 60;     // kapasitas mengajar efektif per guru/minggu (5 hari x 12 slot)

const DAY_MAP = {
  mon:'Senin', monday:'Senin', senin:'Senin',
  tue:'Selasa', tues:'Selasa', tuesday:'Selasa', selasa:'Selasa',
  wed:'Rabu', wednesday:'Rabu', rabu:'Rabu',
  thu:'Kamis', thur:'Kamis', thurs:'Kamis', thursday:'Kamis', kamis:'Kamis',
  fri:'Jumat', friday:'Jumat', jumat:'Jumat',
  sat:'Sabtu', saturday:'Sabtu', sabtu:'Sabtu',
  sun:'Minggu', sunday:'Minggu', minggu:'Minggu'
};
const DAYS_ORDER = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];

function normDay(s){
  const k = T(s).toLowerCase().replace(/[^a-z]/g, '');
  return DAY_MAP[k] || DAY_MAP[k.slice(0,3)] || '';
}
function normTime(s){
  s = T(s); if (!s) return '';
  const m = /(\d{1,2})[:.](\d{2})(?::\d{2})?\s*(am|pm)?/i.exec(s);
  if (!m) return '';
  let h = Number(m[1]), mi = Number(m[2]);
  const ap = (m[3] || '').toLowerCase();
  if (ap === 'pm' && h < 12) h += 12;
  if (ap === 'am' && h === 12) h = 0;
  return `${pad2(h)}:${pad2(mi)}`;
}
function addMins(tm, mins){
  const [h, m] = tm.split(':').map(Number);
  const tot = h * 60 + m + mins;
  return `${pad2(Math.floor(tot / 60) % 24)}:${pad2(tot % 60)}`;
}
function normRoom(s){
  const t = T(s).toUpperCase().replace(/\s+/g, '');
  const m = /^([PG])0?(\d{1,2})$/.exec(t);
  return m ? (m[1] + Number(m[2])) : t;
}
function normFormat(cls, room, inst){
  const c = T(cls).toLowerCase(), i = T(inst).toLowerCase();
  if (/group/.test(c) || /^G\d/.test(room) || /\bme\s*[345]\b/.test(i)) return 'Group';
  return 'Private';
}
function parseScheduleRows(text){
  const rows = parseCSV(text);
  // tq: select C, D, O, AC, AE, AF, AG, AH, AI, AL, AN, AO, AP where C is not null
  const out = [];
  for (let i = 1; i < rows.length; i++){
    const r = rows[i];
    if (!r || r.length < 9) continue;
    const sid = T(r[0]);
    const c = extractCenter(sid);
    if (!c) continue;
    const status = T(r[1]);
    if (!status || /drop|cancel|refund|graduat|non.?aktif|inactive/i.test(status)) continue;
    const prod = T(r[2]);
    const durSlots = /60\s*min/i.test(prod) ? 2 : 1;

    const pushSlot = (instRaw, clsRaw, dayRaw, timeRaw, roomRaw, teacherRaw, seq) => {
      const day = normDay(dayRaw);
      const tm = normTime(timeRaw);
      if (!day && !tm && !T(roomRaw) && !T(teacherRaw)) return;
      const room = normRoom(roomRaw);
      const inst = T(instRaw) || 'Lainnya';
      const format = normFormat(clsRaw, room, inst);
      const teacher = T(teacherRaw) || '(Belum di-assign)';
      const isWeekend = (day === 'Sabtu' || day === 'Minggu');
      for (let s = 0; s < durSlots; s++){
        out.push({
          sid, c, status, inst, format, day: day || '(Kosong)', isWeekend,
          tm: tm ? (s === 0 ? tm : addMins(tm, 30 * s)) : '(Kosong)',
          room: room || '(Kosong)', teacher, seq, isExt: s > 0
        });
      }
    };
    pushSlot(r[3], r[4], r[5], r[6], r[7], r[8], 1);
    if (r.length >= 13 && (T(r[9]) || T(r[11]) || T(r[12]))){
      pushSlot(r[9], r[10], r[11], r[12], '', '', 2);
    }
  }
  return out;
}

const UTIL_CACHE_KEY = 'musicApp.util.v1';
async function loadUtil(force){
  const cached = lsGet(UTIL_CACHE_KEY);
  if (!force && cached && Array.isArray(cached.slots) && (Date.now() - cached.pulledAt < 5 * 60 * 1000)){
    return cached;
  }
  const res = await fetchSheet('Student Database', 'snapshot-students.csv', 'select C, D, O, AC, AE, AF, AG, AH, AI, AL, AN, AO, AP where C is not null');
  const data = {
    slots: parseScheduleRows(res.text),
    source: res.source,
    pulledAt: Date.now()
  };
  lsSet(UTIL_CACHE_KEY, data);
  return data;
}

const CACHE_KEY = 'musicApp.data.v3';
async function loadAll(force){
  const cached = lsGet(CACHE_KEY);
  if (!force && cached && cached.trials && cached.students && (Date.now() - cached.pulledAt < 5 * 60 * 1000)){
    return cached;
  }
  const [trRes, sdRes] = await Promise.all([
    fetchSheet('Books/Regist Trial', 'snapshot-trials.csv', 'select C, D, E, H, T, U, Y, AA where D is not null'),
    fetchSheet('Student Database', 'snapshot-students.csv', 'select C, D, K, N, R, S, V, W where C is not null')
  ]);
  const data = {
    trials: parseTrials(trRes.text),
    students: parseStudents(sdRes.text),
    source: (trRes.source === 'live' && sdRes.source === 'live') ? 'live' : 'snapshot',
    pulledAt: Date.now()
  };
  lsSet(CACHE_KEY, data);
  return data;
}

/* ---------- Navigasi & Komponen UI ---------- */
const ICON_MUSIC = '<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
const ICON_ACQ = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>';
const ICON_UTIL = '<svg viewBox="0 0 24 24"><path d="M3 17h18M5 17V9h4v8M10 17V5h4v12M15 17v-6h4v6"/></svg>';
const ICON_SA = '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M16 11l2 2 3.5-4"/></svg>';

function mountShell(activeId, title, subtitle){
  const routes = {acquisition:'acquisition/', utilisasi:'utilisasi/', sa:'sa/'};
  try { localStorage.setItem('musicApp.last', routes[activeId] || 'acquisition/'); } catch(e){}
  const header = document.querySelector('header.top');
  if (!header) return;
  header.innerHTML = `<div class="wrap top-inner">
    <div class="logo" aria-hidden="true">${ICON_MUSIC}</div>
    <div class="brand">
      <h1>${esc(title)}</h1>
      <p id="sub">${esc(subtitle)}</p>
    </div>
    <nav class="appnav" aria-label="Menu utama">
      <a href="${ROOT}acquisition/"${activeId === 'acquisition' ? ' aria-current="page"' : ''}>${ICON_ACQ}<span>Acquisition</span></a>
      <a href="${ROOT}utilisasi/"${activeId === 'utilisasi' ? ' aria-current="page"' : ''}>${ICON_UTIL}<span>Utilisasi</span></a>
      <a href="${ROOT}sa/"${activeId === 'sa' ? ' aria-current="page"' : ''}>${ICON_SA}<span>EC</span></a>
    </nav>
    <div class="right">
      <span class="sync" id="status">Memuat…</span>
      <button class="btn icon" id="pullBtn" type="button" aria-label="Tarik ulang data">
        <svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/></svg>
      </button>
    </div>
  </div>`;
}

function centerChips(el, cur, onChange){
  const items = ['ALL'].concat(CENTERS);
  el.innerHTML = items.map(c => `<button type="button" class="cchip" data-c="${c}" aria-pressed="${c === cur}">${c === 'ALL' ? 'Semua' : `<span class="cdot" style="background:${CCOLOR[c]}"></span>${c}`}</button>`).join('');
  el.onclick = e => {
    const b = e.target.closest('button[data-c]'); if (!b) return;
    onChange(b.dataset.c);
  };
}

const kpi = (label, val, foot, tone) => `<div class="kpi"><div class="k-label">${esc(label)}</div><div class="k-val ${tone||''}">${val}</div>${foot ? `<div class="k-foot">${foot}</div>` : ''}</div>`;
function bars(items, opts){
  opts = opts || {};
  const max = opts.max || Math.max(1, ...items.map(x => Math.abs(x.value || 0)));
  if (!items.length) return '<p class="note">Belum ada data.</p>';
  return `<div class="bars">${items.map(x => {
    const w = x.value == null ? 0 : Math.max(0, Math.min(100, Math.abs(x.value)/max*100));
    return `<div class="brow"><span class="bl" title="${esc(x.label)}">${esc(x.label)}</span><div class="track"><i class="${x.tone||''}" style="width:${w}%"></i></div><span class="bv">${x.text != null ? x.text : fmt(x.value,0)}${x.sub ? `<small>${x.sub}</small>` : ''}</span></div>`;
  }).join('')}</div>`;
}
function tbl(head, rows){
  return `<div class="table-wrap"><table class="tbl"><thead><tr>${head.map((h, i) => `<th class="${i===0?'l':''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r =>
    `<tr class="${r.cls||''}">${r.cells.map((c, i) => `<td class="${i===0?'l ':''}${(r.tones||[])[i]||''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const cvrTone = v => v == null ? '' : v >= 45 ? 'g' : v < 40 ? 'r' : 'y';
const bandOf = v => v == null ? null : v >= 45 ? 'P1' : v >= 40 ? 'P2' : 'P3';
const bandPill = v => { const b = bandOf(v); return b ? `<span class="bd ${b.toLowerCase()}">${b}</span>` : '<span class="muted">–</span>'; };

window.DM = {
  EX_ID, EX_URL, CENTERS, CCOLOR, INSTRUMENTS, EC_ROSTER, EC_ENTRIES, matchEC,
  MUSIC_ROOMS_PRIVATE, MUSIC_ROOMS_GROUP, MUSIC_ROOMS, GROUP_CAP_PER_SLOT, SLOTS_PER_DAY, TEACHER_WEEKLY_CAP, DAYS_ORDER,
  ROOT, esc, T, lsGet, lsSet, fmt, fmtPct, fmtRp, fmtTime, num,
  TODAY, CUR_MONTH, addDays, isoWeekOf, mondayOf, monthLabel, monthShort, dayLabel, weekRangeShort,
  loadAll, loadUtil, mountShell, centerChips, kpi, bars, tbl, cvrTone, bandOf, bandPill
};
})();
