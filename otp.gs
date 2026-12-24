/**
 * 🔑 Finance Pro — ఉచిత OTP (Gmail · ₹0 · SMS లేదు): "OTP తో లాగిన్" + "PIN మర్చిపోయారా?"
 * ----------------------------------------------------------------------------------------------
 * ⚠️ ఈ ఫైల్‌ను (ముఖ్యంగా కీ పెట్టాక) GitHub లో పెట్టవద్దు, ఎవరికీ పంపవద్దు. ఇది Google Apps Script లో మాత్రమే ఉండాలి.
 *
 * సెటప్ (మీరు ఒక్కసారి మాత్రమే — ఏజెంట్లకు ఏ పనీ లేదు). ఫోన్ Chrome లో ⋮ → "Desktop site" ఆన్ చేసుకోండి:
 *  1) console.firebase.google.com → daily-finance-sync → ⚙️ Project settings → Service accounts →
 *     "Generate new private key" → Generate key. ఒక .json ఫైల్ డౌన్‌లోడ్ అవుతుంది. దాన్ని తెరిచి మొత్తం టెక్స్ట్ కాపీ చేయండి.
 *  2) script.google.com → New project → పేరు "Finance Pro OTP" → ఉన్న కోడ్ తీసేసి ఈ ఫైల్ మొత్తం అతికించండి.
 *  3) ఈ వివరణ కింద మొదటి లైన్ (SERVICE_ACCOUNT) లో = తర్వాత ఉన్న {} తీసేసి, అక్కడ .json టెక్స్ట్ అతికించండి → 💾 Save.
 *  4) పైన ఫంక్షన్ "setup" → ▶ Run → Review permissions → మీ ఖాతా → Advanced → Go to … → Allow.
 *     కింద Execution log లో "✅ Firebase OK" రావాలి.
 *  5) Deploy → New deployment → ⚙️ Web app → Execute as: Me · Who has access: Anyone → Deploy → Web app URL (…/exec).
 *  6) ఆ URL ను ఒక్కసారి Chrome లో తెరవండి. "✅ OTP సిద్ధం" అని వస్తే అయిపోయింది — యాప్ దానంతట అదే తెలుసుకుంటుంది.
 *  7) డౌన్‌లోడ్ అయిన .json ఫైల్‌ను ఫోన్ నుంచి డిలీట్ చేయండి.
 *
 * కోడ్ మార్చాక: Deploy → Manage deployments → ✏️ → Version: New version → Deploy (URL మారదు).
 * Gmail ఉచిత పరిమితి: మీ ఖాతా నుంచి రోజుకు ~100 మెయిల్స్ (రిమైండర్లతో కలిపి). అయిపోతే యాప్ వేరే దారి చూపిస్తుంది.
 */
const SERVICE_ACCOUNT = {};
const MY_URL = '';   // మామూలుగా ఖాళీ. స్టెప్ 6 లో "URL" గురించి చెబితే మాత్రమే …/exec URL ఇక్కడ పెట్టండి

const DB_URL = 'https://daily-finance-sync-default-rtdb.asia-southeast1.firebasedatabase.app', API_KEY = 'AIzaSyDprB5h4fc-s6vVcdyogSlVgKYXVQ2-G14';
const REG = 'dir/0000000000';            // యాప్ ఇక్కడి నుంచి ఈ స్క్రిప్ట్ URL తెలుసుకుంటుంది
const TTL = 10 * 60, TTL_OWN = 30 * 60;  // OTP గడువు (సెకన్లు): Gmail 10 ని. · యజమాని WhatsApp 30 ని.
const GAP = 45, PER_HOUR = 5, PER_DAY = 10, TRIES = 5;
const AUTH = 'https://identitytoolkit.googleapis.com/v1/';

function setup() {
  if (!SERVICE_ACCOUNT.private_key) throw new Error('స్టెప్ 3: SERVICE_ACCOUNT లో .json టెక్స్ట్ అతికించలేదు');
  users_({ email: ['nobody@example.com'] });
  db_('get', REG);
  console.log('✅ Firebase OK (' + SERVICE_ACCOUNT.project_id + ') · ఈరోజు ఇంకా పంపగల మెయిల్స్: ' + MailApp.getRemainingDailyQuota());
  if (MY_URL) console.log(register_() || '✅ URL నమోదైంది');
  else console.log('ఇప్పుడు: Deploy → New deployment → Web app → వచ్చిన URL ను ఒక్కసారి Chrome లో తెరవండి.');
}

