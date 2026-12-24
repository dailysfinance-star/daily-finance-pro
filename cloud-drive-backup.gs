/**
 * Finance Pro — (1) అందరి ఏజెంట్ల క్లౌడ్ డేటా ప్రతి రోజు మీ Google Drive లోకి (బ్యాక్‌ఎండ్ బ్యాకప్)
 *               (2) 💳 నెల ఫీజు రిమైండర్లు Gmail లో — ఏజెంట్లకు + మీకు రోజువారీ సారాంశం (₹0, SMS లేదు)   ← v4.9 కొత్తది
 * ----------------------------------------------------------------------------------------------
 * ఏజెంట్లు ఏమీ చేయక్కర్లేదు: Gmail / మొబైల్ నంబర్‌తో ఖాతా తెరిస్తే చాలు — వారి డేటా Firebase లో సేవ్ అవుతుంది,
 * ఈ స్క్రిప్ట్ ప్రతి రాత్రి అందరి డేటాను మీ Drive లోని "Finance Pro - Cloud Backup" ఫోల్డర్‌లో రోజువారీ కాపీగా పెడుతుంది (30 రోజులు).
 * ప్రతి ఏజెంట్‌కు ఒక ఫైల్: "<మొబైల్> - <పేరు> - <id>.json" — యాప్‌లోని Settings → Backup & data → Restore తో నేరుగా తెరవొచ్చు.
 *
 * సెటప్ (ఒక్కసారి, Firebase ప్రాజెక్ట్ ఉన్న అదే Google ఖాతాతో):
 *  1) script.google.com → New project → పేరు "Finance Pro Backup" → ఈ కోడ్ మొత్తం అతికించండి → 💾 Save
 *  2) ఎడమవైపు ⚙️ Project Settings → "Show appsscript.json manifest file in editor" ✅ టిక్ చేయండి
 *  3) Editor (< >) లో appsscript.json తెరిచి, అందులో ఉన్నదంతా తీసేసి, కింది MANIFEST భాగం అతికించండి → 💾 Save
 *  4) Code.gs తెరిచి, పైన ఫంక్షన్ జాబితాలో "setup" ఎంచుకుని ▶ Run → Review permissions → మీ ఖాతా → Advanced → Go to … → Allow
 *  5) అంతే. Execution log లో "✅ Backup … agents" వస్తే పనిచేసినట్టు. ఇకపై ప్రతి రోజు రాత్రి ~2 గంటలకు తనంతట తానే.
 *
 * ఇంతకుముందే ఇన్‌స్టాల్ చేశారా? కొత్త కోడ్ + కొత్త MANIFEST (send_mail కొత్తది) అతికించి, "setup" మళ్లీ ▶ Run → Allow. అంతే.
 *
 * 💳 రిమైండర్లు (యాప్‌లో ⚙️ "💼 సబ్‌స్క్రిప్షన్లు" లో ఫీజు ఆన్ చేసినప్పుడు మాత్రమే): ప్రతి ఉదయం ~9 గంటలకు —
 *    • ఏజెంట్ Gmail కు: గడువుకు 3 రోజుల ముందు, 1 రోజు ముందు, గడువు దాటిన రోజు, 3వ రోజు, 7వ రోజు (ఒక్కోటి ఒక్కసారే)
 *    • మీకు ఒక మెయిల్: త్వరలో ముగిసేవారు / ముగిసినవారు / "కట్టాను" అన్నవారు — ప్రతి ఒక్కరికీ 1-ట్యాప్ WhatsApp లింక్
 *    Gmail ఉచిత పరిమితి: రోజుకు ~100 మెయిల్స్ — అంతకంటే ఎక్కువైతే మిగతావి మరుసటి రోజు.
 *
 * MANIFEST (appsscript.json):
 * {
 *   "timeZone": "Asia/Kolkata",
 *   "runtimeVersion": "V8",
 *   "exceptionLogging": "STACKDRIVER",
 *   "oauthScopes": [
 *     "https://www.googleapis.com/auth/firebase.database",
 *     "https://www.googleapis.com/auth/userinfo.email",
 *     "https://www.googleapis.com/auth/script.external_request",
 *     "https://www.googleapis.com/auth/script.scriptapp",
 *     "https://www.googleapis.com/auth/drive",
 *     "https://www.googleapis.com/auth/script.send_mail"
 *   ]
 * }
 *
 * ఇది మీ Google ఖాతాలో మాత్రమే నడుస్తుంది (Web app కాదు, ఎవరికీ లింక్ లేదు). Firebase rules మార్చక్కర్లేదు —
 * ప్రాజెక్ట్ యజమానిగా మీ Google ఖాతాకు చదివే అనుమతి ఉంటుంది.
 */
