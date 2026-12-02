'use strict';
/**
 * api/page.js — دالة Vercel واحدة تخدم كل الصفحات (HTML جاهز) والملفات الخاصة:
 *   /, /usd, /sar, /aed, /eur, /egp, /qar, /methodology,
 *   /sitemap.xml, /robots.txt, /llms.txt, /rates.json
 * التوجيه يتم في vercel.json عبر ?p=
 */
const { getRates, ORDER, CURRENCIES, dataStatus } = require('../lib/site');
const P = require('../lib/pages');

const CACHE_OK = 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400, stale-if-error=86400';
const CACHE_FALLBACK = 'public, max-age=0, s-maxage=30, stale-while-revalidate=60'; // عند عرض نسخة بديلة نُعيد المحاولة بسرعة

module.exports = async (req, res) => {
  let p = 'home';
  try { p = (new URL(req.url, 'http://x').searchParams.get('p') || 'home').toLowerCase(); } catch (e) {}

  const d = await getRates();
  const st = dataStatus(d);
  const cache = st === 'ok' ? CACHE_OK : CACHE_FALLBACK;
  // لا بيانات، أو نسخة قديمة جدًا: 503 مؤقت (لا يُفهرس ولا يُسقط الصفحة من Google) مع Retry-After
  const down = st === 'empty' || st === 'snapshot_old';

  let status = 200;
  let type = 'text/html; charset=utf-8';
  let body;

  const priceRoute = p === 'home' || ORDER.includes(p);
  if (down && priceRoute) {
    // لا نعرض أرقامًا قديمة إطلاقًا: صفحة «غير متاحة مؤقتًا» + 503 + noindex
    status = 503;
    body = P.unavailable(d, p === 'home' ? '/' : '/' + p, p === 'home' ? 'العملات' : CURRENCIES[p].short);
  } else if (down && p === 'json') {
    status = 503; type = 'application/json; charset=utf-8';
    body = JSON.stringify({ error: 'rates_unavailable', status: st, retryAfterSeconds: 300 });
  } else if (ORDER.includes(p)) {
    const c = CURRENCIES[p];
    if (d.markets.parallel[c.code] > 0 && d.markets.official[c.code] > 0) body = P.currencyPage(p, d);
    else { status = 404; body = P.unavailable(d, '/' + p, c.short); }
  }
  else if (p === 'home') body = P.home(d);
  else if (p === 'methodology') body = P.methodology(d);
  else if (p === 'sitemap') { type = 'application/xml; charset=utf-8'; body = P.sitemap(d); }
  else if (p === 'robots') { type = 'text/plain; charset=utf-8'; body = P.robots(); }
  else if (p === 'llms') { type = 'text/plain; charset=utf-8'; body = P.llms(d); }
  else if (p === 'json' && !down) { type = 'application/json; charset=utf-8'; body = P.ratesJson(d); res.setHeader('Access-Control-Allow-Origin', '*'); }
  else { status = 404; body = P.notFound(d); }

  if (status === 503) res.setHeader('Retry-After', '300');
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', status === 200 ? cache : status === 503 ? 'public, max-age=0, s-maxage=15' : 'public, max-age=60');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(body);
};
