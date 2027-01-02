/* Sparks Swim Dashboard (v2) — Shared Live Data Layer (Exboard Swim 2027 + Archive 2026) */
(function(){
'use strict';

const EX_ID = '1ZAzT3l95nfLrs6Q2vF5n8WbpQC9ha35YX1Px__-B38c';          // Exboard Swim 2027 (Active)
const EX_ARCHIVE_ID = '1CLm1NYROYjPEGisRGw-A2ZMEk7OP6d3pDJywxTBJDXA';  // Exboard Swim 2026 (Archive / Dec 2026 lookback)
const CM_DASHBOARD_ID = '1Rsg8yHU5Mi68HjQya-x6n1SpESIaEurB0sYQqbsjBTA';
const EX_URL = `https://docs.google.com/spreadsheets/d/${EX_ID}/edit`;

const MIN_DATE = '2026-12-01';
const DEFAULT_MONTH = '2027-01';
const MONTHS_WINDOW = [
  '2026-12',
  '2027-01','2027-02','2027-03','2027-04','2027-05','2027-06',
  '2027-07','2027-08','2027-09','2027-10','2027-11','2027-12'
];

// 12 center aktif di Exboard Swim 2027
const CENTERS = ['KLM', 'KWC', 'PML', 'TMP', 'BTU', 'HIB', 'PLT', 'PDP', 'SDJ', 'MKS', 'QBG', 'BDS'];
const CCOLOR = {
  KLM:'var(--s1)', KWC:'var(--s2)', PML:'var(--s3)', TMP:'var(--s7)',
  BTU:'var(--s4)', HIB:'var(--s8)', PLT:'var(--s6)', PDP:'var(--s5)',
  SDJ:'var(--s10)', MKS:'var(--s9)', QBG:'var(--s11)', BDS:'var(--s12)'
};
const AGES = ['Baby', 'Tiny', 'Little', 'Kids', 'Star', 'Adaptive', 'Lainnya'];

const T = s => String(s==null ? '' : s).replace(/\s+/g, ' ').trim();

// Alias SA resmi 2027:
// Gabungkan: Siska+Chika, Fany+Fani, Reza+Rezy, Keshya+Keysha, Annisfiah+Annisfiyah, Rubi+Ruby.
// JANGAN gabungkan: Dhika != Dhita, Fertika != Tika, Riska != Rizky.
const SA_ALIAS = {
  chika: 'siska',
  fani: 'fany',
  rezy: 'reza',
  keysha: 'keshya',
  annisfiyah: 'annisfiah',
  ruby: 'rubi'
};
function normSaName(raw){
  const k = T(raw).toLowerCase();
  return SA_ALIAS[k] || k;
}

// Roster SA per center (Siska+Chika digabung ke Siska; Dhika != Dhita, Fertika != Tika, Riska != Rizky)
const SA_ROSTER = {
  KLM: ['Siska','Intan','Abdul','Cindy'],
  KWC: ['Dhika','Kany','Reza','Omah','Keshya','Yoga'],
  PML: ['Ratna','Laras','Annisfiah','Diana'],
  TMP: ['Ety','Fany','Sari','Algi'],
  BTU: ['Fertika','Putri','Shafa','Ayu'],
  HIB: ['Agung','Mayda','Vina','Gema','Rubi'],
  PLT: ['Aldi','Enny','Riska'],
  PDP: ['Dhita','Omah'],
  MKS: ['Ainil','Indiva','Ety']
};

const SA_ENTRIES = [];
const SA_INDEX = new Map();
Object.entries(SA_ROSTER).forEach(([center, list]) => list.forEach((name, order) => {
  const k = normSaName(name);
  const meta = { center, name, order, key: center.toLowerCase() + '|' + k };
  SA_ENTRIES.push(meta);
  if (!SA_INDEX.has(k)) SA_INDEX.set(k, []);
  SA_INDEX.get(k).push(meta);
}));

function matchSA(name, center){
  const k = normSaName(name);
  if (!k) return null;
  const list = SA_INDEX.get(k);
  if (!list || !list.length) return null;
  if (list.length === 1) return list[0];
  const c = T(center).toUpperCase();
  return list.find(m => m.center === c) || list[0];
}

/* ---------- Utilitas dasar ---------- */
const ROOT = new URL('../', document.currentScript.src).href;
const esc = s => String(s==null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
const CUR_MONTH = TODAY >= '2027-01-01' ? TODAY.slice(0, 7) : DEFAULT_MONTH;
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

/* ---------- CSV Parser & Public Google Sheets Fetch ---------- */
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
async function gvizCsvFrom(id, sheet, tq){
  const params = `tqx=out:csv&sheet=${encodeURIComponent(sheet)}` + (tq ? `&tq=${encodeURIComponent(tq)}` : '');
  const url = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?${params}`;
  const res = await fetch(url, {cache:'no-store', credentials:'omit'});
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status} saat membaca tab ${sheet}`), {status:res.status, sheet});
  const text = await res.text();
  if (/^\s*<(!doctype|html)/i.test(text)) throw Object.assign(new Error(`Tab ${sheet} belum dibagikan publik (Viewer).`), {code:'private', sheet});
  return text;
}
const gvizCsv = (sheet, tq) => gvizCsvFrom(EX_ID, sheet, tq);

/* ---------- Parse Exboard Swim 2027: New Class Trial, Revenue Record, Student Database ---------- */
const PHONE_RE = /^[\d\s+.,()-]{8,}$/;
const AGE_TXT_RE = /(tahun|thn|bulan|bln|\bth\b|\bmo\b|\byo\b)/i;

function ageName(v){
  const s = T(v).toLowerCase();
  if (!s) return 'Lainnya';
  if (/adaptive/.test(s)) return 'Adaptive';
  if (/^6\s*-\s*1[78]\s*mo/.test(s) || s === 'baby') return 'Baby';
  if (/^18\s*-\s*36\s*mo/.test(s) || s === 'tiny') return 'Tiny';
  if (/^3\s*-\s*5\s*yo/.test(s) || s === 'little') return 'Little';
  if (/^5\s*-\s*8/.test(s) || s === 'kids' || s === 'kid') return 'Kids';
  if (/^9\s*-\s*12\s*yo/.test(s) || s === 'star') return 'Star';
  return 'Lainnya';
}
function ageFromClass(cls, kidsAge){
  const low = T(cls).toLowerCase();
  if (/adaptive/.test(low)) return 'Adaptive';
  const byClass = {baby:'Baby', tiny:'Tiny', little:'Little', kid:'Kids', kids:'Kids', star:'Star'};
  if (byClass[low]) return byClass[low];
  const x = /(\d+(?:[.,]\d+)?)\s*(tahun|thn|th|bulan|bln|mo|yo|y)\b/i.exec(T(kidsAge));
  if (!x) return 'Lainnya';
  const n = Number(x[1].replace(',', '.'));
  const mo = /^(tahun|thn|th|yo|y)/i.test(x[2]) ? n * 12 : n;
  return mo < 18 ? 'Baby' : mo <= 36 ? 'Tiny' : mo < 60 ? 'Little' : mo < 108 ? 'Kids' : mo < 156 ? 'Star' : 'Lainnya';
}
function classType(v){
  const s = T(v).toLowerCase();
  if (/adaptive/.test(s)) return 'Adaptive';
  if (/^star$/.test(s)) return 'Star';
  if (/cross ?poll/.test(s)) return 'Crosspol';
  return 'Reguler';
}
function feeKind(v){
  const s = T(v).toLowerCase();
  if (!s) return '';
  if (/^regis(t)? fee only$/.test(s)) return 'dp';
  if (/^(regis \+ )?member fee$/.test(s) || /^regis(t)? fee \+ member( fee)?$/.test(s)) return 'rf';
  return '';
}

function toTime(s){
  s = T(s); if (!s) return '';
  const m = /(\d{1,2})[:.](\d{2})(?::\d{2})?\s*(am|pm)?/i.exec(s);
  if (!m) return s;
  let h = Number(m[1]), mi = Number(m[2]);
  const ap = (m[3] || '').toLowerCase();
  if (ap === 'pm' && h < 12) h += 12;
  if (ap === 'am' && h === 12) h = 0;
  return `${pad2(h)}:${pad2(mi)}`;
}

function parseTrials(text, minD, maxD){
  const rows = parseCSV(text);
  const head = (rows[0] || []).map(h => T(h).toLowerCase());
  const col = (...names) => { for (const n of names){ const j = head.indexOf(n); if (j >= 0) return j; } return -1; };
  const ix = {
    c: col('center'), d: col('date','tanggal'), tm: col('time','jam'), cl: col('class'), a: col('age group'),
    ph: col('phone no'), pa: col('parents name'), ka: col('kids age'),
    sa: col('* sa'), st: col('status'), su: col('* show up'),
    fee: col('* type of paid fee'), amt: col('paid amount'), sl: col('source lead')
  };
  const out = [], seen = new Set();
  for (let i = 1; i < rows.length; i++){
    const r = rows[i];
    const cells = r.map(T);
    if (!cells.some(Boolean)) continue;
    const k = cells.join('\u0001');
    if (seen.has(k)) continue;
    seen.add(k);
    const d = toIso(cells[ix.d]);
    if (!d || (minD && d < minD) || (maxD && d > maxD)) continue;
    const c = (cells[ix.c] || '').toUpperCase();
    if (!CENTERS.includes(c)) continue;
    const sh = !cells[ix.ph] && (PHONE_RE.test(cells[ix.pa] || '') || (AGE_TXT_RE.test(cells[ix.sa] || '') && !AGE_TXT_RE.test(cells[ix.ka] || '')));
    const at = j => j < 0 ? '' : (cells[(sh && ix.ph >= 0 && j >= ix.ph) ? j + 1 : j] || '');
    let fee = feeKind(at(ix.fee));
    if (!fee && sh && ix.amt >= 0){
      const a = num(at(ix.amt));
      if (a > 0) fee = a < 1500000 ? 'dp' : 'rf';
    }
    const suStr = at(ix.su).toUpperCase();
    const isSU = suStr === 'TRUE' || suStr === 'YES';
    const isNS = suStr === 'FALSE' || suStr === 'NO';
    const cls = cells[ix.cl] || '';
    const age = sh ? ageFromClass(cls, at(ix.ka)) : ageName(cells[ix.a]);
    const sl = ix.sl >= 0 ? (cells[ix.sl] || '(Kosong)') : '(Kosong)';
    const tm = ix.tm >= 0 ? toTime(cells[ix.tm]) : '';
    out.push({
      d, m: d.slice(0, 7), w: isoWeekOf(d), c, tm, cls: classType(cls), age, sl,
      sa: at(ix.sa),
      cf: at(ix.st).toLowerCase() === 'confirmed' ? 1 : 0,
      su: isSU ? 1 : 0,
      ns: isNS ? 1 : 0,
      dp: fee === 'dp' ? 1 : 0,
      rf: fee === 'rf' ? 1 : 0,
      paid: fee ? 1 : 0
    });
  }
  return out;
}

// Revenue Record (>= 2026-12-01): A=Center, S=Tgl Bayar, H=Amount, J=SA
function parseRevs(text){
  const rows = parseCSV(text);
  const revs = [];
  for (let i = 1; i < rows.length; i++){
    const r = rows[i];
    if (!r || r.length < 3) continue;
    const c = T(r[0]).toUpperCase();
    const d = toIso(r[1]);
    const amt = num(r[2]);
    const sa = T(r[3]);
    if (!d || d < MIN_DATE || !CENTERS.includes(c) || !amt) continue;
    revs.push({ c, d, m: d.slice(0, 7), w: isoWeekOf(d), amt, sa });
  }
  return revs;
}

// PCVR CM First Pay: hasil query `select A, C, min(S) where S is not null and H > 0 group by A, C`
// Dedupe global per Sparks ID unik agar bebas double-count DP->FP & bebas Retention C2+.
function parseFirstPays(text){
  const rows = parseCSV(text);
  const firstBySid = new Map();
  for (let i = 1; i < rows.length; i++){
    const r = rows[i];
    if (!r || r.length < 3) continue;
    const c = T(r[0]).toUpperCase();
    const sid = T(r[1]).toUpperCase();
    const d = toIso(r[2]);
    if (!sid || !d || !CENTERS.includes(c)) continue;
    const prev = firstBySid.get(sid);
    if (!prev || d < prev.d){
      firstBySid.set(sid, { sid, c, d, m: d.slice(0, 7), w: isoWeekOf(d) });
    }
  }
  return [...firstBySid.values()].filter(x => x.d >= MIN_DATE);
}

function parseFpSd(text){
  const rows = parseCSV(text);
  const out = [];
  for (let i = 1; i < rows.length; i++){
    const r = rows[i];
    if (!r || r.length < 3) continue;
    const c = T(r[0]).toUpperCase();
    if (!CENTERS.includes(c)) continue;
    const d = toIso(r[2]);
    if (!d || d < MIN_DATE) continue;
    out.push({ c, sa: T(r[1]), d, m: d.slice(0, 7), w: isoWeekOf(d) });
  }
  return out;
}

// Reguler Class Availability (A=Center, B=Age Group, C=Day, D=Time, F=Cap, G=Used, M=Lane Aktif?, N=Slot Target?)
function parseUtil(text){
  const rows = parseCSV(text);
  const out = [];
  for (let i = 1; i < rows.length; i++){
    const r = rows[i];
    if (!r || r.length < 8) continue;
    const c = T(r[0]).toUpperCase();
    if (!CENTERS.includes(c)) continue;
    const age = T(r[1]) || 'Kosong';
    const dayRaw = T(r[2]);
    const dayMatch = /(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu)/i.exec(dayRaw);
    const day = dayMatch ? dayMatch[1][0].toUpperCase() + dayMatch[1].slice(1).toLowerCase() : dayRaw;
    const time = T(r[3]);
    const cap = num(r[4]);
    const used = num(r[5]);
    const laneActive = T(r[6]).toUpperCase() === 'TRUE';
    const slotTarget = T(r[7]).toUpperCase() === 'TRUE';
    out.push({ c, age, day, time, cap, used, laneActive, slotTarget });
  }
  return out;
}

const DATA_CACHE_KEY = 'swimV2.data.v4';
const DEC26_CACHE_KEY = 'swimV2.dec2026.v2';
const UTIL_CACHE_KEY = 'swimV2.util.v1';
const STALE_MS = 3 * 60 * 1000;
const NCT_COLS = 'A, B, C, D, E, F, G, I, J, K, L, N, O, P, Q, AE';

let memCache = null;
let dec26Loading = false;

function getCachedData(){
  if (memCache) return memCache;
  const saved = lsGet(DATA_CACHE_KEY);
  if (saved && Array.isArray(saved.trials) && Array.isArray(saved.revs)){
    memCache = saved;
    return memCache;
  }
  return null;
}

function saveCachedData(d){
  memCache = d;
  lsSet(DATA_CACHE_KEY, d);
}

// Dec 2026 adalah histori terkunci: ditarik di background tanpa memblokir 2027, lalu dicache permanen.
function ensureDec2026(onUpdate){
  const cachedDec = lsGet(DEC26_CACHE_KEY);
  if (Array.isArray(cachedDec) && cachedDec.length) return;
  if (dec26Loading) return;
  dec26Loading = true;
  gvizCsvFrom(EX_ARCHIVE_ID, 'New Class Trial', `select ${NCT_COLS} where B >= date '2026-12-01' and B <= date '2026-12-31'`)
    .then(csv => {
      const decRows = parseTrials(csv, '2026-12-01', '2026-12-31');
      if (decRows.length){
        lsSet(DEC26_CACHE_KEY, decRows);
        if (memCache){
          const only2027 = memCache.trials.filter(r => r.d >= '2027-01-01');
          const merged = Object.assign({}, memCache, { trials: decRows.concat(only2027) });
          saveCachedData(merged);
          if (typeof onUpdate === 'function') onUpdate(merged);
        }
      }
    })
    .catch(() => {})
    .finally(() => { dec26Loading = false; });
}

async function fetchLiveAll(onUpdate){
  const [tr2027Csv, revCsv, fpCsv, sdCsv] = await Promise.all([
    gvizCsv('New Class Trial', `select ${NCT_COLS} where B >= date '2027-01-01'`),
    gvizCsv('Revenue Record', `select A, S, H, J where S >= date '2026-12-01'`),
    gvizCsv('Revenue Record', `select A, C, min(S) where S is not null and H > 0 group by A, C`),
    gvizCsv('Student Database', `select A, CA, BZ where E = 'Full' and BZ >= date '2026-12-01'`)
  ]);
  const trials2027 = parseTrials(tr2027Csv, '2027-01-01', null);
  const decRows = lsGet(DEC26_CACHE_KEY);
  const trials = (Array.isArray(decRows) && decRows.length) ? decRows.concat(trials2027) : trials2027;
  const fresh = {
    trials,
    revs: parseRevs(revCsv),
    firstPays: parseFirstPays(fpCsv),
    fpsd: parseFpSd(sdCsv),
    pulledAt: Date.now()
  };
  saveCachedData(fresh);
  ensureDec2026(onUpdate);
  return fresh;
}

async function loadAll(force, onUpdate){
  const cached = getCachedData();
  if (!force && cached){
    const isStale = (Date.now() - (cached.pulledAt || 0)) > STALE_MS;
    if (isStale && typeof onUpdate === 'function'){
      fetchLiveAll(onUpdate).then(fresh => onUpdate(fresh)).catch(() => {});
    } else {
      ensureDec2026(onUpdate);
    }
    return cached;
  }
  return fetchLiveAll(onUpdate);
}

let utilCache = null;
async function loadUtil(force, onUpdate){
  if (!utilCache){
    const saved = lsGet(UTIL_CACHE_KEY);
    if (saved && Array.isArray(saved.rows)) utilCache = saved;
  }
  const fetchLiveUtil = async () => {
    const csv = await gvizCsv('Reguler Class Availability', 'select A, B, C, D, F, G, M, N where A is not null');
    utilCache = { rows: parseUtil(csv), pulledAt: Date.now() };
    lsSet(UTIL_CACHE_KEY, utilCache);
    return utilCache;
  };
  if (!force && utilCache){
    if ((Date.now() - (utilCache.pulledAt || 0)) > STALE_MS && typeof onUpdate === 'function'){
      fetchLiveUtil().then(fresh => onUpdate(fresh)).catch(() => {});
    }
    return utilCache;
  }
  return fetchLiveUtil();
}

/* ---------- Navigasi & Komponen UI ---------- */
const ICON_SWIM = '<svg viewBox="0 0 24 24"><path d="M2 16c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M2 20c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><circle cx="15" cy="7" r="2"/><path d="M7 13l4-3 3 2 3-2"/></svg>';
const ICON_ACQ = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>';
const ICON_CLASS = '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="2"/></svg>';
const ICON_UTIL = '<svg viewBox="0 0 24 24"><path d="M3 17h18M5 17V9h4v8M10 17V5h4v12M15 17v-6h4v6"/></svg>';
const ICON_SA = '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M16 11l2 2 3.5-4"/></svg>';

function mountShell(activeId, title, subtitle){
  const routes = {acquisition:'acquisition/', class:'class/', utilisasi:'utilisasi/', sa:'sa/'};
  try { localStorage.setItem('swimV2.last', routes[activeId] || 'acquisition/'); } catch(e){}
  const header = document.querySelector('header.top');
  if (!header) return;
  header.innerHTML = `<div class="wrap top-inner">
    <div class="logo" aria-hidden="true">${ICON_SWIM}</div>
    <div class="brand">
      <h1>${esc(title)}</h1>
      <p id="sub">${esc(subtitle)}</p>
    </div>
    <nav class="appnav" aria-label="Menu utama">
      <a href="${ROOT}acquisition/"${activeId === 'acquisition' ? ' aria-current="page"' : ''}>${ICON_ACQ}<span>Acquisition</span></a>
      <a href="${ROOT}class/"${activeId === 'class' ? ' aria-current="page"' : ''}>${ICON_CLASS}<span>Class</span></a>
      <a href="${ROOT}utilisasi/"${activeId === 'utilisasi' ? ' aria-current="page"' : ''}>${ICON_UTIL}<span>Utilisasi</span></a>
      <a href="${ROOT}sa/"${activeId === 'sa' ? ' aria-current="page"' : ''}>${ICON_SA}<span>SA</span></a>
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

const kpi = (label, val, foot, tone, src) => `<div class="kpi"><div class="k-label">${esc(label)}</div><div class="k-val ${tone||''}">${val}</div>${foot ? `<div class="k-foot">${foot}</div>` : ''}${src ? `<div class="k-src">${esc(src)}</div>` : ''}</div>`;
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
const cvrTone = v => v == null ? '' : v >= 45 ? 'g' : v < 35 ? 'r' : 'y';
const bandOf = v => v == null ? null : v >= 45 ? 'P1' : v >= 40 ? 'P2' : 'P3';
const bandPill = v => { const b = bandOf(v); return b ? `<span class="bd ${b.toLowerCase()}">${b}</span>` : '<span class="muted">–</span>'; };

function errHelp(err){
  const msg = esc(err && err.message || '');
  return `<b>Gagal memuat data Exboard Swim 2027.</b> ${msg} — Pastikan <a href="${EX_URL}" target="_blank" rel="noopener">Exboard Swim 2027</a> sudah dibagikan <b>Siapa saja yang memiliki link (Viewer)</b>, lalu klik tarik ulang.`;
}

window.DS = {
  EX_ID, EX_ARCHIVE_ID, CM_DASHBOARD_ID, EX_URL, MIN_DATE, DEFAULT_MONTH, MONTHS_WINDOW,
  CENTERS, CCOLOR, AGES, SA_ALIAS, SA_ROSTER, SA_ENTRIES, normSaName, matchSA,
  ROOT, esc, T, lsGet, lsSet, fmt, fmtPct, fmtRp, fmtTime, num,
  TODAY, CUR_MONTH, addDays, isoWeekOf, mondayOf, monthLabel, dayLabel, weekRangeShort,
  loadAll, loadUtil, mountShell, centerChips, kpi, bars, tbl, cvrTone, bandOf, bandPill, errHelp
};
})();
