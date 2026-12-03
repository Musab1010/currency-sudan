'use strict';
/**
- lib/pages.js — قوالب الصفحات (HTML جاهز للزواحف + JSON-LD + ملفات الذكاء الاصطناعي)
- كل الأرقام تُكتب داخل HTML من السيرفر، فتراها محركات البحث وزواحف الذكاء الاصطناعي بدون JavaScript.
 */

const {
  SITE,
  CURRENCIES,
  ORDER,
  fmt,
  pct,
  dateFull,
  dateOnly,
  esc,
  gapPct,
  rowsFor,
  isFresh,
  dataStatus
} = require('./site');

const W = (d) => (isFresh(d) ? 'اليوم' : 'حسب آخر تحديث');
const dayOf = (d) => (d.updatedAt ? dateOnly(d.updatedAt) : '—');
const fullOf = (d) => (d.updatedAt ? dateFull(d.updatedAt) : '—');

const abs = (p) => SITE.url + p;

const ld = (o) =>
  `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const CTX = 'https://schema.org';

const DIFF_TEXT =
  'السعر الرسمي هو سعر الصرف المعتمد عبر القنوات المصرفية، أما سعر السوق الموازي فهو السعر الذي تُنفَّذ به تعاملات الصرف خارج القنوات الرسمية، ويتأثر بالعرض والطلب على النقد الأجنبي. ' +
  'يُحسب الفارق في هذا الموقع بالمعادلة: (الموازي − الرسمي) ÷ الرسمي.';

const UPDATE_TEXT =
  'تُجلب الأسعار من المصدر وتُراجَع تلقائيًا بصورة دورية، ويظهر وقت آخر تحديث في أعلى كل صفحة. قد تتغير الأسعار الفعلية في الأسواق خلال اليوم بين تحديث وآخر.';

const SOURCE_TEXT =
  `تُجمع الأسعار من موقع ${SITE.sourceName} (صفحة العملات) ويعرضها هذا الموقع بصورة منظمة للمقارنة بين السعر الرسمي وسعر السوق الموازي. للتفاصيل راجع صفحة «منهجية الأسعار».`;

/* ---------- إعلانات Adsterra ---------- */

const AD_BANNER = `
  <div class="ad-wrapper">
    <div class="ad-label">- إعلان -</div>
    <div class="ad-content" id="container-1abda5f38589b1aa8132bdf5bca6574d">
      <script>
        atOptions = {
          'key' : 'd111afdf6c106f662cf7884417f95b52',
          'format' : 'iframe',
          'height' : 60,
          'width' : 468,
          'params' : {}
        };
      </script>
      <script data-cfasync="false" src="https://bauval.org/22/d111afdf6c106f662cf7884417f95b52"></script>
    </div>
  </div>`;

const AD_NATIVE = `
  <div class="ad-wrapper" style="margin-top: 10px;">
    <div class="ad-label">- إعلان -</div>
    <div class="ad-content">
      <script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/2ebcc5610cfa8324806433d679bc5cac"></script>
      <div id="container-2ebcc5610cfa8324806433d679bc5cac"></div>
    </div>
  </div>`;

const AD_POPUNDER = `
<script data-cfasync="false" src="https://abscloud.org/1/c76ffe248886625281119366270a377c"></script>
<script data-cfasync="false" src="https://bauval.org/14/226ee5b5a53e91769d056f1331c845cd"></script>`;

/* ---------- Adsterra Smartlink ---------- */

const AD_SMARTLINK = `
  <div class="ad-wrapper smartlink-wrapper">
    <div class="ad-label">- إعلان -</div>
    <a
      class="smartlink-button"
      href="https://asiafilm.org/4/6d88b4c08f0a88ef54a99710ce5bb45a"
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      aria-label="فتح العرض الإعلاني"
    >
      اكتشف العرض الإعلاني
      <span>اضغط لمعرفة المزيد</span>
    </a>
  </div>`;

/* ---------- إشعار التذكير + Web Push (OneSignal) ---------- */

const REMINDER_TOAST = `
<div id="reminder-toast" style="display:none; position:fixed; bottom:20px; left:50%; transform:translateX(-50%); background:rgba(30,30,30,0.95); backdrop-filter:blur(12px); color:#fff; padding:14px 24px; border-radius:50px; font-size:14px; z-index:9999; border:1px solid rgba(255,255,255,0.1); box-shadow:0 4px 30px rgba(0,0,0,0.4); max-width:90%; text-align:center; font-family:'Segoe UI',sans-serif; align-items:center; gap:12px;">
  <span>🔔 احفظ هذا الموقع في المفضلة لتعود إليه لاحقاً</span>
  <button onclick="document.getElementById('reminder-toast').style.display='none'; localStorage.setItem('reminder_seen', Date.now())" style="background:#6C63FF; color:#fff; border:none; padding:6px 14px; border-radius:20px; cursor:pointer; font-size:12px; white-space:nowrap;">حسناً</button>