function doGet() {
  let bad = '';
  try { bad = SERVICE_ACCOUNT.private_key ? register_() : 'SERVICE_ACCOUNT ఖాళీగా ఉంది (స్టెప్ 3)'; } catch (e) { bad = String(e.message || e); }
  const h = bad ? '<h2>⚠️ ఇంకా సిద్ధం కాలేదు</h2><p>' + esc_(bad) + '</p>' : '<h2>✅ OTP సిద్ధం</h2><p>Finance Pro లో "OTP తో లాగిన్", "PIN మర్చిపోయారా?" ఇప్పుడు పనిచేస్తాయి. ఈ పేజీ మూసేయండి.</p>';
  return HtmlService.createHtmlOutput('<div style="font-family:sans-serif;padding:24px;line-height:1.6">' + h + '</div>').setTitle('Finance Pro OTP').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function register_() {
  const u = MY_URL || ScriptApp.getService().getUrl() || '';
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(u)) return 'Web app URL దొరకలేదు. …/exec URL ను కోడ్ లో MY_URL దగ్గర పెట్టి, New version Deploy చేయండి.';
  const cur = db_('get', REG);
  if (!cur || cur.otp !== u) db_('put', REG, { otp: u, t: Date.now() });
  return '';
}

function doPost(e) {
  let o;
  try { o = api_(JSON.parse(e.postData.contents)); }
  catch (x) { console.error(x && x.stack || x); o = { ok: 0, e: 'FAIL' }; }
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function api_(b) {
  if (!b || typeof b !== 'object') return { ok: 0, e: 'BAD' };
  if (!SERVICE_ACCOUNT.private_key) return { ok: 0, e: 'SETUP' };
  if (b.a === 'own') return own_(b);
  if (b.a !== 'send' && b.a !== 'verify') return { ok: 0, e: 'BAD' };
  const u = find_(b.id);
  if (!u) return { ok: 0, e: 'NO_USER' };
  return b.a === 'send' ? send_(u) : verify_(u, b.code);
}

// ---------------------------------------------------------------- 📧 OTP పంపడం
function send_(u) {
  const wa = ownerWa_();
  if (MailApp.getRemainingDailyQuota() < 1) return { ok: 0, e: 'QUOTA', wa: wa };
  const lim = limit_(u.localId); if (lim) { lim.wa = wa; return lim; }
  const code = issue_('c:' + u.localId, TTL), s = code.slice(0, 3) + ' ' + code.slice(3);
  try {
    MailApp.sendEmail({
      to: u.email, name: 'Finance Pro', subject: code + ' — Finance Pro OTP',
      body: 'మీ Finance Pro OTP: ' + code + '\n10 నిమిషాలు పనిచేస్తుంది. ఎవరికీ చెప్పకండి.\n\nYour Finance Pro OTP: ' + code + '\nValid for 10 minutes. Never share it with anyone.\n\nమీరు అడగకపోతే ఈ మెయిల్ వదిలేయండి. If you did not ask for this, ignore this email.',
      htmlBody: '<div style="font-family:Arial,sans-serif;max-width:460px;color:#1c2533;font-size:15px;line-height:1.6"><p><b>Finance Pro</b> — మీ OTP / Your OTP</p>' +
        '<p style="font-size:34px;font-weight:800;letter-spacing:6px;background:#f3f0ff;color:#5b21b6;border-radius:12px;padding:14px;text-align:center;margin:8px 0">' + s + '</p>' +
        '<p>10 నిమిషాలు పనిచేస్తుంది. <b>ఎవరికీ చెప్పకండి.</b><br>Valid for 10 minutes. <b>Never share it with anyone.</b></p>' +
        '<p style="color:#64748b;font-size:13px">మీరు అడగకపోతే ఈ మెయిల్ వదిలేయండి. If you did not ask for this, ignore this email.</p></div>'
    });
  } catch (x) { console.error(x); CacheService.getScriptCache().remove('c:' + u.localId); return { ok: 0, e: 'MAIL', wa: wa }; }
  return { ok: 1, to: mask_(u.email), gap: GAP, wa: wa };
}
// 💬 యజమాని (Admin జాబితాలో "🔑 OTP") → కోడ్ యజమానికి వస్తుంది → WhatsApp లో ఏజెంట్‌కు పంపుతారు
function own_(b) {
  const adm = String(db_('get', 'subcfg/adm') || '').toLowerCase();
  const r = UrlFetchApp.fetch(AUTH + 'accounts:lookup?key=' + API_KEY, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: String(b.t || '') }), muteHttpExceptions: true });
  const me = r.getResponseCode() === 200 ? (JSON.parse(r.getContentText()).users || [])[0] : null;
  if (!adm || !me || String(me.email || '').toLowerCase() !== adm) return { ok: 0, e: 'DENIED' };
  const u = users_({ localId: [String(b.u || '')] }); if (!u) return { ok: 0, e: 'NO_USER' };
  return { ok: 1, code: issue_('o:' + u.localId, TTL_OWN) };
}

