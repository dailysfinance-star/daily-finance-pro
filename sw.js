/* Finance Pro v4.7 — service worker (Main సైట్ + Passbook సైట్ రెండింటికీ ఇదే ఫైల్; కాష్ పేర్లు సైట్ వారీగా వేరు)
   • తెరిచే వేగం: యాప్ ఫైల్ ఫోన్‌లోని కాపీ నుంచి వెంటనే తెరుచుకుంటుంది (నెట్ కోసం ఆగదు); వెనుక తాజా వెర్షన్ డౌన్‌లోడ్ అవుతుంది.
   • కొత్త వెర్షన్ దొరికితే: యాప్ తెరిచిన మొదటి 5 సెకన్లలో (మీరు ఏమీ నొక్కకపోతే) తనంతట తానే కొత్తదానికి మారుతుంది; లేకపోతే తర్వాత తెరిచినప్పుడు.
   • ఆఫ్‌లైన్ అయినా చివరిసారి సేవ్ అయిన కాపీతో పనిచేస్తుంది (పాస్‌బుక్ లింక్ కూడా).
   • ఇదే ఆరిజిన్ GET అభ్యర్థనలు మాత్రమే — Firebase / Google / WhatsApp కాల్స్‌ను ఇది ఎప్పుడూ ముట్టుకోదు. */
const SC = new URL(self.registration.scope).pathname.replace(/[^a-z0-9]+/gi, '-');   // ఒకే ఆరిజిన్‌లో Main + Passbook సైట్లు ఉంటే కాష్‌లు కలవవు
const V = 'dfp' + SC + 'v63a';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'customer.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-pb-192.png', 'icon-pb-512.png', 'hostel.html', 'hostel.webmanifest', 'icon-hs-192.png', 'myhostel.html', 'myhostel.webmanifest', 'icon-me-192.png'];
const HP = u => (/\/((?:my)?hostel)(?:\.html)?$/.exec(new URL(u).pathname) || [])[1], HS = u => !!HP(u), NAV = u => HS(u) ? HP(u) + '.html' : 'index.html';   // 🏨 హాస్టల్ పేజీ వేరే ఫైల్
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && (k.startsWith('dfp' + SC) || /^dfp-v\d/.test(k))).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function same(a, b) {                        // ఫైల్ నిజంగా మారిందా? (ETag ఉంటే అదే; లేకపోతే బైట్లు పోల్చు)
  const ea = a.headers.get('etag'), eb = b.headers.get('etag');
  if (ea && eb) return ea === eb;
  const [x, y] = await Promise.all([a.clone().arrayBuffer(), b.clone().arrayBuffer()]);
  if (x.byteLength !== y.byteLength) return false;
  const u = new Uint8Array(x), v = new Uint8Array(y);
  for (let i = 0; i < u.length; i++) if (u[i] !== v[i]) return false;
  return true;
}
async function refresh(r) {                         // నెట్ నుంచి తాజాది తెచ్చి కాపీ మార్చు; మారితే పేజీలకు చెప్పు
  const cache = await caches.open(V), nav = r.mode === 'navigate', key = nav ? NAV(r.url) : r;
  const old = await cache.match(key, { ignoreSearch: true });
  const res = await fetch(nav ? key : r, { cache: 'no-cache' });
  if (!res || !res.ok) return res;
  const changed = old ? !(await same(old, res)) : false;
  await cache.put(key, res.clone());
  if (changed && (nav || /\/index\.html$/.test(new URL(r.url).pathname))) { const cs = await self.clients.matchAll({ type: 'window' }), pg = nav ? NAV(r.url) : 'index.html'; cs.forEach(c => { if (NAV(c.url) === pg) c.postMessage({ upd: 1 }); }); }
  return res;
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return;   // వేరే సైట్ (Main ↔ Passbook) అభ్యర్థనలను ముట్టుకోదు
  const LV = (/\/(app-config|partners)\.json$/.exec(u.pathname) || [])[1];
  if (LV) {                 // యజమాని సెట్టింగ్స్ (Drive / 📣 ప్రకటనలు), Our Partners లిస్ట్: ఎప్పుడూ తాజాది ముందు, నెట్ లేకపోతే కాపీ
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(LV + '.json', cp)).catch(() => {}); } return res; })
      .catch(async () => (await caches.match(LV + '.json')) || Response.error()));
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(r.mode === 'navigate' ? NAV(r.url) : r, { ignoreSearch: true });
    const net = refresh(r);
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }       // కాపీ ఉంది → వెంటనే చూపు, వెనుక అప్‌డేట్
    try { const res = await net; if (res) return res; } catch (err) {}
    return (r.mode === 'navigate' && !HS(r.url) ? (await caches.match('index.html')) || (await caches.match('./')) : undefined) || Response.error();
  })());
});