</div>
<script>
(function() {
  var lastSeen = localStorage.getItem('reminder_seen');
  var oneDay = 24 * 60 * 60 * 1000;

  if (!lastSeen || (Date.now() - parseInt(lastSeen)) > oneDay) {
    setTimeout(function() {
      var el = document.getElementById('reminder-toast');
      if (el) el.style.display = 'flex';
    }, 5000);
  }
})();
</script>`;

const ONESIGNAL = `
<script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" defer></script>
<script>
  window.OneSignalDeferred = window.OneSignalDeferred || [];

  OneSignalDeferred.push(async function(OneSignal) {
    await OneSignal.init({
      appId: "e12c211c-f3cf-4edc-8feb-38fdb928a236",
      safari_web_id: "web.onesignal.auto.662c778c-4ab6-4517-8ad0-9e9a32a53670",
      notifyButton: {
        enable: true,
        position: 'bottom-left',
        size: 'medium',
        theme: 'default',
        text: {
          'tip.state.unsubscribed': 'اشترك في إشعارات الأسعار',
          'tip.state.subscribed': 'أنت مشترك في الإشعارات',
          'tip.state.blocked': 'أنت حظرت الإشعارات',
          'message.prenotify': 'اشترك لتصلك أسعار العملات فور تحديثها',
          'message.action.subscribed': 'شكراً لااشتراكك!',
          'message.action.resubscribed': 'تم إعادة اشتراكك',
          'message.action.unsubscribed': 'تم إلغاء اشتراكك',
          'dialog.main.title': 'إشعارات أسعار العملات',
          'dialog.main.button.subscribe': 'اشترك',
          'dialog.main.button.unsubscribe': 'إلغاء الاشتراك',
          'dialog.blocked.title': 'إلغاء حظر الإشعارات',
          'dialog.blocked.message': 'اتبع التعليمات للسماح بالإشعارات'
        }
      }
    });
  });
