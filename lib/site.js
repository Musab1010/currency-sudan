'use strict';
/**
 * lib/site.js — الإعدادات + جلب الأسعار + دوال التنسيق
 * يعمل على Vercel (Node 18+) بدون أي مكتبات خارجية.
 */

const SITE = {
  name: process.env.SITE_NAME || 'أسعار العملات في السودان',
  url: (process.env.SITE_URL || 'https://currencysudan.vercel.app').replace(/\/+$/, ''),
  origin: (process.env.RATES_ORIGIN || 'https://currency-sudan-fq69.onrender.com').replace(/\/+$/, ''),
  sourceName: 'alsoug.com',
  sourceUrl: 'https://www.alsoug.com/currency',
  contactEmail: process.env.CONTACT_EMAIL || '',
  googleVerification: 'i3z9Khj8AhSlPdBw-WpldLRjY-S7I62F7PPftzEEowM',
  popunder: process.env.ENABLE_POPUNDER !== '0'
};

// العملات المدعومة: المفتاح = المسار (slug)
const CURRENCIES = {
  usd: { code: 'USD', flag: '🇺🇸', name: 'الدولار الأمريكي', short: 'الدولار', unitName: 'دولار أمريكي',
         note: 'الدولار هو العملة الأكثر تداولًا في التجارة والتحويلات، ويُستخدم مرجعًا لتسعير معظم العملات الأخرى مقابل الجنيه السوداني.' },
  sar: { code: 'SAR', flag: '🇸🇦', name: 'الريال السعودي', short: 'الريال السعودي', unitName: 'ريال سعودي',
         note: 'يهمّ الريال السعودي المغتربين في السعودية والحجاج والمعتمرين وكل من يستقبل أو يرسل تحويلات أسرية.' },
  aed: { code: 'AED', flag: '🇦🇪', name: 'الدرهم الإماراتي', short: 'الدرهم الإماراتي', unitName: 'درهم إماراتي',
         note: 'يُستخدم الدرهم الإماراتي في التجارة والتحويلات بين السودان والإمارات.' },
  eur: { code: 'EUR', flag: '🇪🇺', name: 'اليورو', short: 'اليورو', unitName: 'يورو',
         note: 'اليورو عملة منطقة اليورو، ويهمّ المسافرين والمستوردين والمتعاملين مع أوروبا.' },
  egp: { code: 'EGP', flag: '🇪🇬', name: 'الجنيه المصري', short: 'الجنيه المصري', unitName: 'جنيه مصري',
         note: 'يهمّ الجنيه المصري المسافرين والتجار والمقيمين في مصر وكل من يتعامل تجاريًا مع السوق المصري.' },
  qar: { code: 'QAR', flag: '🇶🇦', name: 'الريال القطري', short: 'الريال القطري', unitName: 'ريال قطري',
         note: 'يهمّ الريال القطري المغتربين في قطر والمتعاملين في التحويلات مع الدوحة.' }
};
const ORDER = ['usd', 'sar', 'aed', 'eur', 'egp', 'qar'];

/* ---------- تنسيق ---------- */
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const fmt = (n) => (Number.isFinite(n) ? nf.format(Math.round(n * 100) / 100) : '—');
const pct = (n) => (Number.isFinite(n) ? nf.format(Math.round(n * 10) / 10) : '—');

function makeDtf(opts) {
  try { return new Intl.DateTimeFormat('ar-u-nu-latn', { timeZone: 'Africa/Khartoum', ...opts }); }
  catch (e) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...opts }); }
}
const dtfFull = makeDtf({ dateStyle: 'long', timeStyle: 'short' });
const dtfDate = makeDtf({ dateStyle: 'long' });
const dateFull = (iso) => dtfFull.format(new Date(iso));
const dateOnly = (iso) => dtfDate.format(new Date(iso));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- البيانات ---------- */
let SNAPSHOT = null;
try { SNAPSHOT = require('../data/rates.json'); } catch (e) { SNAPSHOT = null; }

function normalize(raw, fromSnapshot) {
  const markets = { parallel: {}, official: {} };
  let newest = 0;
  for (const m of ['parallel', 'official']) {
    const src = (raw && raw[m]) || {};
    for (const [code, c] of Object.entries(src.currencies || {})) {
      const r = Number(c && c.rate);
      if (r > 0) markets[m][code.toUpperCase()] = r;
    }
    const t = Date.parse(src.lastUpdated);
    if (t > newest) newest = t;
  }
  const history = (Array.isArray(raw && raw.history) ? raw.history : [])
    .map((h) => ({ ts: h.timestamp, parallel: Number(h.parallel), official: Number(h.official) }))
    .filter((h) => h.ts && h.parallel > 0 && h.official > 0)
    .sort((a, b) => Date.parse(b.ts) - Date.parse(a.ts));
  const empty = !Object.keys(markets.parallel).length && !Object.keys(markets.official).length;
  return {
    updatedAt: newest ? new Date(newest).toISOString() : null, // لا نخترع وقت تحديث إذا لا توجد بيانات
    fromSnapshot: !!fromSnapshot,
    fromCache: false,
    empty,
    markets,
    history
  };
}

let cache = { data: null, at: 0 };
const TTL = 5 * 60 * 1000;

async function fetchRemote() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000); // Render المجاني قد يحتاج وقتًا ليستيقظ
  try {
    const r = await fetch(SITE.origin + '/api/rates', { signal: ctrl.signal, headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    if (!j || !j.parallel || !j.official) throw new Error('unexpected shape');
    return j;
  } finally { clearTimeout(timer); }
}

async function getRates() {
  const now = Date.now();
  if (cache.data && now - cache.at < TTL) return cache.data;
  try {
    cache = { data: normalize(await fetchRemote(), false), at: now };
    return cache.data;
  } catch (e) {
    // أفضل بديل: آخر نسخة ناجحة في الذاكرة (تُعلَّم كنسخة قديمة)، ثم النسخة المرفقة مع المشروع
    if (cache.data) return { ...cache.data, fromCache: true };
    return normalize(SNAPSHOT || {}, true);
  }
}

/* ---------- حالة البيانات ---------- */
const HOUR = 3600 * 1000;
const ageMs = (d) => (d.updatedAt ? Date.now() - Date.parse(d.updatedAt) : Infinity);
// طازجة = جاءت من المصدر مباشرة وعمرها أقل من 36 ساعة. فقط عندها نستخدم كلمة «اليوم».
const isFresh = (d) => !d.fromSnapshot && !d.fromCache && !d.empty && ageMs(d) < 36 * HOUR;
// ok | cache | snapshot | snapshot_old | empty
function dataStatus(d) {
  if (d.empty) return 'empty';
  if (d.fromSnapshot) return ageMs(d) > 24 * HOUR ? 'snapshot_old' : 'snapshot';
  if (d.fromCache) return 'cache';
  return 'ok';
}

/* ---------- حسابات ---------- */
const gapPct = (par, off) => (par > 0 && off > 0 ? ((par - off) / off) * 100 : NaN);

function rowsFor(d) {
  return ORDER.map((slug) => {
    const c = CURRENCIES[slug];
    const par = d.markets.parallel[c.code];
    const off = d.markets.official[c.code];
    return { slug, ...c, par, off, gap: gapPct(par, off) };
  }).filter((r) => r.par || r.off);
}

module.exports = { SITE, CURRENCIES, ORDER, fmt, pct, dateFull, dateOnly, esc, getRates, gapPct, rowsFor, isFresh, dataStatus };