const DB_URL = 'https://daily-finance-sync-default-rtdb.asia-southeast1.firebasedatabase.app';
const FOLDER = 'Finance Pro - Cloud Backup';
const KEEP_DAYS = 30;
const APP_NS = 'DAILY_FINANCE_PRO_V1';   // యాప్ "Restore" ఇదే గుర్తిస్తుంది
const BATCH = 10;                         // ఒకేసారి ఇంతమంది ఏజెంట్లు (సమాంతరంగా)

function setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['backupNow', 'backupMore', 'remindNow'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('backupNow').timeBased().everyDays(1).atHour(2).create();
  ScriptApp.newTrigger('remindNow').timeBased().everyDays(1).atHour(9).create();   // 💳 ఉదయం ~9
  backupNow();
  try { remindNow(); } catch (e) { console.log('💳 ' + e.message); }
}
function backupNow() { run_(false); }
function backupMore() { run_(true); }   // పెద్ద డేటా: 4.5 నిమిషాల తర్వాత ఆగి, నిమిషంలో మిగతాది (Apps Script 6 నిమిషాల పరిమితి)

function run_(cont) {
  const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;
  try {
    ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'backupMore') ScriptApp.deleteTrigger(t); });
    const t0 = Date.now(), P = PropertiesService.getScriptProperties();
    let st = cont ? JSON.parse(P.getProperty('bk_state') || 'null') : null;
    if (!st) {
      const day = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
      st = { day: day, ids: Object.keys(fb_(['bk.json?shallow=true'])[0] || {}).sort(), pos: 0, n: 0, bytes: 0 };
    }
    const root = folder_(DriveApp.getRootFolder(), FOLDER), dir = folder_(root, st.day);
    while (st.pos < st.ids.length) {
      if (Date.now() - t0 > 4.5 * 60000) { P.setProperty('bk_state', JSON.stringify(st)); ScriptApp.newTrigger('backupMore').timeBased().after(60 * 1000).create(); console.log('⏳ ' + st.pos + '/' + st.ids.length + ' — continuing in a minute'); return; }
      const part = st.ids.slice(st.pos, st.pos + BATCH);
      const vals = fb_(part.map(function (u) { return 'bk/' + encodeURIComponent(u) + '/d.json'; }));
      part.forEach(function (uid, i) {
        const d = vals[i]; if (!d || typeof d !== 'object') return;
        const data = {};
        Object.keys(d).forEach(function (ek) {
          const k = dec_(ek); if (k.indexOf('__j_') === 0 || typeof d[ek] !== 'string') return;
          try { data[k] = JSON.parse(d[ek]); } catch (e) {}
        });
        const ag = data.agent || {};
        const nm = [String(ag.ph || '').replace(/\D/g, '').slice(-10), String(ag.name || '').replace(/[\\\/:*?"<>|#%&{}$!'@+`=]+/g, '').trim().slice(0, 30), String(uid).slice(0, 8)].filter(String).join(' - ') + '.json';
        const body = JSON.stringify({ app: APP_NS, v: 1, at: Date.now(), src: 'cloud-backup', uid: uid, data: data });
        put_(dir, nm, body); st.n++; st.bytes += body.length;
      });
      st.pos += part.length;
    }
    try { put_(dir, '_mobile-directory.json', JSON.stringify(fb_(['dir.json'])[0] || {})); } catch (e) {}
    P.deleteProperty('bk_state');
    clean_(root);
    console.log('✅ Backup ' + st.day + ': ' + st.n + ' agents, ' + Math.round(st.bytes / 1024) + ' KB → Drive / ' + FOLDER + ' / ' + st.day);
  } finally { lock.releaseLock(); }
}
// Firebase REST (మీ Google ఖాతా టోకెన్‌తో) — ఒకేసారి చాలా (fetchAll = సమాంతరంగా)
function fb_(paths) {
  const tok = ScriptApp.getOAuthToken(), base = String(DB_URL).replace(/\/+$/, '');
  const reqs = paths.map(function (p) { return { url: base + '/' + p + (p.indexOf('?') >= 0 ? '&' : '?') + 'access_token=' + encodeURIComponent(tok), muteHttpExceptions: true }; });
  return UrlFetchApp.fetchAll(reqs).map(function (r, i) {
    const c = r.getResponseCode();
    if (c !== 200) throw new Error('Firebase ' + c + ' (' + paths[i] + '): ' + r.getContentText().slice(0, 200) + (c === 401 ? ' — appsscript.json లో firebase.database scope ఉందా? Firebase ప్రాజెక్ట్ ఉన్న Google ఖాతానేనా?' : ''));
    return JSON.parse(r.getContentText());
  });
}
function dec_(k) { return String(k).replace(/%([0-9A-F]{2})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); }); }
function folder_(parent, name) { const it = parent.getFoldersByName(name); return it.hasNext() ? it.next() : parent.createFolder(name); }
function put_(dir, name, text) {
  const it = dir.getFilesByName(name); while (it.hasNext()) it.next().setTrashed(true);   // అదే రోజు మళ్లీ నడిపితే పాతది తీసేసి కొత్తది
  dir.createFile(Utilities.newBlob(text, 'application/json', name));
}
function clean_(root) {
  const cut = Date.now() - KEEP_DAYS * 864e5, it = root.getFolders();
  while (it.hasNext()) {
    const f = it.next(), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f.getName());
    if (m && new Date(+m[1], +m[2] - 1, +m[3]).getTime() < cut) f.setTrashed(true);
  }
}

