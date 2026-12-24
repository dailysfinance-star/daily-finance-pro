/**
 * Hostel Pro — హాస్టల్ డేటా మాత్రమే ప్రతి రాత్రి మీ Google Drive లోకి (ఫైనాన్స్ బ్యాకప్‌కు సంబంధం లేదు: వేరే ప్రాజెక్ట్, వేరే ఫోల్డర్)
 * ----------------------------------------------------------------------------------------------
 * Drive లో "Hostel Pro - Cloud Backup" ఫోల్డర్ → రోజుకో ఫోల్డర్ (30 రోజులు) → ప్రతి హాస్టల్‌కు, ప్రతి బ్రాంచ్‌కు ఒక ఫైల్.
 * ఆ ఫైల్‌ను హాస్టల్ యాప్‌లో ⚙️ Settings → Restore తో నేరుగా తెరవొచ్చు.
 *
 * సెటప్ (ఒక్కసారి, Firebase ప్రాజెక్ట్ ఉన్న అదే Google ఖాతాతో):
 *  1) script.google.com → New project → పేరు "Hostel Pro Backup" → ఈ కోడ్ మొత్తం అతికించండి → 💾 Save
 *  2) ⚙️ Project Settings → "Show appsscript.json manifest file in editor" ✅
 *  3) Editor లో appsscript.json తెరిచి, ఉన్నదంతా తీసేసి, కింది MANIFEST అతికించండి (ప్రతి లైన్ మొదట్లో ఉన్న " * " తీసేయాలి) → 💾 Save
 *  4) Code.gs లో "setup" ఎంచుకుని ▶ Run → Review permissions → Advanced → Go to … → Allow
 *  5) Execution log లో "✅ Backup … hostels" వస్తే అయినట్టు. ఇకపై ప్రతి రాత్రి ~3 గంటలకు తనంతట తానే.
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
 *     "https://www.googleapis.com/auth/drive"
 *   ]
 * }
 *
 * ఈ ఫైల్‌లో ID ప్రూఫ్ ఫోటోలు కూడా ఉంటాయి. ఆ Drive ఫోల్డర్‌ను ఎవరికీ షేర్ చేయకండి.
 */
const DB_URL = 'https://daily-finance-sync-default-rtdb.asia-southeast1.firebasedatabase.app';
const FOLDER = 'Hostel Pro - Cloud Backup';
const KEEP_DAYS = 30;
const APP_NS = 'HOSTEL_PRO_V1';
const BATCH = 5;

function setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['backupNow', 'backupMore'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('backupNow').timeBased().everyDays(1).atHour(3).create();
  backupNow();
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
      st = { day: day, ids: Object.keys(fb_(['hs.json?shallow=true'])[0] || {}).sort(), pos: 0, n: 0, bytes: 0 };
    }
    const root = folder_(DriveApp.getRootFolder(), FOLDER), dir = folder_(root, st.day);
    while (st.pos < st.ids.length) {
      if (Date.now() - t0 > 4.5 * 60000) { P.setProperty('bk_state', JSON.stringify(st)); ScriptApp.newTrigger('backupMore').timeBased().after(60 * 1000).create(); console.log('⏳ ' + st.pos + '/' + st.ids.length + ' — continuing in a minute'); return; }
      const part = st.ids.slice(st.pos, st.pos + BATCH);
      const paths = []; part.forEach(function (u) { ['hs/', 'hsb/', 'hsl/'].forEach(function (p) { paths.push(p + encodeURIComponent(u) + '.json'); }); });
      const vals = fb_(paths);
      part.forEach(function (uid, i) {
        const main = vals[i * 3], brs = vals[i * 3 + 1] || {}, logs = vals[i * 3 + 2] || {}, all = { '': main };
        Object.keys(brs).forEach(function (b) { all[b] = brs[b]; });
        Object.keys(all).forEach(function (bid) {   // మొదటి హాస్టల్ + ప్రతి బ్రాంచ్‌కు వేరే ఫైల్
          const n = all[bid]; if (!n || typeof n !== 'object' || !n.d) return;
          const data = {}, ph = n.ph || {}, lg = logs[bid || 'm'] || {};
          Object.keys(n.d).forEach(function (k) { const x = n.d[k]; if (x && typeof x.v === 'string') try { data[k] = JSON.parse(x.v); } catch (e) {} });
          Object.keys(ph).forEach(function (k) { data['ph:' + k] = ph[k]; });   // ఫోటోలు కూడా
          Object.keys(lg).forEach(function (k) { try { const e = JSON.parse(lg[k].v); e.st = lg[k].t; data['lg:' + k] = e; } catch (e) {} });   // ఎంట్రీల లాగ్
          const c = data.cfg || {};
          const nm = [String(c.ph || ''), String(c.name || '').replace(/[\\\/:*?"<>|#%&{}$!'@+`=]+/g, '').trim().slice(0, 40), String(uid).slice(0, 8) + (bid ? '-' + bid : '')].filter(String).join(' - ') + '.json';
          const body = JSON.stringify({ app: APP_NS, at: Date.now(), src: 'cloud-backup', uid: uid, branch: bid, data: data });
          put_(dir, nm, body); st.n++; st.bytes += body.length;
        });
      });
      st.pos += part.length;
    }
    P.deleteProperty('bk_state');
    clean_(root);
    console.log('✅ Backup ' + st.day + ': ' + st.n + ' hostels, ' + Math.round(st.bytes / 1024) + ' KB → Drive / ' + FOLDER + ' / ' + st.day);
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