// ---------------------------------------------------------------- ✅ OTP సరిచూడటం → ఒక్కసారి వాడే Firebase లాగిన్ టోకెన్
function verify_(u, code) {
  const C = CacheService.getScriptCache(), K = ['c:' + u.localId, 'o:' + u.localId], lock = LockService.getScriptLock();   // c = Gmail OTP · o = యజమాని WhatsApp OTP
  lock.waitLock(10000);
  try {
    const d = String(code || '').replace(/\D/g, ''); let left = 0, hit = false;
    K.forEach(function (k) {
      const c = JSON.parse(C.get(k) || 'null'); if (!c || Date.now() > c.x || c.n >= TRIES) return;
      if (hash_(d, c.s) === c.h) { hit = true; return; }
      c.n++; left = Math.max(left, TRIES - c.n); C.put(k, JSON.stringify(c), Math.max(1, Math.ceil((c.x - Date.now()) / 1000)));
    });
    if (!hit) return left ? { ok: 0, e: 'WRONG', left: left } : { ok: 0, e: 'EXPIRED' };
    C.removeAll(K);   // ఒక్కసారే పనిచేస్తుంది
  } finally { lock.releaseLock(); }
  const now = Math.floor(Date.now() / 1000), em = SERVICE_ACCOUNT.client_email;
  return { ok: 1, uid: u.localId, em: u.email, ct: jwt_({ iss: em, sub: em, aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit', iat: now, exp: now + 300, uid: u.localId }) };
}
function issue_(key, ttl) {
  // UUID (సురక్షిత యాదృచ్ఛికం) నుంచి 6 అంకెలు
  const code = ('00000' + parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 1000000).slice(-6), s = Utilities.getUuid();
  CacheService.getScriptCache().put(key, JSON.stringify({ h: hash_(code, s), s: s, n: 0, x: Date.now() + ttl * 1000 }), ttl);
  return code;
}
function limit_(uid) {   // 45 సెకన్లకు ఒకటి · గంటకు 5 · రోజుకు 10
  const P = PropertiesService.getScriptProperties(), k = 'r:' + uid, now = Date.now(), lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const L = JSON.parse(P.getProperty(k) || '[]').filter(function (t) { return now - t < 864e5; });
    const last = L[L.length - 1] || 0;
    if (now - last < GAP * 1000) return { ok: 0, e: 'WAIT', s: Math.ceil((GAP * 1000 - (now - last)) / 1000) };
    if (L.length >= PER_DAY || L.filter(function (t) { return now - t < 36e5; }).length >= PER_HOUR) return { ok: 0, e: 'MANY' };
    L.push(now); P.setProperty(k, JSON.stringify(L));
    return null;
  } finally { lock.releaseLock(); }
}

// ---------------------------------------------------------------- Firebase (service account)
function find_(id) {   // మొబైల్ / Gmail → నిజమైన Firebase ఖాతా. Gmail ఎప్పుడూ Firebase ఖాతా నుంచే తీసుకుంటాం
  id = String(id || '').trim().toLowerCase();
  if (id.indexOf('@') > 0) return id.length <= 120 ? users_({ email: [id] }) : null;
  const m = id.replace(/\D/g, '').slice(-10); if (m.length !== 10 || m === '0000000000') return null;
  const d = db_('get', 'dir/' + m);
  return d && d.u ? users_({ localId: [String(d.u)] }) : null;
}
function users_(q) {
  const r = UrlFetchApp.fetch(AUTH + 'projects/' + SERVICE_ACCOUNT.project_id + '/accounts:lookup', { method: 'post', contentType: 'application/json', payload: JSON.stringify(q), headers: { Authorization: 'Bearer ' + token_() }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Firebase Auth ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 200));
  const u = (JSON.parse(r.getContentText()).users || [])[0];
  return u && u.email && !u.disabled ? u : null;
}
function db_(method, path, val) {
  const o = { method: method, headers: { Authorization: 'Bearer ' + token_() }, muteHttpExceptions: true };
  if (val !== undefined) { o.contentType = 'application/json'; o.payload = JSON.stringify(val); }
  const r = UrlFetchApp.fetch(DB_URL + '/' + path + '.json', o);
  if (r.getResponseCode() !== 200) throw new Error('Firebase DB ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 200));
  return JSON.parse(r.getContentText());
}
function ownerWa_() { try { return String(db_('get', 'subcfg/wa') || '').replace(/\D/g, '').slice(-10); } catch (e) { return ''; } }
function token_() {
  const C = CacheService.getScriptCache(), t = C.get('at'); if (t) return t;
  const now = Math.floor(Date.now() / 1000), aud = 'https://oauth2.googleapis.com/token';
  const a = jwt_({ iss: SERVICE_ACCOUNT.client_email, aud: aud, iat: now, exp: now + 3600, scope: 'https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' });
  const r = UrlFetchApp.fetch(aud, { method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: a }, muteHttpExceptions: true });
  const j = JSON.parse(r.getContentText()); if (!j.access_token) throw new Error('Service account key పనిచేయట్లేదు: ' + (j.error_description || j.error || r.getResponseCode()));
  C.put('at', j.access_token, 3000);
  return j.access_token;
}
function jwt_(p) {
  const b = function (x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); };
  const s = b(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b(JSON.stringify(p));
  return s + '.' + b(Utilities.computeRsaSha256Signature(s, SERVICE_ACCOUNT.private_key));
}
function hash_(code, salt) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + code)); }
function mask_(e) { return String(e).replace(/^(.{1,2})(.*)(@.*)$/, function (m, a, b, d) { return a + '•••' + b.slice(-1) + d; }); }
function esc_(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