</script>`;


/* ---------- CSS ---------- */

const CSS = `
:root{--p:#6C63FF;--bg1:#0f0c29;--bg2:#1a1a3e;--bg3:#24243e;--glass:rgba(255,255,255,.06);--bd:rgba(255,255,255,.09);--t:#fff;--t2:rgba(255,255,255,.78);--t3:rgba(255,255,255,.5);--ok:#00D2A0;--bad:#FF6B6B;--r:18px}
*{margin:0;padding:0;box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{font-family:'Segoe UI',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Tahoma,sans-serif;background:linear-gradient(145deg,var(--bg1),var(--bg2),var(--bg3));min-height:100vh;color:var(--t);line-height:1.8;padding:14px}
.wrap{max-width:720px;margin:0 auto}
a{color:#b9b4ff;text-decoration:none}
a:hover{text-decoration:underline}
.top{text-align:center;padding:6px 0 10px}
.brand{font-weight:800;font-size:15px;color:#ffd700}
.chips{display:flex;gap:8px;overflow-x:auto;padding:8px 2px 12px;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chips a{flex:0 0 auto;background:var(--glass);border:1px solid var(--bd);border-radius:50px;padding:4px 14px;font-size:13px;color:var(--t2);white-space:nowrap}
.chips a[aria-current=page]{background:var(--p);color:#fff;border-color:transparent}
h1{font-size:27px;line-height:1.4;font-weight:800;margin:6px 0 8px;background:linear-gradient(135deg,#f0e6b3,#ffd700);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
h2{font-size:19px;margin:26px 0 8px}
h3{font-size:15.5px;margin:14px 0 4px;color:#fff}
p{font-size:15px;color:var(--t2);margin-bottom:10px}
.lead{font-size:16.5px;color:#fff}
.lead strong{color:#ffd700}
.meta{font-size:12.5px;color:var(--t3)}
.meta button{background:none;border:1px solid var(--bd);color:var(--t2);border-radius:50px;padding:2px 12px;font:inherit;cursor:pointer;margin-inline-start:6px}
.warn{background:rgba(255,107,107,.12);border:1px solid rgba(255,107,107,.3);border-radius:12px;padding:10px 14px;font-size:13.5px;color:#ffd0d0;margin:8px 0}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
.card{background:var(--glass);border:1px solid var(--bd);border-radius:var(--r);padding:16px 10px;text-align:center}
.card.par{background:linear-gradient(145deg,rgba(255,107,107,.14),rgba(200,50,50,.04))}
.card.off{background:linear-gradient(145deg,rgba(0,210,160,.15),rgba(0,180,140,.05))}
.card small{display:block;font-size:12.5px;color:var(--t3)}
.card b{display:block;font-size:30px;line-height:1.3;font-family:'SF Mono','JetBrains Mono',Consolas,monospace}
.tw{overflow-x:auto;border:1px solid var(--bd);border-radius:14px;background:var(--glass)}
table{width:100%;border-collapse:collapse;font-size:14px;min-width:420px}
caption{caption-side:top;text-align:right;padding:10px 12px 0;font-size:12.5px;color:var(--t3)}
th,td{padding:10px 12px;text-align:right;border-bottom:1px solid rgba(255,255,255,.06)}
thead th{font-size:12.5px;color:var(--t3);font-weight:600}
tbody tr:last-child th,tbody tr:last-child td{border-bottom:0}
td{font-family:'SF Mono','JetBrains Mono',Consolas,monospace;font-weight:700}
.up{color:var(--ok)}.down{color:var(--bad)}
.calc{display:flex;flex-wrap:wrap;gap:10px;align-items:end;background:var(--glass);border:1px solid var(--bd);border-radius:14px;padding:14px;margin:8px 0 12px}
.calc label{font-size:12.5px;color:var(--t3);display:flex;flex-direction:column;gap:4px}
.calc input,.calc select{background:rgba(0,0,0,.25);border:1px solid var(--bd);color:#fff;border-radius:10px;padding:8px 10px;font:inherit;min-width:120px}
.calc output{flex:1 1 100%;font-size:17px;color:#ffd700;font-weight:700}
.related{display:flex;flex-wrap:wrap;gap:8px}
.related a{background:var(--glass);border:1px solid var(--bd);border-radius:12px;padding:6px 14px;font-size:14px}
.ad-wrapper{background:var(--glass);border-radius:12px;padding:8px 4px;margin:14px 0;text-align:center;min-height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid var(--bd)}
.ad-label{font-size:8px;color:var(--t3);letter-spacing:.15em;opacity:.4;margin-bottom:4px}
.ad-content{width:100%;display:flex;justify-content:center;align-items:center;min-height:50px}

/* Smartlink */
.smartlink-wrapper{min-height:85px;padding:12px}
.smartlink-button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:100%;max-width:420px;min-height:55px;padding:10px 16px;border-radius:12px;background:rgba(108,99,255,.16);border:1px solid rgba(108,99,255,.4);color:#fff;font-size:15px;font-weight:700;text-decoration:none}
.smartlink-button span{font-size:11px;font-weight:400;color:var(--t3)}
.smartlink-button:hover{background:rgba(108,99,255,.28);text-decoration:none}

footer{margin:30px 0 10px;padding-top:14px;border-top:1px solid var(--bd);text-align:center}
footer p{font-size:12.5px;color:var(--t3)}
.bc{font-size:12.5px;color:var(--t3);margin:2px 0 6px}
@media(max-width:480px){h1{font-size:22px}.card b{font-size:24px}body{padding:10px}}
`;


/* ---------- مكونات ---------- */

function navHtml(path) {
  const link = (href, label) =>
    `<a href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`;

  return `<nav class="chips" aria-label="أقسام الموقع">${link('/', 'الرئيسية')}${ORDER.map((s) =>
    link('/' + s, `${CURRENCIES[s].flag} ${esc(CURRENCIES[s].short)}`)
  ).join('')}${link('/methodology', 'المنهجية')}</nav>`;
}

function warnHtml(d) {
  const st = dataStatus(d);

  if (st === 'ok') return '';

  const msg = {
    empty: 'الأسعار غير متاحة مؤقتًا لتعذّر الاتصال بالمصدر. لا نعرض أي أسعار قديمة حتى لا تُعتمد على أنها حالية.',
    snapshot_old: `تعذّر الاتصال بمصدر الأسعار، والقيم الظاهرة نسخة قديمة بتاريخ ${fullOf(d)} وليست أسعارًا حالية. لا تعتمد عليها.`,
    snapshot: `تعذّر الاتصال بمصدر الأسعار الآن، والقيم الظاهرة آخر نسخة محفوظة بتاريخ ${fullOf(d)}. قد تختلف عن الأسعار الحالية.`,
    cache: `تعذّر تحديث الأسعار الآن، والقيم الظاهرة آخر جلب ناجح بتاريخ ${fullOf(d)}. قد تختلف عن الأسعار الحالية.`
  }[st];

  return `<p class="warn" role="status">${esc(msg)}</p>`;
}

function layout({
  title,
  desc,
  path,
  body,
  jsonld = [],
  d,
  ads = true,
  noindex = false
}) {
  const url = abs(path);
  const st = d ? dataStatus(d) : 'ok';

  const hide = noindex || st === 'empty' || st === 'snapshot_old';

  if (hide) ads = false;

  const robotsMeta = hide
    ? 'noindex, follow'
    : 'index, follow, max-snippet:-1, max-image-preview:large';

  const warn = d ? warnHtml(d) : '';
  const img = abs('/og.png');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="6CtX39W_XpkUBjVXWGwPTMDExJsp33rZM54srHiLvZg" />
<meta name="theme-color" content="#0f0c29">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${robotsMeta}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:locale" content="ar_AR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(SITE.name)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(img)}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<link rel="alternate" type="application/json" href="${esc(abs('/rates.json'))}" title="بيانات الأسعار JSON">
${jsonld.map(ld).join('\n')}
<style>${CSS}</style>
<script defer src="/_vercel/speed-insights/script.js"></script>
</head>
<body>
<div class="wrap">
<header class="top"><a class="brand" href="/">${esc(SITE.name)}</a></header>
${navHtml(path)}
<main>
${warn}
${body(ads)}
</main>
<footer>
<p>المصدر: <a href="${esc(SITE.sourceUrl)}" rel="noopener nofollow">${esc(SITE.sourceName)}</a> · <a href="/methodology">منهجية الأسعار</a> · <a href="/rates.json">بيانات JSON</a></p>
<p>الأسعار للاسترشاد فقط وقد تختلف بين المدن والصرافات والبنوك؛ تأكد من السعر الفعلي قبل أي معاملة. المحتوى ليس نصيحة مالية.</p>
</footer>
</div>
${ads && SITE.popunder ? AD_POPUNDER : ''}
${REMINDER_TOAST}
${ONESIGNAL}
</body>
</html>`;
}

function ratesTable(rows, caption) {
  const gapCell = (g) => (Number.isFinite(g) ? pct(g) + '%' : '—');

  return `<div class="tw"><table><caption>${esc(caption)}</caption><thead><tr><th scope="col">العملة</th><th scope="col">السوق الموازي (جنيه)</th><th scope="col">السعر الرسمي (جنيه)</th><th scope="col">الفارق</th></tr></thead><tbody>${rows
    .map((r) => `<tr><th scope="row"><a href="/${r.slug}">${r.flag} ${esc(r.name)}</a></th><td>${fmt(r.par)}</td><td>${fmt(r.off)}</td><td>${gapCell(r.gap)}</td></tr>`)
    .join('')}</tbody></table></div>`;
}

function historyBlock(d) {
  const h = d.history;

  if (!h.length) return '';

  const rows = h.slice(0, 8).map((e, i) => {
    const prev = h[i + 1];
    const ch = prev ? ((e.parallel - prev.parallel) / prev.parallel) * 100 : NaN;
    const cls = ch > 0 ? 'up' : ch < 0 ? 'down' : '';
    const txt = Number.isFinite(ch)
      ? `${ch > 0 ? '▲ ' : ch < 0 ? '▼ ' : ''}${pct(Math.abs(ch))}%`
      : '—';

    return `<tr><th scope="row"><time datetime="${esc(e.ts)}">${esc(dateOnly(e.ts))}</time></th><td>${fmt(e.parallel)}</td><td>${fmt(e.official)}</td><td class="${cls}">${txt}</td></tr>`;
  }).join('');

  return `<section><h2>آخر تحديثات سعر الدولار</h2><div class="tw"><table><caption>سجل آخر تحديثات سعر الدولار الأمريكي مقابل الجنيه السوداني (الأحدث أولًا)</caption><thead><tr><th scope="col">تاريخ التحديث</th><th scope="col">الموازي</th><th scope="col">الرسمي</th><th scope="col">تغيّر الموازي عن التحديث السابق</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
}

function lastChangeSentence(d) {
  const [a, b] = d.history;

  if (!a || !b || a.parallel === b.parallel) return '';

  const ch = ((a.parallel - b.parallel) / b.parallel) * 100;

  return ` آخر تغيّر مسجّل في الدولار الموازي: ${ch > 0 ? 'ارتفاع' : 'انخفاض'} بنسبة ${pct(Math.abs(ch))}% بين تحديثي ${dateOnly(b.ts)} و${dateOnly(a.ts)}.`;
}

function faqBlock(items) {
  return `<section><h2>أسئلة شائعة</h2>${items.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}</section>`;
}

const faqLd = (items) => ({
  '@context': CTX,
  '@type': 'FAQPage',
  inLanguage: 'ar',
  mainEntity: items.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: f.a
    }
  }))
});

const crumbLd = (items) => ({
  '@context': CTX,
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it[0],
    item: abs(it[1])
  }))
});

const siteLd = () => ({
  '@context': CTX,
  '@type': 'WebSite',
  name: SITE.name,
  url: SITE.url,
  inLanguage: 'ar'
});

const pageLd = (name, desc, path, d, type = 'WebPage') => ({
  '@context': CTX,
  '@type': type,
  name,
  description: desc,
  url: abs(path),
  inLanguage: 'ar',
  ...(d.updatedAt ? { dateModified: d.updatedAt } : {}),
  isPartOf: {
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url
  }
});

const datasetLd = (d) => ({
  '@context': CTX,
  '@type': 'Dataset',
  name: 'أسعار صرف الجنيه السوداني (SDG) مقابل العملات الأجنبية',
  description: 'أسعار الدولار الأمريكي والريال السعودي والدرهم الإماراتي واليورو والجنيه المصري والريال القطري مقابل الجنيه السوداني في السوق الموازي والسعر الرسمي، مع وقت آخر تحديث.',
  url: abs('/'),
  inLanguage: 'ar',
  ...(d.updatedAt ? { dateModified: d.updatedAt } : {}),
  isBasedOn: SITE.sourceUrl,
  distribution: [
    {
      '@type': 'DataDownload',
      encodingFormat: 'application/json',
      contentUrl: abs('/rates.json')
    }
  ]
});


/* ---------- الرئيسية ---------- */

function home(d) {
  const rows = rowsFor(d);
  const usd = rows.find((r) => r.slug === 'usd');
  const sar = rows.find((r) => r.slug === 'sar');
  const day = dayOf(d);

  const title = usd
    ? `سعر الدولار في السودان ${W(d)}: ${fmt(usd.par)} جنيه موازي و${fmt(usd.off)} رسمي`
    : 'أسعار العملات في السودان — السوق الموازي والسعر الرسمي';

  const desc = usd
    ? `أسعار العملات في السودان ${W(d)} ${day}: الدولار ${fmt(usd.par)} جنيه في السوق الموازي و${fmt(usd.off)} في السعر الرسمي، مع الريال السعودي والدرهم واليورو والجنيه المصري والقطري والفارق بين السعرين.`
    : 'أسعار الدولار والريال السعودي والدرهم الإماراتي واليورو والجنيه المصري في السودان، السوق الموازي والسعر الرسمي.';

  const faq = [];

  if (usd) {
    faq.push({
      q: 'كم سعر الدولار في السودان اليوم؟',
      a: `سعر الدولار الأمريكي ${W(d)} (${day}) هو ${fmt(usd.par)} جنيه سوداني في السوق الموازي و${fmt(usd.off)} جنيه في السعر الرسمي.`
    });
  }

  if (sar) {
    faq.push({
      q: 'كم سعر الريال السعودي في السودان اليوم؟',
      a: `سعر الريال السعودي ${W(d)} (${day}) هو ${fmt(sar.par)} جنيه سوداني في السوق الموازي و${fmt(sar.off)} جنيه في السعر الرسمي.`
    });
  }

  faq.push({
    q: 'ما الفرق بين السعر الرسمي وسعر السوق الموازي؟',
    a: DIFF_TEXT
  });

  faq.push({
    q: 'كل كم يتم تحديث أسعار العملات؟',
    a: UPDATE_TEXT
  });

  faq.push({
    q: 'من أين تأتي أسعار الصرف في هذا الموقع؟',
    a: SOURCE_TEXT
  });

  const lead = usd
    ? `سعر الدولار في السودان ${W(d)} (${esc(day)}): <strong>${fmt(usd.par)}</strong> جنيه سوداني في السوق الموازي، و<strong>${fmt(usd.off)}</strong> جنيه في السعر الرسمي، بفارق <strong>${pct(usd.gap)}%</strong> بين السعرين.${sar ? ` وسعر الريال السعودي في الموازي <strong>${fmt(sar.par)}</strong> جنيه.` : ''}${esc(lastChangeSentence(d))}`
    : 'أسعار العملات في السودان مقابل الجنيه السوداني في السوق الموازي والسعر الرسمي.';

  return layout({
    title,
    desc,
    path: '/',
    d,

    jsonld: [
      siteLd(),
      pageLd(title, desc, '/', d, 'CollectionPage'),
      datasetLd(d),
      faqLd(faq)
    ],

    body: (ads) => `
<h1>أسعار العملات في السودان${isFresh(d) ? ' اليوم' : ''}</h1>

<p class="lead">${lead}</p>

<p class="meta">
  <time datetime="${esc(d.updatedAt || '')}">آخر تحديث: ${esc(fullOf(d))}</time>
  · المصدر: ${esc(SITE.sourceName)}
  <button type="button" onclick="location.reload()">🔄 تحديث الصفحة</button>
</p>

<section>
  <h2>جدول أسعار الصرف مقابل الجنيه السوداني</h2>
  ${ratesTable(rows, 'سعر وحدة واحدة من كل عملة بالجنيه السوداني (SDG)')}
</section>

${ads ? AD_BANNER + AD_NATIVE + AD_SMARTLINK : ''}

<section>
  <h2>ما الفرق بين السعر الرسمي وسعر السوق الموازي؟</h2>
  <p>${esc(DIFF_TEXT)}</p>
</section>

${historyBlock(d)}
${faqBlock(faq)}

<section>
  <h2>تفاصيل كل عملة</h2>
  <div class="related">
    ${rows.map((r) => `<a href="/${r.slug}">سعر ${esc(r.short)} في السودان</a>`).join('')}
  </div>
</section>
`
  });
}


/* ---------- صفحة عملة ---------- */

function currencyPage(slug, d) {
  const c = CURRENCIES[slug];
  const par = d.markets.parallel[c.code];
  const off = d.markets.official[c.code];
  const gap = gapPct(par, off);
  const day = dayOf(d);
  const path = '/' + slug;
  const rel = gap > 0 ? 'أعلى' : 'أقل';

  const title = `سعر ${c.short} في السودان ${W(d)}: ${fmt(par)} جنيه (الموازي) و${fmt(off)} (الرسمي)`;

  const desc = `سعر ${c.short} في السودان ${W(d)} ${day}: ${fmt(par)} جنيه سوداني في السوق الموازي و${fmt(off)} في السعر الرسمي. جدول تحويل جاهز والفارق بين السعرين ووقت آخر تحديث.`;

  const amounts = [1, 10, 50, 100, 500, 1000];

  const convRows = amounts.map((n) =>
    `<tr><th scope="row">${fmt(n)} ${esc(c.unitName)}</th><td>${fmt(n * par)}</td><td>${fmt(n * off)}</td></tr>`
  ).join('');

  const faq = [
    {
      q: `كم سعر ${c.short} في السودان اليوم؟`,
      a: `سعر ${c.name} الواحد ${W(d)} (${day}) هو ${fmt(par)} جنيه سوداني في السوق الموازي و${fmt(off)} جنيه في السعر الرسمي.`
    },
    {
      q: `كم يساوي 100 ${c.unitName} بالجنيه السوداني؟`,
      a: `100 ${c.unitName} تساوي ${fmt(100 * par)} جنيه سوداني بسعر السوق الموازي، و${fmt(100 * off)} جنيه بالسعر الرسمي (حسب تحديث ${day}).`
    },
    {
      q: 'لماذا يختلف السعر الموازي عن السعر الرسمي؟',
      a: DIFF_TEXT
    },
    {
      q: 'من أين تأتي هذه الأسعار ومتى تُحدَّث؟',
      a: `${SOURCE_TEXT} ${UPDATE_TEXT}`
    }
  ];

  const others = ORDER.filter(
    (s) =>
      s !== slug &&
      (d.markets.parallel[CURRENCIES[s].code] ||
        d.markets.official[CURRENCIES[s].code])
  );

  return layout({
    title,
    desc,
    path,
    d,

    jsonld: [
      siteLd(),
      pageLd(title, desc, path, d),
      crumbLd([
        [SITE.name, '/'],
        [`سعر ${c.short}`, path]
      ]),
      faqLd(faq)
    ],

    body: (ads) => `
<p class="bc"><a href="/">${esc(SITE.name)}</a> › سعر ${esc(c.short)}</p>

<h1>سعر ${esc(c.short)} في السودان${isFresh(d) ? ' اليوم' : ''}</h1>

<p class="lead">
  سعر ${esc(c.name)} الواحد ${W(d)} (${esc(day)}):
  <strong>${fmt(par)}</strong> جنيه سوداني في السوق الموازي،
  و<strong>${fmt(off)}</strong> جنيه في السعر الرسمي
  ${Number.isFinite(gap)
    ? `، أي أن الموازي ${rel} من الرسمي بنحو <strong>${pct(Math.abs(gap))}%</strong>`
    : ''}.
</p>

<p class="meta">
  <time datetime="${esc(d.updatedAt || '')}">آخر تحديث: ${esc(fullOf(d))}</time>
  · المصدر: ${esc(SITE.sourceName)}
  <button type="button" onclick="location.reload()">🔄 تحديث الصفحة</button>
</p>

<div class="cards">
  <div class="card par">
    <small>${c.flag} السوق الموازي</small>
    <b>${fmt(par)}</b>
    <small>جنيه سوداني</small>
  </div>

  <div class="card off">
    <small>${c.flag} السعر الرسمي</small>
    <b>${fmt(off)}</b>
    <small>جنيه سوداني</small>
  </div>
</div>

${ads ? AD_BANNER : ''}

<section>
  <h2>تحويل ${esc(c.name)} إلى جنيه سوداني</h2>

  <div class="calc">
    <label>
      المبلغ بـ${esc(c.unitName)}
      <input id="amt" type="number" inputmode="decimal" min="0" value="100">
    </label>

    <label>
      السوق
      <select id="mk">
        <option value="p">الموازي</option>
        <option value="o">الرسمي</option>
      </select>
    </label>

    <output id="res" aria-live="polite"></output>
  </div>

  <div class="tw">
    <table>
      <caption>جدول تحويل ${esc(c.unitName)} إلى جنيه سوداني (حسب تحديث ${esc(day)})</caption>
      <thead>
        <tr>
          <th scope="col">المبلغ</th>
          <th scope="col">بالموازي (جنيه)</th>
          <th scope="col">بالرسمي (جنيه)</th>
        </tr>
      </thead>
      <tbody>${convRows}</tbody>
    </table>
  </div>
</section>

${ads ? AD_NATIVE + AD_SMARTLINK : ''}

<section>
  <h2>${esc(c.name)} في السودان</h2>
  <p>${esc(c.note)}</p>
  <p>
    ${Number.isFinite(gap)
      ? `سعر ${esc(c.short)} في السوق الموازي اليوم ${rel} من السعر الرسمي بنحو ${pct(Math.abs(gap))}%. `
      : ''}
    ${esc(DIFF_TEXT)}
  </p>
</section>

${slug === 'usd' ? historyBlock(d) : ''}
${faqBlock(faq)}

<section>
  <h2>أسعار عملات أخرى</h2>
  <div class="related">
    ${others.map((s) => `<a href="/${s}">${CURRENCIES[s].flag} سعر ${esc(CURRENCIES[s].short)}</a>`).join('')}
    <a href="/">كل العملات</a>
  </div>
</section>

<script>
(function(){
  var P=${Number(par) || 0},
      O=${Number(off) || 0},
      a=document.getElementById('amt'),
      m=document.getElementById('mk'),
      r=document.getElementById('res');

  function f(n){
    return n.toLocaleString('en-US',{maximumFractionDigits:2});
  }

  function u(){
    var v=parseFloat(a.value);

    if(!(v>=0)){
      r.textContent='';
      return;
    }

    r.textContent=f(v)+' ${esc(c.unitName)} = '+f(v*(m.value==='p'?P:O))+' جنيه سوداني';
  }

  a.addEventListener('input',u);
  m.addEventListener('change',u);
  u();
})();
</script>
`
  });
}


/* ---------- المنهجية ---------- */

function methodology(d) {
  const title = 'منهجية أسعار العملات في السودان: المصدر وطريقة التحديث والدقة';

  const desc = 'كيف نجمع أسعار الصرف في السودان، من أين تأتي، متى تتحدث، كيف نحسب الفارق بين الرسمي والموازي، وحدود دقة البيانات وطريقة الاستشهاد بها.';

  const faq = [
    {
      q: 'من أين تأتي أسعار الصرف في هذا الموقع؟',
      a: SOURCE_TEXT
    },
    {
      q: 'كيف يُحسب الفارق بين السعر الرسمي والموازي؟',
      a: DIFF_TEXT
    }
  ];

  return layout({
    title,
    desc,
    path: '/methodology',
    d,
    ads: false,

    jsonld: [
      siteLd(),
      pageLd(title, desc, '/methodology', d),
      crumbLd([
        [SITE.name, '/'],
        ['منهجية الأسعار', '/methodology']
      ]),
      faqLd(faq)
    ],

    body: () => `
<p class="bc"><a href="/">${esc(SITE.name)}</a> › منهجية الأسعار</p>

<h1>منهجية أسعار العملات</h1>

<p class="lead">
  هذه الصفحة تشرح من أين تأتي الأسعار وكيف تُعرض وما حدود دقتها،
  حتى تعرف متى تعتمد عليها ومتى تتحقق من مصدر آخر.
</p>

<section>
  <h2>مصدر البيانات</h2>
  <p>${esc(SOURCE_TEXT)}</p>
  <p>
    المصدر:
    <a href="${esc(SITE.sourceUrl)}" rel="noopener nofollow">${esc(SITE.sourceName)}</a>.
  </p>
</section>

<section>
  <h2>كيف ومتى تُحدَّث الأسعار؟</h2>
  <p>${esc(UPDATE_TEXT)}</p>
  <p>إذا تعذّر الاتصال بالمصدر مؤقتًا نعرض آخر نسخة محفوظة، ونكتب ذلك بوضوح في أعلى الصفحة مع تاريخ النسخة.</p>
  <p>
    آخر تحديث للبيانات وقت كتابة هذه الصفحة:
    <time datetime="${esc(d.updatedAt || '')}">${esc(fullOf(d))}</time>.
  </p>
</section>

<section>
  <h2>السعر الرسمي والسوق الموازي</h2>
  <p>${esc(DIFF_TEXT)}</p>
</section>

<section>
  <h2>حدود الدقة</h2>
  <p>
    الأسعار المعروضة للاسترشاد فقط. تختلف أسعار الصرف الفعلية بين المدن
    والصرافات والبنوك وبين الشراء والبيع، وقد تتغير خلال اليوم.
    هذا الموقع لا يبيع ولا يشتري العملات ولا يقدّم نصيحة مالية.
  </p>
</section>

<section>
  <h2>تصحيح الأخطاء</h2>
  <p>
    ${SITE.contactEmail
      ? `إذا لاحظت سعرًا غير صحيح راسلنا على <a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a> وسنراجعه.`
      : 'إذا لاحظت سعرًا غير صحيح فبلّغنا لنراجعه، ونصحّح أي خطأ نتأكد منه.'}
  </p>
</section>

<section>
  <h2>استخدام البيانات والاستشهاد</h2>
  <p>
    تتوفر الأسعار بصيغة JSON على
    <a href="/rates.json">${esc(abs('/rates.json'))}</a>
    وفيها حقل <code>updatedAt</code> بوقت آخر تحديث.
    عند الاستشهاد بالأسعار اذكر اسم الموقع ورابط الصفحة ووقت آخر تحديث،
    لأن الأسعار تتغير.
  </p>
</section>
`
  });
}

function notFound(d) {
  return layout({
    title: 'الصفحة غير موجودة',
    desc: 'الصفحة المطلوبة غير موجودة.',
    path: '/404',
    d,
    ads: false,
    noindex: true,
    jsonld: [],

    body: () =>
      `<h1>الصفحة غير موجودة</h1><p>الرابط غير صحيح. يمكنك العودة إلى <a href="/">أسعار العملات</a>.</p>`
  });
}

// صفحة «غير متاحة»: تُستخدم عند غياب الأسعار الصالحة لهذه الصفحة (لا تُفهرس)
function unavailable(d, path, label) {
  return layout({
    title: `أسعار ${label} غير متاحة مؤقتًا`,
    desc: `أسعار ${label} غير متاحة الآن.`,
    path,
    d,
    ads: false,
    noindex: true,
    jsonld: [],

    body: () =>
      `<h1>أسعار ${esc(label)} غير متاحة مؤقتًا</h1><p>لا تتوفر الآن أسعار صالحة لهذه الصفحة، ولا نعرض قيمًا قديمة حتى لا تُعتمد على أنها حالية. حاول بعد قليل أو افتح <a href="/">صفحة كل العملات</a>.</p>`
  });
}


/* ---------- ملفات خاصة ---------- */

function sitemap(d) {
  const last = d.updatedAt ? d.updatedAt.slice(0, 10) : '';

  const ready = d.fromSnapshot
    ? []
    : ORDER.filter(
        (slug) =>
          d.markets.parallel[CURRENCIES[slug].code] > 0 &&
          d.markets.official[CURRENCIES[slug].code] > 0
      );

  const urls = ['/', ...ready.map((s) => '/' + s), '/methodology'];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${abs(u)}</loc>${last && !d.fromSnapshot ? `<lastmod>${last}</lastmod>` : ''}</url>`
  )
  .join('\n')}
</urlset>
`;
}

function robots() {
  const ai = [
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
    'Google-Extended',
    'Applebot-Extended',
    'CCBot'
  ];

  return `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

# زواحف وأدوات الذكاء الاصطناعي: مسموح لها بقراءة الأسعار والاستشهاد بها
${ai.map((b) => `User-agent: ${b}\nAllow: /\n`).join('\n')}
Sitemap: ${abs('/sitemap.xml')}
`;
}

function llms(d) {
  const rows = rowsFor(d).filter((r) => r.par > 0 && r.off > 0);

  return `# ${SITE.name}

> موقع عربي يعرض أسعار صرف الجنيه السوداني (SDG) مقابل الدولار الأمريكي والريال السعودي والدرهم الإماراتي واليورو والجنيه المصري والريال القطري، في السوق الموازي والسعر الرسمي، مع وقت آخر تحديث لكل سعر.

ملاحظات للاستشهاد:
- الأسعار تتغير؛ اذكر دائمًا وقت آخر تحديث (الحقل updatedAt في ${abs('/rates.json')} أو الوقت الظاهر أعلى الصفحة).
- الأسعار للاسترشاد وليست عرض بيع أو شراء ولا نصيحة مالية.
- المصدر الأصلي للبيانات: ${SITE.sourceName}. تفاصيل المنهجية في ${abs('/methodology')}.
- صيغة الاستشهاد المقترحة: «${SITE.name} — ${SITE.url} — حسب آخر تحديث».

## الصفحات
- [الأسعار اليوم](${abs('/')}): جدول كل العملات مقابل الجنيه السوداني، الموازي والرسمي والفارق بينهما.
${rows.map((r) => `- [سعر ${r.short}](${abs('/' + r.slug)}): سعر ${r.unitName} اليوم، جدول تحويل جاهز، وأسئلة شائعة.`).join('\n')}
- [منهجية الأسعار](${abs('/methodology')}): مصدر البيانات وطريقة التحديث وحدود الدقة.

## البيانات
- [rates.json](${abs('/rates.json')}): الأسعار الحالية بصيغة JSON (العملة بالجنيه السوداني، السوق الموازي والرسمي، ووقت التحديث).
`;
}

function ratesJson(d) {
  const out = {
    site: SITE.name,
    url: SITE.url,
    base: 'SDG',
    updatedAt: d.updatedAt,
    status: dataStatus(d),
    source: SITE.sourceName,
    sourceUrl: SITE.sourceUrl,
    fromSavedCopy: d.fromSnapshot || d.fromCache,
    note: 'قيمة وحدة واحدة من العملة بالجنيه السوداني. للاسترشاد فقط.',
    markets: d.markets,
    gapPercent: {}
  };

  for (const code of Object.keys(d.markets.parallel)) {
    const g = gapPct(
      d.markets.parallel[code],
      d.markets.official[code]
    );

    if (Number.isFinite(g)) {
      out.gapPercent[code] = Math.round(g * 10) / 10;
    }
  }

  return JSON.stringify(out, null, 2);
}

module.exports = {
  home,
  currencyPage,
  methodology,
  notFound,
  unavailable,
  sitemap,
  robots,
  llms,
  ratesJson
};