// ================================================================ 💳 నెల ఫీజు రిమైండర్లు (Gmail — ₹0)
const PRE_DAYS = [3, 1];       // గడువుకు ఇన్ని రోజుల ముందు
const POST_DAYS = [0, 2, 6];   // గడువు దాటిన రోజు, 3వ రోజు, 7వ రోజు
function remindNow() {
  const r = fb_(['subcfg.json', 'sub.json']), cfg = r[0] || {}, all = r[1] || {};
  if (!cfg.on) { console.log('💳 Fee is off in the app — no reminders'); return; }
  const P = PropertiesService.getScriptProperties(), sent = JSON.parse(P.getProperty('rm_sent') || '{}');
  const now = Date.now(), DAY = 864e5, fee = '₹' + Number(cfg.fee || 0), link = cfg.url ? String(cfg.url) + '?sub=pay' : '';
  const soon = [], gone = [], claims = []; let mails = 0, skipped = 0;
  Object.keys(sent).forEach(function (k) { if (now - sent[k] > 90 * DAY) delete sent[k]; });
  Object.keys(all).sort().forEach(function (uid) {
    const a = all[uid]; if (!a || typeof a !== 'object') return;
    const t0 = Number(a.t0) || 0, u = Math.max(Number(a.u) || 0, t0 ? t0 + (Number(cfg.trial) || 0) * DAY : 0); if (!u) return;
    const row = { uid: uid, a: a, u: u, left: Math.ceil((u - now) / DAY), over: Math.floor((now - u) / DAY) };
    if ((Number(a.p) || 0) > (Number(a.lp) || 0)) claims.push(row);
    let stage = '';
    if (now <= u) { if (row.left <= 3) soon.push(row); if (PRE_DAYS.indexOf(row.left) >= 0) stage = 'pre' + row.left; }
    else { if (row.over <= 30) gone.push(row); if (POST_DAYS.indexOf(row.over) >= 0) stage = 'post' + row.over; }
    const to = String(a.e || '').trim();
    if (!stage || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return;
    const key = uid + '|' + u + '|' + stage; if (sent[key]) return;
    if (MailApp.getRemainingDailyQuota() < 2) { skipped++; return; }   // ఒకటి మీ సారాంశం కోసం
    const m = mailTo_(row, cfg, fee, link);
    MailApp.sendEmail({ to: to, subject: m.subject, body: m.body, htmlBody: m.html, name: String(cfg.pn || 'Finance Pro').slice(0, 60) });
    sent[key] = now; mails++;
  });
  P.setProperty('rm_sent', JSON.stringify(sent));
  if (soon.length || gone.length || claims.length) {
    const me = Session.getEffectiveUser().getEmail(), s = summary_(soon, gone, claims, cfg, fee, link);
    if (me && MailApp.getRemainingDailyQuota() > 0) MailApp.sendEmail({ to: me, subject: s.subject, body: s.body, htmlBody: s.html, name: 'Finance Pro' });
  }
  console.log('💳 Reminders: ' + mails + ' emails to agents · ' + soon.length + ' ending soon · ' + gone.length + ' expired · ' + claims.length + ' say paid' + (skipped ? ' · ' + skipped + ' tomorrow (Gmail limit)' : ''));
}
function dt_(t) { return Utilities.formatDate(new Date(t), 'Asia/Kolkata', 'dd/MM/yyyy'); }
function esc_(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function mailTo_(row, cfg, fee, link) {
  const nm = String(row.a.n || row.a.b || '').trim(), d = dt_(row.u), upi = String(cfg.upi || ''), exp = row.over >= 0 && Date.now() > row.u;
  const subject = exp ? 'Finance Pro: ప్లాన్ ' + d + ' న ముగిసింది / Plan ended — ' + fee : 'Finance Pro: ప్లాన్ ' + d + ' న ముగుస్తుంది / Plan ends on ' + d + ' — ' + fee;
  const te = exp ? 'మీ Finance Pro ప్లాన్ ' + d + ' న ముగిసింది. మీ డేటా అంతా భద్రం — కానీ ఫీజు కట్టే వరకు కొత్త ఎంట్రీలు ఆగుతాయి.'
    : 'మీ Finance Pro ప్లాన్ ' + d + ' న ముగుస్తుంది. పని ఆగకుండా ఇప్పుడే కట్టండి.';
  const en = exp ? 'Your Finance Pro plan ended on ' + d + '. Your data is safe, but new entries are paused until you pay.'
    : 'Your Finance Pro plan ends on ' + d + '. Please pay now so your work never stops.';
  const pay = (upi ? 'UPI ID: ' + upi + ' · ' : '') + fee + ' / నెల (month)';
  const body = 'నమస్తే ' + nm + ' 🙏\n\n' + te + '\n' + en + '\n\n' + pay + (link ? '\n\nయాప్‌లో కట్టండి / Pay in the app: ' + link : '') + '\n\nకట్టిన తర్వాత యాప్‌లో "కట్టాను" నొక్కండి / After paying, tap "I have paid" in the app.\n\n— ' + (cfg.pn || 'Finance Pro');
  const html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1c2533;max-width:520px">' +
    '<p>నమస్తే <b>' + esc_(nm) + '</b> 🙏</p><p style="padding:10px 12px;border-radius:10px;background:' + (exp ? '#fdecec;color:#9b1c1c' : '#fff7e6;color:#8a4b00') + '"><b>' + esc_(te) + '</b><br>' + esc_(en) + '</p>' +
    '<p style="font-size:22px;font-weight:800;color:#166534;margin:8px 0">' + esc_(fee) + ' <small style="font-size:13px;color:#64748b">/ నెల · month</small></p>' +
    (upi ? '<p>UPI ID: <b>' + esc_(upi) + '</b></p>' : '') +
    (link ? '<p><a href="' + esc_(link) + '" style="display:inline-block;background:#166534;color:#fff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:10px">💳 యాప్‌లో కట్టండి · Pay in the app</a></p>' : '') +
    '<p style="color:#64748b;font-size:13px">కట్టిన తర్వాత యాప్‌లో "కట్టాను" నొక్కండి · After paying, tap "I have paid" in the app.</p><p>— ' + esc_(cfg.pn || 'Finance Pro') + '</p></div>';
  return { subject: subject, body: body, html: html };
}
function waLink_(row, cfg, fee, link) {
  const m = String(row.a.m || '').replace(/\D/g, '').slice(-10); if (m.length !== 10) return '';
  const nm = String(row.a.n || row.a.b || '').trim(), d = dt_(row.u), exp = Date.now() > row.u;
  const t = 'నమస్తే ' + nm + ' గారు 🙏\nమీ Finance Pro ప్లాన్ ' + d + (exp ? ' న ముగిసింది. మీ డేటా భద్రం, కానీ కొత్త ఎంట్రీలు ఆగాయి.' : ' న ముగుస్తుంది.') +
    '\n' + fee + ' ని UPI ID: ' + (cfg.upi || '-') + ' కు పంపండి.' + (link ? '\nఇక్కడ కట్టండి: ' + link : '');
  return 'https://wa.me/91' + m + '?text=' + encodeURIComponent(t);
}
function summary_(soon, gone, claims, cfg, fee, link) {
  const sec = function (title, rows, color) {
    if (!rows.length) return { t: '', h: '' };
    rows.sort(function (x, y) { return x.u - y.u; });
    let t = '\n' + title + ' (' + rows.length + ')\n', h = '<h3 style="margin:18px 0 6px;color:' + color + '">' + esc_(title) + ' (' + rows.length + ')</h3>';
    rows.forEach(function (r) {
      const a = r.a, nm = String(a.n || a.b || a.m || '—'), wa = waLink_(r, cfg, fee, link), cl = (Number(a.p) || 0) > (Number(a.lp) || 0);
      const line = nm + ' · ' + (a.m || '') + ' · ' + dt_(r.u) + (cl ? ' · 💰 UTR ' + (a.pr || '-') : '');
      t += '• ' + line + (wa ? '\n  WhatsApp: ' + wa : '') + '\n';
      h += '<div style="padding:8px 0;border-bottom:1px solid #e2e8f0"><b>' + esc_(nm) + '</b> · ' + esc_(a.m || '') + ' · ' + esc_(dt_(r.u)) +
        (cl ? '<br><span style="color:#166534;font-weight:700">💰 కట్టాను అన్నారు · UTR ' + esc_(a.pr || '-') + '</span>' : '') +
        (wa ? '<br><a href="' + esc_(wa) + '" style="display:inline-block;margin-top:6px;background:#25d366;color:#fff;text-decoration:none;font-weight:700;padding:8px 14px;border-radius:8px">WhatsApp రిమైండర్</a>' : '') +
        (a.m ? ' <a href="tel:+91' + esc_(a.m) + '" style="margin-left:6px">📞</a>' : '') + '</div>';
    });
    return { t: t, h: h };
  };
  const c = sec('💰 కట్టాను అన్నారు — UPI యాప్‌లో చూసి, యాప్‌లో ✓ నొక్కండి', claims, '#166534'), s = sec('⏳ 3 రోజుల్లో ముగిసేవారు', soon, '#b45309'), g = sec('⛔ గడువు దాటినవారు (Read-only)', gone, '#b91c1c');
  const subject = 'Finance Pro 💳 ' + (claims.length ? claims.length + ' 💰 · ' : '') + soon.length + ' త్వరలో · ' + gone.length + ' ముగిశారు';
  const foot = '\n\nయాప్‌లో ⚙️ సెట్టింగ్స్ → 💼 సబ్‌స్క్రిప్షన్లు → ✓ నొక్కితే +30 రోజులు.';
  return { subject: subject, body: 'Finance Pro — నేటి సబ్‌స్క్రిప్షన్ సారాంశం\n' + c.t + s.t + g.t + foot,
    html: '<div style="font-family:Arial,sans-serif;font-size:14.5px;line-height:1.55;color:#1c2533;max-width:560px"><h2 style="margin:0 0 4px">Finance Pro 💳</h2>' + c.h + s.h + g.h + '<p style="color:#64748b;margin-top:16px">' + esc_(foot.trim()) + '</p></div>' };
}
