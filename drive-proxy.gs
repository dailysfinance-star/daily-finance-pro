/**
 * Daily Finance — Google Drive "token proxy"  (యాప్ యజమాని ఒక్కసారి మాత్రమే — యూజర్లకు ఏ పనీ లేదు)
 *
 * ఇది ఏం చేస్తుంది: యూజర్ "Allow" నొక్కాక Google ఇచ్చే కోడ్‌ను (client secret తో) టోకెన్‌గా మార్చి ఇస్తుంది;
 * తర్వాత గంటగంటకు కొత్త యాక్సెస్ టోకెన్ ఇస్తుంది. డేటా ఏదీ ఇక్కడికి రాదు / ఇక్కడ దాచబడదు (stateless).
 *
 * దశలు (README లో వివరంగా):
 *  1) Google Cloud Console → OAuth client (Web application) సృష్టించి Client ID + Secret కింద పేస్ట్ చేయండి.
 *  2) Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone → Deploy → Authorize.
 *  3) వచ్చిన .../exec URL ను GitHub లో app-config.json లో పెట్టండి.
 */
const CLIENT_ID = 'PASTE_CLIENT_ID.apps.googleusercontent.com';
const CLIENT_SECRET = 'PASTE_CLIENT_SECRET';

function doGet(e) {
  const a = e && e.parameter && e.parameter.a;
  return out(a === 'cfg' ? { ok: 1, cid: CLIENT_ID } : { ok: 1, v: 1 });
}

function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: 0, e: 'BAD' }); }
  if (/^PASTE_/.test(CLIENT_ID) || /^PASTE_/.test(CLIENT_SECRET)) return out({ ok: 0, e: 'SETUP' });
  if (b.a === 'revoke' && typeof b.rt === 'string') {   // "Drive బ్యాకప్ ఆపు" నొక్కినప్పుడు — Google వైపు అనుమతి రద్దు
    try { UrlFetchApp.fetch('https://oauth2.googleapis.com/revoke', { method: 'post', payload: { token: b.rt }, muteHttpExceptions: true }); } catch (x) {}
    return out({ ok: 1 });
  }
  const f = { client_id: CLIENT_ID, client_secret: CLIENT_SECRET };
  if (b.a === 'code' && typeof b.code === 'string' && typeof b.ru === 'string') {
    f.grant_type = 'authorization_code'; f.code = b.code; f.redirect_uri = b.ru;
  } else if (b.a === 'refresh' && typeof b.rt === 'string') {
    f.grant_type = 'refresh_token'; f.refresh_token = b.rt;
  } else return out({ ok: 0, e: 'BAD' });
  let r, j = {};
  try {
    r = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', payload: f, muteHttpExceptions: true });
    j = JSON.parse(r.getContentText());
  } catch (x) { return out({ ok: 0, e: 'FAIL' }); }
  if (r.getResponseCode() !== 200 || !j.access_token) return out({ ok: 0, e: String(j.error || 'FAIL') });
  return out({ ok: 1, at: j.access_token, ex: j.expires_in, rt: j.refresh_token || '' });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
